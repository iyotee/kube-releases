"""Génère la configuration des 3 serveurs Kūbe AI (un conteneur xiaozhi-esp32-server par personnage).

Sur xiaozhi-esp32-server, le rôle (prompt), la voix et la langue sont des réglages globaux du processus : chaque
personnage a donc son conteneur, son port WebSocket (8000 + 10 × rang, comme serverPort() du firmware) et son fichier
data/<personnage>/.config.yaml, qui remplace les valeurs par défaut de l'image.

Usage :
    python generate_config.py --lang fr --host 192.168.1.20

--lang : langue des réponses et des voix (fr, en, id) ; le rôle vient de ai.role.<lignée> dans i18n/<lang>.yaml.
--host : adresse IP du PC sur le réseau local (celle que la montre joint).
--interprete A:B : paire de langues du Traducteur de poche (défaut : langue de --lang et anglais, ou en:fr) ; le
    rôle vient de translator.prompt, port 8030 (emplacement « interprète » du firmware, kInterpreterSlot = 3).
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
REPO_I18N = HERE.parent.parent / "i18n"
# Copie publique (dépôt kube-releases) : pas de dossier i18n, seulement les rôles extraits par --exporter-roles.
ROLES_DIR = HERE / "roles"


def default_i18n(repo_i18n: Path = REPO_I18N, roles: Path = ROLES_DIR) -> Path:
    """Dossier i18n du dépôt s'il existe, sinon roles/ (copie autonome du serveur)."""
    return repo_i18n if repo_i18n.is_dir() else roles


DEFAULT_I18N = default_i18n()

# Rang = lignée du starter (0 Marée, 1 Sève, 2 Braise) ; espèce du stade 1 (le serveur ne connaît pas le stade du
# Kūbeling de la montre).
CHARACTERS = [("maree", "ploufi"), ("seve", "moussi"), ("braise", "braizi")]

# Voix EdgeTTS (gratuites, service en ligne de Microsoft) : voix, hauteur (Hz) et débit (%) par personnage.
# Marée : voix douce et claire ; Sève : voix posée, plus grave ; Braise : voix vive, plus rapide.
VOICES = {
    "fr": [("fr-FR-EloiseNeural", 0, 0), ("fr-FR-HenriNeural", -4, -8), ("fr-FR-DeniseNeural", 6, 12)],
    "en": [("en-US-AnaNeural", 0, 0), ("en-US-GuyNeural", -4, -8), ("en-US-JennyNeural", 6, 12)],
    "id": [("id-ID-GadisNeural", 10, 0), ("id-ID-ArdiNeural", -4, -8), ("id-ID-GadisNeural", -6, 14)],
}
LANGUAGE_NAMES = {"fr": "français", "en": "English", "id": "Bahasa Indonesia"}

# Traducteur de poche (phase 9, tâche 10) : rang 3 du firmware (après les 3 starters), voix multilingue EdgeTTS
# (elle lit les deux langues de la paire), sans transposition.
INTERPRETER = "interprete"
INTERPRETER_RANK = 3
INTERPRETER_VOICES = {"fr": "fr-FR-VivienneMultilingualNeural", "en": "en-US-AvaMultilingualNeural",
                      "id": "en-US-AvaMultilingualNeural"}
TRANSLATOR_LANGS = ("fr", "en", "id", "es", "de", "it", "pt", "nl", "ja", "zh")

LLM_MODEL = "qwen2.5:7b"
ASR_MODEL = "Systran/faster-whisper-small"


def server_port(rank: int) -> int:
    return 8000 + 10 * rank


def load_lang(i18n_dir: Path, lang: str) -> dict:
    return yaml.safe_load((i18n_dir / f"{lang}.yaml").read_text(encoding="utf-8"))


def extract_roles(strings: dict) -> dict:
    """Seulement ce que build_config lit : rôles des personnages, noms des espèces du stade 1, Traducteur."""
    species = strings["kub"]["species"]
    return {
        "ai": {"role": dict(strings["ai"]["role"])},
        "kub": {"species": {sp: {"name": species[sp]["name"]} for _, sp in CHARACTERS}},
        "translator": {k: v for k, v in strings["translator"].items() if k == "prompt" or k.startswith("lang_")},
    }


