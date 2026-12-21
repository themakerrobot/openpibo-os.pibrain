# Block coding

piBrain Coding uses Blockly for block coding. Besides the standard blocks there are piBrain blocks that call
the **openpibo** Python package. The [Python code] button shows the Python code your blocks make.

```{note}
Everything runs **inside piBrain**. Only the [Collect] category needs the internet, and it is only in the Korean edition.
```

## Categories

**Standard Blockly blocks** — Hover over a block to see what it does.

| Category | Blocks |
|---|---|
| Logic | 7 |
| Loops | 5 |
| Math | 13 |
| Text | 15 |
| Lists | 12 |
| Color | 4 |
| Variables | appear when you make one |
| Functions | appear when you make one |

**piBrain blocks**

| Category | Blocks |
|---|---|
| Start | 1 |
| Audio | 4 |
| Collect | 4 |
| Device | 7 |
| Display | 11 |
| Speech | 7 |
| Vision | 17 |
| Recognition | 33 |
| Utilities | 12 |

**Easy blocks** — 13 beginner blocks shown when you choose [Easy] in [Easy | All] on the editor bar (see 'Easy blocks' below)

## piBrain blocks

### Start

<img src="img/flag_event.png" alt="When [ Run] clicked" width="251" class="blk">

Run the code.

### Audio

<img src="img/audio_play_dynamic.png" alt="Play [Select folder ▾] [Select file ▾] audio with ([80]) volume" width="642" class="blk">

Select and play audio at set volume.

<img src="img/audio_play.png" alt="Play [Select folder ▾] ([audio]) . [mp3 ▾] audio with ([80]) volume" width="746" class="blk">

Enter music file name to play.

<img src="img/audio_stop.png" alt="Stop audio" width="161" class="blk">

Stop the audio currently playing.

<img src="img/audio_record.png" alt="Record for ([5]) seconds and save to [Select folder ▾] ([audio]) . [mp3 ▾]" width="817" class="blk">

Record for a set time and save as a file. On a board without a microphone this stops with an error.

### Collect

```{note}
Korean edition only (Korean weather regions and a Korean news feed). The Global edition does not have this category.
```

<img src="img/wikipedia_search.png" alt="Search Wikipedia for ([Robot])" width="423" class="blk">

(Internet!) Search Wikipedia with the given keyword. *returns a value*

<img src="img/weather_forecast.png" alt="[Seoul ▾] Search for comprehensive weather information" width="633" class="blk">

(Internet!) Search for comprehensive weather information in a specific area. *returns a value*

<img src="img/weather_search.png" alt="[Seoul ▾] Search for [today ▾] weather information [forecast ▾]" width="705" class="blk">

(Internet!) Search for weather information in a specific area. *returns a value*

<img src="img/news_search.png" alt="[newsflash ▾] Search for [topic ▾] news" width="479" class="blk">

(Internet!) Retrieve search results with news keywords. *returns a value*

### Device

<img src="img/device_pibrain_button.png" alt="Check button [SW1 ▾]" width="282" class="blk">

Check button status. *returns a value*

<img src="img/device_pibrain_led_on.png" alt="Turn on LEDs ([0]) ([0]) ([0])" width="332" class="blk">

Turn on LED

<img src="img/device_pibrain_led_colour_on.png" alt="Turn on LEDs with color variable ([item ▾])" width="458" class="blk">

Turn on LED with a color variable.

<img src="img/device_pibrain_led_off.png" alt="Turn off LEDs" width="187" class="blk">

Turn off LED

<img src="img/device_pibrain_uart_init.png" alt="Connect [USB0 ▾]" width="238" class="blk">

Connect USB Device.

<img src="img/device_pibrain_uart_send.png" alt="Send (값) to USB Device" width="346" class="blk">

Send message to USB Device.

<img src="img/device_pibrain_uart_close.png" alt="Disconnect USB Device" width="283" class="blk">

Disconnect USB Device.

### Display

<img src="img/oled_set_font.png" alt="Set screen font size to ([30])" width="329" class="blk">

Set the font size on the screen.

<img src="img/oled_draw_text.png" alt="Save ([Hello]) to screen at ([0]) ([0])" width="461" class="blk">

Save text to the screen.

<img src="img/oled_draw_image_dynamic.png" alt="Save image [Select folder ▾] [Select file ▾] to screen" width="568" class="blk">

Save the selected image to the screen.

