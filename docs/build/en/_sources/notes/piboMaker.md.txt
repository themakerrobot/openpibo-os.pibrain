# piBrain Maker

piBrain Maker is the piBrain development environment you open in a web browser. When your tablet or laptop is on the same WiFi
as piBrain, type **piBrain's IP address** (shown on the piBrain screen at startup) into the address bar. There is nothing to install.

The address opens the **home screen**. Tap a big picture button to enter an app, and use [Home] (house button) in an app's top bar to come back.
Row 1 **Make** (Coding · Tools · Teach AI · Chat), row 2 **Play & learn** (Card coding · Robot play), row 3 **Settings and help** (Settings · Help).
The app that is running now gets a red 'Running' stamp and the one you used last gets a yellow tag; on the right are the robot status and [Continue] (recent files, AI you taught).
[Settings] has screen brightness, **screen style** (Standard · Developer — Standard is for elementary and middle school; Developer is a gray-and-blue developer-tool look for high school and up, where Coding opens in Python. Applied to every device using this robot), **default volume** (Tools, Chat, Card coding and Robot play always speak at this volume — it is not changed inside the apps. Coding uses the volume in your code. [Test] plays a sound), **default voice** (Robot play always speaks in this voice. Chat, Tools and Card coding start with it and keep your choice if you change it there; Coding uses the voice chosen in the block), WiFi settings (pick and join a WiFi right there), reset robot screen, H/W check, **robot info** (version, install date, storage and model versions — [Copy] it when you contact support), factory reset (deletes your files, models and Card coding/Robot play records and sets the WiFi and volume (80) back to the default), power off and the source code and license. The bottom of the home screen shows the product, version, Help and license.
The robot status (battery, temperature, memory, WiFi, serial, uptime) is on the home screen too. Every app has the same top bar — the app name on the left, and (app actions) · **[How to]** · [Home] · [Full screen] · [Brightness] · language on the right. [How to] shows a few lines on what you can do on that screen and a link to the matching part of this help.
**One robot is used from one screen at a time.** If it is already open on another tablet or window, a 'In use somewhere else' box appears before you enter an app. [Take over here] closes the other screen (it moves to a 'closed' page; a running program keeps running), and [Cancel] leaves things as they are. Refreshing or moving between apps in the same browser does not ask. When Coding is closed this way, unsaved code is kept in that browser, and opening Coding again asks whether to restore it (press [Save] afterwards to write it to the file). If the other tab was closed or the tablet has been asleep for 90 seconds, you go straight in.

| Screen | What it does | Where to open it |
|---|---|---|
| **Coding** | Build and run programs with blocks or Python | `http://<piBrain IP>` → home screen [Coding] |
| **Tools** | Try the buttons, LED, camera, voice and screen right away, without code | Home screen [Tools] |
| **Chat** | Chat in text with the language model (LLM) running inside piBrain | Home screen [Chat] |
| **Teach AI** | Collect examples with the camera and teach your own AI | Home screen [Teach AI] |
| **Card coding** | Elementary students teach the robot friend tricks with cards (no coding) — Challenges · Make · My tricks. The top of its start screen shows challenges done, stars and tricks. Challenges are grouped by topic and can be done in any order | Home screen [Card coding] |
| **Robot play** | **Pet** (look after your robot friend) and **Pixel art** (color squares on the tablet and they appear on the LCD; animations, drawing replay and a sketchbook) | Home screen [Robot play] |
| **Help** | This document | Home screen [Help] |

```{note}
Everything runs **inside piBrain** (voices, chat and the classifier included). Only the blocks in the
[Collect] category (Wikipedia, weather, news) need the internet, and that category is only in the Korean edition.
```

(app-ide)=
## Coding (IDE)

![Coding with blocks](images/ide_block.png)

- **Top bar**: the folder button on the far left opens the **file drawer**. [Blocks | Python] in the middle switches the editor. On the right are [⋯] (font size · Python editor theme · open an example) · [How to] · [Home] · [Full screen] · [Brightness] · language, the same as every other app
- **File drawer**: the file list, [Add] (new file / new folder / upload) and a preview for pictures and sounds. It is open at first and closes when you open a file or tap the editor.
  Tapping the file name in the editor bar opens it again. The icons on each file download, rename, **copy or move** and delete it.
  To copy or move, choose a folder (code · myimage · myaudio · mymodel · usb) and tap [Copy] or [Move]. It works between a USB drive and the robot too.
  If the name is already taken, the copy gets a new name like `name_1`
