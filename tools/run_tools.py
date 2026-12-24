"""
run_tools.py — Pibo Brain Tools Server (포트: 50000, Pibo 도구와 같다)
"""

import os
import re
import asyncio
import argparse
from openpibo.modules.wavebars import wave_bars
import base64
import cv2
import subprocess
import threading
import queue as _queue

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse, FileResponse, RedirectResponse, Response
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

# ── 전역 리소스 ───────────────────────────────────────────────
device  = None
buttons = None   # ButtonWatcher(261113) — 버튼만 10ms 마다 읽는 스레드
oled    = None
camera  = None
face    = None
face_tool = None   # [얼굴 구분] 타일(261113) — 얼굴 인식을 올릴 때 같이 만든다
detect  = None
audio   = None
speech  = None

# ── 카메라 / 비전 상태 ────────────────────────────────────────
vision_en     = False
vision_task   = None
vision_type   = 'camera'
latest_proc   = None   # 마지막으로 처리한 그림(numpy). JPEG 로는 누가 달라고 할 때만 만든다
latest_seq    = 0      # 새 그림이 올 때마다 1 씩 — /camera_stream 이 같은 그림을 다시 보내지 않게
latest_result = ''
latest_img    = None
camera_lock   = asyncio.Lock()
cam_no        = 0      # 0 = 보드 카메라, 1~ = USB 카메라(261120, [카메라] 고르기). 꺼져 있을 때 고르면 다음에 켤 때 쓴다
cam_rw_lock   = threading.Lock()   # 카메라를 바꾸는 동안 비전 루프가 옛 카메라를 읽지 않게
marker_length = 5.0

ENV_PATH = '/home/pi/.pyenv/bin'
TTS_FILE = '/home/pi/.tmp_tools.wav'
NETWORK_DISP = '/home/pi/openpibo-os/system/network_disp.py'

# ── network_disp 프로세스 관리 ────────────────────────────────
net_disp_proc = None
net_disp_lock = threading.Lock()

