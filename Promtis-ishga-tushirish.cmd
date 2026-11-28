@echo off
chcp 65001 >nul
title Promtis — server (oynani yopmang)
cd /d "%~dp0"
echo Promtis ishga tushirilmoqda... Bu oynani yopmang: yopilsa, ilova va bot to'xtaydi.
node scripts\start-local.mjs
pause
