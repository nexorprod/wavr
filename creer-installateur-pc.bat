@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo. & echo [!] Node.js n'est pas installe. Lance d'abord "installer-outils.bat". & echo. & pause & exit /b)
where cargo >nul 2>nul || (echo. & echo [!] Rust n'est pas installe. Lance d'abord "installer-outils.bat". & echo. & pause & exit /b)
echo Creation de l installateur (la 1re fois : 5 a 15 min)...
call npm install
call npx tauri build
if errorlevel 1 (echo. & echo [!] La compilation a echoue. & pause & exit /b)
echo.
echo Termine ! L installateur est dans src-tauri\target\release\bundle\nsis
explorer "src-tauri\target\release\bundle\nsis"
pause