- **Start screen**: before you open a file, the workspace shows **[New file] · [Open an example] · [Open my file]**. [Open an example] shows the examples as **cards** (title, what you learn, level ★, time, what you need); tap a card to open it as **a new file in the code folder** — as blocks in Blocks, as Python code (`.py`) in Python (the file is created when you save, and the original example stays the same). After a file is open, use [⋯] → [Open an example] at the top ([Show folder] opens the examples folder in the drawer).
  Once a file is open, the editor bar shows the folder and name, like `code › hand.json` (hover to see the full path)
- **Run panel on the right**: **[Run] [Stop]** with the run status, screen output (pictures sent with the `Show image … on the monitor` block), program output and sending input to the program.
  The button at the right end of the editor bar hides or shows it. When hidden, a slim bar with **[Run] · [Stop] · [Output]** stays on the right ([Output] or running a program opens the panel again).
  On narrow screens such as tablets (under 1280px) it starts hidden to give the blocks more room
- **Blocks**: drag blocks out of the categories on the left. Type a word such as "sound" or "face" into **Search blocks** at the top to find blocks.
  Choose [Easy] in **[Easy | All]** on the editor bar to see only beginner blocks (repeat forever, motions, lights, sounds, sensors, camera, AI eyes and more).
  [Python code] shows the Python code your blocks make. See **Blocks** on the left for every block.
- **When there is an error**: a red box above the output says where (the block outlined in red in block mode, or the line number in Python) and what went wrong in plain words.
  [Show block] / [Show line] takes you there, and the red outline goes away when you change the block

![Coding with Python](images/ide_python.png)

- **Python**: the `openpibo` package gives you every piBrain feature. `print` goes to [Output] on the right and `input` reads from the input box below it.
  See **Python** on the left for the API
- **Shortcuts**: Ctrl+S saves · Ctrl+Enter runs (⌘ on a Mac). If you close or reload the tab without saving, the browser asks once
- Programs run inside piBrain. Press [Stop] to stop one

(app-tools)=
## Tools

Try piBrain's features one at a time, without code. Pick [Buttons], [LED], [Camera], [Speech] or [Screen] in the tabs at the top right.
The piBrain picture on the left follows along: a pressed button lights up, the white square (LED) takes the LED color, and the screen shows the text you send. A [Show on monitor] photo from [Camera] appears on the picture's screen, a speech bubble appears over the picture while [Speech] is talking, and unsent text on the [Screen] tab shows as a preview (only what this page sent appears in the picture).

- **Buttons**: shows live whether each of the 4 buttons is pressed

![Tools: LED](images/tools_led.png)

- **LED**: tap a color and the LED lights up right away. [Off] turns it off

![Tools: Camera](images/tools_camera.png)

- **Camera**: press [Camera on] to show the camera view on the **piBrain screen**. Tap a vision feature to apply it to the piBrain screen right away
  (**Vision**: grayscale, edges, soften, cartoon, sketch, sharpen — change the picture by fixed rules / **Recognition**: QR code, face analysis, face direction / distance, objects, hand gestures, pose, markers, Face ID — AI finds what is in the picture; the same as the [Vision] and [Recognition] block categories); the result appears as text at the bottom right.
  **Face ID** recognizes faces you have named and [Registered] (programs can use them too, with the `Load the face dictionary from code facedb` block).
  [Show on monitor] shows the current view in the browser too.
  If a USB camera is plugged in, switch between the **piBrain camera and USB cameras** in the picker next to [Show on monitor] (any USB camera that supports V4L2)
- **Speech**: pick one of ten voices (Male 1–5, Female 1–5) or the robot voice (espeak) and press [Speak] to let piBrain say your text. Korean and English are detected automatically.
  Boards with a microphone also show a **Listen** card: press [Try speaking] and talk to get your words as text ([Use as text to speak] puts them in the box above to speak them), and [Record] records for the seconds you set and plays it back. Boards without a microphone show a single line saying so

![Tools: Screen](images/tools_lcd.png)

- **Screen**: choose the text, size, position and color and show it on the screen (LCD, 240×320). The screen in the picture on the left has an X (across) scale above it and a Y (down) scale to its left; move the mouse over the screen to see X and Y on the scales, and click to put that spot into [X position] and [Y position]. [Home screen] goes back to the first screen with the IP address

(app-classifier)=
## Teach AI (classifier)

![Teach AI: Train](images/classifier_learn.jpg)

