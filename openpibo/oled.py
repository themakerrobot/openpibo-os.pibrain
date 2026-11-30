"""
LCD 화면에 문자나 이미지를 출력합니다.

Class:
:obj:`~openpibo.oled.Oled`
:obj:`~openpibo.oled.OledByPiBrain`
"""

#from .modules.oled import ili9341, ssd1306, board, busio, digitalio

import board
import busio
import digitalio
import adafruit_ssd1306 as ssd1306
import adafruit_rgb_display.ili9341 as ili9341

from PIL import Image, ImageDraw, ImageFont, ImageOps
import os
import numpy as np
import openpibo_models
import fcntl
from contextlib import contextmanager
from .modules import robot_view   # IDE [로봇 보기] 가 마지막 화면을 본다(261130)

# 로봇 화면(SPI)은 한 번에 한 프로세스만 쓴다(261120). 도구·IP 화면(network_disp)·체험 앱·학생 프로그램이 따로 화면을 열어
# 동시에 쓰면 D/C 핀이 섞여 그림 바이트가 명령으로 들어간다 — PiBrain LCD 가 반전(INVON)되거나 방향·색이 틀어졌다.
# 프로세스·스레드를 가리지 않고 잠그도록 파일 잠금(flock)을 쓴다. 잠금 파일을 못 열면 예전처럼 잠그지 않고 그린다.
SCREEN_LOCK = '/tmp/openpibo_screen.lock'

@contextmanager
def _screen_lock():
  fd = None
  try:
    fd = os.open(SCREEN_LOCK, os.O_RDONLY | os.O_CREAT, 0o666)
    fcntl.flock(fd, fcntl.LOCK_EX)
  except OSError:
    if fd is not None:
      os.close(fd)
    fd = None
  try:
    yield
  finally:
    if fd is not None:
      os.close(fd)

def _ili9341_reset(lcd):
  # LCD 리셋 핀이 연결돼 있지 않아(rst=None) 재부팅해도 LCD 는 앞 상태(반전 등)를 그대로 들고 있다.
  # 라이브러리 초기화 순서에는 반전 끄기가 없어서 여기서 보낸다(261120): 반전 끔(0x20) · 보통 표시(0x13) · 8색 모드 끔(0x38).
  # 소프트 리셋(0x01)은 화면이 잠깐 하얗게 깜빡여서 쓰지 않는다(261120 실기기)
  for cmd in (0x20, 0x13, 0x38):
    lcd.write(cmd)

