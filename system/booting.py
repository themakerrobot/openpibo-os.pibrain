from urllib.parse import unquote   # system.sh 가 SSID 등의 , % 를 %2C %25 로 보낸다(261216)
from openpibo.oled import OledByPiBrain as Oled
from openpibo.audio import Audio
from fastapi import FastAPI, Body, Request
from fastapi.responses import JSONResponse,HTMLResponse,FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from threading import Timer
import json,time,os,subprocess,asyncio
import wifi
import netwatch
import network_disp
import uart_ctrl
import argparse

@asynccontextmanager
async def lifespan(app: FastAPI):
  global winfo, ole, aud
  ole = Oled()
  aud = Audio()
  winfo = ['','','','','','']
  uart_ctrl.start()
  boot()
  yield

app = FastAPI(lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
apmode = False
wifi_busy = False   # [WiFi 설정] 이 연결을 바꾸는 동안은 10초 점검이 AP 를 켜고 끄지 않는다(261207)
nw = netwatch.NetWatch()   # 학교 WiFi ↔ AP 전환 판단(netwatch.py — 파이보와 같은 파일, 261102 에 옮김)

class DocsFiles(StaticFiles):
  """도움말 쪽(html)은 쓸 때마다 새 판인지 묻게 한다(261222) — 전엔 브라우저가 옛 쪽을 며칠 그대로 보여 줄 수 있었다.
  그림·css 는 그대로 캐시한다(주소에 판 번호가 붙는다). 안 바뀌었으면 304 라 다시 받지 않는다"""
  async def get_response(self, path, scope):
    r = await super().get_response(path, scope)
    if path.endswith('.html') or path.endswith('searchindex.js'):
      r.headers['Cache-Control'] = 'no-cache'
    return r

app.mount("/build", DocsFiles(directory="/home/pi/openpibo-os/docs/build"), name="build")

@app.get('/', response_class=HTMLResponse)
async def read_root(request: Request):
  # 도움말 첫 화면(언어에 따라 build/html·build/en 으로 보냄). Jinja 문법이 없어 파일 그대로 보낸다 —
  # 예전 TemplateResponse("index.html", {"request": …}) 순서는 starlette 1.0 부터 500(261120 전수 조사, IDE 와 같은 방식)
  return FileResponse("/home/pi/openpibo-os/docs/index.html", media_type="text/html", headers={"Cache-Control": "no-cache"})


@app.get('/wifi_scan')
async def f():
  return JSONResponse(content=wifi.wifi_scan(), status_code=200)

# GET /wifi(저장된 SSID·비밀번호를 돌려주던 것)는 261124 에 지웠다 — 부르는 화면이 없었고(예전 IDE WiFi 창),
# 8080 은 로그인 없이 받아 같은 공유기에 붙은 누구나 비밀번호를 읽을 수 있었다

CONWIFI = '/home/pi/openpibo-os/system/conwifi.sh'

def fail(reason, data):
  """WiFi 저장 실패 — 재부팅하지 않고 화면에 이유(문구 키)를 돌려준다(261216 — 정의가 없어 EAP 아이디 없음이 500 이었다)"""
  return JSONResponse(content={'result': 'fail', 'reason': reason, 'data': data}, status_code=200)


@app.post('/wifi')
async def f(data: dict = Body(...)):
  # 입력값은 셸을 거치지 않고 인자 목록으로 넘긴다(260929). 전엔 f"... '{ssid}' '{psk}'" 를 os.system 에 넘겨서
  # SSID·비밀번호에 ' 가 들어가면 따옴표가 닫히고 그 뒤가 root 명령으로 실행됐다(Kim's WiFi 같은 이름은 연결도 안 됐다).
  # 비밀번호는 로그에 남기지 않는다
  ssid = str(data.get('ssid', ''))
  psk = str(data.get('psk', ''))
  identity = str(data.get('identity', ''))
  key_mgmt = str(data.get('key_mgmt', ''))
  print(f"[wifi] ssid={ssid!r} identity={identity!r} psk={'set' if psk else 'none'}")
  # conwifi.sh 는 쓰던 연결을 먼저 지우므로 못 붙을 값은 여기서 거른다(261027).
  # SSID 는 1~32 바이트(UTF-8), WPA-PSK 비밀번호는 8~63 바이트. 실패하면 재부팅하지 않는다
  if not 1 <= len(ssid.encode('utf-8')) <= 32:
    return JSONResponse(content={'result':'fail', 'reason':'wifi_err_ssid', 'data':'ssid must be 1-32 bytes.'}, status_code=200)   # 전엔 정의 안 된 ex 를 불러 500
  if 'eap' in key_mgmt.lower() and identity == "":
    return fail('wifi_err_id', 'identity is required for eap.')   # 아이디 없이 오면 WPA 로 잘못 보냈다(261126)
  if 'eap' in key_mgmt.lower() and psk == "":
    return fail('wifi_err_psk', 'password is required for eap.')   # 비워 두면 열린 WiFi 로 저장하고 재부팅했다(261216)
  if psk == "":                 # open
    args = ['open', ssid]
  elif identity == "":          # wpa
    # NetworkManager 는 바이트로 잰다(한글은 글자당 3바이트). 16진수 64자도 된다
    n = len(psk.encode('utf-8'))
    if not (8 <= n <= 63 or (n == 64 and all(c in '0123456789abcdefABCDEF' for c in psk))):
      return JSONResponse(content={'result':'fail', 'reason':'wifi_err_psk', 'data':'psk must be 8-63 characters.'}, status_code=200)
    args = ['wpa-psk', ssid, psk]
  elif len(psk) < 8:
    return JSONResponse(content={'result':'fail', 'reason':'wifi_err_psk', 'data':'psk must be at least 8 digits.'}, status_code=200)
  else:                         # wpa-e
    args = ['wpa-enterprise', ssid, identity, psk]
  # AP 모드면 저장만 하고 재부팅한다(261207, 파이보 기기 — AP 에서 학교 WiFi 를 잡으면 안 붙고 재부팅도 안 돼, 손으로 재부팅해야 붙었다).
  # AP(ap0)와 학교 WiFi(wlan0)가 무선 칩 하나를 나눠 써서 그 자리에서 붙이면 오래 걸리거나 실패했고,
  # 그동안 10초 점검(wifi_update)이 'IP 받음 → AP 끔'·'실패 → AP 다시 켬'(hotspot.sh 가 학교 연결을 내림)을 끼워 넣었다
  save_only = apmode
  global wifi_busy
  wifi_busy = True
  try:
    r = await asyncio.to_thread(subprocess.run, ['sudo', CONWIFI, *(['--save'] if save_only else []), *args], timeout=90)
    ok = r.returncode == 0
    if not ok:
      print(f'[wifi] conwifi exit {r.returncode}')
  except Exception as ex:
    print(f'[wifi] conwifi error: {ex}')
    ok = False
  finally:
    wifi_busy = False
  if save_only and ok:
    print('[wifi] AP 모드 — 저장함 → 재부팅')
  if not ok and wifi_saved(ssid):
    print('[wifi] 저장은 됨 → 재부팅')
    ok = True
  if not ok:
    # conwifi 가 연결을 지우고 바꾸다 실패하면 AP 가 내려가 있을 수 있다. 다음 점검(10초)에서 AP 를 다시 켜게 한다
    nw.wifi_failed()
    return JSONResponse(content={'result':'fail', 'reason':'wifi_err_connect', 'data':'conwifi failed.'}, status_code=200)
  os.system('shutdown -r now &')
  return JSONResponse(content="ok", status_code=200)

def wifi_saved(ssid):
  """conwifi.sh 가 실패로 끝나도 연결 정보(pibo-wifi)는 저장됐을 수 있다 — 지금 없는 공유기를 미리 넣을 때(connection up 만 실패).
  그 경우는 예전처럼 재부팅해 저장한 WiFi 로 붙게 한다"""
  try:
    r = subprocess.run(['nmcli', '-g', '802-11-wireless.ssid', 'connection', 'show', 'pibo-wifi'],
                       capture_output=True, text=True, timeout=10)
    saved = r.stdout.strip().replace('\\:', ':').replace('\\\\', '\\')   # -g 는 : 와 \ 를 \ 로 막는다
    return r.returncode == 0 and saved == ssid
  except Exception:
    return False

def wifi_update():
  global winfo, apmode
  try:
    tmp = [unquote(x) for x in os.popen('/home/pi/openpibo-os/system/system.sh').read().strip('\n').split(',')]
    has_ip = (tmp[6] != '' and tmp[6][0:3] != '169') or (tmp[7] != '' and tmp[7][0:3] != '169')
    # 전엔 IP 가 한 번만 없어도 바로 AP 로 넘어갔다 → 판단은 netwatch 가 한다(저장된 SSID 가 보이면 90초 기다림 등, 261102 파이보와 같게)
    was_ap = apmode
    if wifi_busy:      # 연결을 바꾸는 중 — 끝나면 재부팅하거나(성공) wifi_failed 로 다시 판단한다
      return
    nw.step(has_ip)
    apmode = nw.apmode
    if winfo != tmp[6:12] or was_ap != apmode:   # AP 를 켜고 끌 때도 화면을 다시 그린다(261126 — AP 이름·주소가 보이게)
      _hide = lambda w: [x if i != 3 else ('***' if x else '') for i, x in enumerate(w)]   # 비밀번호(3번 칸)는 로그에 남기지 않는다(261124)
      print(f'Network Change {_hide(winfo)} -> {_hide(tmp[6:12])}')
      network_disp.run()
    winfo = tmp[6:12]
  except Exception as ex:
    print(f'[wifi_update] Error: {ex}')   # 예외가 나도 다음 점검은 이어간다(전엔 여기서 멈췄다)
  finally:
    _ = Timer(10, wifi_update)
    _.daemon = True
    _.start()

## boot
def boot():
  try:
    with open('/home/pi/.OS_VERSION', 'r') as f:
      os_version = str(f.readlines()[0].split('\n')[0])
  except Exception:
    os_version = "OS (None)"
    pass

  try:
    with open('/home/pi/config.json', 'r') as f:
      tmp = json.load(f)
  except Exception:
    pass

  aud.play("/home/pi/openpibo-os/system/opening.mp3", 70)
  ole.clear()
  ole.draw_image("/home/pi/openpibo-os/system/pibrain320.jpg")
  ole.draw_text((5,0), os_version)
  ole.show()
  time.sleep(5)
  for i in range(1,10):
    tmp = [unquote(x) for x in os.popen('/home/pi/openpibo-os/system/system.sh').read().strip('\n').split(',')]
    if (tmp[6] != '' and tmp[6][0:3] != '169') or (tmp[7] != '' and tmp[7][0:3] != '169'):
      #os.system("/home/pi/openpibo-os/system/hotspot.sh stop")
      break
    ole.draw_text((5,5), "-".join(["" for _ in range(i+1)]))
    ole.show()
    time.sleep(3)
  network_disp.run()
  _ = Timer(10, wifi_update)
  _.daemon = True
  _.start()

if __name__ == '__main__':
  parser = argparse.ArgumentParser()
  parser.add_argument('--port', help='set port number', default=8080)
  args = parser.parse_args()

  import uvicorn
  uvicorn.run('booting:app', host='0.0.0.0', port=args.port, access_log=False)
