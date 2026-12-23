# piBrain Maker

piBrain Maker is the piBrain development environment you open in a web browser. When your tablet or laptop is on the same WiFi
as piBrain, type **piBrain's IP address** (shown on the piBrain screen at startup) into the address bar. There is nothing to install.

The address opens the **home screen**. Tap a big picture button to enter an app.

| Screen | What it does | Where to open it |
|---|---|---|
| **Coding** | Build and run programs with blocks or Python | `http://<piBrain IP>` → home screen [Coding] |
| **Tools** | Try the buttons, LED, camera, voice and screen right away, without code | Home screen [Tools] |
| **Chat** | Chat in text with the language model (LLM) running inside piBrain | Home screen [Chat] |
| **Teach AI** | Collect examples with the camera and teach your own AI | Home screen [Teach AI] |
| **Card coding** | Elementary students teach the robot friend tricks with cards (no coding) — Challenges · Make · My tricks. The top of its start screen shows challenges done, stars and tricks. Challenges are grouped by topic and can be done in any order | Home screen [Card coding] |
| **Robot play** | **Pet** (look after your robot friend) and **Pixel art** (color squares on the tablet and they appear on the LCD; animations, drawing replay and a sketchbook) | Home screen [Robot play] |
| **Help** | This document | Home screen [Help] |

- The app that is running now is marked 'Running', and the one you used last is marked 'Last time'
- On the right you see the **robot status** (temperature, memory, WiFi, serial), and **[Continue]** opens recent files and AI you taught
- The bottom shows the product, version, Help and license

```{note}
Everything runs **inside piBrain** (voices, chat and the classifier included). Only the blocks in the
[Collect] category (Wikipedia, weather, news) need the internet, and that category is only in the Korean edition.
```

## The top bar

Every app has the same top bar. The app name and [Apps] (move to another app) are on the left, and these buttons are on the right.

| Button | What it does |
|---|---|
| **[How to]** | Shows a few lines on what you can do on that screen and a link to the matching part of this help |
| **[Home]** | Goes back to the home screen |
| **[Full screen]** | Fills the whole screen. Press it again to go back |
| **[Brightness]** | Switches between light, soft and dark |
| **Language** | Switches between Korean and English in every app |

## Settings

Set up the robot from [Settings] on the home screen. Brightness applies only to the tablet or laptop you are using; everything else is saved on the robot.

| Item | What it does |
|---|---|
| **Brightness** | Light · Soft · Dark |
| **Screen style** | **Standard** (elementary and middle school) or **Developer** (high school and up — a gray-and-blue developer-tool look; Coding opens in Python, and Chat and Speech show the same thing in code). You can also switch with **[Standard \| Developer]** at the top of the home screen |
| **Default volume** | Tools, Chat, Card coding and Robot play speak at this volume. [Test] plays a sound. Coding uses the volume in your code |
| **Default voice** | Robot play always speaks in this voice. Chat, Tools and Card coding start with it, and you can change it in the app. Coding uses the voice chosen in the block |
| **WiFi settings** | Pick the WiFi the robot joins |
| **Reset robot screen** | Puts the IP information back on the robot's screen |
| **Robot info** | Version, install date, storage and model versions. [Copy] it when you contact support |
| **H/W check** | Checks that the parts work |
| **Factory reset** | Deletes your files, models, and Card coding/Robot play records, and sets the WiFi, screen style, volume (80) and voice back to the default |
| **Power off** | Turns the robot off |
| **Source code and license** | Opens the public source code |

## One screen per robot

One robot is used from one screen at a time. If it is open on another tablet or window, an 'In use somewhere else' box appears.

- **[Take over here]** — the other screen moves to a 'closed' page. A running program keeps running
- **[Cancel]** — nothing changes
- Refreshing or moving between apps in the same browser does not ask
- If the other tab was closed or the tablet has been asleep for 90 seconds, you go straight in
- When Coding is closed this way, unsaved code is kept in that browser. Opening Coding again asks whether to restore it; press [Save] afterwards to write it to the file

(app-ide)=
## Coding (IDE)

![Coding with blocks](images/ide_block.png)

- **Top bar**: the folder button on the far left opens the **file drawer**. [Blocks | Python] in the middle switches the editor. On the right are [⋯] (font size · Python editor theme · open an example) · [How to] · [Home] · [Full screen] · [Brightness] · language, the same as every other app
- **File drawer**: the file list, [Add] (new file / new folder / upload) and a preview for pictures and sounds. It is open at first and closes when you open a file or tap the editor.
  Tapping the file name in the editor bar opens it again. The icons on each file download, rename, **copy or move** and delete it.
  To copy or move, choose a folder (code · myimage · myaudio · mymodel · usb) and tap [Copy] or [Move]. It works between a USB drive and the robot too.
  If the name is already taken, the copy gets a new name like `name_1`
