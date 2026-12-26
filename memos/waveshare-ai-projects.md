# 100 AI projects on Waveshare ESP32 touch screens: research memo

*Dec 26, 2026. What people are making with AI on Waveshare's ESP32 touch-screen boards, from GitHub, YouTube, X and the web. Star counts and commit counts are from this week.*

**The short version:** people use these boards for two things. They build small objects with AI coding agents, and they build small bodies for AI, such as a voice puck or a pager for Claude Code. Of the 100 projects here, 77 show evidence that AI helped make them, 57 use or track AI when they run, and 34 do both.

## What stands out

1. **Claude is the most visible builder.** It appears in 70 of the 77 projects with evidence of AI help. Part of that is how I looked: Claude Code signs its commits by default, and many other tools leave no trace.
2. **A screen for your coding agent is now its own kind of object.** Nineteen projects show usage limits, raise an alert when an agent is stuck, or let you approve a step by tapping.
3. **Voice companions are the biggest group, with 24.** Meta, OpenAI and XiaoZhi publish code that runs on these boards. Individuals have made companions that speak Ukrainian, Tamil, Telugu, Hebrew, Swedish and French.
4. **Some makers are not programmers.** One built a [campervan monitor](https://github.com/paulastle/Campervan-esphome-build), another a [whole-house music controller](https://github.com/AllGood65/P4-LMS). A 10-year-old built a [Christmas countdown](https://github.com/littlevibecoders/esp32-christmas-countdown) by describing it out loud.
5. **AI now does work that used to need a specialist.** Examples are [Duke Nukem 3D on a microcontroller](https://github.com/raoulh/esp_duke), a [Macintosh Plus emulator](https://github.com/epatel/esp32_mac) and a [watch with its own drivers and UI library](https://github.com/PopaSpinka/HaloWatch).

## Which board people pick

| Board | Projects here | Mostly used for |
|---|---|---|
| Touch AMOLED 1.75 and 1.75C (round) | 21 | Voice companions, radar, watches, pets |
| Touch AMOLED 1.8 | 14 | Voice assistants, handheld games |
| ESP32-P4 touch boards (3.4 to 10.1 inch) | 10 | Wall panels, dashboards, emulators |
| Touch AMOLED 2.16 (square) | 9 | Coding-agent displays |
| Touch LCD 3.49 (long bar) | 8 | Desk bars, translators, a head-up display |
| Touch AMOLED 2.06 (watch) | 6 | Watches and wrist recorders |
| Touch LCD 4.3 and 4.3B | 6 | Dashboards and boat displays |

A project that supports two boards counts for both. For a first build I would take the round AMOLED 1.75C for something you talk to, and the AMOLED 2.16 for a desk display.

## How to read the list

- **Built with** means the author says so, or an AI tool co-signed commits. "Claude 9/40 commits" means 9 of the latest 40 commits carry Claude's signature. The real share may be higher, since the signature can be turned off.
- **In use** means AI is part of what the device does or shows.
- **Board** names drop "ESP32-S3-Touch". C6 and P4 mark the boards that use those chips.
- Each group is sorted by GitHub stars (★, shown from 10 up).

## Desk displays for coding agents (19)

| # | Project | Board | What it does | AI |
|---|---|---|---|---|
| 1 | [Clawdmeter](https://github.com/HermannBjorgvin/Clawdmeter) ★2,445 | AMOLED 2.16 | Desk meter for Claude Code usage limits. The most-starred single-purpose build on this list. | **Built with:** Claude 9/40 commits · **In use:** Shows Claude Code usage |
| 2 | [agents-deck](https://github.com/brushknight/agents-deck) ★497 | LCD 2.1, 2.8C, 4 | Mission control for running agents. On the round screens you turn a ring of agents with a finger. | **In use:** Tracks Claude Code, Codex |
| 3 | [claude-desktop-buddy-esp32](https://github.com/vthinkxie/claude-desktop-buddy-esp32) ★300 | AMOLED 1.75C, 1.8, C6 AMOLED 2.16 | Port of Anthropic's desktop buddy, a small character that sits next to your computer. | **Built with:** Claude 15/40 commits · **In use:** Linked to Claude Desktop |
| 4 | [deskhub](https://github.com/zacharyinserra/deskhub) ★256 | LCD 4.3B | Clock, calendar, PC load, music and Claude Code usage, plus a grid of buttons that run things on the PC. | **In use:** Shows Claude Code usage |
| 5 | [VibePulse](https://github.com/niclasvestlund-YT/vibepulse) ★226 | AMOLED 2.16 | Quotas, live agent activity and a "needs you" alert you can answer from the screen. | **Built with:** Claude 4/40 commits · **In use:** Tracks Claude Code, Codex |
| 6 | [ClawPal](https://github.com/Kaayoos/ClawPal) ★132 | LCD 4.3B, 7 | Animated pixel crab with PC stats, a volume mixer, weather, a timer and AI usage. | **In use:** Shows Claude Code, Codex usage |
| 7 | [Agent Buddy](https://github.com/DanWahlin/agent-buddy) ★79 | AMOLED 1.75, 2.06 | Animated character that reacts to what your coding agents are doing. | **Built with:** Copilot 25/40 commits · **In use:** Tracks Copilot, Claude Code, Codex and others |
| 8 | [codex-micro-waveshare](https://github.com/Douiuiuiz/codex-micro-waveshare) ★19 | AMOLED 1.75C | Wireless Codex Micro-compatible controller and usage dashboard. | **In use:** Controls Codex |
| 9 | [claudeq](https://github.com/Positronico/claudeq) ★17 | LCD 3.49 | When Claude asks a question, the options appear on the bar screen and you tap one. | **In use:** Answers Claude Code |
| 10 | [QuotaFrame](https://github.com/eMUQI/QuotaFrame) ★14 | AMOLED 2.16 | Usage percentages and reset countdowns for two AI services, sent over Bluetooth. | **In use:** Shows Codex, Claude, Gemini |
| 11 | [Claudigotchi](https://github.com/jsprpalm/claudigotchi) ★13 | C6 LCD 1.47 | A Tamagotchi that feeds on your Claude Code usage and starves when you stop. | **In use:** Reacts to Claude Code |
| 12 | [MCPWatch](https://github.com/suleymangunel/MCPWatch) | AMOLED 2.06 | A smartwatch that is itself an MCP server. Agents ask permission on your wrist. | **Built with:** Claude 23/40 commits · **In use:** Claude Code, Claude Desktop, Codex |
| 13 | [Agent Zoo](https://github.com/anketdhulekar/agent-zoo) | AMOLED 2.16 | Each agent is an animal in costume. Tap one to jump to it on the Mac. | **In use:** Tracks Claude Code, Codex, Grok |
| 14 | [herdr-pager](https://github.com/MaverickHQ/herdr-pager) | LCD 3.49 | A 1990s-style pager. It beeps when an agent needs approval, with real buttons for yes and no. | **Built with:** Claude 7/8 commits · **In use:** Tracks agents in herdr |
| 15 | [claude-deck](https://github.com/killianvog/claude-deck) | LCD 4 | Each agent is a pixel robot. The card turns orange when one is waiting. | **Built with:** Claude Code (11/11 commits) · **In use:** Tracks Claude Code |
| 16 | [claude-remote](https://github.com/rxShri99/claude-remote) | LCD 1.46 | Battery-powered remote: talk to Claude from across the room and read replies. | **Built with:** Claude (18/18 commits) · **In use:** Controls Claude Code |
| 17 | [vibe-mic](https://github.com/PunosMor/vibe-mic) | LCD 4B | Hold-to-talk desk controller with send and approve keys. | **Built with:** Claude 8/8 commits · **In use:** Controls Claude Code |
| 18 | [Cursor-Buddy](https://github.com/wcarper-cogsentia/Cursor-Buddy) | LCD 2.1 | Pager with a buzzer for Cursor agents, over Wi-Fi. | **Built with:** Cursor 6/10 commits · **In use:** Tracks Cursor |
| 19 | [Dial Pals](https://github.com/vibecodooor/dial-pals) | Knob LCD 1.8 | A red panda and an owl on a rotary knob show what your agents are doing. | **Built with:** Claude 15/40, Codex 3/40 commits · **In use:** Tracks Claude Code, Codex |

## Voice assistants and AI companions (24)

| # | Project | Board | What it does | AI |
|---|---|---|---|---|
| 20 | [XiaoZhi](https://github.com/78/xiaozhi-esp32) ★35,119 | Many, incl. AMOLED 1.8 | Open-source real-time voice assistant. EighthDay, below, is built on it. | **Built with:** Claude 2/40 commits · **In use:** Streams voice to cloud LLMs |
| 21 | [Muse Gadget SDK](https://github.com/meta/muse-gadget-sdk) ★3,489 | LCD 1.85B, 1.85C and others | Meta's open kit for giving its Muse agent a body. See a [30-minute build on the LCD 1.46](https://www.youtube.com/watch?v=-M9ZNfGW8Bk). | **In use:** Meta Muse |
| 22 | [openai-live-esp32](https://github.com/openai/openai-live-esp32) ★798 | AMOLED 1.75, 1.8 | Experimental live voice kit with a Waveshare voice app. OpenAI does not officially support it. | **In use:** OpenAI Live API |
| 23 | [zongzhu-bot (宗主)](https://github.com/Liu-zhongxian/zongzhu-bot) ★299 | AMOLED 1.75C | Desk voice terminal that hands tasks to a bot and plays music on the computer. | **Built with:** Claude 37/40 commits · **In use:** Grok Bot |
| 24 | [chat-stick](https://github.com/steveruizok/chat-stick) ★195 | AMOLED 1.8 | Hold the button, talk, release and hear the reply. The model can also call tools. | **Built with:** Claude 4/40 commits · **In use:** Gemini Live |
| 25 | [Lumi](https://github.com/mohoel/home-assistant-voice-display) ★34 | AMOLED 1.75 | Home Assistant voice satellite that shows answers on a round screen in place of a blinking LED ring. | **Built with:** Claude Code (16/40 commits) · **In use:** Home Assistant voice |
| 26 | [Pana](https://github.com/eriktaveras/pana-companion) ★30 | AMOLED 1.75, P4 LCD 4C | A face and voice for your own agent. It shows which tool the agent is using. | **Built with:** Claude 2/3 commits · **In use:** Hermes Agent or any OpenAI-compatible LLM |
| 27 | [TrailCurrent Fireside](https://github.com/trailcurrentoss/TrailCurrentFireside) ★21 | P4 LCD 7B | Wall display for off-grid setups. [The demo](https://www.youtube.com/watch?v=fYuct7ZjHHE) shows voice AI with no cloud. | **In use:** LLM on the local network |
| 28 | [esp32-dot](https://github.com/rsms/esp32-dot) ★18 | AMOLED 1.8 | Touch companion for ChatGPT Dot: messages, choices and voice notes. | **Built with:** ChatGPT · **In use:** ChatGPT Dot |
| 29 | [JarvisNano](https://github.com/PascalAI2024/JarvisNano) ★12 | AMOLED 1.75C | Voice desk companion and second screen for Codex, with watch faces and a fish reef. | **Built with:** Claude 3/40 commits · **In use:** Gemini Live, Codex |
| 30 | [pi-esp-jarvis](https://github.com/nativebreed/pi-esp-jarvis) | AMOLED 1.8 | Say "Jarvis" to a small screen. A Raspberry Pi 5 does the work. | **Built with:** Claude Code · **In use:** Claude |
| 31 | [grok-puck](https://github.com/e-roy/grok-puck) | LCD 1.46, AMOLED 1.8 | A desk puck that is one of your Grok Bots. It shows the avatar and speaks replies. | **Built with:** Claude 33/40 commits · **In use:** Grok Bot |
| 32 | [Tamagroki](https://github.com/mills-builds/tamagroki) | AMOLED 2.16 | 3D-printed cube. Say "Yo Grok" and it opens its eyes. You can interrupt it. | **In use:** xAI realtime voice |
| 33 | [Chatti](https://github.com/flink2000/chatti) | LCD 1.83 | A €30 assistant that talks to a model running on your own gaming PC. | **In use:** Any LM Studio model |
| 34 | [Chiki](https://github.com/Idan707/chiki) | AMOLED 1.8 | Hebrew voice companion that suggests small ways to explore the real world. | **In use:** ElevenLabs agent |
| 35 | [esp32-deepgram-voice-agent](https://github.com/dg-edcharbeneau/esp32-deepgram-voice-agent) | AMOLED 1.75C | A complete voice agent over a single WebSocket. | **Built with:** Claude 36/40 commits · **In use:** Deepgram |
| 36 | [Sheila](https://github.com/heresgitjohnny/Sheila) | LCD 3.49 | Push-to-talk assistant with an Australian voice and a choice of models. | **Built with:** Claude 1/7 commits · **In use:** AWS Bedrock |
| 37 | [Nova](https://github.com/arnaudroy-lab/nova-esp32) | LCD 1.46 | French desk assistant with an animated face and a "Hey Nova" wake word. | **Built with:** Claude 19/24 commits · **In use:** Gemini Live |
| 38 | [r2-z2](https://github.com/zaremy/r2-z2) | AMOLED 1.8 | A backpack that gives a Sphero R2-D2 toy a persistent mind after its app was discontinued. | **Built with:** Claude 39/40 commits · **In use:** LLM plus local behavior |
| 39 | [Grandma speaker](https://github.com/yankobogdan/grandma-speaker) | LCD 1.85C | Tap, speak Ukrainian and hear an answer in Ukrainian. | **Built with:** Claude 1/13 commits · **In use:** Gemini Live |
| 40 | [Kutty](https://github.com/sundaresan29/Kutty-AI-companion) | C6 LCD 1.69 | Tamil-speaking friend with 45 animated faces, in 512 KB of RAM. | **In use:** Gemini Live |
| 41 | [Chitti](https://github.com/chaitanyaeshwarprasad/Chitti) | AMOLED 1.75C | Speaks Telugu with English subtitles and a personality you choose. | **In use:** Claude, Sarvam |
| 42 | [NOVA-OS](https://github.com/belovai84/NOVA-OS) | C6 LCD 1.54 | Swedish voice assistant with an animated face and a local wake word. | **In use:** Gemini Live (optional) |
| 43 | [Nuv1](https://www.youtube.com/watch?v=1lncGqsPGqI) | AMOLED 1.75C | Pocket companion with a character drawn live on the chip. Free firmware and iOS app. Video, 64k views. | **In use:** A tiny neural network on the device |

## AI tools: recorders, translators, storytellers, tiny models (14)

| # | Project | Board | What it does | AI |
|---|---|---|---|---|
| 44 | [Polymo](https://github.com/brenpoly/polymo) ★57 | AMOLED 1.8 | Palm-sized creature that gets hungry and bored. An Android phone does the thinking offline. | **Built with:** Claude 9/9 commits · **In use:** Models on the phone |
| 45 | [EighthDay (星期八)](https://github.com/happydamon/eighthday-ai-companion) ★28 | AMOLED 2.16 | Desk companion for children: writing practice, activity cards, reminders and music. | **In use:** Built on XiaoZhi |
| 46 | [Story maker LLM](https://github.com/harmansingh4163-ai/ESP-32-s3-Story-maker-LLM) ★17 | LCD 5 | One small language model split across two ESP32-S3 boards joined by three wires. | **Built with:** Claude · **In use:** 15M and 42M-parameter Llama on the chips |
| 47 | [ws-ESP32-C6 projects](https://github.com/chayuto/ws-ESP32-C6-Touch-AMOLED-1.8) | C6 AMOLED 1.8 | Set of small builds: baby-cry detector, MCP drawing canvas, music synth and virtual pet. | **Built with:** Claude Code (1/40 commits) · **In use:** MCP canvas |
| 48 | [Danke (蛋壳)](https://github.com/FreakStudioCN/danke_ai) | LCD 2 | Voice pet that changes with every conversation. Written in MicroPython. | **In use:** DeepSeek, iFlytek |
| 49 | [Beecord](https://github.com/scottli139/beecord) | AMOLED 2.06, 2.16 | Local-first voice recorder with a Mac app for playback and transcripts. | **In use:** Speech-to-text |
| 50 | [Yaha Desk](https://github.com/May-Yaha/yahamic) | AMOLED 2.16 | Wireless desk microphone for offline voice typing and live captions on a Mac. | **Built with:** Claude 40/40 commits · **In use:** Qwen3-ASR on the Mac |
| 51 | [Askflash](https://github.com/TRIIIS-LABS/askflash) | AMOLED 1.43 | Say what the screen on the back of your phone should be. Your AI writes that small program and sends it over. | **Built with:** Claude 7/8 commits · **In use:** Claude or Codex writes the apps |
| 52 | [vtts](https://github.com/anhtannguyen1999/vtts) | LCD 2.8 | Multilingual text-to-speech that runs fully on the chip, with no cloud. | **Built with:** Claude Code (40/40 commits) · **In use:** On-device speech model |
| 53 | [esp32-story-camera](https://github.com/JerryXcn/esp32-story-camera) | P4 LCD 3.5 | Point it at a picture-book page and a fox tells a story about it. | **In use:** Vision LLM, text-to-speech |
| 54 | [TranslateOS](https://github.com/Natlab3d/TranslateOS) | LCD 3.49 | Push-to-talk pocket translator. | **In use:** Gemini, Google text-to-speech |
| 55 | [lumo-notes](https://github.com/lumosmaximus/waveshare_esp32_s3_349_display) | LCD 3.49 | Pocket recorder with a puppy in it. Say "remind me tomorrow at three" and it barks at three. | **Built with:** Claude 20/22 commits · **In use:** Whisper on a laptop |
| 56 | [C6 Smart Clock](https://github.com/JasonHEngineering/waveshare_ESP32-C6_Touch_AMOLED) | C6 AMOLED 2.16 | Bus arrivals, markets, Ask AI, a translator and nine two-player games. [Video](https://www.youtube.com/watch?v=B1vTcjYBCDA). | **Built with:** Claude Code · **In use:** Claude, ChatGPT |
| 57 | [travel-bar](https://github.com/MaverickHQ/llm-bar) | LCD 3.49B | A bar by the door that says when to leave for your bus. The LLM reads the notices, and plain code does the sums. | **Built with:** Claude 3/7 commits · **In use:** LLM reads transit notices |

## Watches and small operating systems (8)

| # | Project | Board | What it does | AI |
|---|---|---|---|---|
| 58 | [HaloWatch](https://github.com/PopaSpinka/HaloWatch) ★76 | AMOLED 1.75C | Wear OS-style watch at 60 fps with drivers and UI library written from scratch. It [spread on X](https://x.com/RetroChainer/status/2124205345606103149). | **Built with:** Claude 4/4 commits |
| 59 | [The Badge](https://github.com/curisama/The-Badge) ★74 | AMOLED 1.75C | Wearable round badge: trackpad and air mouse, recorder, games and fidgets. | **Built with:** Claude 39/40 commits |
| 60 | [ESP32-OS](https://github.com/TheUnkn0wnC0DE/ESP32-OS) ★62 | P4 LCD 5 | KolibriOS-compatible desktop with a web browser, games and everyday programs. | **Built with:** Claude Code (40/40 commits) |
| 61 | [AmoledOS](https://github.com/charliejgallo/ESP32S3_AmoledOS) ★36 | AMOLED 1.8 | Watch firmware with 52 faces and apps loaded from an SD card. | **Built with:** Claude 36/40 commits |
| 62 | [Skipper's Watch](https://github.com/mkvesala/ESP32-Waveshare-SkippersWatch) ★12 | AMOLED 2.06 | Boat data on the wrist. The author says it is not for navigation. | **Built with:** Claude 26/40 commits |
| 63 | [SpawnWear](https://github.com/LostBeard/SpawnWear) ★10 | AMOLED 2.06 | A small wearable OS written in C#, with a web companion app. | **Built with:** Claude 37/40 commits |
| 64 | [P4OS](https://github.com/charliejgallo/P4OS) | P4 LCD 5 | iPhone-style system with built-in and SD-card apps and a web portal. | **Built with:** Claude 40/40 commits |
| 65 | [Astronomical Watch](https://github.com/huseyinkozan/astronomical-watch) | AMOLED 2.06 | Works out the sky on the watch from time and place, with no internet. | **Built with:** Claude 40/40 commits |

## Games, pets and emulators (10)

| # | Project | Board | What it does | AI |
|---|---|---|---|---|
| 66 | [TamaPoke](https://github.com/socquique/TamaPoke) ★458 | AMOLED 1.75 | Raise any of 151 creatures on a round screen. Installs from a web page. | **Built with:** Claude 18/40 commits |
| 67 | [Tilt-a-tron](https://github.com/PartiallyFrozen/tilt-a-tron) ★46 | AMOLED 1.75 | Pocket-watch game console you tilt, turn and tap. | **Built with:** Claude 40/40 commits |
| 68 | [TamaNest](https://github.com/WavieGotchi/TamaNest) ★37 | AMOLED 2.16 | Tamagotchi emulator that runs firmware from toys you own. | **Built with:** Claude Code |
| 69 | [esp32_mac](https://github.com/epatel/esp32_mac) ★28 | LCD 2.8B | A working Macintosh Plus inside a Mac-shaped desk clock. | **Built with:** Claude (18/22 commits) |
| 70 | [pixelcat](https://github.com/toddsherman/pixelcat) ★12 | AMOLED 1.8 | Pixel cat that purrs when petted and hisses when shaken. | **Built with:** Claude 40/40 commits |
| 71 | [esp32-gameos](https://github.com/MikeWilson/esp32-gameos) | AMOLED 1.8 | Handheld game system with six generated games, in plain C. | **Built with:** Claude Code (3/4 commits) |
| 72 | [TamaAnimal](https://github.com/botero50/TamaAnimal) | AMOLED 1.75 | Hatch and raise 325 real animals. | **Built with:** Claude 40/40 commits |
| 73 | [Porthole](https://github.com/dreamiurg/porthole) | LCD 2.1 | Round console with a 3D-printed case and steering wheels, made by a parent for their kids. | **Built with:** Claude 36/40 commits |
| 74 | [esp_duke](https://github.com/raoulh/esp_duke) | P4 LCD 7 | Duke Nukem 3D running on a 360 MHz microcontroller. | **Built with:** Claude Code (30/40 commits) |
| 75 | [SFES](https://github.com/aedile/SFES) | LCD 1.85 | SNES emulator on a round screen. | **Built with:** Claude Code (10/10 commits) |

## Planes, cars, bikes and boats (12)

| # | Project | Board | What it does | AI |
|---|---|---|---|---|
| 76 | [Capsule Radar](https://github.com/socquique/capsule-radar) ★152 | AMOLED 1.75 | Live aircraft radar with route and photo for each plane. [Video with a custom stand](https://www.youtube.com/watch?v=cKLuNtGlpXc). | **Built with:** Claude 21/40 commits |
| 77 | [AirESP32ace](https://github.com/vmalis/AirESP32ace) ★63 | AMOLED 1.75C | Round flight display with a Mac companion, made over four evenings. | **Built with:** AI (tool not named) |
| 78 | [AURA](https://github.com/erdemerciyas/ESP32-S3-OBD2) ★28 | LCD 2.1 | In-car display that reads speed, RPM, temperatures and fault codes from the car's diagnostic port. | **Built with:** Cursor 13/29, Claude 11/29 commits |
| 79 | [SyncRider](https://github.com/DocHansman/SyncRider) ★25 | AMOLED 1.75 | Bike computer. The phone does the work and the round screen shows it. | **Built with:** Claude (39/40 commits) |
| 80 | [el-camino-dash](https://github.com/roblesterjr04/el-camino-dash) ★18 | P4 LCD 3.4C, 4C | Digital instrument cluster for a classic El Camino, with 1960s-style faces. | **Built with:** Claude 33/40 commits |
| 81 | [VAG head-up display](https://github.com/WARMW00D/HUD-VAG-MQB-MLB_Evo-CAN_bus-ESP32-S3-with_Touch-with_Navigation) ★16 | LCD 3.49 | Head-up display for Volkswagen Group cars: speed, lane assist, signs and navigation arrows. | **Built with:** Claude (24/40 commits) |
| 82 | [Capsule Radar AIS](https://github.com/socquique/capsule-radar-ais) ★12 | AMOLED 1.75 | The same radar for ships near your harbor. | **Built with:** Claude 33/35 commits |
| 83 | [Round Flight Instruments](https://github.com/scottnortman/round-flight-instruments) | LCD 2.8C | USB cockpit instrument for Microsoft Flight Simulator and DCS World. | **Built with:** ChatGPT and Codex |
| 84 | [AirRadar](https://github.com/MrRonco/AirRadar) | LCD 7 | Seven-inch air-traffic radar with an on-device map and browser install. | **Built with:** Claude Code (40/40 commits) |
| 85 | [NauticPinnace](https://github.com/Ranman86/NauticPinnace) | LCD 4, 7B | NMEA 2000 sailing instruments across three touch boards. | **Built with:** AI assistant (vibe-coded) (Claude 6/6 commits) |
| 86 | [ebike-live-display](https://github.com/ItsYouTubeTime/ebike-live-display) | AMOLED 2.41 | 17 live values from Bosch smart-system e-bikes. | **Built with:** Claude |
| 87 | [$50 NMEA 2000 display](https://panbo.com/50-and-four-hours-an-ai-built-nmea-2000-display/) | LCD 4.3B | A marine writer's boat display, ready to try on the water in about four hours. The article covers the certification risk. | **Built with:** Claude Code |

## Home, workshop and one-offs (13)

| # | Project | Board | What it does | AI |
|---|---|---|---|---|
| 88 | [Tessera](https://github.com/MaxGramser/homeassistant_espscreen) ★1,922 | P4 LCD 10.1, LCD 4.3 and others | Drag-and-drop touch panels for Home Assistant, one screen per room. | **Built with:** Claude 31/40 commits |
| 89 | [Project Aura](https://github.com/21cncstudio/project_aura) ★839 | LCD 4.3, 7 | Air-quality station with a printed case. | **Built with:** Codex (Claude 2/40 commits) |
| 90 | [Phosphor](https://github.com/melihkoray/phosphor) ★316 | LCD 3.49 | Retro clock, radio, weather and games, each page drawn in four vintage styles. [Write-up](https://melihkoray.com/blog/waveshare-esp32-s3-touch-lcd-3-49). | **Built with:** Claude Code (38/40 commits) |
| 91 | [Open Deck](https://github.com/mateomodar/Open-Deck) ★31 | LCD 7, 7B | One dashboard for 3D printers from Bambu Lab, Creality, Prusa and others. | **Built with:** Claude (1/9 commits) |
| 92 | [Campervan monitor](https://github.com/paulastle/Campervan-esphome-build) ★21 | AMOLED 1.75, LCD 1.46B | Van power monitor by someone who says they are not a programmer. | **Built with:** Claude Code (34/34 commits) |
| 93 | [QMXPan](https://github.com/sozden/QMXPan) ★11 | LCD 4.3 | Low-cost spectrum display for a QRP Labs ham radio. | **Built with:** Claude 39/39 commits |
| 94 | [esp32-klipper-screen](https://github.com/supercrossed/esp32-klipper-screen) | P4 LCD 5 | Wireless controller for several Klipper printers. AI also made the docs and the case design. | **Built with:** Claude (34/40 commits) |
| 95 | [P4-LMS](https://github.com/AllGood65/P4-LMS) | P4 LCD 7B | Whole-house music controller by a hardware hobbyist who doesn't code. | **Built with:** Claude (34/40 commits) |
| 96 | [Music Assistant dial](https://github.com/sygad/music-assistant-smart-dial) | Knob LCD 1.8 | Bathroom-wall dial that browses and plays a whole music library. | **Built with:** Claude 29/30 commits |
| 97 | [transit-display](https://github.com/Decappi/transit-display) | AMOLED 1.8 | Mini Metro-style live map of Berlin transit. The author says no human wrote a line of it. | **Built with:** Windsurf and OpenCode |
| 98 | [lockbox](https://github.com/emah-maker/lockbox) | LCD 1.47 | A real servo lock for your phone, because an app limit takes two taps to disable. | **Built with:** Claude Code (13/40 commits) |
| 99 | [Christmas countdown](https://github.com/littlevibecoders/esp32-christmas-countdown) | AMOLED 1.43 | Built by a 10-year-old who described it out loud. Shake it for a blizzard. | **Built with:** AI, by voice |
| 100 | [R2-D2 logic displays](https://www.youtube.com/watch?v=NY-pGAPM7xA) | AMOLED 1.64 | A droid builder's animated panels, with two boards in sync over radio. Video. | **Built with:** Claude Code |
## Videos worth watching

- [Build Your Own Meta Muse Charm](https://www.youtube.com/watch?v=-jhPfd8qHs8) (Smart Alex, 18k views): which board to buy and how to install the Muse Gadget firmware.
- [Nuv1 pocket companion](https://www.youtube.com/watch?v=1lncGqsPGqI) (Massimo Di Leo, 64k views): the most-watched build I found.
- [Capsule Radar with a custom stand](https://www.youtube.com/watch?v=cKLuNtGlpXc) (iHayri1, 13k views): someone else's build of an open project.
- [Cue Watch](https://www.youtube.com/watch?v=RMQNhnPt9Mk) (CueHub, 2k views): a parent and son build a voice-recording watch on the AMOLED 2.06.
- [A $40 smartwatch, built in two evenings with Claude](https://www.youtube.com/watch?v=q8winwaIZzs) (Arswika): the story of HaloWatch.
- [MCPWatch](https://www.youtube.com/watch?v=Jnl0J1e2EKo) (SG): Claude asks, and you answer on your wrist.

## How the list was made, and its limits

I collected about 1,060 GitHub repositories and 226 YouTube videos, then checked each pick for two things: a named Waveshare ESP32 touch board, and evidence of AI.

- **X coverage is thin.** X's own search failed with an error on every try, so I found posts through web search. Good builds that exist only on X are probably missing.
- **I did not run any of these projects.** Descriptions come from each author's README, video or article.
- **Stars measure attention, not quality.** Many projects are weeks old and have none.
- **Some projects support other brands too.** Each one here names at least one Waveshare touch board.
- **Left out:** boards without touch, other makers' boards such as LilyGo, M5Stack and Elecrow, and projects where the only sign of AI was a settings file.

> **Bottom line:** the easy, crowded idea is a usage meter for a coding agent. The more interesting ones solve one person's problem: a [speaker for a grandmother in Ukrainian](https://github.com/yankobogdan/grandma-speaker), a [bar that says when to leave for the bus](https://github.com/MaverickHQ/llm-bar), or a [box that locks your phone away](https://github.com/emah-maker/lockbox).