Collect examples with the camera and teach the AI, for example "this is a cat, this is food". The piBrain camera is portrait (3:4), so the view is portrait too.

Above the camera you see the **steps** (1 Collect → 2 Teach → 3 Save and test) and one sentence that says **what to do now**. Only the button to press next is filled, and [Teach the AI] appears once at least two classes have examples.

1. **What should it learn from?** — Image (the whole picture) · Hand (hand shape) · Face (expression) · Pose (body posture)
2. Name each **class** and keep pressing **[Hold to collect]** to collect examples. You can also upload files with [Photos].
   The picker under the camera switches to a USB camera — use the same camera for training and for use for better results
   For hand, face and pose, **[Show points]** under the camera turns the points on the picture off and on (on at first — it doesn't affect training)
3. **[Teach the AI]** — the tablet or laptop browser learns in a few seconds and shows the accuracy, a confusion table and live scores
4. **[Save]** — saved on piBrain in `/home/pi/mymodel/<model name>`
5. In Coding use `Load classification model (mymodel) (model name)` → `Classify image (image) with the classification model`.
   `Show the classification result on image (image)` draws the hand, face or body points and the class name on the picture

The [Test] tab tries a saved model again. [Models] lets you test, keep training, rename, download (zip) or delete a model.
**[Import]** at the top of [Models] puts a downloaded zip back (also one from another robot). If the name is taken, it is not overwritten — it goes in as `name_1`. Models made with the old version (624) can't be used; teach them again.

```{tip}
Teach AI downloads its AI files (about 10 MB) the first time it opens. Open it once on every tablet before class and it
will start right away during class.
```

(app-chat)=
## Chat

Chat in text with the language model (LLM) that runs inside piBrain. Choose a model from the **model cards** on the start screen, and the model loads then. After that, **[Chat model]** appears at the top so you can switch
(the first time takes several tens of seconds). Changing the model starts the chat over.

| Model | What it is |
|---|---|
| General | Chats in Korean and English. No tools |
| TheMaker KO | A Korean model trained to talk with students. You can ask piBrain to do things (tools below) |
| TheMaker EN | The English version of TheMaker. If the model file is not on the robot, it shows "(not installed)" and can't be chosen |
| TheMaker Feelings | Tell it about your day — it notices the feeling (happy, proud, sad, angry, worried, bored, tired, neutral) and reacts with fitting words and lights. Korean and English (it answers in the language you use) |

TheMaker listens and **chooses a tool by itself**. The tool it ran appears in small text under the answer (for example `Light red`). Things to try are shown large in the middle at first, and move to the **[Try saying]** box once you start chatting (to the right on wide screens, above the input on narrow ones). Open **[What the robot can do]** below it to see the values each tool can use (light colors, motions), phrases like "stop" and "just talk", and what it cannot do (it starts folded).

| Tool | Try saying | What it does |
|---|---|---|
| Light | "Turn on the red light", "Turn off the light" | Changes or turns off the LED (red, orange, yellow, green, blue, sky blue, purple, pink, white) |
| Look | "What do you see?" | Looks with the camera and says what it sees |
| Move | "Say hello", "Can you dance?" | Has no body, so it answers that it can't move |

- Say "Let's just talk" to stop using tools, and "You can move now" to use them again.
- Turn on [Speak out loud] and piBrain speaks the answer (it starts with the default voice from [Settings] on the home screen and you can change it here; the volume is the default volume in [Settings]).

**TheMaker Feelings** only lets the AI pick the feeling; the reply comes from prepared lines (it doesn't remember earlier messages). The feeling and light it chose appear in small text under the answer (for example `Feeling proud`). If someone was hit, hurt or bullied, it says to **tell a teacher or parent** instead and turns the light white. You can also pick it in the `Choose chat model` block; then `Say … to AI` returns only **one emotion name**, without the prepared lines or light (기쁨 happy, 뿌듯함 proud, 슬픔 sad, 화남 angry, 걱정 worried, 심심함 bored, 피곤함 tired, 보통 neutral, 도움필요 needs help — the names stay in Korean). It does not tell the child to talk to an adult, so add a reaction for 도움필요 that tells an adult.

Programs can use it too, with the `Choose chat model`, `Start LLM server` and `Say … to AI` blocks in [Speech].
Blocks chat in text only and do not run tools.

```{note}
Tools, Chat, Teach AI, Card coding/Robot play and H/W check run **one at a time**. Opening one closes the others, and running a program in Coding closes them too
(they share the camera, speaker and memory). A closed screen shows [Restart].
```
