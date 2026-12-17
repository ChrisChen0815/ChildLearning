@echo off
title 奇幻星際幼幼學園 3D - 幼稚園大班遊戲學習系統
chcp 65001 > nul
cls
echo ========================================================
echo   🏰 奇幻星際幼幼學園 3D (WonderKids 3D Adventure)
echo   專為幼稚園大班打造：國語注音・英語筆順・簡易數學・自然科學
echo ========================================================
echo.
echo 正在為您啟動本機伺服器與開啟瀏覽器，請稍候...
echo.

python server.py

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo 伺服器啟動可能遇到問題，正在直接以預設瀏覽器開啟 index.html...
    start index.html
)

pause
