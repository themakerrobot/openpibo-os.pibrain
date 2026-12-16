#!/bin/sh

RUNTIME=$(cat /proc/uptime | awk '{ print $1 }')
# __LOAD=$(uptime)
# _LOAD="${__LOAD#*average: }"
# LOAD="${_LOAD%%,*}"
_TEMP=$(vcgencmd measure_temp)
TEMP="${_TEMP#*temp=}"
MEM_TOTAL=$(free | grep Mem: | awk '{ print $2 }')
MEM_AVAIL=$(free | grep Mem: | awk '{ print $7 }')
OS_VERSION=$(cat /home/pi/.OS_VERSION)
RPI_SERIAL=$(grep "Serial" /proc/cpuinfo | awk '{print $3}')
# 유선 IP — 파이보는 USB 랜 어댑터(eth1)만, PiBrain 은 보드의 eth0 이 있다(261126). eth1 을 먼저 보고 없으면 eth0
# (8번째 칸 이름은 예전 그대로 ETH1 — booting.py·network_disp.py·IDE 가 이 칸을 유선 IP 로 읽는다)
ETH1=$(ifconfig eth1 2>/dev/null| grep "inet " | awk '{ print $2 }')
[ -z "$ETH1" ] && ETH1=$(ifconfig eth0 2>/dev/null| grep "inet " | awk '{ print $2 }')
WLAN0=$(ifconfig wlan0 | grep "inet " | awk '{ print $2 }')
SSID=$(cat /etc/NetworkManager/system-connections/pibo-wifi.nmconnection 2>/dev/null|grep ssid= | sed 's/ssid=//g')
SSID=${SSID:-""}
PSK=$(cat /etc/NetworkManager/system-connections/pibo-wifi.nmconnection 2>/dev/null|grep psk= | sed 's/psk=//g')
PSK=${PSK:-""}
IDENTITY=$(cat /etc/NetworkManager/system-connections/pibo-wifi.nmconnection 2>/dev/null|grep identity= | sed 's/identity=//g')
IDENTITY=${IDENTITY:-""}
KEY_MGMT=$(cat /etc/NetworkManager/system-connections/pibo-wifi.nmconnection 2>/dev/null|grep key-mgmt= | sed 's/key-mgmt=//g')
KEY_MGMT=${KEY_MGMT:-""}

# 칸 사이는 ',' — SSID·비밀번호·아이디에 든 ',' 와 '%' 는 %2C·%25 로 바꿔 보낸다(261216 — 'Kim,s WiFi' 가 'Kim' 으로 잘렸다).
# 읽는 곳(run_ide.py·booting.py·network_disp.py)이 urllib.parse.unquote 로 되돌린다. 따옴표로 감싸 빈칸 여러 개도 그대로
enc() { printf '%s' "$1" | sed 's/%/%25/g; s/,/%2C/g'; }
printf '%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s\n' "$RPI_SERIAL" "$OS_VERSION" "$RUNTIME" "$TEMP" "$MEM_TOTAL" "$MEM_AVAIL" "$WLAN0" "$ETH1" \
  "$(enc "$SSID")" "$(enc "$PSK")" "$(enc "$IDENTITY")" "$KEY_MGMT"
