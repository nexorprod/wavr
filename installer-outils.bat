@echo off
echo Installation des outils necessaires a WAVR (Node.js, Rust, outils C++ de Microsoft).
echo Accepte les fenetres d'autorisation qui s'ouvrent. Ca peut prendre 10-20 min.
echo.
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
winget install -e --id Rustlang.Rustup --accept-source-agreements --accept-package-agreements
winget install -e --id Microsoft.VisualStudio.2022.BuildTools --accept-source-agreements --accept-package-agreements --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
echo.
echo Fini ! REDEMARRE TON PC, puis lance "creer-installateur-pc.bat".
pause