class Oled:
  """
Functions:
:meth:`~openpibo.oled.Oled.show`
:meth:`~openpibo.oled.Oled.clear`
:meth:`~openpibo.oled.Oled.set_font`
:meth:`~openpibo.oled.Oled.draw_text`
:meth:`~openpibo.oled.Oled.draw_image`
:meth:`~openpibo.oled.Oled.draw_data`
:meth:`~openpibo.oled.Oled.draw_rectangle`
:meth:`~openpibo.oled.Oled.draw_ellipse`
:meth:`~openpibo.oled.Oled.draw_line`
:meth:`~openpibo.oled.Oled.invert`
:meth:`~openpibo.oled.Oled.imshow`

  OLED or LCD를 사용합니다.
  """

  def __init__(self, w=128, h=64):
    """
    Oled 클래스 초기화합니다.
    """

    self.width = w
    self.height = h
    #self.font_path = openpibo_models.filepath("KDL.ttf") # KoPub Dotum Light
    self.font_path = openpibo_models.filepath("NS_CJK_R.otf") # Noto Sans CJK Regular
    self.font_size = 10

    spi = busio.SPI(11, 10, 9)
    rst_pin = digitalio.DigitalInOut(board.D24) # any pin!
    cs_pin = digitalio.DigitalInOut(board.D8)    # any pin!
    dc_pin = digitalio.DigitalInOut(board.D23)    # any pin!

    self.font = ImageFont.truetype(self.font_path, self.font_size)
    self.image = Image.new("1", (self.width, self.height))
    with _screen_lock():
      self.oled = ssd1306.SSD1306_SPI(self.width, self.height, spi, dc_pin, rst_pin, cs_pin)
      self.oled.fill(0)
      self.oled.show()

  def show(self):
    """
    oled 화면 표시합니다.

    **이 메소드를 사용하지 않으면 그림을 그려도 oled 화면에 아무것도 출력되지 않습니다.**
    """

    with _screen_lock():
      self.oled.image(self.image)
      self.oled.show()
    robot_view.screen(self.image)

  def clear(self, image=True, fill=True, show=True):
    """
    oled 화면 지웁니다.

    :param bool image: image 초기화 여부
    :param bool fill: oled 초기화 여부
    :param bool show: 화면 표시 여부
    """

    if image == True:
      self.image = Image.new("1", (self.width, self.height))
    with _screen_lock():
      if fill == True:
        self.oled.fill(0)
      if show == True:
        self.oled.show()
    if show == True:
      robot_view.screen(Image.new("1", (self.width, self.height)) if fill == True else self.image)

  def set_font(self, filename=None, size=None):
    """
    ``draw_text`` 폰트와 글자 크기를 설정합니다.

    :param str filename: 폰트 파일 경로 (ttf, otf)
    :param int size: 폰트 사이즈
    """

    if filename == None:
      filename = self.font_path

    if size == None:
      size = self.font_size

    if not os.path.isfile(filename):
      raise Exception(f'"{filename}" does not exist')

    self.font = ImageFont.truetype(filename, size)

  def draw_text(self, points, text:str):
    """
    문자 (기본 폰트 - 한/영/중/일 지원) 를 표시합니다.

    :param tuple(int, int) points: 문자열 좌측상단 좌표 (x, y)
    :param str text: 문자열 내용
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 2:
      raise Exception(f'len({points}) must be 2')

    ImageDraw.Draw(self.image).text(points, text, font=self.font, fill=255)

  def draw_image(self, filename):
    """
    이미지 파일을 그립니다.
    **128x64** 크기의 **png** 확장자만 허용됩니다.

    :param str filename: 그림파일 경로
    """

    if not os.path.isfile(filename):
      raise Exception(f'"{filename}" does not exist') 

    self.image = Image.open(filename).resize((self.width, self.height)).convert('1')

  def draw_data(self, img):
    """
    이미지 데이터 (cv2)를 그립니다.

    :param numpy.ndarray img: 이미지 객체
    """

    if type(img) is not np.ndarray:
      raise Exception('"img" must be image data from opencv.')

    self.image = Image.fromarray(img).resize((self.width, self.height)).convert('1')

  def draw_rectangle(self, points, fill=None):
    """
    직사각형을 그립니다.

    :param tuple points: 사각형의 좌측상단 좌표, 사각형의 우측하단 좌표 (x1, y1, x2, y2)
    :param bool fill: 채움 여부
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 4:
      raise Exception(f'len({points}) must be 4')

    if not fill in [None, True, False]:
      raise Exception(f'"{fill}" must be (None|True|False)')

    ImageDraw.Draw(self.image).rectangle(points, outline=1, fill=fill)

  def draw_ellipse(self, points, fill=None):
    """
    타원을 그립니다.

    :param tuple points: 타원에 외접하는 직사각형의 좌측상단 좌표, 우측하단 좌표 (x1, y1, x2, y2)
    :param bool fill: 채움 여부
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 4:
      raise Exception(f'len({points}) must be 4')

    if not fill in [None, True, False]:
      raise Exception(f'"{fill}" must be (None|True|False)')

    ImageDraw.Draw(self.image).ellipse(points, outline=1, fill=fill)

  def draw_line(self, points):
    """
    직선을 그립니다.

    :param tuple points: 선의 시작 좌표, 선의 끝 좌표 (x1, y1, x2, y2)
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 4:
      raise Exception(f'len({points}) must be 4')

    ImageDraw.Draw(self.image).line(points, fill=True)

  def invert(self):
    """
    화면을 반전합니다.
    """

    self.image = ImageOps.invert(self.image.convert("L")).convert("1")

  def imshow(self, img):
    """
    이미지 데이터(cv2)를 바로 OLED에 표시합니다.

    :param numpy.ndarray img: 이미지 객체
    """

    self.draw_data(img)
    self.show()


