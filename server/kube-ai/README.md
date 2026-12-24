# Serveur Kūbe AI sur PC

Kūbe AI peut parler à deux serveurs :

- **xiaozhi.me** (cloud gratuit, par défaut) : rien à installer. En contrepartie, ta voix et le texte de la conversation partent vers un serveur situé en Chine. La montre demande ton accord avant la première session.
- **Ton PC**, avec ce dossier : tout tourne chez toi, sauf la synthèse vocale EdgeTTS. Ce service gratuit de Microsoft reçoit seulement le texte des réponses à lire.

## Ce que ça installe

| Service | Image (version figée) | Licence | Rôle |
|---|---|---|---|
| `kube-ai-maree`, `kube-ai-seve`, `kube-ai-braise` | `ghcr.io/xinnan-tech/xiaozhi-esp32-server:server_0.9.9` | MIT | Serveur XiaoZhi, un par personnage |
| `kube-ai-interprete` | même image | MIT | Serveur XiaoZhi du Traducteur de poche |
| `speaches` | `ghcr.io/speaches-ai/speaches:0.9.0-rc.3-cpu` | MIT | Reconnaissance vocale (Whisper small, multilingue) |
| `ollama` | `ollama/ollama:0.40.25` | MIT | Modèle de langage local `qwen2.5:7b` (Apache-2.0) |

Pourquoi trois serveurs ? Sur xiaozhi-esp32-server, le rôle, la voix et la langue valent pour tout le processus. Chaque personnage a donc son conteneur et son port. La montre choisit le port toute seule.

| Personnage | Port WebSocket | Port OTA | Voix (fr / en / id) |
|---|---|---|---|
| Marée (Ploufi) | 8000 | 8003 | Eloise / Ana / Gadis, plus aiguë |
| Sève (Moussi) | 8010 | 8013 | Henri / Guy / Ardi, plus grave et posée |
| Braise (Braizi) | 8020 | 8023 | Denise / Jenny / Gadis, plus rapide |
| Interprète (app Traducteur) | 8030 | 8033 | voix multilingue (Vivienne / Ava / Ava) |

Le **Traducteur de poche** utilise un quatrième serveur, l'interprète : chaque phrase dite dans une langue de la paire est lue traduite dans l'autre. La paire se choisit à la génération : `--interprete fr:en` (par défaut, la langue de `--lang` et l'anglais). Elle doit être la même que celle réglée dans l'app Traducteur de la montre. Si tu la changes, relance `generate_config.py`, puis `docker compose restart kube-ai-interprete`.

## Prérequis

- Docker Desktop (Windows ou macOS) ou Docker Engine avec le plugin `compose` (Linux).
- 8 Go de RAM libres et environ 8 Go de disque : modèle de langage de 4,7 Go, plus Whisper et les images.
- Une carte graphique n'est pas obligatoire. Sans elle, compte quelques secondes par réponse.
- La montre et le PC sur le même réseau Wi-Fi.

## Installation

1. Trouve l'adresse IP du PC sur le réseau local, par exemple avec `ipconfig` sous Windows (ligne « Adresse IPv4 »).
2. Dans ce dossier, génère les configurations dans la langue de ta montre (`fr`, `en` ou `id`) :
   ```
   python generate_config.py --lang fr --host 192.168.1.20
   ```
   Le script a besoin de Python 3 et de PyYAML (`pip install pyyaml`). Il lit les rôles dans `i18n/<langue>.yaml` du dépôt (ou `roles/` dans la copie publique) et écrit `data/<personnage>/.config.yaml`.
3. Lance les services :
   ```
   docker compose up -d
   ```
   Au premier lancement, `ollama-pull` télécharge le modèle de langage, ce qui prend plusieurs minutes.
4. Télécharge le modèle de reconnaissance vocale, une seule fois :
   ```
   curl -X POST http://localhost:8100/v1/models/Systran/faster-whisper-small
   ```
5. Autorise les ports 8000 à 8033 dans le pare-feu du PC. Windows le propose au premier lancement de Docker.

## Réglage de la montre

Dans Kūbe AI, ouvre **Réglages** et règle :
- **Serveur** : « Serveur sur PC » ;
- **Adresse du PC** : `ws://192.168.1.20:8000/xiaozhi/v1/`, avec ton adresse IP.

Garde le port 8000 dans l'adresse : c'est celui de Marée ; la montre ajoute 10, 20 ou 30 pour Sève, Braise et le Traducteur (8010, 8020, 8030). Un autre port de base marche aussi, si les conteneurs le suivent.

Depuis la console série, l'équivalent est :
```
ai serveur pc ws://192.168.1.20:8000/xiaozhi/v1/
```

## Changer de langue

Relance `generate_config.py` avec l'autre langue, puis `docker compose restart`.

## Limites connues

- **Pas de mot d'éveil** : on parle en maintenant BOOT ou le grand bouton, ou en mode conversation.
- **Stade affiché** : le serveur ne connaît pas le stade de ton Kūbeling. Le rôle nomme toujours le stade 1 (Ploufi, Moussi, Braizi), même si la montre affiche son évolution.
- **EdgeTTS** a besoin d'Internet. Pour un fonctionnement 100 % hors ligne, il faudrait un autre moteur de synthèse (non fourni).
- **Mémoire de conversation** désactivée (`nomem`) : chaque session repart de zéro.

## Copie autonome (dépôt public)

`generate_config.py` lit les rôles dans `i18n/` du dépôt. Hors du dépôt (copie publiée dans `kube-releases`), il les lit dans `roles/`, à côté du script. Ce dossier s'écrit depuis le dépôt :
```
python generate_config.py --exporter-roles roles
```
Il ne garde que les rôles des personnages, le nom des espèces du stade 1 et le texte du Traducteur, dans les 3 langues. Les images Docker sont sous licence MIT ; aucun code tiers n'est copié dans ce dossier.