<img src="img/oled_draw_image.png" alt="Save image [Select folder ▾] ([image]) . [jpg ▾] to screen" width="663" class="blk">

Save the given image to the screen.

<img src="img/oled_draw_data.png" alt="Save image ([item ▾]) to screen" width="359" class="blk">

Save an image variable to the screen.

<img src="img/oled_draw_rectangle.png" alt="Save [Fill ▾] rectangle to screen at ([0]) ([0]) , ([0]) ([0])" width="601" class="blk">

Save a rectangle to the screen.

<img src="img/oled_draw_ellipse.png" alt="Save [Fill ▾] ellipse to screen at ([0]) ([0]) , ([0]) ([0])" width="572" class="blk">

Save an ellipse to the screen.

<img src="img/oled_draw_line.png" alt="Save line to screen at ([0]) ([0]) , ([0]) ([0])" width="472" class="blk">

Save a line to the screen.

<img src="img/oled_invert.png" alt="Invert screen" width="183" class="blk">

Invert the colors on the screen.

<img src="img/oled_show.png" alt="Show screen" width="182" class="blk">

Show what was saved to the screen.

<img src="img/oled_clear.png" alt="Clear screen" width="179" class="blk">

Clear the screen.

### Speech

<img src="img/speech_stt.png" alt="Listen for up to ([5]) seconds and convert to text" width="534" class="blk">

Listen with the robot microphone and turn speech into text when you stop talking. Runs on the robot; Korean and English are detected automatically. The first call takes a few extra seconds to get ready. On a board without a microphone it gives empty text. *returns a value*

<img src="img/speech_tts.png" alt="Save ([Hello]) with [Male 1 ▾] voice to [Select folder ▾] ([audio]) . [mp3 ▾]" width="884" class="blk">

Make speech on the robot and save it to a file. Korean and English are detected automatically.

<img src="img/speech_tts_play.png" alt="Say ([Hello]) with [Male 1 ▾] voice at ([80]) volume" width="601" class="blk">

Make speech on the robot and say it. Korean and English are detected automatically.

<img src="img/speech_set_llm_model.png" alt="Choose chat model [TheMaker KO ▾]" width="418" class="blk">

Choose the model before starting the chat server. Without it, the general model starts. With TheMaker emotion, [Say to AI] returns one emotion name instead of a reply: 기쁨 (happy), 뿌듯함 (proud), 슬픔 (sad), 화남 (angry), 걱정 (worried), 심심함 (bored), 피곤함 (tired), 보통 (neutral) or 도움필요 (needs help). The names stay in Korean.

There are four models: **General** (Korean and English, no tools — currently Google Gemma3 1B), **TheMaker KO** (Korean only, short and polite), **TheMaker EN** (English only) and **TheMaker emotion**, which recognizes the emotion of what is said — [Say … to AI] returns one emotion name instead of a reply (기쁨 happy, 뿌듯함 proud, 슬픔 sad, 화남 angry, 걱정 worried, 심심함 bored, 피곤함 tired, 보통 neutral, 도움필요 needs help; the names stay in Korean), so compare it with [if] to make a reaction. Words like being hit, hurt or a stranger give **도움필요**, so add a reaction that tells an adult. TheMaker KO and EN learned tools (light, look, move), but the [Say … to AI] block is text only — if the model tries to answer with a tool, that part is dropped and you get only the text. This block only chooses, so put it **before [Start LLM server]**. Without it the general model starts, and the choice lasts only in that program. TheMaker already has its speaking style inside the model, so it works best with the role of the [Say … to AI] block **left empty**. Only one model runs at a time.

<img src="img/speech_start_llm.png" alt="Start LLM server" width="218" class="blk">

Start LLM server.

<img src="img/speech_call_llm.png" alt="Say ([Hello]) to AI, as role (값)" width="449" class="blk">

Send text to the LLM server and get a reply. The role sets how the robot should answer. With the TheMaker emotion model, the role is not used and one emotion name comes back. *returns a value*

<img src="img/speech_stop_llm.png" alt="Stop LLM server" width="215" class="blk">

Stop the LLM server.

### Vision

<img src="img/vision_read.png" alt="Take a picture" width="201" class="blk">

Capture an image. *returns a value*

<img src="img/vision_read_usb.png" alt="Take a picture with USB camera [cam1 ▾]" width="463" class="blk">