- **Start screen**: before you open a file, the workspace shows **[New file] · [Open an example] · [Open my file]**.
  - You can also start writing without opening a file. [Save] or [Run] asks for a name and saves it as a new file.
  - [Open an example] shows the examples as **cards** (title, what you learn, level ★, time, what you need); tap a card to open it as **a new file in the code folder** — as blocks in Blocks, as Python code (`.py`) in Python (the file is created when you save, and the original example stays the same)
  - With the **Developer** screen style, Python also shows these examples first: `Measure AI speed` · `Good or bad part` (CSV record) · `Voice assistant` · `Robot API server`
  - After a file is open, use [⋯] → [Open an example] at the top ([Show folder] opens the examples folder in the drawer).
  - Once a file is open, the editor bar shows the folder and name, like `code › hand.json` (hover to see the full path)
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
- **Shortcuts**: Ctrl+S saves · Ctrl+Enter runs · Ctrl+. stops · Ctrl+P finds a file (⌘ on a Mac). If you close or reload the tab without saving, the browser asks once
- Programs run inside piBrain. Press [Stop] to stop one

(app-tools)=
## Tools

Try piBrain's features one at a time, without code. Pick [Buttons], [LED], [Camera], [Speech] or [Screen] in the tabs at the top right.
The piBrain picture on the left follows along (only what this page sent appears in it).

| What you do | In the picture |
|---|---|
| Press a button | That button lights up |
| Change the LED color | The white square (LED) takes that color |
| Send text to the screen | The screen shows the text (a preview before you send it) |
| [Show on monitor] in [Camera] | The screen shows the photo |
| Talk with [Speech] | A speech bubble appears over the picture |

- **Buttons**: shows live whether each of the 4 buttons is pressed

![Tools: LED](images/tools_led.png)

- **LED**: tap a color and the LED lights up right away. [Off] turns it off

![Tools: Camera](images/tools_camera.png)

- **Camera**: press [Camera on] to show the camera view on the **piBrain screen**. Tap a vision feature to apply it to the piBrain screen right away
  (**Vision**: grayscale, edges, soften, cartoon, sketch, sharpen — change the picture by fixed rules / **Recognition**: QR code, face analysis, face direction / distance, objects, hand gestures, pose, markers, Face ID — AI finds what is in the picture; the same as the [Vision] and [Recognition] block categories); the result appears as text at the bottom right.
  For face direction, one of nine squares lights up to show where the face is looking (as seen in the camera picture).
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

TheMaker listens and **chooses a tool by itself**. The tool it ran appears in small text under the answer (for example `Light red`).

- **Things to try** are shown large in the middle at first, and move to the **[Try saying]** row above the input once you start chatting.
- Open **[What the robot can do]** to see the values each tool can use (light colors, motions), phrases like "stop" and "just talk", and what it cannot do (it starts folded).

| Tool | Try saying | What it does |
|---|---|---|
| Light | "Turn on the red light", "Turn off the light" | Changes or turns off the LED (red, orange, yellow, green, blue, sky blue, purple, pink, white) |
| Look | "What do you see?" | Looks with the camera and says what it sees |
| Move | "Say hello", "Can you dance?" | Has no body, so it answers that it can't move |

- Say "Let's just talk" to stop using tools, and "You can move now" to use them again.
- Turn on [Speak out loud] and piBrain speaks the answer (it starts with the default voice from [Settings] on the home screen and you can change it here; the volume is the default volume in [Settings]).

**TheMaker Feelings** only lets the AI pick the feeling; the reply comes from prepared lines (it doesn't remember earlier messages). The feeling and light it chose appear in small text under the answer (for example `Feeling proud`).
If someone was hit, hurt or bullied, it says to **tell a teacher or parent** instead and turns the light white.

You can also pick it in the `Choose chat model` block. Then `Say … to AI` returns only **one emotion name**, without the prepared lines or light (기쁨 happy, 뿌듯함 proud, 슬픔 sad, 화남 angry, 걱정 worried, 심심함 bored, 피곤함 tired, 보통 neutral, 도움필요 needs help — the names stay in Korean).
It does not tell the child to talk to an adult, so add a reaction for 도움필요 that tells an adult.

Programs can use it too, with the `Choose chat model`, `Start LLM server` and `Say … to AI` blocks in [Speech].
Blocks chat in text only and do not run tools.

```{note}
Tools, Chat, Teach AI, Card coding/Robot play and H/W check run **one at a time**. Opening one closes the others, and running a program in Coding closes them too
(they share the camera, speaker and memory). A closed screen shows [Restart].
```
