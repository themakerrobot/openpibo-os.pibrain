# 로봇 API 서버 만들기 / Build a robot API server
# 다른 컴퓨터에서 이 로봇에게 말하기·보기·불빛을 시키는 작은 서버입니다. 출력에 나온 주소를 브라우저로 여세요.
# A small server that lets another computer ask this robot to speak, look and light up. Open the printed address.
import os
import secrets
from threading import Lock

import cv2
import uvicorn
from fastapi import Depends, FastAPI, HTTPException, Response
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field

from openpibo.audio import Audio
from openpibo.device import DeviceByPiBrain
from openpibo.speech import SpeechOnDevice
from openpibo.vision_camera import Camera
from openpibo.vision_detect import Detect

PORT = 8000
KEY = secrets.token_hex(3)    # 켤 때마다 바뀌는 열쇠. 모르면 쓸 수 없다 / a new key every run; needed for every call

camera, detect, device, audio, tts = Camera(), Detect(), DeviceByPiBrain(), Audio(), SpeechOnDevice()
eyes, mouth = Lock(), Lock()    # 카메라와 스피커는 한 번에 한 명만 / one user at a time
app = FastAPI(docs_url=None, redoc_url=None)


def check(key: str = ''):
    if key != KEY:
        raise HTTPException(401, 'wrong key')


class Say(BaseModel):
    text: str = Field(min_length=1, max_length=100)


class Light(BaseModel):
    r: int = Field(ge=0, le=255)
    g: int = Field(ge=0, le=255)
    b: int = Field(ge=0, le=255)


@app.post('/say', dependencies=[Depends(check)])
def say(body: Say):
    with mouth:
        audio.play(tts.tts(body.text, filename='/home/pi/code/say.wav', voice='f1'), volume=80, background=False)
    return {'ok': True}


@app.get('/see', dependencies=[Depends(check)])
def see():
    with eyes:
        return {'objects': detect.detect_object(camera.read())}


@app.get('/photo', dependencies=[Depends(check)])
def photo():
    with eyes:
        jpg = cv2.imencode('.jpg', camera.read(), [cv2.IMWRITE_JPEG_QUALITY, 80])[1]
    return Response(jpg.tobytes(), media_type='image/jpeg')


@app.post('/light', dependencies=[Depends(check)])
def light(body: Light):
    device.led_on(body.r, body.g, body.b)
    return {'ok': True}


@app.get('/', dependencies=[Depends(check)], response_class=HTMLResponse)
def page():
    return '''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Robot API</title><body style="font:16px sans-serif;max-width:640px;margin:24px auto;padding:0 16px">
<h1>Robot API</h1><img id="p" alt="" style="width:320px;background:#ddd"><pre id="o"></pre>
<p><button onclick="shot()">photo</button> <button onclick="call('GET','/see')">see</button>
<button onclick="call('POST','/light',{r:255,g:0,b:0})">red</button>
<button onclick="call('POST','/light',{r:0,g:0,b:0})">off</button></p>
<p><input id="t" value="안녕하세요"> <button onclick="call('POST','/say',{text:t.value})">say</button></p>
<script>const q=location.search,t=document.getElementById('t'),o=document.getElementById('o'),p=document.getElementById('p');
function shot(){p.src='/photo'+q+'&n='+Date.now()}
async function call(m,u,b){o.textContent='...';const r=await fetch(u+q,{method:m,headers:{'Content-Type':'application/json'},body:b&&JSON.stringify(b)});
o.textContent=r.status+' '+JSON.stringify(await r.json(),null,1)}shot()</script>'''


ip = (os.popen('hostname -I').read().split() or ['localhost'])[0]
print(f'open http://{ip}:{PORT}/?key={KEY}')
print('press [Stop] when you are done')
uvicorn.run(app, host='0.0.0.0', port=PORT, log_level='warning')

# PC 에서 부르기 / Call it from your PC (pip install requests)
#   import requests
#   URL, KEY = 'http://<IP>:8000', '<key>'
#   print(requests.get(URL + '/see', params={'key': KEY}).json())
#   requests.post(URL + '/say', params={'key': KEY}, json={'text': 'Hello'})
# 더 해 보기 / Try more: '/buttons' 를 더해 누른 버튼을 알려 주세요 / add '/buttons' to report pressed buttons