Takes a picture with a USB camera (any camera that supports V4L2). cam1 and cam2 follow the USB port order (same names as the camera picker in Tools and Classifier). For the board camera, use the [Take a picture] block. *returns a value*

<img src="img/vision_imread_dynamic.png" alt="Load image file [Select folder ▾] [Select file ▾]" width="513" class="blk">

Load a specified image file. *returns a value*

<img src="img/vision_imread.png" alt="Load image file [Select folder ▾] ([image]) . [jpg ▾]" width="609" class="blk">

Load an image file. *returns a value*

<img src="img/vision_create_matte.png" alt="Create ([item ▾]) Color matte" width="344" class="blk">

Create a blank image filled with the chosen color. *returns a value*

<img src="img/vision_imwrite.png" alt="Save image ([item ▾]) to [Select folder ▾] ([image]) . [jpg ▾]" width="687" class="blk">

Save as an image file.

<img src="img/vision_imshow_to_ide.png" alt="Show image ([item ▾]) on the monitor" width="416" class="blk">

Show an image variable on the monitor (IDE run panel).

<img src="img/vision_imshow_to_oled.png" alt="Show image ([item ▾]) on the device screen" width="476" class="blk">

Show an image variable on the screen.

<img src="img/vision_rectangle.png" alt="On image ([item ▾]) , draw a rectangle at ([0]) ([0]) , ([0]) ([0]) with thickness ([2]) and color ([item ▾])" width="1040" class="blk">

Draws a rectangle on the image.

<img src="img/vision_circle.png" alt="On image ([item ▾]) , draw a circle at center ([0]) ([0]) with radius ([0]) , thickness ([2]) and color ([item ▾])" width="1082" class="blk">

Displays a circle in the image.

<img src="img/vision_line.png" alt="On image ([item ▾]) , draw a line at ([0]) ([0]) , ([0]) ([0]) with thickness ([2]) and color ([item ▾])" width="983" class="blk">

Displays a line in the image.

<img src="img/vision_text.png" alt="On image ([item ▾]) , at ([0]) ([0]) with size ([30]) and color ([item ▾]) , write ([Hello])" width="921" class="blk">

Display text on the image.

<img src="img/vision_transfer.png" alt="Convert image ([item ▾]) to [cartoon ▾] style" width="499" class="blk">

Transform image style. *returns a value*

<img src="img/vision_resize.png" alt="image ([item ▾]) resize to width ([100]) height ([100])" width="560" class="blk">

Resize the image. *returns a value*

<img src="img/make_bitmap_6x8.png" alt="6×8 dot picture" width="153" class="blk">

Turns the 6×8 picture you draw by tapping dots into an image (scaled to the camera size). *returns a value*

<img src="img/make_bitmap_8x4.png" alt="8×4 dot picture" width="174" class="blk">

Turns the 8×4 picture you draw by tapping dots into an image (scaled to the camera size). *returns a value*

<img src="img/make_bitmap_8x8.png" alt="8×8 dot picture" width="173" class="blk">

Turns the 8×8 picture you draw by tapping dots into an image (scaled to the camera size). *returns a value*

### Recognition

<img src="img/vision_face_detect.png" alt="Find faces in image ([item ▾])" width="336" class="blk">

Detect and identify faces in the specified image. *returns a value*

<img src="img/vision_face_detect_vis.png" alt="Show face ([item ▾]) in the image ([item ▾])" width="470" class="blk">

Show faces in the image.

<img src="img/vision_face_analyze.png" alt="Get age·gender·emotion of face ([item ▾]) in image ([item ▾])" width="635" class="blk">

Analyze face in image(age, gender, emotion) *returns a value*

<img src="img/vision_face_analyze_vis.png" alt="Show age·gender·emotion ([item ▾]) on image ([item ▾])" width="591" class="blk">

Show face analysis in the image

<img src="img/vision_face_landmark.png" alt="Find face ([item ▾]) landmark in the image ([item ▾])" width="551" class="blk">

Find face landmark in the image *returns a value*

<img src="img/vision_face_landmark_vis.png" alt="Show face landmark ([item ▾]) in the image ([item ▾])" width="564" class="blk">

Show face landmark in the image.

<img src="img/vision_face_mesh.png" alt="Get face direction·distance in image ([item ▾])" width="494" class="blk">

Analyze face direction/distance in the image. *returns a value*

<img src="img/vision_face_mesh_vis.png" alt="Show face direction·distance ([item ▾]) on image ([item ▾])" width="616" class="blk">

