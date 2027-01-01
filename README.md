<p align="center">
  <img src="docs/screenshots/kube_logo.png" alt="Kūbe" width="420">
</p>

<p align="center">
  <b>Kūbe OS: a smartwatch-style operating system for a round 466×466 AMOLED badge.</b><br>
  ESP32-S3 · LVGL 9 · 3 languages · 13 themes · about 65 apps · an original virtual pet · a platformer · a live
  aircraft radar
</p>

<p align="center">
  <a href="https://iyotee.github.io/kube-releases/"><b>Web installer</b></a> ·
  <a href="https://github.com/iyotee/kube-releases/releases/tag/v1.0.4"><b>Release 1.0.4</b></a> ·
  <a href="https://github.com/iyotee/kube-releases/releases/tag/compagnon-v1.0.5"><b>Android companion</b></a> ·
  <a href="https://iyotee.github.io/kube-releases/compagnon/"><b>Web companion (Bluetooth)</b></a> ·
  <a href="#printable-case"><b>Printable cases</b></a>
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#kūbe-ai">Kūbe AI</a> ·
  <a href="#themes-and-watch-faces">Themes</a> ·
  <a href="#system-ui-and-navigation">Navigation</a> ·
  <a href="#apps">Apps</a> ·
  <a href="#kūbelings">Kūbelings</a> ·
  <a href="#games">Games</a> ·
  <a href="#capsule-radar">Radar</a> ·
  <a href="#store-packs-and-updates">Store and updates</a> ·
  <a href="#connectivity">Connectivity</a> ·
  <a href="#install">Install</a> ·
  <a href="#printable-case">Cases</a> ·
  <a href="#project-status">Status</a> ·
  <a href="#licensing">Licensing</a>
</p>

<p align="center">
  <img src="docs/screenshots/hero_sakura_night.png" alt="Kūbe OS home screen, Sakura Night theme" width="400">
</p>