def start_network_disp():
    """network_disp.py 프로세스 시작 (기존 프로세스 종료 후)"""
    global net_disp_proc
    with net_disp_lock:
        _kill_net_disp()
        try:
            net_disp_proc = subprocess.Popen(
                [f'{ENV_PATH}/python3', NETWORK_DISP],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            print('[network_disp] started')
        except Exception as e:
            print(f'[network_disp] start failed: {e}')

def stop_network_disp():
    """network_disp.py 프로세스 종료"""
    with net_disp_lock:
        _kill_net_disp()

def _kill_net_disp():
    global net_disp_proc
    if net_disp_proc and net_disp_proc.poll() is None:
        try:
            net_disp_proc.terminate()
            net_disp_proc.wait(timeout=2)
        except Exception:
            try: net_disp_proc.kill()
            except: pass
    net_disp_proc = None

# ── OLED 전용 스레드 ──────────────────────────────────────────
_oled_queue = _queue.Queue(maxsize=1)
# LCD(SPI)는 카메라 그림(_oled_worker)·/oled_text·/oled_clear 가 각자 다른 스레드에서 쓴다. 한 번에 하나만 쓰게 잠근다
oled_lock = threading.Lock()

def _oled_worker():
    while True:
        img = _oled_queue.get()
        if img is None:
            break
        try:
            with oled_lock:
                oled.imshow(img)
        except Exception as e:
            print(f'[oled_worker] {e}')

threading.Thread(target=_oled_worker, daemon=True).start()

def oled_show_img(img):
    try:
        _oled_queue.put_nowait(img)
    except _queue.Full:
        try: _oled_queue.get_nowait()
        except: pass
        try: _oled_queue.put_nowait(img)
        except: pass

# ── 유틸 ─────────────────────────────────────────────────────
# 카메라 그림은 기기 LCD 로 간다. 웹은 [캡처] 할 때만 한 장 받는다(260929).
# 전엔 카메라가 켜져 있는 동안 매 장(초당 약 5장)을 JPEG+base64 로 만들어 두었다 — 받는 사람이 없어도.
def to_jpeg(img):
    # 긴 변을 320 으로, 비율은 그대로. PiBrain 카메라는 세로(480x640)라 240x320 이 된다.
    # 전엔 늘 320x240(가로)으로 줄여 웹에 보낸 사진이 옆으로 찌그러졌다(260930)
    h, w = img.shape[:2]
    s = 320 / max(h, w)
    small = cv2.resize(img, (max(1, round(w * s)), max(1, round(h * s))), interpolation=cv2.INTER_AREA)
    ret, buf = cv2.imencode('.jpg', small, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
    return buf.tobytes() if ret else None

def to_base64(img):
    b = to_jpeg(img)
    return base64.b64encode(b).decode('utf-8') if b else None

# ── 비전 처리 ─────────────────────────────────────────────────
def process_frame(img, vtype):
    res = ''
    try:
        if vtype == 'grayscale':
            img = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
        elif vtype == 'canny':
            img = cv2.Canny(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), 200, 200)
            img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
        elif vtype == 'edgePreservingFilter':
            img = cv2.edgePreservingFilter(img)
        elif vtype == 'cartoon':
            img = cv2.stylization(img)
        elif vtype == 'sketch_rgb':
            _, img = cv2.pencilSketch(img, sigma_s=100, sigma_r=0.2, shade_factor=0.018)
        elif vtype == 'detail':
            img = cv2.detailEnhance(img)
        elif vtype == 'qr':
            items = detect.detect_qr(img)
            detect.detect_qr_vis(img, items)
            res = ' | '.join([f"{i['data']}({i['type']})" for i in items if i['type']])
        elif vtype == 'face':
            items = face.detect_face(img)
            face.detect_face_vis(img, items)
            if items:
                info = face.analyze_face(img, max(items, key=lambda x:(x[2]-x[0])*(x[3]-x[1])))
                res = f"{info['gender']}, {info['age']}, {info['emotion']}"   # 파이보 도구와 같은 모양(언어와 상관없이)
        elif vtype == 'face_landmark':
            mesh = face.detect_mesh(img)
            face.detect_mesh_vis(img, mesh)
            res = ' | '.join([f"{d['distance']}cm/{d['direction']}" for d in mesh])
        elif vtype == 'face_id':
            res = face_tool.process(img) if face_tool else ''
        elif vtype == 'object':
            items = detect.detect_object(img)
            detect.detect_object_vis(img, items)
            res = ' | '.join([f"{i['name']}({i['score']}%)" for i in items])
        elif vtype == 'hand':
            if detect.hand_gesture_recognizer is None:
                detect.load_hand_gesture_model()
            items = detect.recognize_hand_gesture(img)
            detect.recognize_hand_gesture_vis(img, items)
            res = ' | '.join([f"{i['name']}({i['score']})" for i in items])
        elif vtype == 'pose':
            result = detect.detect_pose(img)
            detect.detect_pose_vis(img, result)
            poses = detect.analyze_pose(result)
            res = ' | '.join(poses) if poses else ''
        elif vtype == 'marker':
            items = detect.detect_marker(img, marker_length)
            detect.detect_marker_vis(img, items)
            res = ' | '.join([f"id:{i['id']} {i['distance']}cm" for i in items])
    except Exception as e:
        print(f'[process_frame:{vtype}] {e}')
    return img, res

def camera_read():
    with cam_rw_lock:
        return camera.read() if camera is not None else None

# ── 비전 루프 ─────────────────────────────────────────────────
async def vision_loop():
    global latest_proc, latest_seq, latest_result, latest_img
    while vision_en:
        try:
            img = await asyncio.to_thread(camera_read)
            if img is None:
                await asyncio.sleep(0.3)
                continue
            latest_img = img
            if vision_type != 'camera':
                proc_img, res = await asyncio.to_thread(process_frame, img.copy(), vision_type)
                latest_result = res
            else:
                proc_img = img
                latest_result = ''
            latest_proc = proc_img
            latest_seq += 1
            if oled:
                oled_show_img(proc_img)
            await asyncio.sleep(0.2)
        except Exception as e:
            print(f'[vision_loop] {e}')
            await asyncio.sleep(1)

async def toggle_camera(on: bool):
    global vision_en, camera, vision_task
    async with camera_lock:
        if on and not vision_en:
            # 카메라 켤 때: network_disp 종료 (OLED 점유 충돌 방지)
            await asyncio.to_thread(stop_network_disp)
            if camera is None:
                from openpibo.vision_camera import Camera
                cam = await asyncio.to_thread(Camera, cam_no)
                try:
                    await asyncio.to_thread(cam.read)   # 보드 카메라는 처음 read 때 연다(261120) — 여기서 열어 본다
                except Exception:
                    await asyncio.to_thread(cam.release)
                    raise
                camera = cam
            vision_en = True
            vision_task = asyncio.create_task(vision_loop())
        elif not on and vision_en:
            vision_en = False
            if vision_task:
                # cancel() 은 to_thread 로 도는 camera.read/process_frame 스레드를 멈추지 못한다. 그대로 release 하면
                # 다른 스레드가 capture_array 하는 도중에 cap.stop()/close() 가 겹친다(261001). 루프가 지금 장을 끝내고
                # vision_en 을 보고 스스로 나오길 기다린다. 얼굴 분석처럼 한 장이 오래 걸리면 5초에서 끊는다
                try:
                    await asyncio.wait_for(asyncio.shield(vision_task), timeout=5)
                except asyncio.TimeoutError:
                    print('[camera] vision loop did not stop in 5s — cancel')
                    vision_task.cancel()
                    try: await vision_task
                    except asyncio.CancelledError: pass
                vision_task = None
            if camera:
                await asyncio.to_thread(camera.release)
                camera = None
            # 카메라 끌 때: network_disp 재시작
            await asyncio.to_thread(start_network_disp)

# ── Lazy loaders ─────────────────────────────────────────────
# 한꺼번에 여러 요청이 와도 한 번만 올린다(전엔 확인 → 올리기 사이가 비어 TTS 약 330MB 등이 두 번 올라갔다)
face_load_lock   = threading.Lock()
detect_load_lock = threading.Lock()
audio_load_lock  = threading.Lock()
speech_load_lock = threading.Lock()
async def ensure_face():
    if face: return face
    def _load():
        global face
        with face_load_lock:
            if face: return
            from openpibo.vision_face import Face
            f = Face()
            f.preload()   # 라이브러리는 처음 쓸 때 올리지만(261126) 도구는 타일을 고른 뒤 바로 결과가 나오게 미리
            global face_tool
            try:
                import openpibo_models
                from openpibo.modules.face_tool import FaceTool
                face_tool = FaceTool(f, font_path=openpibo_models.filepath('KDL.ttf'))
            except Exception as e:
                print(f'[face_tool] {e}')
            face = f
    await asyncio.to_thread(_load)
    return face

async def ensure_detect():
    if detect: return detect
    def _load():
        global detect
        with detect_load_lock:
            if detect: return
            from openpibo.vision_detect import Detect
            detect = Detect()
    await asyncio.to_thread(_load)
    return detect

async def ensure_audio():
    if audio: return audio
    def _load():
        global audio
        with audio_load_lock:
            if audio: return
            from openpibo.audio import Audio
            audio = Audio()
    await asyncio.to_thread(_load)
    return audio

async def ensure_speech():
    if speech: return speech
    def _load():
        global speech
        with speech_load_lock:
            if speech: return
            from openpibo.speech import SpeechOnDevice
            speech = SpeechOnDevice()
    await asyncio.to_thread(_load)
    return speech

# ── 백그라운드 초기화 ─────────────────────────────────────────
async def background_init():
    def _init():
        global device, oled, buttons
        try:
            from openpibo.device import DeviceByPiBrain
            from openpibo.modules.buttons import ButtonWatcher
            device = DeviceByPiBrain()
            device.led_off()
            buttons = ButtonWatcher(device)
        except Exception as e:
            print(f'[device] {e}')
        try:
            from openpibo.oled import OledByPiBrain as Oled
            with oled_lock:
                oled = Oled()
                oled.clear()
        except Exception as e:
            print(f'[oled] {e}')
        # OLED 초기화 완료 후 network_disp 시작
        start_network_disp()
    await asyncio.to_thread(_init)
    print('[tools] device/oled ready')

# ── Lifespan ─────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    threading.Thread(target=lambda: asyncio.run(background_init()), daemon=True).start()
    yield
    if vision_en:
        await toggle_camera(False)
    stop_network_disp()
    if device:
        try: device.led_off()
        except: pass
    # 끝날 때 LCD 를 검게 지우지 않고 IP 화면을 그리고 끝낸다(261126 — 체험 앱과 같게). 전엔 oled.clear() 라
    # IDE 가 IP 화면을 그린 뒤에 검게 지워지거나(꺼지는 중을 '꺼짐' 으로 봄), 코드 실행 뒤 화면을 안 쓰는 프로그램이면 검은 채 남았다
    try:
        with oled_lock:
            subprocess.run([f'{ENV_PATH}/python3', NETWORK_DISP], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15)
    except Exception as e:
        print(f'[network_disp] exit draw failed: {e}')

# ── App ──────────────────────────────────────────────────────
# 글꼴은 IDE(80) 한 벌을 세 앱이 같이 쓴다(260929). 이 서버의 글꼴 주소는 IDE 주소로 영구 이동시킨다.
# 브라우저 캐시는 호스트가 같으면 포트가 달라도 같이 쓰므로, 한 번 받으면 IDE·도구·분류기가 다시 받지 않는다.
# 전엔 앱마다 사본이라 처음 열 때 앱마다 최대 1.3MB(Pretendard) + 아이콘 글꼴을 따로 받았다.
# IDE 는 CORS 를 모두 허용한다(글꼴은 CORS 로 받는다). PIBO_IDE_PORT 는 시험용(기본 80)
SHARED_FONT = re.compile(r'^/(static/fonts/Pretendard-[\w.-]+\.woff2|static/fonts/gowun/[\w.-]+\.(?:woff2|css)|webfonts/fa-[\w.-]+\.(?:woff2|ttf))$')   # 학습지 제목 글꼴 Gowun Batang 도 IDE 것을 같이 쓴다(261123)

class SharedFonts:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        m = SHARED_FONT.match(scope.get('path', '')) if scope['type'] == 'http' else None
        if m:
            port = int(os.environ.get('PIBO_IDE_PORT', 80))
            host = (dict(scope.get('headers') or []).get(b'host', b'').decode('latin-1').rsplit(':', 1)[0]) or '127.0.0.1'
            url = f"http://{host}{'' if port == 80 else f':{port}'}/{m.group(1)}"
            await RedirectResponse(url, status_code=301, headers={'Cache-Control': 'public, max-age=604800'})(scope, receive, send)
            return
        await self.app(scope, receive, send)


app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True,
    allow_methods=["*"], allow_headers=["*"])