Show face direction/distance in the image

<img src="img/vision_facedb.png" alt="Face dictionary" width="214" class="blk">

Get the list of names in the face dictionary. *returns a value*

<img src="img/vision_facedb_train.png" alt="Train face ([item ▾]) in image ([item ▾]) as name ([pibo]) in the face dictionary" width="854" class="blk">

Train face from image.

<img src="img/vision_facedb_delete.png" alt="Delete name ([pibo]) from the face dictionary" width="544" class="blk">

Delete a specific face from training faces.

<img src="img/vision_facedb_recognize.png" alt="Find the name of face ([item ▾]) in image ([item ▾]) in the face dictionary" width="757" class="blk">

Recognize who faces are in an image. *returns a value*

<img src="img/vision_facedb_save.png" alt="Save the face dictionary to [Select folder ▾] ([facedb])" width="633" class="blk">

Save face training data to file.

<img src="img/vision_facedb_load.png" alt="Load the face dictionary from [Select folder ▾] ([facedb])" width="659" class="blk">

Load face training data from file.

<img src="img/vision_object_load_ext.png" alt="Load Object detection model [Select folder ▾] ([job1]) .onnx" width="686" class="blk">

Loads an object detection model. Type the name of a model file from easydetect (such as job1.onnx) without .onnx. Its class names and threshold are inside the file.

<img src="img/vision_object.png" alt="Find objects in the image ([item ▾])" width="391" class="blk">

Find objects in the image. *returns a value*

<img src="img/vision_object_raw.png" alt="Find objects in the image ([item ▾]) (original values)" width="557" class="blk">

Find objects in the image. (RAW) *returns a value*

<img src="img/vision_object_vis.png" alt="Show objects ([item ▾]) in the image ([item ▾])" width="499" class="blk">

Show objects in the image.

<img src="img/vision_qr.png" alt="Find QR in the image ([item ▾])" width="349" class="blk">

Find QR in the image. *returns a value*

<img src="img/vision_qr_raw.png" alt="Find QR in the image ([item ▾]) (original values)" width="515" class="blk">

Find QR in the image. (RAW) *returns a value*

<img src="img/vision_qr_vis.png" alt="Show QR ([item ▾]) in the image ([item ▾])" width="457" class="blk">

Show QR codes in the image.

<img src="img/vision_pose.png" alt="Detect poses in image ([item ▾])" width="364" class="blk">

Identify and analyze human poses in the specified image. *returns a value*

<img src="img/vision_pose_vis.png" alt="Show pose data ([item ▾]) in the image ([item ▾])" width="524" class="blk">

Show pose data in the image.

<img src="img/vision_analyze_pose.png" alt="Get [pose analysis ▾] from pose data ([item ▾])" width="511" class="blk">

Evaluate and interpret pose data from the image and save the results. *returns a value*

<img src="img/vision_hand_gesture_load.png" alt="Load Hand gesture model [gesture_recognizer ▾]" width="533" class="blk">

Load Hand gesture model.

<img src="img/vision_hand_gesture_load_ext.png" alt="Load Hand gesture model [Select folder ▾] ([gesture_recognizer]) .task" width="795" class="blk">

Load Hand gesture model

<img src="img/vision_hand_gesture.png" alt="Check hand gesture in the image ([item ▾])" width="466" class="blk">

Recognize Hand gesture in the image. *returns a value*

<img src="img/vision_hand_gesture_vis.png" alt="Show hand gesture ([item ▾]) in the image ([item ▾])" width="555" class="blk">

Show hand gesture in the image.

<img src="img/vision_marker_detect.png" alt="Find ([5]) cm markers in image ([item ▾])" width="447" class="blk">

Detect Marker in the specified image. *returns a value*

<img src="img/vision_marker_detect_vis.png" alt="Show marker ([item ▾]) in the image ([item ▾])" width="495" class="blk">

Show marker in the image.

<img src="img/vision_load_cf.png" alt="Load classification model [Select folder ▾] ([model name])" width="669" class="blk">

Load a model you taught and saved in the Classifier. Folder mymodel, then the model name. (image, hand, face, pose)

<img src="img/vision_predict_cf.png" alt="Classify image ([item ▾]) with the classification model" width="577" class="blk">

Classify the image with the loaded classification model and return the best matching name. Hand, face and pose models return empty text when no hand, face or body is in view. *returns a value*