class OledByPiBrain:
  """
Functions:
:meth:`~openpibo.oled.OledByPiBrain.show`
:meth:`~openpibo.oled.OledByPiBrain.clear`
:meth:`~openpibo.oled.OledByPiBrain.set_font`
:meth:`~openpibo.oled.OledByPiBrain.draw_text`
:meth:`~openpibo.oled.OledByPiBrain.draw_image`
:meth:`~openpibo.oled.OledByPiBrain.draw_data`
:meth:`~openpibo.oled.OledByPiBrain.draw_rectangle`
:meth:`~openpibo.oled.OledByPiBrain.draw_ellipse`
:meth:`~openpibo.oled.OledByPiBrain.draw_line`
:meth:`~openpibo.oled.OledByPiBrain.imshow`

  OLED or LCD를 사용합니다.
  """

  def __init__(self, w=240, h=320):
    """
    Oled 클래스 초기화합니다.
    """

    self.width = w
    self.height = h
    # self.font_path = openpibo_models.filepath("KDL.ttf") # KoPub Dotum Light
    self.font_path = openpibo_models.filepath("NS_CJK_R.otf") # Noto Sans CJK Regular
    self.font_size = 10

    spi = busio.SPI(11, 10, 9)
    rst_pin = None #digitalio.DigitalInOut(board.D24) # any pin!
    cs_pin = digitalio.DigitalInOut(board.D8)    # any pin!
    cs_pin.switch_to_output(value=0)
    dc_pin = digitalio.DigitalInOut(board.D23)    # any pin!
  
    self.font = ImageFont.truetype(self.font_path, self.font_size)
    self.image = Image.new("RGB", (self.width, self.height), (0,0,0))
    with _screen_lock():
      self.oled = ili9341.ILI9341(spi, rotation=0, rst=rst_pin, cs=cs_pin, dc=dc_pin, baudrate=36000000)
      _ili9341_reset(self.oled)
      self.oled.fill(0)

  def show(self):
    """
    oled 화면 표시합니다.

    **이 메소드를 사용하지 않으면 그림을 그려도 oled 화면에 아무것도 출력되지 않습니다.**
    """

    with _screen_lock():
      self.oled.image(self.image)
    robot_view.screen(self.image)

  def clear(self, image=True, fill=True, show=True):
    """
    oled 화면 지웁니다.

    :param bool image: image 초기화 여부
    :param bool fill: oled 초기화 여부
    :param bool show: 화면 표시 여부
    """

    if image == True:
      self.image = Image.new("RGB", (self.width, self.height), (0,0,0))
    with _screen_lock():
      if fill == True:
        self.oled.fill(0)
      if show == True:
        self.oled.image(self.image)
    if show == True:
      robot_view.screen(self.image)

  def set_font(self, filename=None, size=None):
    """
    ``draw_text`` 폰트와 글자 크기를 설정합니다.

    :param str filename: 폰트 파일 경로 (ttf, otf)
    :param int size: 폰트 사이즈
    """

    if filename == None:
      filename = self.font_path

    if size == None:
      size = self.font_size

    if not os.path.isfile(filename):
      raise Exception(f'"{filename}" does not exist')

    self.font = ImageFont.truetype(filename, size)

  def draw_text(self, points, text:str, colors=(255,255,255)):
    """
    문자 (기본 폰트 - 한/영/중/일 지원)를 표시합니다.

    :param tuple(int, int) points: 문자열 좌측상단 좌표 (x, y)
    :param str text: 문자열 내용
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 2:
      raise Exception(f'len({points}) must be 2')

    ImageDraw.Draw(self.image).text(points, text, font=self.font, fill=colors)

  def draw_image(self, filename):
    """
    이미지 파일를 그립니다.

    :param str filename: 그림파일 경로
    """

    if not os.path.isfile(filename):
      raise Exception(f'"{filename}" does not exist')

    self.image = Image.open(filename).resize((self.width, self.height)).convert('RGB')

  def draw_data(self, img):
    """
    이미지 데이터(cv2)를 그립니다.

    :param numpy.ndarray img: 이미지 객체
    """

    if type(img) is not np.ndarray:
      raise Exception('"img" must be image data from opencv.')

    self.image = Image.fromarray(img[:, :, ::-1]).resize((self.width, self.height))

  def draw_rectangle(self, points, fill=None):
    """
    직사각형을 그립니다.

    :param tuple points: 사각형의 좌측상단 좌표, 사각형의 우측하단 좌표 (x1, y1, x2, y2)
    :param bool fill: 채움 여부
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 4:
      raise Exception(f'len({points}) must be 4')

    if not fill in [None, True, False]:
      raise Exception(f'"{fill}" must be (None|True|False)')

    ImageDraw.Draw(self.image).rectangle(points, outline=(255,255,255), width=1,  fill= (255,255,255) if fill else None)

  def draw_ellipse(self, points, fill=None):
    """
    타원을 그립니다.

    :param tuple points: 타원에 외접하는 직사각형의 좌측상단 좌표, 우측하단 좌표 (x1, y1, x2, y2)
    :param bool fill: 채움 여부
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 4:
      raise Exception(f'len({points}) must be 4')

    if not fill in [None, True, False]:
      raise Exception(f'"{fill}" must be (None|True|False)')

    ImageDraw.Draw(self.image).ellipse(points, outline=(255,255,255), width=1, fill= (255,255,255) if fill else None)

  def draw_line(self, points):
    """
    직선을 그립니다.

    :param tuple points: 선의 시작 좌표, 선의 끝 좌표 (x1, y1, x2, y2)
    """

    if type(points) is not tuple:
      raise Exception(f'"{points}" must be tuple type')

    if len(points) != 4:
      raise Exception(f'len({points}) must be 4')

    ImageDraw.Draw(self.image).line(points, fill=(255,255,255))


  def imshow(self, img):
    """
    이미지 데이터(cv2)를 바로 OLED에 표시합니다.

    :param numpy.ndarray img: 이미지 객체
    """

    self.draw_data(img)
    self.show()