# 첫 화면 JS·CSS 를 압축해서 보낸다(수업에서 여러 대가 한 공유기로 받는다).
# SSE(/button_stream·/camera_stream)는 빼야 한다 — 기기의 starlette 0.41.2 GZipMiddleware 는 text/event-stream 도 압축하는데,
# 압축기가 작은 이벤트를 모아 두고 스트림이 끝날 때까지 내보내지 않아 [버튼] 화면이 끝내 안 바뀌었다(261001 재현: 30개 이벤트가
# 2조각으로, 3초 뒤 한꺼번에). starlette 0.45 부터는 GZip 이 스스로 뺀다
class GZipExceptSSE:
    def __init__(self, app):
        self.app = app
        self.gzip = GZipMiddleware(app, minimum_size=1000)

    async def __call__(self, scope, receive, send):
        if scope['type'] == 'http' and scope.get('path', '').endswith('_stream'):
            await self.app(scope, receive, send)
        else:
            await self.gzip(scope, receive, send)

app.add_middleware(GZipExceptSSE)
app.add_middleware(SharedFonts)
app.mount("/static", StaticFiles(directory="static"), name="static")
# all.min.css 가 ../webfonts/ 를 찾는다. 없으면 아이콘이 빈칸으로 나온다(260924 전에는 그래서 이모지를 썼다)
# /webfonts 는 마운트하지 않는다 — SharedFonts 가 fa-* 요청을 IDE(80)로 넘긴다(261120, 쓰지 않던 사본 폴더를 지움)

