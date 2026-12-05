@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo. & echo [!] Node.js n'est pas installe. Lance d'abord "installer-outils.bat". & echo. & pause & exit /b)
where cargo >nul 2>nul || (echo. & echo [!] Rust n'est pas installe. Lance d'abord "installer-outils.bat". & echo. & pause & exit /b)
echo Installation (la 1re fois peut prendre quelques minutes)...
call npm install
echo Lancement de WAVR...
call npx tauri dev
pause
