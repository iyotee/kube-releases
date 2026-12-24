# Kūbe AI server on your PC

Kūbe AI can talk to two servers:

- **xiaozhi.me** (free cloud, the default): nothing to install. In return, your voice and the conversation text go to a server located in China. The watch asks for your consent before the first session.
- **Your PC**, with this folder: everything runs at home, except the EdgeTTS speech synthesis. That free Microsoft service only receives the text of the replies to read out.

## What it installs

| Service | Image (pinned version) | Licence | Role |
|---|---|---|---|
| `kube-ai-maree`, `kube-ai-seve`, `kube-ai-braise` | `ghcr.io/xinnan-tech/xiaozhi-esp32-server:server_0.9.9` | MIT | XiaoZhi server, one per companion |
| `kube-ai-interprete` | same image | MIT | XiaoZhi server of the pocket Translator |
| `speaches` | `ghcr.io/speaches-ai/speaches:0.9.0-rc.3-cpu` | MIT | Speech recognition (Whisper small, multilingual) |
| `ollama` | `ollama/ollama:0.40.25` | MIT | Local language model `qwen2.5:7b` (Apache-2.0) |

Why one server per companion? In xiaozhi-esp32-server, the role, the voice and the language apply to the whole process. Each companion therefore has its own container and port, and the watch picks the port by itself.

| Companion | WebSocket port | OTA port | Voice (fr / en / id) |
|---|---|---|---|
| Tide (Splubby) | 8000 | 8003 | Eloise / Ana / Gadis, higher |
| Sap (Mossbit) | 8010 | 8013 | Henri / Guy / Ardi, deeper and calmer |
| Ember (Smoldi) | 8020 | 8023 | Denise / Jenny / Gadis, faster |
| Interpreter (Translator app) | 8030 | 8033 | multilingual voice (Vivienne / Ava / Ava) |

The **pocket Translator** uses the fourth server, the interpreter: each sentence said in one language of the pair is read back translated into the other. The pair is chosen when generating: `--interprete fr:en` (default: the `--lang` language and English). It must match the pair set in the watch's Translator app. If you change it, run `generate_config.py` again, then `docker compose restart kube-ai-interprete`.

## Requirements

- Docker Desktop (Windows or macOS) or Docker Engine with the `compose` plugin (Linux).
- 8 GB of free RAM and about 8 GB of disk: a 4.7 GB language model, plus Whisper and the images.
- A graphics card is not required. Without one, expect a few seconds per answer.
- The watch and the PC on the same Wi-Fi network.

## Setup

1. Find the PC's IP address on the local network, for example with `ipconfig` on Windows (line "IPv4 Address").
2. In this folder, generate the configurations in your watch's language (`fr`, `en` or `id`):
   ```
   python generate_config.py --lang en --host 192.168.1.20
   ```
   The script needs Python 3 and PyYAML (`pip install pyyaml`). It reads the roles in `roles/<language>.yaml` and writes `data/<companion>/.config.yaml`.
3. Start the services:
   ```
   docker compose up -d
   ```
   On the first start, `ollama-pull` downloads the language model, which takes several minutes.
4. Download the speech recognition model, once:
   ```
   curl -X POST http://localhost:8100/v1/models/Systran/faster-whisper-small
   ```
5. Allow ports 8000 to 8033 in the PC's firewall. Windows offers it when Docker first starts.

## Watch settings

In Kūbe AI, open **Settings** and set:
- **Server**: "Server on PC";
- **PC address**: `ws://192.168.1.20:8000/xiaozhi/v1/`, with your IP address.

Keep port 8000 in the address: it is Tide's; the watch adds 10, 20 or 30 for Sap, Ember and the Translator (8010, 8020, 8030). Another base port works too, if the containers follow it.

## Changing language

Run `generate_config.py` again with the other language, then `docker compose restart`.

## Known limits

- **No wake word**: you talk by holding BOOT or the big button, or in conversation mode.
- **Stage shown**: the server does not know your Kūbeling's stage. The role always names stage 1 (Splubby, Mossbit, Smoldi), even when the watch shows its evolution.
- **EdgeTTS** needs the Internet. A fully offline setup would need another speech synthesis engine (not provided).
- **Conversation memory** is off (`nomem`): each session starts from scratch.