def export_roles(i18n_dir: Path, out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    for lang in sorted(VOICES):
        text = "# Extrait de i18n/%s.yaml de Kūbe OS par generate_config.py --exporter-roles.\n" % lang
        text += yaml.safe_dump(extract_roles(load_lang(i18n_dir, lang)), allow_unicode=True, sort_keys=False,
                               width=1000)
        (out / f"{lang}.yaml").write_text(text, encoding="utf-8")
        print(f"{out / (lang + '.yaml')}")


def default_pair(lang: str) -> tuple[str, str]:
    return (lang, "fr") if lang == "en" else (lang, "en")


def parse_pair(text: str) -> tuple[str, str]:
    a, sep, b = text.partition(":")
    if not sep or a == b or a not in TRANSLATOR_LANGS or b not in TRANSLATOR_LANGS:
        raise ValueError(f"paire invalide : {text!r} (attendu A:B parmi {', '.join(TRANSLATOR_LANGS)})")
    return a, b


def interpreter_prompt(strings: dict, pair: tuple[str, str]) -> str:
    t = strings["translator"]
    return t["prompt"].replace("{0}", t[f"lang_{pair[0]}"]).replace("{1}", t[f"lang_{pair[1]}"])


def build_config(strings: dict, lang: str, host: str, rank: int, pair: tuple[str, str] | None = None) -> dict:
    if rank == INTERPRETER_RANK:
        prompt = interpreter_prompt(strings, pair or default_pair(lang))
        voice, pitch, rate = INTERPRETER_VOICES[lang], 0, 0
    else:
        lineage, species = CHARACTERS[rank]
        name = strings["kub"]["species"][species]["name"]
        prompt = strings["ai"]["role"][lineage].replace("{0}", name)
        voice, pitch, rate = VOICES[lang][rank]
    return {
        "server": {
            "ip": "0.0.0.0",
            "port": 8000,
            "http_port": 8003,
            "websocket": f"ws://{host}:{server_port(rank)}/xiaozhi/v1/",
            "auth": {"enabled": False},
        },
        "prompt": prompt,
        "selected_module": {
            "VAD": "SileroVAD",
            "ASR": "OpenaiASR",
            "LLM": "OllamaLLM",
            "TTS": "EdgeTTS",
            "Memory": "nomem",
            "Intent": "function_call",
        },
        "ASR": {
            "OpenaiASR": {
                "type": "openai",
                "api_key": "kube-ai-local",
                "base_url": "http://speaches:8000/v1/audio/transcriptions",
                "model_name": ASR_MODEL,
                "output_dir": "tmp/",
            }
        },
        "LLM": {
            "OllamaLLM": {
                "type": "ollama",
                "model_name": LLM_MODEL,
                "base_url": "http://ollama:11434",
            }
        },
        "TTS": {
            "EdgeTTS": {
                "type": "edge",
                "voice": voice,
                "pitch": pitch,
                "rate": rate,
                "language": LANGUAGE_NAMES[lang],
                "output_dir": "tmp/",
            }
        },
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lang", choices=sorted(VOICES), default="fr")
    ap.add_argument("--host", help="adresse IP du PC sur le réseau local")
    ap.add_argument("--out", default=str(HERE / "data"), help="dossier de sortie (défaut : data/)")
    ap.add_argument("--i18n", default=str(DEFAULT_I18N), help="dossier i18n de Kūbe OS")
    ap.add_argument("--interprete", default=None, help="paire du Traducteur, ex. fr:en (défaut : --lang et anglais)")
    ap.add_argument("--exporter-roles", metavar="DOSSIER",
                    help="écrit les rôles des 3 langues (copie autonome du serveur, sans le dépôt) puis s'arrête")
    args = ap.parse_args(argv)
    if args.exporter_roles:
        export_roles(Path(args.i18n), Path(args.exporter_roles))
        return 0
    if not args.host:
        ap.error("--host est requis")

    try:
        pair = parse_pair(args.interprete) if args.interprete else default_pair(args.lang)
    except ValueError as e:
        ap.error(str(e))
    strings = load_lang(Path(args.i18n), args.lang)
    out = Path(args.out)
    targets = [(rank, lineage) for rank, (lineage, _) in enumerate(CHARACTERS)] + [(INTERPRETER_RANK, INTERPRETER)]
    for rank, lineage in targets:
        cfg = build_config(strings, args.lang, args.host, rank, pair)
        d = out / lineage
        d.mkdir(parents=True, exist_ok=True)
        text = "# Écrit par generate_config.py : ne pas modifier à la main.\n" + yaml.safe_dump(
            cfg, allow_unicode=True, sort_keys=False, width=1000
        )
        (d / ".config.yaml").write_text(text, encoding="utf-8")
        print(f"{lineage} : ws://{args.host}:{server_port(rank)}/xiaozhi/v1/ ({cfg['TTS']['EdgeTTS']['voice']})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
