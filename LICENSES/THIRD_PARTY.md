# Composants tiers

Le code de Kūbe OS est sous licence MIT (`LICENSE`). Ce fichier recense ce qui vient d'autrui, avec sa licence. Chaque tâche qui ajoute un composant ou reprend une séquence de registres le complète.

## Dans le firmware

| Composant | Version | Licence | Usage |
|---|---|---|---|
| LVGL | 9.5.0 | MIT | bibliothèque graphique |
| Montserrat Medium (The Montserrat Project Authors) | 9.000 | SIL OFL 1.1 (`LICENSES/OFL-Montserrat.txt`) | police de test, convertie en `src/hwtest/fonts/font_fr_24.c` ; polices système `kube_16`, `kube_20`, `kube_28`, `kube_48`, `kube_digits_96` (`src/ui/fonts/`, phase 1, tâche 7) |
| Tabler Icons (Paweł Kuna), police « outline » de `@tabler/icons-webfont` | 3.60.0 | MIT (`LICENSES/MIT-Tabler-Icons.txt`) | icônes système (`assets_src/fonts/tabler-icons.ttf`, liste dans `assets_src/icons.yaml`), converties dans `kube_20`, `kube_28`, `kube_icons_40` (phase 1, tâche 7) |
| Oxanium (The Oxanium Project Authors) | 2.000 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-Oxanium.txt`) | thème Néon Sport : `neon_digits_112`, `neon_text_28`, `neon_label_16` (phase 2, tâche 2) ; thème Forêt néon : `oxanium_digits_72`, `oxanium_text_20`, avec `neon_text_28` et `neon_label_16`. Source : `ofl/oxanium/Oxanium[wght].ttf` de https://github.com/google/fonts (lu le 2026-12-21) ; instance statique wght 700 → `assets_src/fonts/Oxanium-Bold.ttf` |
| Cormorant Garamond (The Cormorant Project Authors) | 4.001 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-CormorantGaramond.txt`) | thème Chrono Classique : `chrono_num_32`, `chrono_text_20`. Source : `ofl/cormorantgaramond/CormorantGaramond[wght].ttf` (google/fonts) ; instance wght 600 → `CormorantGaramond-SemiBold.ttf` |
| Inter (The Inter Project Authors) | 4.001 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-Inter.txt`) | thème Minimal : `minimal_digits_150` (instance opsz 32, wght 100 → `Inter-Thin.ttf`), `minimal_text_20` (opsz 14, wght 300 → `Inter-Light.ttf`). Source : `ofl/inter/Inter[opsz,wght].ttf` (google/fonts) |
| VT323 (The VT323 Project Authors) | 2.000 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-VT323.txt`) | thème Rétro Pixel : `retro_digits_120`, `retro_text_24`, `retro_text_32` (1 bpp) ; thème Pixel Sakura : `vt323_label_16` (1 bpp), avec `retro_text_24` et `retro_text_32`. Source : `ofl/vt323/VT323-Regular.ttf` (google/fonts), sans modification |
| Press Start 2P (The Press Start 2P Project Authors, CodeMan38) | 3.000 | SIL OFL 1.1, nom réservé « Press Start 2P » : police utilisée sans modification (`LICENSES/OFL-PressStart2P.txt`) | thème Pixel Sakura : `pixel_digits_56` (heure de l'accueil, 1 bpp). Source : `ofl/pressstart2p/PressStart2P-Regular.ttf` (google/fonts), sans modification |
| Exo 2 (The Exo 2 Project Authors) | 2.010 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-Exo2.txt`) | thème Cosmos : `cosmos_num_22`, `cosmos_text_20`. Source : `ofl/exo2/Exo2[wght].ttf` (google/fonts) ; instance wght 600 → `Exo2-SemiBold.ttf` |
| Nunito (The Nunito Project Authors) | 3.602 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-Nunito.txt`) | thème Nuit Sakura : `nunito_digits_72`, `nunito_title_28`, `nunito_text_20`, `nunito_label_16`. Source : `ofl/nunito/Nunito[wght].ttf` (google/fonts, lu le 2026-12-21) ; instance wght 800 → `Nunito-ExtraBold.ttf` |
| Baloo 2 (The Baloo 2 Project Authors) | 1.700 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-Baloo2.txt`) | thèmes Jardin du crépuscule et Prairie : `baloo_digits_72`, `baloo_title_28`, `baloo_text_20`, `baloo_label_16`. Source : `ofl/baloo2/Baloo2[wght].ttf` (google/fonts, lu le 2026-12-21) ; instance wght 700 → `Baloo2-Bold.ttf` |
| Manrope (The Manrope Project Authors) | 4.505 | SIL OFL 1.1, sans nom réservé (`LICENSES/OFL-Manrope.txt`) | thèmes Aurore et Verre givré : `manrope_digits_72`, `manrope_title_28`, `manrope_text_20`, `manrope_label_16`. Source : `ofl/manrope/Manrope[wght].ttf` (google/fonts, lu le 2026-12-21) ; instance wght 600 → `Manrope-SemiBold.ttf` |
| pixelarticons (Gerrit Halfmann) | 2.4.2 | MIT (`LICENSES/MIT-pixelarticons.txt`) | icônes pixel du thème Rétro Pixel (`retro_icons_24`, glyphes renumérotés aux points de code Tabler, `assets_src/icons_pixel.yaml`). Source : `fonts/pixelart-icons-font.ttf` du paquet npm `pixelarticons` 2.4.2 (https://github.com/halfmage/pixelarticons) → `assets_src/icons/pixelarticons.ttf` |

> Polices de thème (phase 2, tâche 2, puis polices des thèmes illustrés) : les instances statiques sont tirées des polices variables par `fontTools.varLib.instancer.instantiateVariableFont(font, {axes}, updateFontNames=False)` (fontTools 4.69.1), ce que l'OFL permet (version modifiée, même licence ; aucune de ces polices n'a de nom réservé). Elles sont converties au format « bin » de LVGL par `tools/gen_fonts.py` (`assets_src/gen/fonts/`) et rangées dans la partition `assets`.

| XPowersLib (lewisxhe) | 0.3.3 | MIT | pilote de l'AXP2101 (déclaré en dépendance ; utilisé à partir de la tâche 5) |
| ArduinoJson (Benoît Blanchon) | 7.4.3 | MIT | fichiers de données JSON des apps (`src/apps/common/logic/json_doc`, phase 4, tâche 3 ; version figée par la phase 3, tâche 1) |
| arduino-esp32 / ESP-IDF (via pioarduino 55.03.313) | 3.3.13 / 5.5.6 | LGPL-2.1 (arduino-esp32) ; Apache-2.0 (ESP-IDF) | socle logiciel de la carte (imposé par le plan) |
| NimBLE (Apache Mynewt, dans ESP-IDF) | 5.5.6 | Apache-2.0 | pile BLE (phase 3 : Gadgetbridge, ANCS/AMS/CTS, provisionnement), appelée directement (`ble_gap_*`, `ble_gattc_*`) |
| `esp_wifi`, `esp_netif`, `esp_http_server`, `esp_http_client`, `app_update`, `esp_sntp` (ESP-IDF) | 5.5.6 | Apache-2.0 | Wi-Fi, serveur du web compagnon, requêtes météo, OTA A/B, heure réseau (phase 3) |
| libopus (Xiph.Org Foundation, Skype Limited et al.) | 1.5.2 (`opus-1.5.2.tar.gz`, SHA-256 `65c1d2f78b9f2fb20082c38cbe47c951ad5839345876e46941612ee87f9a7ce1`, https://downloads.xiph.org/releases/opus/) | BSD-3-Clause (`LICENSES/BSD-3-Clause-opus.txt`, aussi dans `lib/opus/COPYING`) | codec de la voix de Kūbe AI (plan `docs/plans/2026-12-21-kube-ai.md`) : sources non modifiées vendues dans `lib/opus/` (CELT, SILK virgule fixe, encodeur et décodeur de base), options dans `lib/opus/library.json` |
| `tcp_transport` (`esp_transport_ws`, `esp_transport_ssl`), `esp_crt_bundle` (ESP-IDF) | 5.5.6 | Apache-2.0 | client WebSocket (TLS) de Kūbe AI, déjà compilé dans le framework |
| lwIP (dans ESP-IDF) | 5.5.6 | BSD-3-Clause | pile TCP/IP |
| mbedTLS (dans ESP-IDF) | 5.5.6 | Apache-2.0 | TLS des requêtes HTTPS (bundle de certificats d'ESP-IDF) |
| `espressif/mdns` (composant géré) | 1.16.1 | Apache-2.0 | nom `kube.local` du web compagnon |
| `espressif/network_provisioning` (composant géré) | 1.0.5 | Apache-2.0 | provisionnement Wi-Fi par BLE (phase 3, tâche 13) |
| `espressif/esp-dsp` (composant géré, dépendance d'arduino-esp32) | 1.8.2 | Apache-2.0 | FFT de la phase 7b (`dsps_fft2r_fc32`, `dsps_bit_rev_fc32`, `src/platform/esp/fft_esp.cpp`) : spectre, métronome, Morse |
| ggwave (Georgi Gerganov), avec Reed-Solomon (Mike Lubinets) et la FFT de Takuya Ooura | 0.4.3, commit figé `a38e38b7373f9adf45baf737a104206664b225a1` (étiquette `ggwave-v0.4.3`, https://github.com/ggerganov/ggwave, licence relue à ce commit) | MIT ; Reed-Solomon : MIT ; FFT d'Ooura : usage, copie, modification et distribution libres (`LICENSES/ggwave.txt`) | partage par le son de la phase 7b, tâche 14 : sources non modifiées vendues dans `lib/ggwave/` (`src/ggwave.cpp`, `src/fft.h`, `src/reed-solomon/`, `include/ggwave/ggwave.h`), options dans `lib/ggwave/library.json` ; émission en mode `TX_ONLY_TONES` (`src/services/logic/dsp/sound_share.cpp` synthétise la forme d'onde), réception en développement seulement |
| qrcodegen (Nayuki, via LVGL `LV_USE_QRCODE`) | — | MIT | non activé : Kūbe a son propre encodeur QR (voir plus bas) |
| minimp3 (lieff) | commit `8e80fbdd10970cdb93afc9d0f7ce6631537ee787` de https://github.com/lieff/minimp3 (`minimp3.h`, SHA-256 `4cad6217a2aacbe0a0b3daef92832dc8b3c9157fead653b22d8e725708fb49a1`) | CC0 1.0 (`LICENSES/minimp3.txt`) | décodage MP3 de la Musique et de la Radio Internet (phase 7a, tâche 4) : en-tête vendu sans modification dans `lib/minimp3/`, implémentation compilée par `src/services/logic/codec/mp3_stream.cpp` seul (`MINIMP3_ONLY_MP3`, `MINIMP3_NO_SIMD`) |
| TJpgDec (ChaN, via LVGL `LV_USE_TJPGD`) | R0.03, dans LVGL 9.5.0 (`src/libs/tjpgd/`) | licence libre de ChaN (usage, modification et redistribution libres) | JPEG de base : fonds d'écran des thèmes (phase 2), compatibilité du radar (phase 6), Galerie et vidéos .kmv (phase 7a, tâches 10 et 11, `src/services/media/jpeg_decode.cpp`) ; compilé sans réduction (`JD_USE_SCALE 0`), la réduction 1/2^s est faite par Kūbe (`services/logic/media/pixel_block`) |
| LodePNG (Lode Vandevenne, via LVGL `LV_USE_LODEPNG`) | 20230410, dans LVGL 9.5.0 (`src/libs/lodepng/`) | zlib (texte dans `src/libs/lodepng/LICENSE.txt` de LVGL) | PNG de la Galerie (phase 7a, tâche 10) : décodeur seulement (`LODEPNG_NO_COMPILE_ENCODER`, `_ANCILLARY_CHUNKS`, `_CPP` dans `include/lv_conf.h`) |

> Note sur arduino-esp32 : son noyau est sous **LGPL-2.1**, pas GPL, donc la règle « aucune dépendance GPL » est respectée à la lettre. Mais l'édition de liens est statique : avant toute distribution d'un binaire, il faudra documenter l'obligation LGPL (permettre de relier le firmware avec une autre version de la bibliothèque). Texte de la licence : `LICENSES/LGPL-2.1.txt` (copie de https://www.gnu.org/licenses/old-licenses/lgpl-2.1.txt, lue le 2026-12-22), publié avec l'installateur web ; l'obligation de réédition des liens est remplie par un kit d'objets publié avec chaque version (`docs/PUBLICATION.md`).

## Outils de développement et tests (hors firmware)

| Composant | Version | Licence | Usage |
|---|---|---|---|
| Unity (ThrowTheSwitch) | 2.6.1 | MIT | tests sur PC (`pio test -e native`) |
| stb_image_write (Sean Barrett) | 1.19 | domaine public ou MIT, au choix | export PNG du simulateur (`src/sim/third_party/`) |
| lv_font_conv | 1.5.3 | MIT | génération des polices (`tools/gen_test_font.py`, `tools/gen_fonts.py`, via `npx`) |
| fontTools | 4.69.1 | MIT | contrôle de couverture des glyphes (`tools/gen_fonts.py`, tests) |
| zxing-cpp | 3.2.2 | Apache-2.0 | relecture des QR des captures (phase 4, tâche 12) : `tools/check_qr_captures.py` et ses tests ; génération du QR de l'installateur Android (phase 10, tâche 11) : `tools/make_installer.py` ; figé dans `tools/requirements.txt` (outil de développement, jamais dans le firmware) |
| ESP Web Tools | 10.5.2 | Apache-2.0 | flasheur WebSerial de l'installateur web (phase 10, tâche 11) : chargé par `installer/index.html` depuis unpkg, version figée dans l'URL et dans `tools/make_installer.py` ; jamais dans le firmware |
| segno | 1.6.6 | BSD-3-Clause | vecteur de test indépendant (mots de code d'un QR « Kube OS » repris dans `test/test_qr_encoder`) ; non installé dans `.venv` |
| tzdata (Python) | 2026.6 | Apache-2.0 | génération de la table des fuseaux POSIX (phase 3, tâche 4) |
| bleak | à figer à la tâche 9 | MIT | essais BLE depuis le PC (phase 3) |
| cryptography (Python) | 51.0.1 | Apache-2.0 ou BSD-3-Clause | clé et signature des releases, vecteurs de test (`tools/release_keygen.py`, `tools/publish_release.py`, `tools/gen_update_vectors.py`) |
| GitHub CLI `gh` | installée hors dépôt | MIT | publication des releases (`tools/publish_release.py --publier`), hors dépôt |
| TamaAnimal (idée seulement) | — | MIT | `tools/check_ip.py` reprend l'idée d'un contrôle des noms protégés, réécrit sans copie de code |
| PokeAPI (données CSV), Digi-API | — | — | listes publiques lues une fois, hors dépôt, pour construire `tools/ip_denylist.sha256` (empreintes SHA-256 seulement, aucun nom en clair) |

## Séquences de registres reprises d'exemples

Toute séquence reprise d'un exemple Waveshare (Apache-2.0) est citée ici et en tête du fichier qui l'utilise.

**Tâche 6 (écran CO5300)** : des **valeurs de registres et de protocole** (faits matériels : séquence d'initialisation, adresses de commande QSPI, décalage de colonne 6, durées de reset) sont relevées dans le dépôt Waveshare, **sans copier de code** (le pilote est réécrit, avec un autre découpage et le `spi_master` d'IDF en direct) :
- `examples/arduino/libraries/GFX_Library_for_Arduino/src/display/Arduino_CO5300.{h,cpp}` : séquence d'init (l. 121-149 du `.h`), reset (l. 127-148 du `.cpp`), CASET = x + décalage (l. 26-29) ;
- `…/src/databus/Arduino_ESP32QSPI.cpp` : SPI2_HOST, commande 8 bits, adresse 24 bits, half-duplex, commande 0x02 (registre) et 0x32 (pixels sur 4 lignes), adresse 0x003C00 (l. 43-87, 132-143, 192-217) ;
- `examples/arduino/examples/01_HelloWorld/01_HelloWorld.ino`, l. 11 : décalage de colonne 6.
Licences : le dépôt Waveshare est en **Apache-2.0** (`LICENSE` à la racine) ; la bibliothèque GFX qu'il embarque porte sa propre licence **BSD** (`license.txt`, copyright Adafruit). Aucun fichier de ces bibliothèques n'est copié ni compilé dans Kūbe. Le brochage TE (GPIO13) vient du schéma, non de ces exemples.

**Tâche 9 (codecs audio ES8311 et ES7210)** : des **séquences de registres** (valeurs et ordre d'écriture, faits matériels) sont relevées, **sans copier de code** : `src/hal/audio_codec.cpp` est réécrit sur `kube::hal::i2c` et le pilote I2S TDM d'ESP-IDF, sans tables ni fonctions reprises. Seules les lignes utiles pour MCLK = 4,096 MHz et fs = 16 kHz sont relevées.
- `examples/arduino/examples/07_ES8311/es8311.c` du dépôt Waveshare (en-tête SPDX **Apache-2.0**, © 2015-2022 Espressif Systems) : `es8311_init()` (reset `0x00` = 1F, 00, 80 ; `0x01` = 3F ; `0x0D` = 01, `0x0E` = 02, `0x12` = 00, `0x13` = 10, `0x1C` = 6A, `0x37` = 08), `es8311_fmt_config()` (esclave, `0x09`/`0x0A` = 0C pour 16 bits), `es8311_sample_frequency_config()` et la ligne `{4096000, 16000, …}` de `coeff_div` (registres `0x02` à `0x08`), `es8311_voice_volume_set()` (registre `0x32`).
- `examples/arduino/examples/06_ES7210/es7210.cpp` du même dépôt (en-tête **ESPRESSIF MIT License**, © 2021 Espressif) : ordre général de l'init, sélection des quatre micros (`0x01`, `0x43`–`0x46`, `0x4B`, `0x4C`), format 16 bits et I2S (`0x11`), polarisation 2,87 V (`0x41`, `0x42`), ligne `{4096000, 16000, …}` de `coeff_div` (`0x02` = C1, `0x07` = 20), table des gains (codes 0 à 14).
- `components/esp_codec_dev/device/es7210/es7210.c` du dépôt **espressif/esp-adf** (en-tête SPDX **Apache-2.0**, © 2023 Espressif ; lu sur GitHub le 2026-12-20, branche par défaut) : **mode TDM** (`0x12` = 02, que l'exemple Waveshare force à 00), mode esclave (`0x08` bit 0 = 0), filtres passe-haut (`0x20`–`0x23`), `0x40` = 43 et séquence de démarrage (`0x01`, `0x06` = 00, `0x47`–`0x4A` = 08, `0x00` = 71 puis 41), gain de 30 dB par défaut.

**Tâches 7 et 8 (tactile CST9217, IMU QMI8658)** : des **valeurs de registres et de protocole** (faits matériels) sont relevées dans **SensorLib** (lewisxhe, licence **MIT**), fournie avec les exemples Waveshare, **sans copier de code** : lecture du rapport tactile en 0xD000 et accusé `D0 00 AB` ; registres de configuration du QMI8658 et réglages du réveil sur mouvement (plage 8 g, accéléromètre seul à 128 Hz, seuil, 32 échantillons masqués). Les sources sont citées en tête de `src/hal/touch_cst9217.cpp` et `src/hal/imu_qmi8658.cpp`. Les miroirs X/Y du tactile viennent de l'exemple Waveshare `05_LVGL_Widgets` (Apache-2.0).

**MCLK = GPIO42** : fait matériel signalé dans les commentaires de Capsule Radar (`src/boards/board_amoled_175.h`, PolyForm Noncommercial) et de TamaAnimal (`board_175.h`), puis **mesuré sur la carte** ; aucun code repris.

Tâche 4 : seuls des **numéros de broche** (faits matériels) sont repris de `examples/arduino/libraries/board_config/pin_config.h` du dépôt Waveshare (Apache-2.0), cités en tête de `src/hal/board_175c.h` ; le code des exemples n'est pas copié.

Carte 1.75 (2026-12-21) : même règle pour le dépôt [waveshareteam/ESP32-S3-Touch-AMOLED-1.75](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-1.75) (Apache-2.0) : `pin_config.h`, exemple SD et schéma officiel, cités en tête de `src/hal/board_175.h` ; aucun code copié. La microSD utilise **FatFs** fourni avec ESP-IDF (licence de style BSD de ChaN, 1 clause) et les pilotes `sdmmc` / `sdspi` d'ESP-IDF (Apache-2.0).

## Code propre écrit d'après une norme

**Encodeur QR (phase 4, tâche 12)** : `src/apps/common/logic/qr_encoder.{h,cpp}` est écrit pour Kūbe, sans reprendre de code. Les tables (octets de correction et nombre de blocs par version et niveau), les polynômes BCH des zones de format et de version, les masques et les règles de pénalité sont des **données de la norme ISO/IEC 18004**. Il remplace pour Kūbe le générateur de LVGL (`LV_USE_QRCODE`, Nayuki, MIT), qui reste disponible mais n'est pas utilisé par la logique pure.

**Empreintes et signatures des mises à jour (2026-12-21)** : `src/services/updater/logic/sha.{h,cpp}` (SHA-256 et SHA-512, d'après **FIPS 180-4**) et `src/services/updater/logic/ed25519.{h,cpp}` (vérification Ed25519, d'après la **RFC 8032**) sont écrits pour Kūbe. L'arithmétique sur 2^255 − 19 suit la structure de **TweetNaCl** (Bernstein et al., **domaine public**) ; les constantes de la courbe sont recalculées depuis leur définition. Vecteurs de test : RFC 8032 § 7.1 et vecteurs produits par `cryptography`.

## Données

| Données | Licence | Usage |
|---|---|---|
| GeoNames (cities) | CC-BY 4.0 (attribution dans À propos) | liste des villes, localisation et horloge mondiale (phase 3, tâche 4) |
| Base des fuseaux IANA (tz) | domaine public | règles POSIX TZ |
| Open-Meteo | CC-BY 4.0 (attribution obligatoire dans À propos et dans l'app Météo) | prévisions météo (phase 3, tâche 14) |
| adsb.fi open data, https://adsb.fi | usage personnel non commercial, citer adsb.fi avec un lien vers https://adsb.fi | positions des avions de Capsule Radar (2026-12-31, `src/apps/radar/logic/adsb_feed.h` ; source affichée dans l'app) |
| adsb.lol, https://adsb.lol | ODbL 1.0 | positions des avions de Capsule Radar, en secours (source affichée dans l'app) |

## Références sans code

- **Gadgetbridge** (AGPL-3.0) : protocole Bangle.js lu dans son code et sa documentation pour connaître le format des messages ; **rien n'est copié**.
- Documentation Espruino (format `GB({...})`, `setTime`, `E.setTimeZone`).
- Spécifications Apple **ANCS** et **AMS**, et service Bluetooth SIG **CTS** (Current Time Service).

## Capsule Radar et ses dépendances (phase 6)

| Composant | Version | Licence | Usage |
|---|---|---|---|
| Capsule Radar (Quique Tortosa « socquique » et contributeurs), https://github.com/socquique/capsule-radar | commit `d3eea7d` | **PolyForm Noncommercial 1.0.0** (`LICENSES/PolyForm-Noncommercial-CapsuleRadar.txt`, Required Notice incluse) | app radar ADS-B, confinée dans `third_party/capsule_radar/` : copie conforme (`src/`, `tests/`, empreintes dans `MANIFEST.sha256`) et fichiers portés (`port/`, mention « Modifié pour Kube OS »). Contrôle : `tools/check_third_party.py` (pré-build). **Un firmware qui l'inclut est non commercial.** Détail : `third_party/capsule_radar/NOTICE.md` |
| ArduinoJson (Benoît Blanchon) | 7.4.3 | MIT | flux ADS-B et API des services du radar (même version que le reste de Kūbe) |
| TJpg_Decoder (Bodmer), avec tjpgd (ChaN) | 1.1.0 | FreeBSD (BSD-2-Clause) pour le code de Bodmer ; licence permissive de ChaN pour tjpgd (mention de copyright à garder) | photos d'avions (JPEG) du radar |
| PNGdec (Larry Bank, bitbank2) | 1.1.6 | Apache-2.0 | tuiles radar météo (PNG) du radar |
