@echo off
setlocal
title Brand Reels - install
cd /d "%~dp0"
if not exist "install.mjs" goto zipped
where node >nul 2>nul
if errorlevel 1 goto getnode
where ffmpeg >nul 2>nul
if errorlevel 1 goto getffmpeg
node install.mjs %*
if errorlevel 1 goto failed
echo.
pause
exit /b 0

:zipped
echo Please unzip the download first: right-click the zip, choose "Extract All",
echo then double-click INSTALL.cmd in the new folder.
pause
exit /b 1

:getnode
echo Brand Reels needs Node.js (free, from nodejs.org). It is not on this PC yet.
choice /m "Install it now"
if errorlevel 2 goto stopped
winget install --id OpenJS.NodeJS.LTS -e
goto again

:getffmpeg
echo Brand Reels needs FFmpeg (free, from ffmpeg.org). It is not on this PC yet.
choice /m "Install it now"
if errorlevel 2 goto stopped
winget install --id Gyan.FFmpeg -e
goto again

:again
echo.
echo When that is finished: close this window and double-click INSTALL.cmd again.
pause
exit /b 0

:stopped
echo Nothing was installed.
pause
exit /b 1

:failed
echo.
echo The install stopped. Copy the text above and show it to Claude.
pause
exit /b 1