> **This repository holds the public releases of Kūbe OS**: the [web installer](https://iyotee.github.io/kube-releases/)
> (firmware and assets), the Android companion apps, the STL files of the printable cases and, as they are published,
> the signed firmware updates and Store packs that the badge downloads by itself. The source code of Kūbe OS is
> developed in a separate, private repository and is not published.

---

## Overview

**Kūbe OS** is an operating system written from scratch for the
**[Waveshare ESP32-S3-Touch-AMOLED-1.75](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-1.75)**: an
ESP32-S3 with a round 466×466 AMOLED display, touch, a motion sensor (IMU), a speaker, two microphones, a
microSD slot, a real-time clock and a power-management chip, in an aluminium case; two
[3D-printable cases](#printable-case), a square case and a round pendant (with screws or bayonet), are also
available. The
**[1.75C](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-1.75C)** variant is supported by a secondary
build (not offered by the web installer). Kūbe is meant to be worn **as a badge or as a pendant** on a lanyard, or
to stand on a desk.

It is designed like a real watch or phone OS:

- a **system UI** built for a round screen and one hand: home screen, watch faces, launchers, quick settings,
  notification center, tiles, round keyboard, dialogs, PIN lock and power menu;
- an **app model**: manifest, lifecycle, page stack, background services, one app in the foreground;
- **13 themes**, each with its palette, fonts, tile style, wallpaper, always-on watch face and system sounds:
  3 built in, 10 to download from the Store;
- **3 languages**: French (default), English and Indonesian, switchable live;
- **about 65 apps**: daily tools, the Waveshare factory apps rebuilt, sound and microphone apps, connected apps and
  10 original games, gathered in Tools, Network and Games hubs;
- the **Kūbelings**, a virtual pet and a small world to explore, with 100 % original creatures;
- **Kūbeling Adventure**, a side-scrolling platformer of 20 levels whose hero is your Kūbeling;
- **Capsule Radar**, a live ADS-B aircraft radar, integrated as a native app;
- a signed **Store** for themes and data packs (Kūbeling regions, platformer worlds), and signed **over-the-air
  updates** with automatic rollback;
- a **web installer** that runs in the browser, an **Android companion**, a **Bluetooth web companion**, and
  iPhone support with no app to install.

Every screenshot below is rendered by Kūbe's PC simulator in English, at the real 466×466 resolution. The
device's default language is French.

---

## Kūbe AI

**Kūbe AI** is a voice assistant played by one of the three starter Kūbelings: Splubby (Tide), Mossbit (Sap) or
Smoldi (Ember), each with its own voice and character. Hold the big button (or BOOT), speak, let go: the Kūbeling
listens, thinks, then answers out loud, with subtitles and its mouth following its voice.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/kube_ai_choose.png" width="190" alt="Kūbe AI: pick a companion"><br><sub>Pick a companion</sub></td>
    <td align="center"><img src="docs/screenshots/kube_ai_listening.png" width="190" alt="Kūbe AI listening"><br><sub>It listens</sub></td>
    <td align="center"><img src="docs/screenshots/kube_ai_talking.png" width="190" alt="Kūbe AI answering"><br><sub>It answers, with subtitles</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/translator.png" width="190" alt="Pocket translator"><br><sub>Pocket translator</sub></td>
    <td align="center"><img src="docs/screenshots/voice_notes.png" width="190" alt="Voice notes"><br><sub>Voice notes</sub></td>
    <td align="center"><img src="docs/screenshots/kube_ai_store.png" width="190" alt="Install from the Store"><br><sub>Install from the Store</sub></td>
  </tr>
</table>

- **It acts on the watch** (MCP tools): time and date, battery, known weather, your Kūbeling's state, timer,
  volume and brightness.
- **Conversation mode**, if you want it: after each answer, it listens again by itself, no need to press again.
- **Pocket translator**: a sentence said in one language is read back in the other (10 languages to pair).
  **Voice notes**: dictate, and the transcript becomes a note.
- **Install**: Kūbe AI, the Translator and Voice notes come as one free pack, **`apps.kube_ai`**, installed
  from the **Store** on the watch
  ([`pack-apps.kube_ai-v1.0.1`](https://github.com/iyotee/kube-releases/releases/tag/pack-apps.kube_ai-v1.0.1)).
  The pack needs **Kūbe OS 1.0.0** or later; an older badge shows *Kūbe OS too old* until it is updated. Without
  the pack, the three apps offer to open the Store. The code ships in the firmware; the pack only turns the apps
  on.
- **Two servers**, chosen in the app's settings:

  | | **Kūbe AI Cloud** (default) | **Kūbe AI local** ([`server/kube-ai/`](server/kube-ai/README.en.md)) |
  |---|---|---|
  | Price | free | free |
  | Setup | none | Docker on your PC: Whisper speech recognition, a local language model |
  | Before the first session | the watch asks for your consent | nothing |
  | What leaves your home | your voice and the conversation text | only the text of the replies, to the free EdgeTTS voice service |

- **Errors explained on screen**: no Wi-Fi, server unreachable, PC address to set, no answer, consent refused,
  server alert. The session reconnects by itself after a drop.
- **Memory**: the audio buffers (PSRAM) are given back when the app closes; Bluetooth pauses during a session to
  leave internal RAM to Wi-Fi.
- **Tested without the Internet**: a local fake server speaks the whole protocol (hello, listening, transcript,
  synthetic Opus voice reply, interruption, MCP tools). It drives the Python tests, the PC simulator (session,
  microphone, reply, interruption, reconnection, companions, Translator, Voice notes, errors) and the acceptance
  run on the board over local Wi-Fi.

---

## Themes and watch faces

Kūbe has **13 themes**: five classic watch styles, seven illustrated themes, and
**Kūbe Signature**, the brand theme. A theme bundles a palette, its fonts, a tile style, a wallpaper, an
always-on display (AOD) face and its system sounds, produced by Kūbe's own synth. It also dresses every menu:
the launcher, folders, settings, quick settings, notifications, keyboard, tiles and dialogs take its background,
shapes and typeface. Themes switch live, with a
long press on the home screen or in *Settings › Theme*, and accept a custom accent colour.

Three themes are built into the firmware: **Sakura Night** (the first-boot theme), **Neon Sport** and
**Meadow**. The other ten keep their code in the firmware, but their wallpaper, icons and fonts come as a
**theme pack** from the Store: *Download more*, the last card of the theme picker, opens it, and an installed
theme applies straight away.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/hero_sakura_night.png" width="190" alt="Sakura Night"><br><sub>Sakura Night (first boot)</sub></td>
    <td align="center"><img src="docs/screenshots/face_neon_sport.png" width="190" alt="Neon Sport"><br><sub>Neon Sport</sub></td>
    <td align="center"><img src="docs/screenshots/home_meadow.png" width="190" alt="Meadow"><br><sub>Meadow (light)</sub></td>
  </tr>
</table>

All 13 themes:

<p align="center">
  <img src="docs/screenshots/themes_home_screens.png" alt="Home screens of the 13 Kūbe OS themes" width="100%">
</p>

The five classic themes open on a full watch face with complications (steps, battery, calories, weather,
date…). The eight illustrated themes open on a home grid with the clock and shortcuts. Every theme has an
always-on face that redraws once a minute and shifts by a few pixels against AMOLED burn-in.

<p align="center">
  <img src="docs/screenshots/watch_faces.png" alt="Watch faces: Neon Sport, Classic Chrono, Minimal, Retro Pixel, Cosmos, and an always-on face" width="100%">
</p>

The always-on faces of the 13 themes:

<p align="center">
  <img src="docs/screenshots/aod_faces.png" alt="Always-on faces of the 13 themes" width="100%">
</p>

| Theme | Style | Launcher | Display font | Availability |
|---|---|---|---|---|
| Sakura Night (first boot) | neon outline tiles | home grid | Nunito | built in |
| Neon Sport | sport watch face | honeycomb | Oxanium | built in |
| Meadow (light) | glossy tiles | home grid | Baloo 2 | built in |
| Classic Chrono | analogue chronograph | curved list | Cormorant Garamond | Store |
| Minimal | thin digits | curved list | Inter | Store |
| Retro Pixel | pixel art | curved list | VT323 and pixel icons | Store |
| Cosmos | orbits | honeycomb | Exo 2 | Store |
| Twilight Garden | glossy tiles | home grid | Baloo 2 | Store |
| Neon Forest | neon bevel tiles | home grid | Oxanium | Store |
| Pixel Sakura | pixel tiles | home grid | VT323, clock in Press Start 2P | Store |
| Aurora | glass tiles | home grid | Manrope | Store |
| Frosted Glass (light) | glass tiles | home grid | Manrope | Store |
| Kūbe Signature | cube tiles | home grid | Montserrat | Store |

Light themes show a short note when chosen: on AMOLED, they use more power. The launcher follows the theme by
default; *Settings › Theme › Launcher style* can force the honeycomb or the curved list. If a theme pack is
missing (removed, or on a microSD card that is not inserted), Kūbe falls back to Sakura Night and comes back to
your choice as soon as the pack is there again.

---

## System UI and navigation

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/ui_launcher_honeycomb.png" width="190" alt="Honeycomb launcher"><br><sub>Honeycomb launcher</sub></td>
    <td align="center"><img src="docs/screenshots/ui_launcher_list.png" width="190" alt="Curved list launcher"><br><sub>Curved list launcher</sub></td>
    <td align="center"><img src="docs/screenshots/ui_home_grid.png" width="190" alt="App grid (Aurora)"><br><sub>App grid (Aurora)</sub></td>
    <td align="center"><img src="docs/screenshots/ui_theme_picker.png" width="190" alt="Theme picker"><br><sub>Theme picker</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/ui_quick_settings.png" width="190" alt="Quick settings"><br><sub>Quick settings</sub></td>
    <td align="center"><img src="docs/screenshots/ui_notifications.png" width="190" alt="Notification center"><br><sub>Notification center</sub></td>
    <td align="center"><img src="docs/screenshots/ui_notification_banner.png" width="190" alt="Notification banner"><br><sub>Notification banner</sub></td>
    <td align="center"><img src="docs/screenshots/ui_keyboard.png" width="190" alt="Round keyboard"><br><sub>Round keyboard</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/ui_lock.png" width="190" alt="PIN lock"><br><sub>PIN lock</sub></td>
    <td align="center"><img src="docs/screenshots/ui_power_menu.png" width="190" alt="Power menu"><br><sub>Power menu</sub></td>
    <td align="center"><img src="docs/screenshots/ui_dialog.png" width="190" alt="Number picker"><br><sub>Number picker</sub></td>
    <td align="center"><img src="docs/screenshots/ui_safe_mode.png" width="190" alt="Safe mode"><br><sub>Safe mode</sub></td>
  </tr>
</table>

### Tiles

Swipe left or right from home to reach the tiles.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/tile_activity.png" width="190" alt="Activity tile"><br><sub>Activity tile</sub></td>
    <td align="center"><img src="docs/screenshots/tile_battery.png" width="190" alt="Battery tile"><br><sub>Battery tile</sub></td>
    <td align="center"><img src="docs/screenshots/tile_music.png" width="190" alt="Music tile"><br><sub>Music tile</sub></td>
    <td align="center"><img src="docs/screenshots/tile_weather.png" width="190" alt="Weather tile"><br><sub>Weather tile</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/tile_radar.png" width="190" alt="Radar tile"><br><sub>Radar tile</sub></td>
    <td align="center"><img src="docs/screenshots/tile_kubeling.png" width="190" alt="Kūbeling tile"><br><sub>Kūbeling tile</sub></td>
  </tr>
</table>

| Gesture or button | Action |
|---|---|
| Swipe down from home | quick settings (Wi-Fi, airplane mode, silent, do not disturb, power saving, flip, brightness) |
| Swipe up from home | notification center |
| Swipe left or right from home | tiles (activity, music, weather, radar, Kūbeling…) and app pages |
| Long press on home | choose a theme and a watch face; *Download more* opens the Store |
| **Swipe from the left edge**, anywhere | back. Pages have **no visible back button**, and the gesture works even over dials, arcs and canvases |
| **PWR** short / long | screen on or off / power menu (power off, restart, eco mode, lock) |
| **BOOT** short / long (optional) | back / home |

- **Everything works by touch.** Some cases hide the BOOT button, so every BOOT action also exists on screen
  or on PWR, and a setting tells Kūbe whether BOOT is reachable.
- Launchers depend on the theme: honeycomb, curved list or home grid. The Tools, Network and Games hubs gather
  related apps on one page.
- Round keyboard with a magnifier, long-press accents and a symbols page (AZERTY in French, QWERTY otherwise),
  dialogs, toasts, PIN lock, night mode, eco mode.
- **Badge-first**: the screen wakes when the badge is picked up or on a double tap; step counting is tuned for
  a pendant; the screen orientation is configurable.
- **Reliability**: A/B firmware partitions with rollback after a failed self-test, **safe mode** after three
  failed boots, crash attribution to the app that caused it, watchdogs.

### Settings

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/settings_root.png" width="190" alt="Settings"><br><sub>Settings</sub></td>
    <td align="center"><img src="docs/screenshots/settings_display.png" width="190" alt="Display"><br><sub>Display</sub></td>
    <td align="center"><img src="docs/screenshots/settings_wake.png" width="190" alt="Wake options"><br><sub>Wake options</sub></td>
    <td align="center"><img src="docs/screenshots/settings_theme.png" width="190" alt="Theme"><br><sub>Theme</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/settings_accent.png" width="190" alt="Accent colour"><br><sub>Accent colour</sub></td>
    <td align="center"><img src="docs/screenshots/settings_complications.png" width="190" alt="Complications"><br><sub>Complications</sub></td>
    <td align="center"><img src="docs/screenshots/settings_sound.png" width="190" alt="Sound"><br><sub>Sound</sub></td>
    <td align="center"><img src="docs/screenshots/settings_battery.png" width="190" alt="Battery"><br><sub>Battery</sub></td>
  </tr>
</table>

**Getting started.** A new watch opens a short guided setup: language, a Kūbeling saying hello, whether the BOOT
button is reachable, gestures, how you wear it (badge, pendant or wrist), theme with a preview, Wi-Fi (network list
and password, or the Kube-Setup QR code), city and time, phone, and finally the egg of your first Kūbeling. Every
step can be skipped except the language; *Settings › System › See getting started again* runs it again without erasing
anything.

**Factory reset.** *Settings › System* returns the watch to a new state: Kūbelings, game records, steps, alarms,
notes, internal files, Wi-Fi networks, phones, PIN code, Store packs and settings. Music and photos on the microSD
stay. It lists what will be lost, asks for the PIN if there is one, then needs a 3-second hold; erasing happens at
restart and resumes by itself after a power cut.

### Languages and region

- **French** (default), **English** and **Indonesian**, switched live in *Settings*. No UI text is hard-coded,
  and the build fails on a missing translation or a string too long for its slot.
- Date and time formats, 12/24 h, first day of the week, metric or imperial units.
- IANA time zones and more than 42,000 places offline (GeoNames) for location, weather and the world clock; smaller
  villages are found online (Open-Meteo) when Wi-Fi is connected.
- Place and time zone estimated from the internet address on the first Wi-Fi connection; a city you picked yourself is
  never replaced, and the option can be turned off in *Settings › Location*.

---

## Apps

64 apps, grouped as in the launcher, plus three hubs (**Tools**, **Network** and **Games**) that gather them on
the home screen.

| Category | Apps |
|---|---|
| **Flagship** | Kūbelings · Capsule Radar |
| **Daily** | Clock (alarms, timers, stopwatch, world clock) · Calendar · Activity · Weather · Notes (with reminders) · Pomodoro · Breathe · Badge · Gallery · Video |
| **Tools** | Calculator (standard and scientific) · Converter · Counter · QR code · Dice · Draw · Files (internal memory and microSD) · Torch · Motion (level, horizon, sensors, marble) |
| **Sound** | Music · Radio · Recorder · Talking clock · Tuner · Spectrum · Sound meter · Metronome · Piano · Theremin · Sampler (with a step sequencer) · Tone generator · Ambient sounds · Voice changer · Morse · Sound share · Clap-clap · Sound timer · Intercom · Kūbeling parrot · Voice notes · Translator |
| **Connected** | Kūbe AI · Find my phone · Remote · Wi-Fi analyser · BLE scanner · Network tools |
| **Games** | Kūbeling Adventure · Orbit · Tilt maze · Spiral snake · Echo · Pairs · Meteors · Moles · Tic-tac-toe · Voice Jump |
| **System** | Settings · Store · System monitor · Diagnostics · Getting started |

### Daily and tools

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/clock_alarms.png" width="190" alt="Alarms"><br><sub>Alarms</sub></td>
    <td align="center"><img src="docs/screenshots/clock_stopwatch.png" width="190" alt="Stopwatch"><br><sub>Stopwatch</sub></td>
    <td align="center"><img src="docs/screenshots/clock_timers.png" width="190" alt="Timers"><br><sub>Timers</sub></td>
    <td align="center"><img src="docs/screenshots/clock_world.png" width="190" alt="World clock"><br><sub>World clock</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/calendar_month.png" width="190" alt="Calendar"><br><sub>Calendar</sub></td>
    <td align="center"><img src="docs/screenshots/activity_day.png" width="190" alt="Activity"><br><sub>Activity</sub></td>
    <td align="center"><img src="docs/screenshots/activity_month.png" width="190" alt="Last 30 days"><br><sub>Last 30 days</sub></td>
    <td align="center"><img src="docs/screenshots/weather_now.png" width="190" alt="Weather"><br><sub>Weather</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/weather_24h.png" width="190" alt="Next 24 hours"><br><sub>Next 24 hours</sub></td>
    <td align="center"><img src="docs/screenshots/weather_week.png" width="190" alt="7 days"><br><sub>7 days</sub></td>
    <td align="center"><img src="docs/screenshots/pomodoro.png" width="190" alt="Pomodoro"><br><sub>Pomodoro</sub></td>
    <td align="center"><img src="docs/screenshots/breathe.png" width="190" alt="Breathe"><br><sub>Breathe</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/calc_standard.png" width="190" alt="Calculator"><br><sub>Calculator</sub></td>
    <td align="center"><img src="docs/screenshots/calc_scientific.png" width="190" alt="Scientific mode"><br><sub>Scientific mode</sub></td>
    <td align="center"><img src="docs/screenshots/calc_history.png" width="190" alt="History"><br><sub>History</sub></td>
    <td align="center"><img src="docs/screenshots/converter.png" width="190" alt="Converter"><br><sub>Converter</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/dice.png" width="190" alt="Dice"><br><sub>Dice</sub></td>
    <td align="center"><img src="docs/screenshots/draw.png" width="190" alt="Draw"><br><sub>Draw</sub></td>
    <td align="center"><img src="docs/screenshots/motion_horizon.png" width="190" alt="Artificial horizon"><br><sub>Artificial horizon</sub></td>
    <td align="center"><img src="docs/screenshots/sysmon.png" width="190" alt="System monitor"><br><sub>System monitor</sub></td>
  </tr>
</table>

- **Weather** from [Open-Meteo](https://open-meteo.com) (no API key): now, 24 hours, 3 and 7 days, plus a tile.
- **Activity**: steps, distance, calories and active minutes from the IMU, with a daily goal.
- **Badge**: name, role, QR code and logo, usable as an always-on screen when Kūbe is worn as a badge.
- **Motion**: a spirit level, an artificial horizon, raw sensors and a marble game.

### Sound and microphone

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/tuner.png" width="190" alt="Tuner"><br><sub>Tuner</sub></td>
    <td align="center"><img src="docs/screenshots/tuner_guitar.png" width="190" alt="Guitar tuning"><br><sub>Guitar tuning</sub></td>
    <td align="center"><img src="docs/screenshots/spectrum.png" width="190" alt="Spectrum"><br><sub>Spectrum</sub></td>
    <td align="center"><img src="docs/screenshots/spectrum_waterfall.png" width="190" alt="Waterfall"><br><sub>Waterfall</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/piano.png" width="190" alt="Piano"><br><sub>Piano</sub></td>
    <td align="center"><img src="docs/screenshots/metronome.png" width="190" alt="Metronome"><br><sub>Metronome</sub></td>
    <td align="center"><img src="docs/screenshots/sound_meter.png" width="190" alt="Sound meter"><br><sub>Sound meter</sub></td>
    <td align="center"><img src="docs/screenshots/theremin.png" width="190" alt="Theremin"><br><sub>Theremin</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/morse.png" width="190" alt="Morse"><br><sub>Morse</sub></td>
    <td align="center"><img src="docs/screenshots/sampler.png" width="190" alt="Sampler"><br><sub>Sampler</sub></td>
    <td align="center"><img src="docs/screenshots/sequencer.png" width="190" alt="Step sequencer"><br><sub>Step sequencer</sub></td>
    <td align="center"><img src="docs/screenshots/tone_generator.png" width="190" alt="Tone generator"><br><sub>Tone generator</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/ambience.png" width="190" alt="Ambient sounds"><br><sub>Ambient sounds</sub></td>
    <td align="center"><img src="docs/screenshots/voice_changer.png" width="190" alt="Voice changer"><br><sub>Voice changer</sub></td>
    <td align="center"><img src="docs/screenshots/talking_clock.png" width="190" alt="Talking clock"><br><sub>Talking clock</sub></td>
    <td align="center"><img src="docs/screenshots/parrot.png" width="190" alt="Kūbeling parrot"><br><sub>Kūbeling parrot</sub></td>
  </tr>
</table>

The board has a speaker and two microphones. Kūbe drives them through one audio service: a 4-voice mixer, a
small synth for system sounds and Kūbeling cries, and shared microphone access with signal processing (FFT,
pitch detection, level metering).

- **Media**: Music (MP3 from the microSD card, or a remote for the phone's player), Internet radio, Recorder,
  Gallery, Video, Talking clock.
- **Analysis**: Tuner (chromatic, guitar, ukulele, violin; adjustable A4), Spectrum (bars or waterfall), Sound
  meter, Metronome with tap tempo and BPM detection, Morse (send, and decode from the microphone), Sound timer.
- **Playing**: a round Piano with several instruments, a Theremin played by tilting the badge, a Sampler with a
  step sequencer, a Tone generator, Ambient sounds, a Voice changer, and the Kūbeling parrot that repeats what
  it hears.
- **Sound share** sends short data as sound; **Clap-clap** reacts to claps; **Intercom** talks with a browser
  on the local network.

### Media

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/music_player.png" width="190" alt="Music"><br><sub>Music</sub></td>
    <td align="center"><img src="docs/screenshots/music_library.png" width="190" alt="Library"><br><sub>Library</sub></td>
    <td align="center"><img src="docs/screenshots/radio_player.png" width="190" alt="Internet radio"><br><sub>Internet radio</sub></td>
    <td align="center"><img src="docs/screenshots/radio_search.png" width="190" alt="Station search"><br><sub>Station search</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/recorder.png" width="190" alt="Recorder"><br><sub>Recorder</sub></td>
    <td align="center"><img src="docs/screenshots/recorder_list.png" width="190" alt="Recordings"><br><sub>Recordings</sub></td>
    <td align="center"><img src="docs/screenshots/gallery.png" width="190" alt="Gallery"><br><sub>Gallery</sub></td>
    <td align="center"><img src="docs/screenshots/video.png" width="190" alt="Video"><br><sub>Video</sub></td>
  </tr>
</table>

---

## Kūbelings

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/kub_home.png" width="190" alt="Your Kūbeling"><br><sub>Your Kūbeling</sub></td>
    <td align="center"><img src="docs/screenshots/kub_night.png" width="190" alt="Asleep at night"><br><sub>Asleep at night</sub></td>
    <td align="center"><img src="docs/screenshots/kub_legendary.png" width="190" alt="Coralord, legendary of the Reef"><br><sub>Coralord, legendary of the Reef</sub></td>
    <td align="center"><img src="docs/screenshots/kub_care.png" width="190" alt="Care"><br><sub>Care</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/kub_status.png" width="190" alt="Status and genes"><br><sub>Status and genes</sub></td>
    <td align="center"><img src="docs/screenshots/kub_training.png" width="190" alt="Training"><br><sub>Training</sub></td>
    <td align="center"><img src="docs/screenshots/kub_targets.png" width="190" alt="Tap the targets"><br><sub>Tap the targets</sub></td>
    <td align="center"><img src="docs/screenshots/kub_catch.png" width="190" alt="Catch the fruit"><br><sub>Catch the fruit</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/kub_bag.png" width="190" alt="Bag"><br><sub>Bag</sub></td>
    <td align="center"><img src="docs/screenshots/kub_eggs.png" width="190" alt="Eggs"><br><sub>Eggs</sub></td>
    <td align="center"><img src="docs/screenshots/kub_hatch.png" width="190" alt="Pick your egg"><br><sub>Pick your egg</sub></td>
    <td align="center"><img src="docs/screenshots/kub_evolution.png" width="190" alt="Evolution"><br><sub>Evolution</sub></td>
  </tr>
</table>

The **Kūbelings** are Kūbe's virtual pet: cube-shaped elemental spirits, a nod to the name *Kūbe*. Creatures,
names, moves, trainers, music and sprites are **100 % original**, made for Kūbe.

**Raising.**

- **Real-time care**: hunger, joy, energy, hygiene, weight and health keep running in the background, with a
  capped catch-up while the badge is off. Feed, bathe (rub the screen), heal, turn off the light.
- **Training** through motion mini-games: shake, tilt to parry, tap targets, catch fruit.
- Every Kūbeling is born with **unique genes**.
- **Walking**: real steps give experience, items and moves on the world board.
- **Evolution** is never automatic: you choose when.
- **Three endings**: a farewell that blesses the next egg, running away after long neglect, which curses it,
  or release.

**The world.**

- **39 species**: 12 lineages of 3 stages, plus 3 legendaries. The starters are Splubby (Tide), Mossbit (Sap)
  and Smoldi (Ember).
- **Six elements in a circle** (Tide, Echo, Ember, Frost, Sap, Prism): each beats the next two.
- **Three regions** (Reef, Forest, Volcano), with wild encounters that follow the time of day and the real
  weather from the Weather app, and eggs found by walking.
- **Turn-based battles**: 40 moves and 6 status effects. Deterministic: a battle is fixed by its seed and the
  players' actions.
- **Taming** is a rhythm game played to the creature's cry.
- **The league**: 16 original trainers, three regional champions and a grand champion, medals, and easy or
  hard mode.
- **Kūbédex**, a team of 6 and a box of 60, a logbook with an album of your companions and illustrated medals,
  and 5 original chiptune tracks.
- **Board-to-board battles and trades** between two Kūbe badges over ESP-NOW, with no router.
- **Everywhere in Kūbe**: a tile, a watch-face complication, a companion on the Retro Pixel face, and your
  Kūbeling on the phone's home screen through the Android companion. The whole game is part of the badge backup.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/kub_board_meadow.png" width="190" alt="World board (Meadow)"><br><sub>World board (Meadow)</sub></td>
    <td align="center"><img src="docs/screenshots/kub_board_cosmos.png" width="190" alt="World board (Cosmos)"><br><sub>World board (Cosmos)</sub></td>
    <td align="center"><img src="docs/screenshots/kub_board_forest.png" width="190" alt="World board (Neon Forest)"><br><sub>World board (Neon Forest)</sub></td>
    <td align="center"><img src="docs/screenshots/kub_map.png" width="190" alt="Region map"><br><sub>Region map</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/kub_battle.png" width="190" alt="Wild battle"><br><sub>Wild battle</sub></td>
    <td align="center"><img src="docs/screenshots/kub_taming.png" width="190" alt="Taming"><br><sub>Taming</sub></td>
    <td align="center"><img src="docs/screenshots/kub_battle_league.png" width="190" alt="League battle"><br><sub>League battle</sub></td>
    <td align="center"><img src="docs/screenshots/kub_league.png" width="190" alt="League"><br><sub>League</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/kub_champion.png" width="190" alt="Champion"><br><sub>Champion</sub></td>
    <td align="center"><img src="docs/screenshots/kub_dex.png" width="190" alt="Kūbédex"><br><sub>Kūbédex</sub></td>
    <td align="center"><img src="docs/screenshots/kub_team.png" width="190" alt="Team"><br><sub>Team</sub></td>
    <td align="center"><img src="docs/screenshots/kub_moves.png" width="190" alt="Moves"><br><sub>Moves</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/kub_logbook.png" width="190" alt="Logbook and medals"><br><sub>Logbook and medals</sub></td>
    <td align="center"><img src="docs/screenshots/kub_trade.png" width="190" alt="Board-to-board trade"><br><sub>Board-to-board trade</sub></td>
    <td align="center"><img src="docs/screenshots/kub_farewell.png" width="190" alt="Farewell"><br><sub>Farewell</sub></td>
    <td align="center"><img src="docs/screenshots/kub_packs.png" width="190" alt="More regions (packs)"><br><sub>More regions (packs)</sub></td>
  </tr>
</table>

**Region packs.** New regions (species, moves, trainers, medals) arrive from the Store as signed data packs,
without a firmware update, and join the game after a restart. Pack creatures keep stable identifiers, so a save
never breaks when a pack is removed: its creatures simply sleep until it comes back.

---

## Games

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/games_library.png" width="190" alt="Games library"><br><sub>Games library</sub></td>
    <td align="center"><img src="docs/screenshots/platformer_menu.png" width="190" alt="Kūbeling Adventure"><br><sub>Kūbeling Adventure</sub></td>
    <td align="center"><img src="docs/screenshots/platformer_level_map.png" width="190" alt="Level map"><br><sub>Level map</sub></td>
    <td align="center"><img src="docs/screenshots/platformer_peaks.png" width="190" alt="Peaks world"><br><sub>Peaks world</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/platformer_reef.png" width="190" alt="Reef world"><br><sub>Reef world</sub></td>
    <td align="center"><img src="docs/screenshots/platformer_forest.png" width="190" alt="Forest world"><br><sub>Forest world</sub></td>
    <td align="center"><img src="docs/screenshots/platformer_volcano.png" width="190" alt="Volcano world"><br><sub>Volcano world</sub></td>
    <td align="center"><img src="docs/screenshots/platformer_boss.png" width="190" alt="Boss"><br><sub>Boss</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/game_orbit.png" width="190" alt="Orbit"><br><sub>Orbit</sub></td>
    <td align="center"><img src="docs/screenshots/game_echo.png" width="190" alt="Echo"><br><sub>Echo</sub></td>
    <td align="center"><img src="docs/screenshots/game_meteors.png" width="190" alt="Meteors"><br><sub>Meteors</sub></td>
    <td align="center"><img src="docs/screenshots/game_moles.png" width="190" alt="Moles"><br><sub>Moles</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/game_pairs.png" width="190" alt="Pairs"><br><sub>Pairs</sub></td>
    <td align="center"><img src="docs/screenshots/game_spiral_snake.png" width="190" alt="Spiral snake"><br><sub>Spiral snake</sub></td>
    <td align="center"><img src="docs/screenshots/game_tilt_maze.png" width="190" alt="Tilt maze"><br><sub>Tilt maze</sub></td>
    <td align="center"><img src="docs/screenshots/game_voice_jump.png" width="190" alt="Voice Jump"><br><sub>Voice Jump</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/game_tictactoe.png" width="190" alt="Tic-tac-toe"><br><sub>Tic-tac-toe</sub></td>
  </tr>
</table>

Ten original games, designed for a round touch screen and the motion sensor (genres, not clones), gathered in the
**Games** library. The first time you play, each game explains its rules in three steps (*How to play*).

- **Kūbeling Adventure**: a side-scrolling platformer whose hero is your Kūbeling, played by touch or by tilt.
  - **4 worlds** (Reef, Forest, Volcano, Peaks) of 4 levels and a boss each: 20 levels, opened one after the
    other on a level map.
  - Springs, crumbling blocks, moving platforms, lifts, spitters and spiky creatures; three big shards to find
    in every level, and markers that save your spot after a fall.
  - Each world is a data pack: up to four more worlds can be added from the Store.
- **Orbit** (circular pong), **Tilt maze**, **Spiral snake**, **Echo** (sound and colour memory), **Pairs**,
  **Meteors**, **Moles** (reflexes), **Tic-tac-toe** against the computer (3 levels), and **Voice Jump**, a
  flying game steered by the pitch of your voice.

Games keep a record, and most offer several difficulty levels.

---

## Capsule Radar

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/radar_phosphor.png" width="190" alt="Phosphor scope"><br><sub>Phosphor scope</sub></td>
    <td align="center"><img src="docs/screenshots/radar_amber.png" width="190" alt="Amber scope"><br><sub>Amber scope</sub></td>
    <td align="center"><img src="docs/screenshots/radar_military.png" width="190" alt="Military scope"><br><sub>Military scope</sub></td>
    <td align="center"><img src="docs/screenshots/radar_orb.png" width="190" alt="Orb view"><br><sub>Orb view</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/radar_detail.png" width="190" alt="Aircraft details"><br><sub>Aircraft details</sub></td>
    <td align="center"><img src="docs/screenshots/radar_list.png" width="190" alt="Aircraft list"><br><sub>Aircraft list</sub></td>
    <td align="center"><img src="docs/screenshots/radar_stats.png" width="190" alt="Statistics"><br><sub>Statistics</sub></td>
    <td align="center"><img src="docs/screenshots/radar_clock.png" width="190" alt="Radar clock"><br><sub>Radar clock</sub></td>
  </tr>
</table>

[Capsule Radar](https://github.com/socquique/capsule-radar), by Quique Tortosa (socquique) and contributors, is
a live ADS-B aircraft radar. Kūbe reuses it under **its own licence, the PolyForm Noncommercial License 1.0.0**
(see [Licensing](#licensing)). Its interface is ported from LVGL 8 to LVGL 9 and plugged into Kūbe's services:
Wi-Fi, settings, audio alerts, sensors, and a page in the web companion. It has several scope styles (phosphor,
amber, military, orb), an aircraft list, details with photos, statistics and a weather overlay. It runs only
while its app is open. An optional radar standby, on USB power only, turns alerts (emergency, military,
proximity) into notifications. The radar is translated into Kūbe's three languages.

---

## Store, packs and updates

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/store_themes.png" width="190" alt="Store: themes"><br><sub>Store: themes</sub></td>
    <td align="center"><img src="docs/screenshots/store_theme_pack.png" width="190" alt="Theme pack"><br><sub>Theme pack</sub></td>
    <td align="center"><img src="docs/screenshots/update.png" width="190" alt="Firmware update"><br><sub>Firmware update</sub></td>
  </tr>
</table>

### Store and packs

A **pack** is signed data that adds content to the badge without changing its firmware. The **Store** app lists
the packs of a signed catalogue published in this repository and installs them over Wi-Fi.

- **Themes**: the ten downloadable themes. An installed theme applies straight away, and can be applied again or
  deleted from its page. With Kūbe OS 1.0.4, Retro Pixel is at version 1.0.3; Classic Chrono,
  Cosmos, Kūbe Signature and Pixel Sakura are at 1.0.2, and the five others at 1.0.1. If an older version is
  installed, its page offers *Update*.
- **Apps**: the **Kūbe AI** pack turns on Kūbe AI, the Translator and Voice notes (Kūbe OS 1.0.0 or later).
- **Kūbeling regions**: new species, moves, trainers and medals, available after a restart.
- **Platformer worlds** for Kūbeling Adventure, up to four more next to the base worlds.
- Packs contain **data only, never code**. Each pack is signed with Ed25519 and checked (signature and SHA-256)
  before it is installed.
- An interrupted download resumes where it stopped. The button on a pack's page says what is possible:
  *Install*, *Update*, *Up to date*, *Kūbe OS too old*, *microSD required* or *Not enough space*.
- Other ways in: copy `.kpack` files to the `kube/packs/` folder of the microSD card, then *Store › Import dropped
  files*; or send a pack from the Android companion over Bluetooth, or from the web companion.

### Over-the-air updates

*Settings › System › Updates*: **Check now**, **Auto check** (on by default, once a day) and the installation
mode, **Ask me** (default) or **At night, while charging**.

- The badge reads a **signed manifest** from this repository; the firmware and assets are attached to
  `firmware-v<version>` releases. No account and no token: everything is public, and the badge trusts only the
  signature.
- The manifest is signed with an **Ed25519** key that is kept offline. The badge checks the signature and the
  SHA-256 of every file, and refuses an older version.
- Before installing, the badge makes a backup. The new firmware goes to the inactive **A/B slot**; if it fails
  its self-test after the restart, the badge **rolls back** to the previous version by itself.
- Installation waits for at least 40 % of battery or USB power, and never happens during a call or while an app
  that must not be interrupted is open.
- Other routes: the *Update* page of the web companion, or the web installer **without erasing** the device.

---

## Connectivity

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/net_ping.png" width="190" alt="Ping"><br><sub>Ping</sub></td>
    <td align="center"><img src="docs/screenshots/find_phone.png" width="190" alt="Find my phone"><br><sub>Find my phone</sub></td>
    <td align="center"><img src="docs/screenshots/intercom.png" width="190" alt="Intercom"><br><sub>Intercom</sub></td>
  </tr>
</table>

- **Wi-Fi**, set up on the badge (round keyboard), by QR code, from the web companion or over Bluetooth. Several
  networks are remembered, each with its priority. Time is synchronised by **NTP** (or by the phone) and kept by
  the board's RTC.
- **Android**: **Kūbe Companion**, our own app (see [Install](#install)), speaks to the badge over Bluetooth
  LE, with no third-party app:
  - notifications, with a per-app filter (dismissing on one side dismisses on the other);
  - calls (answer or decline from the badge);
  - music remote, time and time zone;
  - find my watch and find my phone;
  - battery levels both ways;
  - your Kūbeling and today's steps on the phone's home screen;
  - the weather of the city you choose, sent to the badge;
  - a **Store** tab that sends packs to the badge.

  It also updates itself from this repository.
- **Web companion over Bluetooth**: the [Kūbe Companion web page](https://iyotee.github.io/kube-releases/compagnon/),
  published with the installer, offers the same link with no app to install, in Chrome or Edge (Android,
  Windows, macOS, Linux, ChromeOS) or in Bluefy on iPhone: battery, version, steps, Kūbeling, themes, weather,
  Find my watch and the Store, while the page is open.
- **iPhone**: notifications, calls, media control and time over Bluetooth (Apple ANCS and AMS, and the
  Bluetooth Current Time Service), with **no app to install**.
- **Remote**: the badge becomes a Bluetooth keyboard for slides and media.
- **Web companion** at `kube.local` on your local network (Safari included), protected by a token shown on the
  badge:
  - status, settings, theme, Wi-Fi, alarms, notes, badge, files (internal memory and microSD);
  - the Store, Find my watch, today's steps and your Kūbeling;
  - firmware update, backup and restore;
  - screenshots and logs;
  - a gallery, the intercom and a radar page.
- **Backup**: settings, Wi-Fi networks, alarms, notes, app data, your whole Kūbeling game and the list of
  installed packs, from the badge or the web companion. Wi-Fi passwords leave the badge only encrypted with a
  passphrase.
- **Kūbe AI**, the Translator and Voice notes: see [Kūbe AI](#kūbe-ai) (free Kūbe AI Cloud or
  Kūbe AI local on your PC).
- **Network tools**: Wi-Fi analyser with channel advice, BLE scanner, ping and DNS lookups.

---

## Install

### Kūbe OS 1.0.4

The [`v1.0.4`](https://github.com/iyotee/kube-releases/releases/tag/v1.0.4) release gathers the files of this
version, each also published under its own tag:

- **Firmware**: [`firmware-v1.0.4`](https://github.com/iyotee/kube-releases/releases/tag/firmware-v1.0.4)
  (`firmware.bin`, `assets.bin`), the over-the-air update. A 0.1.0 or 1.0.x badge finds it by itself in
  *Settings › System › Updates*; the web installer writes the same files.
- **Android apps**: [`compagnon-v1.0.5`](https://github.com/iyotee/kube-releases/releases/tag/compagnon-v1.0.5)
  (Kūbe Installer and Kūbe Companion 1.0.5, for Kūbe OS 1.0.4).
- **Store packs**: [`pack-apps.kube_ai-v1.0.1`](https://github.com/iyotee/kube-releases/releases/tag/pack-apps.kube_ai-v1.0.1)
  (Kūbe AI),
  [`pack-themes.retro_pixel-v1.0.3`](https://github.com/iyotee/kube-releases/releases/tag/pack-themes.retro_pixel-v1.0.3)
  (Retro Pixel 1.0.3), Classic Chrono, Cosmos, Kūbe Signature and Pixel Sakura under their
  `pack-themes.<id>-v1.0.2` tags, and the five other themes under `pack-themes.<id>-v1.0.1`. The badge's Store
  installs them by itself. Neon Forest and Pixel Sakura need Kūbe OS 1.0.4.

### Web installer

**Web installer: https://iyotee.github.io/kube-releases/**

What you need:

- a Waveshare **ESP32-S3-Touch-AMOLED-1.75** board with 16 MB of flash (the 1.75C is not supported by the
  installer);
- **Chrome or Edge on a computer**: the page talks to the board through Web Serial, which Firefox and Safari do
  not have;
- a **USB data cable** (some cables only charge);
- optional: a microSD card (FAT) for music, videos and some packs.

The page has four blocks:

1. **Kūbe OS firmware**: writes the bootloader, the partition table and the firmware. For a **first
   installation**, erase the device. For an **update**, do not erase: erasing deletes the settings and the
   Kūbelings (make a backup first).
2. **Assets and game packs**: writes the fonts, images and sounds. Install them after a first installation; this
   block touches neither the firmware, nor the settings, nor the Kūbelings.
3. **Kūbe Companion Android app**: a QR code to download Kūbe Installer to your phone.
4. **Packs**: the published Store packs, to download and copy to the `kube/packs/` folder of the microSD card
   (then *Store › Import dropped files* on the badge).

The page also lists the SHA-256 checksums of every file (`SHA256SUMS`) and the licences. Installing Kūbe OS
**replaces the board's factory firmware**. The board is usually detected as is; if not, try another cable or
port, or plug it in again while holding BOOT if your case gives access to it. After installation, the badge
starts on the Sakura Night home screen, in French: the language is in *Settings › Language & region*.

### Android companion

Two apps are published in this repository's [releases](https://github.com/iyotee/kube-releases/releases), under
tags `compagnon-v<version>` (latest:
[`compagnon-v1.0.5`](https://github.com/iyotee/kube-releases/releases/tag/compagnon-v1.0.5)). They are not on the
Play Store.

1. **Kūbe Installer** (`kube-installeur-<version>.apk`): install it first. It downloads Kūbe Companion from this
   repository, checks its SHA-256 hash and its signature, then installs it. Since 1.0.4 it also offers its own
   updates each time it is opened; an older installer has to be replaced once by hand.
2. **Kūbe Companion** (`kube-compagnon-<version>.apk`): the app that links the phone to the badge. It then
   offers its own updates from this repository, once a day at launch or on demand.

Kūbe Companion requires Android 8.0 or later. The latest version is described by
[`android/compagnon.json`](android/compagnon.json): version, download link, SHA-256, size, minimum Android
version, release notes in French, English and Indonesian, and the fingerprint of the signing certificate. The
apps read this file.

To check an APK by hand:

- file hash: `Get-FileHash .\kube-compagnon-<version>.apk -Algorithm SHA256` (Windows) or
  `sha256sum kube-compagnon-<version>.apk`, to compare with `sha256` in the manifest;
- certificate: `apksigner verify --print-certs kube-compagnon-<version>.apk`. The `certificate SHA-256 digest`
  line must equal `cert_sha256` in the manifest. The certificate never changes from one version to the next.

The companion sends your data only to the badge, over Bluetooth. It uses the Internet only to read this public
repository (updates, Store index and packs), and sends nothing.

To link the badge: *Settings › Bluetooth › Pair a phone* on the badge, then *Associate my watch* in Kūbe
Companion; choose **Kūbe** (the badge's Bluetooth name) and enter the 6-digit code shown by the badge.

### Release layout

Each family of files has its own tag prefix and its own manifest; none depends on the release marked *Latest*.

| Family | Releases | Manifest on `main` |
|---|---|---|
| Android apps | `compagnon-v<version>` | [`android/compagnon.json`](android/compagnon.json) |
| Firmware updates (over the air) | `firmware-v<version>` | `firmware/manifest.json`, signed |
| Store packs | `pack-<id>-v<version>` | `packs/index.json`, signed |
| Whole version (copies, read by no tool) | `v<version>` | none |

The web installer itself is served by GitHub Pages from this repository.

---

## Printable case

Two 3D-printable cases for the board, a square case and a round pendant, the pendant in three variants. They are
released under the **[Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/)** licence
(CC BY 4.0): print them, remix them and share them, also commercially, as long as you credit Kūbe. The renders
come from the 3D models, with the simulator's home screen on the display.

| Square case | Pendant with screws | Reinforced screw pendant | Bayonet pendant |
|---|---|---|---|
| <a href="docs/screenshots/case_front_hd.png"><img src="docs/screenshots/case_front.png" alt="Kūbe square case, front three-quarter view" width="260"></a> | <a href="docs/screenshots/pendant_screws_front_hd.png"><img src="docs/screenshots/pendant_screws_front.png" alt="Kūbe round pendant with screws on its cord, front three-quarter view" width="260"></a> | <a href="docs/screenshots/pendant_screws_reinforced_front_hd.png"><img src="docs/screenshots/pendant_screws_reinforced_front.png" alt="Kūbe reinforced round pendant with screws on its cord, front three-quarter view" width="260"></a> | <a href="docs/screenshots/pendant_front_hd.png"><img src="docs/screenshots/pendant_front.png" alt="Kūbe bayonet round pendant on its cord, front three-quarter view" width="260"></a> |
| 60 × 60 × 32.9 mm, to stand on a desk or wear as a badge; back closed with 4 screws. [Back view](docs/screenshots/case_back.png) | Ø 58 × 29.8 mm, worn around the neck; back closed with 4 screws, with its assembly video. [Back view](docs/screenshots/pendant_screws_back.png) | Ø 61.2 × 37.4 mm, worn around the neck; back closed with 4 screws into metal inserts, for a 104040 battery, with its [assembly video](https://youtu.be/JkDqLyDQFxU). [Back view](docs/screenshots/pendant_screws_reinforced_back.png) | Ø 55 × 30.1 mm, worn around the neck; twist-lock (bayonet) back, no screws. [Back view](docs/screenshots/pendant_back.png) |
| **Download: [`case/kube-case-square-to-print.stl`](case/kube-case-square-to-print.stl)** (0.6 MB) | **Download: [`case/kube-pendant-round-screws-to-print.stl`](case/kube-pendant-round-screws-to-print.stl)** (1.0 MB) | **Download: [`case/kube-pendant-round-screws-reinforced-to-print.stl`](case/kube-pendant-round-screws-reinforced-to-print.stl)** (1.1 MB) | **Download: [`case/kube-pendant-round-bayonet-to-print.stl`](case/kube-pendant-round-bayonet-to-print.stl)** (1.1 MB) |

Each file is a binary STL in millimetres that holds the 5 parts of its case, already laid out in their printing
orientation. Direct links:
<https://raw.githubusercontent.com/iyotee/kube-releases/main/case/kube-case-square-to-print.stl>,
<https://raw.githubusercontent.com/iyotee/kube-releases/main/case/kube-pendant-round-screws-to-print.stl>,
<https://raw.githubusercontent.com/iyotee/kube-releases/main/case/kube-pendant-round-screws-reinforced-to-print.stl> and
<https://raw.githubusercontent.com/iyotee/kube-releases/main/case/kube-pendant-round-bayonet-to-print.stl>. The
first names are still available: [`case/kube-case-to-print.stl`](case/kube-case-to-print.stl) for the square case
and [`case/kube-pendant-round-to-print.stl`](case/kube-pendant-round-to-print.stl) for the bayonet pendant. The
cord in the pendant renders is there for illustration; it is not part of the files.

### Square case

The BOOT and PWR keys are on one side, the USB-C port on the other, and the speaker grille on the back.

| Part | Size (mm) | Role |
|---|---|---|
| Shell | 60 × 60 × 30.5 | front and sides: display window, USB-C opening, windows for the 2 buttons, 4 screw bosses (1.7 mm pilot holes) |
| Back cover | 60 × 60 × 15.75 | back: speaker grille (7 slots), 7 grooves that carry the slots to the edges so the sound gets out even when the badge lies flat, 4 posts with counterbores for the screw heads |
| Tray | 54.9 × 54.9 × 4.55 | inner plate screwed under the board, between the board and the battery |
| Button × 2 | 12.6 × 10.4 × 7 | push buttons for the board's BOOT and PWR keys |

You also need:

- the Waveshare ESP32-S3-Touch-AMOLED-1.75 board;
- a **503450** LiPo battery (5 × 34 × 50 mm);
- a speaker in its own enclosure, up to 30.8 × 20.3 × 7.5 mm;
- **4 M2 × 20 screws** (head up to 3.8 mm across), which close the case from the back and cut their thread in
  the shell's pilot holes;
- **3 M2 × 6 screws**, which hold the tray on the board's 3 threaded standoffs.

Assembly, from the front to the back: shell, board, tray, battery, speaker, back cover.

1. Slide the two buttons into their windows from inside the shell.
2. Lay the board in the shell, display against the window.
3. Screw the tray onto the board with the 3 M2 × 6 screws.
4. Plug the battery and the speaker into the board; lay the battery on the tray and the speaker in the back
   cover, against the grille.
5. Close with the back cover and the 4 M2 × 20 screws from the back. Tighten gently: the thread is cut in the plastic.

### Round pendant

The BOOT and PWR keys are at the top, between the two pairs of cord holes; the USB-C port is at the bottom. It
holds a 503030 LiPo battery (104040 for the reinforced variant) and the same speaker as the square case. The
variants share the same front and the same cord holes; they differ in diameter, back and closure, and the
reinforced one adds metal inserts.

The cord: on each side of the buttons, two 2.6 × 2.1 mm holes, 4.8 mm apart, go through the wall. The cord goes
in through one hole and comes out of the next one; a knot holds it. Use a cord up to 1.5 mm thick (waxed cord,
rattail, thin lace) and a breakaway clasp, which opens if the cord gets pulled.

Worn around the neck, the pendant has its buttons at the top and its USB-C port at the bottom: set
*Settings › Display › Orientation* (in 90° steps) so that the interface stands upright.

#### Pendant with screws

<p align="center">
  <img src="docs/screenshots/pendant_assembly.gif" alt="Assembly of the round pendant with screws in 10 steps, from the microSD card to the cord" width="640">
  <br><a href="docs/screenshots/pendant_assembly.mp4">▶ Full video</a> (1 min 13 s)
</p>

The back cover fits into the shell and is held by 4 countersunk screws, sunk into the back;
foam tape holds the speaker on the battery. The thicker wall (4.2 mm) carries the screw bosses.

| Part | Size (mm) | Role |
|---|---|---|
| Shell | Ø 58 × 23.4 | front and side: display window, USB-C opening, windows for the 2 buttons, 2 pairs of cord holes, 4 screw bosses (1.7 mm pilot holes) |
| Back cover | Ø 58 × 16.15 | cup that fits into the shell: speaker grille (7 slots), 4 counterbored holes for the screw heads |
| Tray | 48.9 × 47.7 × 5.1 | inner plate screwed under the board; the battery sits on it |
| Button × 2 | 8.6 × 6 × 5.3 | push buttons for the board's BOOT and PWR keys |

You also need:

- the Waveshare ESP32-S3-Touch-AMOLED-1.75 board;
- a **503030** LiPo battery (5 × 30 × 30 mm);
- a speaker in its own enclosure, up to 30.8 × 20.3 × 7.5 mm;
- **3 M2 × 4 countersunk screws**, which hold the board on the tray;
- **4 M2 × 8 countersunk screws**, which close the back cover and cut their thread in the shell's pilot holes;
- double-sided **foam tape** (about 22 × 14 mm) and two thin strips of tape;
- the cord and its clasp.

Assembly, from the front to the back: shell, board, tray, battery, speaker, back cover. The steps follow the
video.

1. If you use a microSD card, insert it first: its slot is closed off later.
2. Lay the shell screen side down and drop the two buttons into their windows, pushed outward.
3. Screw the board to the tray with the 3 M2 × 4 screws, gently, until the heads are flush.
4. Lower the board into the shell while holding both buttons outward; line up the USB-C port and the tray's tab.
5. Plug in the battery and lay it on the tray. Both sockets on the board take the same plug and may be swapped:
   check the board's marking, plus and minus, before you connect it.
6. Put the foam tape on the battery and the speaker on top, sounding side toward the back; plug it into the other
   socket.
7. Tape the speaker's ends with the two thin strips, clear of the sounding side.
8. Put the back cover on, with both leads tucked in beside the speaker. If it doesn't sit flat, look for a trapped
   wire.
9. Drive the 4 M2 × 8 screws a little at a time, crosswise, until the heads are flush.
10. Tie on the cord: in through one small hole and out of the one beside it, on each side, with a breakaway clasp.

Have someone qualified check the battery wiring before you wear the pendant.

#### Reinforced screw pendant

<p align="center">
  <a href="https://youtu.be/JkDqLyDQFxU"><img src="docs/screenshots/pendant_screws_reinforced_video.jpg" alt="Assembly video of the reinforced round pendant with screws, in 11 steps" width="640"></a>
  <br><a href="https://youtu.be/JkDqLyDQFxU">▶ Assembly video on YouTube</a> (2 min 38 s)
</p>

The latest and most robust variant: a thicker wall and back, four threaded **metal inserts** in the wall for the closing
screws, and a **104040** LiPo battery. Same front, keys and cord holes as the pendant with screws.

| Part | Size (mm) | Role |
|---|---|---|
| Shell | Ø 61.2 × 29.2 | front and side: display window, USB-C opening, windows for the 2 buttons, 2 pairs of cord holes, 4 metal inserts |
| Back cover | Ø 61.2 × 21.8 | cup that fits into the shell: speaker grille, 4 holes for the closing screws |
| Tray | 48.9 × 47.7 × 7.2 | inner plate screwed under the board; thicker than on the pendant with screws |
| Button × 2 | 8.6 × 6 × 6.9 | push buttons for the board's BOOT and PWR keys |

You also need:

- the Waveshare ESP32-S3-Touch-AMOLED-1.75 board;
- a **104040** LiPo battery;
- a speaker in its own enclosure, up to 30.8 × 20.3 × 7.5 mm;
- **4 M2 × 4 heat-set inserts** (3.6 mm across), melted in with a soldering iron;
- **3 M2 × 4 socket head screws**, which hold the board on the tray;
- **4 M2 × 6 socket head screws**, which close the back cover and screw into the inserts;
- a 1.5 mm hex key for these screws;
- double-sided **foam tape**, about 0.5 mm thick (22 × 14 mm), and two thin strips of tape (16 × 4 mm);
- **2 cords**, 0.8 to 1.2 mm thick since they go through the holes doubled, and a breakaway clasp.

Assembly, in the order of the video:

1. Lay the empty shell screen side down. Melt in the 4 inserts with a soldering iron (about 240 °C for PETG): let
   each one sink slowly, straight up and down, without turning it. Stop just below the rim, scrape off any raised
   plastic and let it cool.
2. If you use a microSD card, insert it now: its slot is closed off later.
3. Lower the two buttons into the shell, then push them outward into their windows.
4. Lay the tray on the board, with the 3 standoffs in their cups, and drive the 3 M2 × 4 screws gently, until the
   heads sink fully into the tray.
5. Lower the board into the shell while holding both buttons outward; line up the USB-C port with its opening and
   the tray's tab with its channel.
6. Stick the speaker to the battery with the foam tape, both leads on the same side. Never use a swollen or dented
   battery.
7. Set them in the back cover, speaker toward the grille and leads in the two notches; press until the tape strips
   hold.
8. Plug the battery into **BAT**, the socket nearest the USB-C port, with the red lead on the board's **+**, on the
   side of the middle standoff; plug the speaker into **SPK**, the socket nearest the buttons. Both sockets take
   the same plug: check the marking before you connect anything.
9. Fold the leads into the notches and close the back, pressing lightly: the rim must close all round **with no
   screws in**. If it doesn't, stop and find out why. Never pull it down with the screws: that can crush the
   battery.
10. Start the 4 M2 × 6 screws by hand in the inserts, then turn them in crosswise and stop once the heads touch.
11. On each side, push the loop of a cord through both holes, pull its ends through the loop and tighten. Join the
    two cords only with the breakaway clasp, then pull on it: the pendant must come completely free.

Take the pendant off to charge it, and keep it dry. It is not for children, and not for sleep or for work near
machinery. Have someone qualified check the battery wiring before you wear it.

#### Bayonet pendant

The back cover locks with a turn of about 30° (bayonet), without screws; a cable tie holds the battery and the
speaker.

| Part | Size (mm) | Role |
|---|---|---|
| Shell | Ø 55 × 23.4 | front and side: display window, USB-C opening, windows for the 2 buttons, 2 pairs of cord holes, 3 L-shaped bayonet slots |
| Back cover | Ø 52.6 × 16.45 | back: knurled rim for grip, speaker grille (2 rows of 7 slots), 3 bayonet lugs with their detents, slots for the cable tie |
| Tray | 48.9 × 47.7 × 5.1 | inner plate screwed under the board; with the shell, its edges form the cord tunnel behind each pair of holes |
| Button × 2 | 8.6 × 6 × 3.8 | push buttons for the board's BOOT and PWR keys |

You also need:

- the Waveshare ESP32-S3-Touch-AMOLED-1.75 board;
- a **503030** LiPo battery (5 × 30 × 30 mm);
- a speaker in its own enclosure, up to 30.8 × 20.3 × 7.5 mm;
- **3 M2 × 4 countersunk screws** (head up to 3.8 mm across), which hold the tray on the board's 3 threaded
  standoffs;
- a nylon **cable tie**, up to 4.6 mm wide, which holds the battery and the speaker against the back cover;
- the cord and its clasp.

Assembly, from the front to the back: shell, board, tray, battery, speaker, back cover. Steps 1 to 5 of the video
apply as well.

1. Slide the two buttons into their windows from inside the shell.
2. If you use a microSD card, insert it now: the tray covers the slot afterwards. Screw the tray under the board
   with the 3 M2 × 4 screws, gently, until the heads are flush.
3. Lay the board in the shell, display against the window and USB-C port facing its opening.
4. Plug the battery and the speaker into the board. In the back cover, lay the speaker against the grille and
   the battery on top, then strap them with the cable tie through the back cover's slots.
5. Thread the cord through both pairs of holes; it is easier before closing.
6. Close: line the back cover's lugs up with the slot entries, push it in, then turn it about 30° until it
   clicks.

### Printing the cases

- **Material**: PETG. PLA is fine for a test print, but it softens around 55 °C (a car in the sun, for example).
- **Orientation**: keep the one in the file: the shell on its front, the back cover on its outer face, the tray
  flat, the buttons as laid out.
- **Supports**: none. The overhangs are short bridges: up to 10 mm on the square case (top of the button
  windows; 7 mm for the USB-C opening), up to 4 mm on the pendants with screws and 2.5 mm on the bayonet pendant
  (cord holes, button windows, USB-C opening, grille, bayonet slots). Only the rounded front edge of the pendants
  overhangs over its first layers: it prints without supports, slightly less crisp.
- **Settings**: 0.2 mm layers, 3 perimeters, 20 to 30 % infill.
- **Front**: it is printed against the build plate, which gives it its finish: smooth on a smooth plate, grained
  on a textured one.
- **Bayonet**: it leaves 0.2 mm of radial play. Print the shell and the back cover first and try the closure
  empty: if it binds, sand the lugs slightly; if it is loose, lower the slicer's horizontal expansion
  compensation.

All cases give access to BOOT, so *Settings › System › BOOT button reachable* can stay on.

---

## Project status

Kūbe OS **1.0.4** is the current release, following the first stable one (1.0.0); it is installed from the web installer and then updated over the air. Development goes phase by
phase, and each phase is checked on the real board. Every feature described on this page is written; the last
steps are measurements on the board.

- **Tested on a PC**: logic without hardware dependencies is unit-tested on the PC (more than 3,200 test cases,
  plus more than 1,500 tests of the build and release tools). A headless simulator renders every screen in the
  three languages, and every system screen in the 13 themes, with automatic layout checks (overlaps, text cut
  off, contrast, touch targets, round edge); the screenshots on this page come from it.
- **Checked on the board**: the system UI and navigation; the themes, watch faces and always-on mode; settings;
  the daily apps and tools; Kūbeling care, the world, encounters, eggs and the league; storage and the microSD
  card; Wi-Fi, network time, and Wi-Fi, Bluetooth and HTTPS running together; Internet radio; video and most
  sound apps; Capsule Radar (aircraft, weather, rain and clouds); the launcher, lists and app openings of every
  theme, at 58 frames per second or more on average.
- **Being measured or tuned**: battery life, 48-hour endurance and clock drift; smoothness inside the
  games; board-to-board battles while Wi-Fi is connected (they work with Wi-Fi off);
  Morse decoding and voice-pitch detection from the microphones.
- **Signed updates**: the update signing key is in place, so the badge accepts signed firmware updates and
  Store packs.
- **Indonesian**: the translation is complete and awaits a review by a native speaker.

---

## Hardware

**Board**: Waveshare **ESP32-S3-Touch-AMOLED-1.75**, with the **1.75C** as a secondary target. The board
model is fixed at build time, never guessed from the flash size.

| Part | Details |
|---|---|
| SoC | ESP32-S3R8, dual core at 240 MHz, 8 MB octal PSRAM, 16 MB flash |
| Display | 466×466 round AMOLED, CO5300 over QSPI at 80 MHz, tearing-effect sync |
| Touch | CST9217, 99 Hz, 0.7 ms latency (measured) |
| Power | AXP2101 power-management chip (battery, PWR key) |
| Motion | QMI8658 accelerometer and gyroscope |
| Audio | ES8311 codec, NS4150B amplifier and speaker; ES7210 with 2 microphones |
| Clock | PCF85063 real-time clock |
| I/O expander | TCA9554 (PWR key, interrupts) |
| Storage | microSD (1.75), FAT mounted at `/sd` |
| Buttons | PWR, BOOT (may be hidden by the case; reachable with the [printable cases](#printable-case)) |
| Not present | vibration motor, heart-rate sensor |

### Software architecture

```
Apps         Settings, Clock, Kūbelings, Radar, sound and microphone apps, games…
System UI    home, watch faces, launchers, quick settings, notifications, tiles,
             round keyboard, dialogs, lock screen, power menu
Services     power, time, battery, activity, motion, alarms, notifications, location, weather,
             audio (mixer and synth), Wi-Fi, Bluetooth, web companion, updates, packs
Core         event bus, app manager, settings, i18n, themes, assets
HAL          CO5300, CST9217, QMI8658, AXP2101, ES8311/ES7210, PCF85063, TCA9554, microSD, buttons
```

- **Built on** ESP-IDF 5.5 and arduino-esp32 3.3 (pioarduino), LVGL 9.5 and FreeRTOS.
- **One task owns the UI** on core 1. Network, Bluetooth, audio and sensors run on core 0 and talk to it
  through a message queue.
- **Display**: a custom CO5300 driver with DMA. A full-screen canvas mode serves the games, the radar and the
  visualisers.
- **Memory**: UI objects and large buffers live in PSRAM; only one app is in the foreground and it is destroyed
  when closed.
- **Flash**: A/B firmware partitions, a separate assets partition (fonts, wallpapers, sprites, sounds), a
  LittleFS storage partition and a crash-dump partition.

---

## Licensing

### Kūbe OS

- The code of Kūbe OS is released under the **MIT License** (Copyright (c) 2026 iyotee). Its source code is not
  published at this time.
- The Kūbelings (creatures, names, moves, trainers, music, sprites) are original works made for Kūbe.
- The printable cases ([`case/kube-case-square-to-print.stl`](case/kube-case-square-to-print.stl), also published
  as [`case/kube-case-to-print.stl`](case/kube-case-to-print.stl);
  [`case/kube-pendant-round-screws-to-print.stl`](case/kube-pendant-round-screws-to-print.stl);
  [`case/kube-pendant-round-screws-reinforced-to-print.stl`](case/kube-pendant-round-screws-reinforced-to-print.stl);
  [`case/kube-pendant-round-bayonet-to-print.stl`](case/kube-pendant-round-bayonet-to-print.stl), also published
  as [`case/kube-pendant-round-to-print.stl`](case/kube-pendant-round-to-print.stl)) are released under
  **CC BY 4.0** (<https://creativecommons.org/licenses/by/4.0/>), © 2026 iyotee.
- The headings of the web installer use the Kūbe brand font: all rights reserved, © 2026 iyotee. It is not
  released under an open licence.

### Capsule Radar: noncommercial use only

Capsule Radar is reused under the **PolyForm Noncommercial License 1.0.0**
(<https://polyformproject.org/licenses/noncommercial/1.0.0>), with this notice:

> Required Notice: Copyright (c) 2026 Quique Tortosa (socquique) and the Capsule Radar contributors (https://github.com/socquique/capsule-radar)

**The Kūbe OS firmware image includes Capsule Radar, so the firmware image may be used for noncommercial
purposes only.** The notice is also shown on the badge in *Settings › About*.

### arduino-esp32 (LGPL-2.1)

The firmware is statically linked with **arduino-esp32** 3.3.13, whose core and libraries are licensed under the
**GNU Lesser General Public License v2.1**.

- To let you relink the firmware with a modified version of arduino-esp32, each firmware version published by
  the web installer comes with a **relink kit**, `lgpl/kube-os-<version>-relink.zip`, linked from the
  *Licences* section of the installer page.
- The kit holds:
  - the application's object files and the non-LGPL libraries;
  - the exact link arguments;
  - the ESP-IDF configuration;
  - the list of the pinned toolchain packages, with their SHA-256 hashes.
- The full LGPL-2.1 text and a `NOTICE.txt` are published with the installer.

### Third-party components

| Component | Licence |
|---|---|
| ESP-IDF (including NimBLE, mbedTLS, FatFs, Wi-Fi and HTTP components), `mdns`, `network_provisioning`, `esp-dsp` | Apache-2.0 (lwIP: BSD-3-Clause; FatFs: ChaN's BSD-style licence) |
| arduino-esp32 | LGPL-2.1 |
| LVGL 9.5.0 | MIT |
| TJpgDec (in LVGL) | ChaN's free licence |
| LodePNG (in LVGL) | zlib |
| XPowersLib, ArduinoJson | MIT |
| libopus 1.5.2 (Kūbe AI voice codec) | BSD-3-Clause |
| ggwave (sound share) | MIT |
| minimp3 (MP3 decoding) | CC0 1.0 |
| TJpg_Decoder (Capsule Radar) | BSD-2-Clause |
| PNGdec (Capsule Radar) | Apache-2.0 |
| Fonts: Montserrat, Oxanium, Cormorant Garamond, Inter, VT323, Press Start 2P, Exo 2, Nunito, Baloo 2, Manrope | SIL Open Font License 1.1 |
| Icons: Tabler Icons, pixelarticons | MIT |
| City data: GeoNames | CC BY 4.0 |
| Weather data: [Open-Meteo.com](https://open-meteo.com) | CC BY 4.0 |
| Time zones: IANA tz database | public domain |
| ESP Web Tools 10.5.2 (web installer page only, not in the firmware) | Apache-2.0 |

Pin assignments and register values for the display, audio codecs, touch and IMU were taken as hardware facts
from the Waveshare examples (Apache-2.0) and SensorLib (MIT). The drivers are rewritten, with no code copied.

---

## Acknowledgements

- [Waveshare](https://github.com/waveshareteam/ESP32-S3-Touch-AMOLED-1.75) for the board, its schematics and
  examples.
- [Capsule Radar](https://github.com/socquique/capsule-radar) for the radar app and its hardware notes, one of
  which led to finding the real audio clock pin.
- [LVGL](https://lvgl.io), [pioarduino](https://github.com/pioarduino/platform-espressif32),
  [XPowersLib](https://github.com/lewisxhe/XPowersLib), [Open-Meteo](https://open-meteo.com) and
  [GeoNames](https://www.geonames.org).

---

<sub>*Français* : publications officielles de Kūbe OS. Installez d'abord **Kūbe Installeur** : il télécharge Kūbe
Compagnon depuis ce dépôt, vérifie son empreinte SHA-256 et sa signature, puis l'installe. Installateur web de
Kūbe OS, dans Chrome ou Edge sur un ordinateur : https://iyotee.github.io/kube-releases/<br>
*Bahasa Indonesia*: rilis resmi Kūbe OS. Pasang **Kūbe Pemasang** terlebih dahulu: aplikasi ini mengunduh Kūbe
Pendamping dari repositori ini, memeriksa SHA-256 dan tanda tangannya, lalu memasangnya. Pemasang web Kūbe OS,
di Chrome atau Edge pada komputer: https://iyotee.github.io/kube-releases/</sub>