@app.get('/', response_class=HTMLResponse)
async def index(request: Request):
    # 템플릿은 Jinja 문법을 안 쓴다. 파일을 그대로 보낸다(starlette 1.0 에서 옛 TemplateResponse 호출이 500)
    return FileResponse(os.path.join(os.path.dirname(os.path.abspath(__file__)), "templates", "index.html"), media_type="text/html",
                        headers={"Cache-Control": "no-cache"})

@app.get('/health')
async def health():
    return JSONResponse({"ok": True})

# ── 카메라 ───────────────────────────────────────────────────
@app.get('/camera')
async def camera_ctrl(d: str):
    try:
        await toggle_camera(d == 'on')
    except Exception as e:   # 카메라를 못 켰다(고른 USB 카메라가 빠짐 등) — 화면이 버튼을 되돌리고 안내한다(261120)
        print(f'[camera] {e}')
        await asyncio.to_thread(start_network_disp)
        return JSONResponse({"ok": False, "error": str(e)})
    return JSONResponse({"ok": True})

# [카메라] 고르기(261120) — 보드 카메라 + 꽂혀 있는 USB 카메라. 목록은 고르는 칸을 열 때마다 새로 읽는다
@app.get('/cam_list')
async def cam_list():
    from openpibo.vision_camera import Camera
    try:
        usb = await asyncio.to_thread(Camera.usb_cameras)
    except Exception as e:
        print(f'[cam_list] {e}')
        usb = []
    return JSONResponse({"list": [{"cam": 0, "name": ""}] + [{"cam": c['cam'], "name": c['name']} for c in usb], "cur": cam_no})