<img src="img/vision_predict_cf_vis.png" alt="Show the classification result on image ([item ▾])" width="522" class="blk">

Draws what the last [Classify image … with the classification model] saw on that image: points and bones for hand and pose, points for face, plus the class name and probability.

### Utilities

<img src="img/utils_sleep.png" alt="Delay for ([1]) seconds" width="282" class="blk">

Pause the process for a specified duration of seconds.

<img src="img/utils_time.png" alt="Get time data" width="196" class="blk">

Retrieve the current time value. *returns a value*

<img src="img/utils_current_time.png" alt="Get current time" width="222" class="blk">

Obtain the current time. *returns a value*

<img src="img/utils_include.png" alt="Check if ( ) is included in ( )" width="381" class="blk">

Verify if an element is included in a list or array. *returns a value*

<img src="img/utils_dict_get.png" alt="Get value of key ([Key name]) from dictionary ([my_dict ▾])" width="670" class="blk">

Retrieve the value associated with a specific key in a dictionary. *returns a value*

<img src="img/utils_dict_set.png" alt="Append { ([Key name]) : ( ) } to dictionary ([my_dict ▾])" width="661" class="blk">

Add a new key-value pair to an existing dictionary.

<img src="img/variables_set.png" alt="set [my_dict ▾] to (Create empty dictionary)" width="496" class="blk">

Sets this variable to be equal to the input.

<img src="img/utils_array_slice_set.png" alt="Set range [ ([0]) : ([0]) , ([0]) : ([0]) ] of ([item ▾]) to ([item ▾])" width="654" class="blk">

Set the values of the specified range in the array.

<img src="img/utils_check_path.png" alt="Check if ([Path]) [File ▾] exists" width="417" class="blk">

Confirm the existence of a file or directory. *returns a value*

<img src="img/utils_typecast_string.png" alt="Convert ([1]) to text" width="262" class="blk">

Change a variable's type to String. *returns a value*

<img src="img/utils_typecast_number.png" alt="Convert ([1]) to [Integer ▾] number" width="461" class="blk">

Convert a variable to a specific numeric type. (Integer or Float) *returns a value*

<img src="img/utils_calculate_angle.png" alt="Get angle of ([item ▾]) - ([item ▾]) - ([item ▾])" width="490" class="blk">

Get angle *returns a value*

## Easy blocks

Choose [Easy] in **[Easy | All]** on the editor bar to get fewer categories and the blocks below. They hide the camera, variables and images inside the block so you only pick. The Easy toolbox also has basic blocks such as [if], [repeat], lights and speak, and you can mix Easy and All blocks in one program.

### Easy · Start · Repeat

<img src="img/ez_forever.png" alt="forever ?" width="168" class="blk">

Repeats the blocks inside until you stop.

### Easy · Speak · Sound

<img src="img/ez_sound.png" alt="play sound Ding" width="250" class="blk">

Goes on to the next block when the sound is done.

<img src="img/ez_note.png" alt="play note Do" width="217" class="blk">

Goes on to the next block when the sound is done.

<img src="img/ez_music.png" alt="play music (none)" width="266" class="blk">

Starts the music and goes on to the next block.

<img src="img/ez_music_stop.png" alt="stop music" width="163" class="blk">

Stops the music that is playing.

### Easy · Screen

<img src="img/ez_picture.png" alt="show smile on device screen" width="412" class="blk">

Shows the picture you chose on the screen.

<img src="img/ez_text.png" alt="show (“ Hello ”) on device screen" width="416" class="blk">

Shows text or a number on the device screen.

<img src="img/ez_clear.png" alt="clear device screen" width="244" class="blk">

Clears the device screen.

### Easy · Sensors

<img src="img/ez_button.png" alt="button 1 pressed?" width="259" class="blk">

Checks right now. Use it inside forever to wait for it. *returns a value*

### Easy · Camera

<img src="img/ez_photo.png" alt="take a photo as is and show on monitor screen" width="581" class="blk">

Put it in forever to see it like a video.

### Easy · AI Eyes

<img src="img/ez_seen.png" alt="camera sees a face ?" width="290" class="blk">

Takes one camera picture and looks. *returns a value*

<img src="img/ez_gesture.png" alt="hand is thumbs up ?" width="280" class="blk">

Takes one camera picture and looks. *returns a value*

<img src="img/ez_emotion.png" alt="face is smiling ?" width="239" class="blk">

Takes one camera picture and looks. *returns a value*