@app.get('/cam_select')
async def cam_select(n: int = 0):
    """카메라가 켜져 있으면 새 카메라를 먼저 열어 한 장 읽어 보고, 되면 바꾼다(안 되면 그대로). 꺼져 있으면 고르기만"""
    global cam_no
    if not 0 <= n <= 9:
        return JSONResponse({"ok": False, "cam": cam_no, "error": '"n" must be 0~9'})
    async with camera_lock:
        if n == cam_no:
            return JSONResponse({"ok": True, "cam": n})
        if camera is None:
            cam_no = n
            return JSONResponse({"ok": True, "cam": n})
        from openpibo.vision_camera import Camera
        new = None
        try:
            new = await asyncio.to_thread(Camera, n)
            await asyncio.to_thread(new.read)
        except Exception as e:
            print(f'[cam_select] {n}: {e}')
            if new is not None:
                try: await asyncio.to_thread(new.release)
                except Exception: pass
            return JSONResponse({"ok": False, "cam": cam_no, "error": str(e)})
        def swap():
            global camera
            with cam_rw_lock:
                old, camera = camera, new
            return old
        old = await asyncio.to_thread(swap)
        cam_no = n
        try:
            await asyncio.to_thread(old.release)
        except Exception as e:
            print(f'[cam_select] release: {e}')
        return JSONResponse({"ok": True, "cam": n})

@app.get('/camera_stream')
async def camera_stream(request: Request):
    # 화면에서는 안 쓴다(외부 도구용으로 남겨 둔다). 새 그림일 때만 보낸다 — 전엔 같은 그림을 0.1초마다 다시 보냈다
    async def gen():
        sent = -1
        while True:
            if await request.is_disconnected(): break
            if latest_proc is not None and latest_seq != sent:
                sent = latest_seq
                b64 = await asyncio.to_thread(to_base64, latest_proc)
                if b64:
                    yield f"data: {b64}\n\n"
            await asyncio.sleep(0.1)
    return StreamingResponse(gen(), media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

@app.get('/capture.jpg')
async def capture_jpg():
    """[캡처] — 지금 그림 한 장을 JPEG 바이트로(화면이 쓴다)"""
    b = await asyncio.to_thread(to_jpeg, latest_proc) if latest_proc is not None else None
    if not b:
        return Response(status_code=204)
    return Response(content=b, media_type='image/jpeg', headers={'Cache-Control': 'no-store'})

@app.get('/capture_frame')
async def capture_frame():
    """예전 형식(base64 JSON). 외부 도구용으로 남겨 둔다"""
    if latest_proc is None:
        return JSONResponse({"frame": None})
    return JSONResponse({"frame": await asyncio.to_thread(to_base64, latest_proc)})

@app.get('/vision_result')
async def vision_result():
    return JSONResponse({"result": latest_result})

@app.get('/vision_type')
async def set_vision_type(t: str, ml: float = 5.0):
    global vision_type, marker_length
    vision_type = t
    marker_length = ml
    if t in ('face', 'face_landmark', 'face_id'):
        asyncio.create_task(ensure_face())
    elif t in ('qr', 'object', 'hand', 'pose', 'marker'):
        asyncio.create_task(ensure_detect())
    return JSONResponse({"ok": True, "type": t})

# ── [얼굴 구분] 타일(261113) ─────────────────────────────────
# 파이보 도구와 같은 REST 모양이다(몸통은 openpibo/modules/face_tool.py — 두 리포 같은 파일).
# 얼굴 정보는 /home/pi/code/facedb — IDE 블록 [얼굴 사전 불러오기] 의 기본값과 같다. 등록은 지금 카메라 그림으로 한다
def _face_list(ok=True, msg='', count=0, name=''):
    ft = face_tool
    return JSONResponse({'ok': ok, 'msg': msg, 'count': count, 'name': name, 'names': ft.names() if ft else [],
                         'threshold': ft.threshold if ft else 0.4, 'ready': ft is not None, 'error': ft.error if ft else ''})

async def _face_ready():
    try:
        await ensure_face()
    except Exception as e:
        print(f'[face] {e}')
    return face_tool

@app.get('/face/list')
async def face_list():
    await _face_ready()
    return _face_list()

@app.post('/face/train')
async def face_train(request: Request):
    ft = await _face_ready()
    if ft is None:
        return _face_list(False, 'face_err_loading')
    if not vision_en or latest_img is None:
        return _face_list(False, 'face_err_camera')
    try:
        body = await request.json()
    except Exception:
        body = {}
    ok, msg, count = await asyncio.to_thread(ft.train, latest_img.copy(), body.get('name', ''))
    if ok:
        return _face_list(True, 'face_trained', count, msg)
    return _face_list(False, msg)

@app.post('/face/delete')
async def face_delete(request: Request):
    ft = await _face_ready()
    if ft is None:
        return _face_list(False, 'face_err_loading')
    try:
        body = await request.json()
    except Exception:
        body = {}
    await asyncio.to_thread(ft.delete, str(body.get('name', '')))
    return _face_list()

@app.post('/face/threshold')
async def face_threshold(request: Request):
    ft = await _face_ready()
    if ft is None:
        return _face_list(False, 'face_err_loading')
    try:
        body = await request.json()
        ft.set_threshold(body.get('value', 0.4))
    except Exception:
        return _face_list(False, 'face_err_threshold')
    return _face_list()

@app.get('/face/export')
async def face_export():
    ft = await _face_ready()
    if ft is None:
        return JSONResponse({'ok': False, 'msg': 'face_err_loading'}, status_code=503)
    data = await asyncio.to_thread(ft.export_bytes)
    return Response(content=data, media_type='application/json',
                    headers={'Content-Disposition': 'attachment; filename="facedb.json"'})

@app.post('/face/import')
async def face_import(request: Request):
    ft = await _face_ready()
    if ft is None:
        return _face_list(False, 'face_err_loading')
    data = await request.body()
    if len(data) > 5 * 1024 * 1024:
        return _face_list(False, 'face_err_file')
    try:
        await asyncio.to_thread(ft.import_bytes, data)
    except Exception as e:
        print(f'[face_import] {e}')
        return _face_list(False, 'face_err_file')
    return _face_list(True, 'face_imported')

# ── LED ──────────────────────────────────────────────────────
# rpi_ws281x 의 show() 는 앞 DMA 전송이 끝나길 기다린다. 이벤트 루프에서 직접 부르면 그게 멈췄을 때 서버 전체(버튼·카메라·
# /health)가 같이 멈춘다(261001). 스레드에서 부르고 2초면 끊어 오류를 돌려준다. 동시에 둘이 쓰지 않게 잠근다
led_lock = threading.Lock()

def _led(fn, *a):
    if device is None:
        raise RuntimeError('device not ready')
    with led_lock:
        fn(*a)

async def led_call(fn, *a):
    try:
        await asyncio.wait_for(asyncio.to_thread(_led, fn, *a), timeout=2)
        return JSONResponse({"ok": True})
    except asyncio.TimeoutError:
        print('[led] show() did not return in 2s')
        return JSONResponse({"ok": False, "error": "err_led_timeout"})
    except Exception as e:
        return JSONResponse({"ok": False, "error": str(e)})

@app.get('/led')
async def led_ctrl(r: int = 0, g: int = 0, b: int = 0):
    return await led_call(lambda *c: device.led_on(*c), r, g, b)

@app.get('/led_off')
async def led_off():
    return await led_call(lambda: device.led_off())

# ── 버튼 ─────────────────────────────────────────────────────
@app.get('/button_stream')
async def button_stream(request: Request):
    # 상태는 ButtonWatcher(10ms 마다 읽는 스레드)가 들고 있다. 여기서는 0.05초마다 바뀐 게 있는지만 보고
    # {"state": {"1": "on"|"off", ...}, "press": [눌린 버튼 번호...]} 를 보낸다(261113).
    # 전엔 여기서 직접 0.1초마다 그 순간 상태만 읽어, 서버가 바쁘거나 그 사이에 눌렀다 떼면 놓쳤다.
    # 연결되자마자 지금 상태를 한 번 보낸다(다시 붙었을 때 화면이 옛 상태로 남지 않게)
    async def gen():
        import json
        while buttons is None:                     # 장치를 올리는 중
            if await request.is_disconnected(): return
            await asyncio.sleep(0.2)
        seq, state, counts = buttons.snapshot()
        last = dict(counts)
        yield "data: " + json.dumps({"state": {str(n): 'on' if v else 'off' for n, v in state.items()}, "press": []}) + "\n\n"
        while True:
            if await request.is_disconnected(): break
            s2, state, counts = buttons.snapshot()
            if s2 != seq:
                seq = s2
                press = []
                for n, c in counts.items():
                    press += [n] * max(0, c - last.get(n, 0))
                last = dict(counts)
                yield "data: " + json.dumps({"state": {str(n): 'on' if v else 'off' for n, v in state.items()}, "press": press}) + "\n\n"
            await asyncio.sleep(0.05)
    return StreamingResponse(gen(), media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

# ── TTS ──────────────────────────────────────────────────────
@app.get('/tts')
async def tts(text: str, voice: str = 'f1'):
    valid = ('m1','m2','m3','m4','m5','f1','f2','f3','f4','f5','espeak')
    if voice not in valid:
        return JSONResponse({"ok": False, "error": "tts_err_voice"})
    try:
        if voice == 'espeak':
            # 기계 목소리(261102, 파이보 도구·IDE 블록과 같다). 목소리 모델(약 330MB)을 올리지 않는다.
            from openpibo.speech import Speech
            await asyncio.to_thread(Speech().tts, text, filename=TTS_FILE, voice='espeak')
        else:
            sp = await ensure_speech()
            await asyncio.to_thread(sp.tts, text, filename=TTS_FILE, voice=voice)
        au = await ensure_audio()
        await asyncio.to_thread(au.play, TTS_FILE, volume=default_volume(), background=False)
        return JSONResponse({"ok": True})
    except Exception as e:
        return JSONResponse({"ok": False, "error": str(e)})

@app.get('/tts_stop')
async def tts_stop():
    try:
        au = await ensure_audio()
        await asyncio.to_thread(au.stop)
        return JSONResponse({"ok": True})
    except Exception as e:
        return JSONResponse({"ok": False, "error": str(e)})

# ── 마이크: 듣기·녹음 (261130) ─────────────────────────────────
# 마이크(I2S MEMS)가 있는 보드만 [듣기] 카드를 보인다. 녹음 장치는 overlay(googlevoicehat-soundcard)가 만드는
# 소리 카드 sndrpigooglevoi + asound.conf 의 dmic_sv 로 안다(IMAGE.md '소리 카드'). 옛 overlay(max98357a) 보드는 둘 다 없다.
# 새 overlay 를 넣은 마이크 없는 보드는 장치가 보여도 값이 정확히 0 만 들어온다(261224 기기 실측) — 켜고 처음 물을 때 2초 들어 보고 가른다
MIC_FILE = '/home/pi/myaudio/mic.wav'
STT_WAV = '/home/pi/.tmp_stt.wav'   # 방금 들은 소리 — 개발자 스타일 [음성] 의 파형(261222)
stt_obj = None
stt_load_lock = threading.Lock()
mic_lock = asyncio.Lock()

mic_found = None                    # 들어 본 결과 — 도구가 켜져 있는 동안 한 번만 잰다
mic_probe_lock = threading.Lock()

def mic_device():
    """녹음 장치(소리 카드 + asound.conf)가 있나 — 마이크가 달렸는지는 모른다"""
    try:
        with open('/proc/asound/cards') as f:
            if 'sndrpigooglevoi' not in f.read():
                return False
        with open('/etc/asound.conf') as f:
            return 'dmic_sv' in f.read()
    except OSError:
        return False

def has_mic():
    """마이크가 있으면 조용해도 잡음·DC 가 들어온다. 2초 내내 0 이면 마이크 없음.
    녹음에 실패하면(다른 프로그램이 쓰는 중 등) 모르는 것이라 있다고 보고 다음에 다시 잰다"""
    global mic_found
    with mic_probe_lock:
        if mic_found is None:
            if not mic_device():
                mic_found = False
            else:
                try:
                    r = subprocess.run(['arecord', '-D', 'plug:dmic_sv', '-c2', '-r', '16000', '-f', 'S32_LE', '-t', 'raw', '-q', '-d', '2'],
                                       stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=8)
                except (OSError, subprocess.TimeoutExpired):
                    return True
                if r.returncode != 0 or not r.stdout:
                    return True
                mic_found = any(r.stdout)
                print(f'[mic] {"있음" if mic_found else "없음(소리가 0)"}')
        return mic_found

def stt_warm():
    global stt_obj
    with stt_load_lock:
        if stt_obj is None:
            from openpibo.speech import SpeechToText
            stt_obj = SpeechToText()
    return stt_obj

@app.get('/mic_info')
async def mic_info():
    if mic_found is None:               # 재는 동안 듣기·녹음과 겹치지 않게
        async with mic_lock:
            await asyncio.to_thread(has_mic)
    return JSONResponse({"mic": mic_found is not False, "stt_ready": stt_obj is not None})

@app.get('/stt_warm')
async def stt_warm_ep():
    try:
        await asyncio.to_thread(stt_warm)
        return JSONResponse({"ok": True})
    except Exception as e:
        print(f'[stt] {e}')
        return JSONResponse({"ok": False, "error": "stt_error"})

@app.get('/stt')
async def stt(sec: int = 10):
    """말이 끝나면(0.8초 조용) 멈추고 최대 sec 초 듣는다. 녹음과 같은 마이크라 같은 잠금"""
    if mic_lock.locked():
        return JSONResponse({"ok": False, "error": "mic_busy"})
    sec = max(1, min(30, sec))
    if mic_found is False:
        return JSONResponse({"ok": False, "error": "mic_none"})
    async with mic_lock:
        try:
            sp = await asyncio.to_thread(stt_warm)
            text = await asyncio.to_thread(sp.listen, timeout=sec, filename=STT_WAV)
            return JSONResponse({"ok": True, "text": str(text or '').strip(), "wave": await asyncio.to_thread(wave_bars, STT_WAV)})
        except Exception as e:
            print(f'[stt] {e}')
            return JSONResponse({"ok": False, "error": "stt_error"})

VOLUME_FILE = '/home/pi/.pibo_volume'   # 대문 [설정] 기본 소리 크기(261202) — 없으면 80. 이 도구엔 막대가 없어 늘 이 값(전엔 말하기 100 · 녹음 80)

def default_volume():
    try:
        with open(VOLUME_FILE) as f:
            return max(0, min(100, int(f.read().strip())))
    except (OSError, ValueError):
        return 80

@app.get('/record')
async def record(sec: int = 5, volume: int = -1):
    """sec 초 녹음해 MIC_FILE 에 두고 한 번 들려준다(파이보 도구와 같다)"""
    if mic_lock.locked():
        return JSONResponse({"ok": False, "error": "mic_busy"})
    if not 1 <= sec <= 30:
        return JSONResponse({"ok": False, "error": "audio_input_error"})
    if mic_found is False:
        return JSONResponse({"ok": False, "error": "mic_none"})
    async with mic_lock:
        try:
            au = await ensure_audio()
            os.makedirs(os.path.dirname(MIC_FILE), exist_ok=True)
            await asyncio.to_thread(au.record, MIC_FILE, sec, False)
        except Exception as e:
            print(f'[record] {e}')
            return JSONResponse({"ok": False, "error": "record_error"})
    await asyncio.to_thread(au.play, MIC_FILE, volume=default_volume() if volume < 0 else min(100, volume), background=True)
    return JSONResponse({"ok": True, "wave": await asyncio.to_thread(wave_bars, MIC_FILE)})

@app.get('/record_replay')
async def record_replay(volume: int = -1):
    if not os.path.exists(MIC_FILE):
        return JSONResponse({"ok": False, "error": "record_none"})
    au = await ensure_audio()
    await asyncio.to_thread(au.play, MIC_FILE, volume=default_volume() if volume < 0 else min(100, volume), background=True)
    return JSONResponse({"ok": True})

# ── LCD 텍스트 ───────────────────────────────────────────────
@app.get('/oled_text')
async def oled_text(
    text: str,
    x: int = 10,
    y: int = 10,
    size: int = 20,
    r: int = 255,
    g: int = 255,
    b: int = 255,
    bg_r: int = 0,
    bg_g: int = 0,
    bg_b: int = 0
):
    """LCD에 텍스트 출력. network_disp를 종료하고 직접 렌더링."""
    if oled is None:
        return JSONResponse({"ok": False, "error": "err_lcd_not_ready"})
    try:
        def _draw():
            stop_network_disp()
            from PIL import Image, ImageDraw
            with oled_lock:
                oled.set_font(size=size)
                # 배경 색으로 클리어 (fill 없이 직접 image 교체)
                oled.image = Image.new("RGB", (oled.width, oled.height), (bg_r, bg_g, bg_b))
                # 멀티라인 처리
                lines = text.split('\\n')
                line_h = size + 4
                cur_y = y
                for line in lines:
                    ImageDraw.Draw(oled.image).text((x, cur_y), line, font=oled.font, fill=(r, g, b))
                    cur_y += line_h
                oled.show()
        await asyncio.to_thread(_draw)
        return JSONResponse({"ok": True})
    except Exception as e:
        return JSONResponse({"ok": False, "error": str(e)})

@app.get('/oled_clear')
async def oled_clear(bg_r: int = 0, bg_g: int = 0, bg_b: int = 0):
    """LCD 화면 단색으로 클리어."""
    if oled is None:
        return JSONResponse({"ok": False, "error": "err_lcd_not_ready"})
    try:
        def _clear():
            stop_network_disp()
            from PIL import Image
            with oled_lock:
                oled.image = Image.new("RGB", (oled.width, oled.height), (bg_r, bg_g, bg_b))
                oled.show()
        await asyncio.to_thread(_clear)
        return JSONResponse({"ok": True})
    except Exception as e:
        return JSONResponse({"ok": False, "error": str(e)})

@app.get('/oled_reset')
async def oled_reset():
    """network_disp.py 재시작 (카메라가 꺼진 상태에서만 유효)."""
    if vision_en:
        return JSONResponse({"ok": False, "error": "err_camera_on"})
    await asyncio.to_thread(start_network_disp)
    return JSONResponse({"ok": True})

# ── Entry ────────────────────────────────────────────────────
if __name__ == '__main__':
    import uvicorn
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', default=50000)
    args = parser.parse_args()
    uvicorn.run('run_tools:app', host='0.0.0.0', port=int(args.port), access_log=False)