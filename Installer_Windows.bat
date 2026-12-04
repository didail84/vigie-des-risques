@echo off
chcp 65001 >nul
title La Vigie des Risques - installation
cd /d "%~dp0"
set "NOM=La Vigie des Risques"
echo ==================================================
echo      %NOM% - installation sur Windows
echo ==================================================
echo.

echo Etape 1/4 : verification de Node.js...
where node >nul 2>nul
if errorlevel 1 goto installer_node
for /f "tokens=1 delims=." %%v in ('node -v') do set "NV=%%v"
set "NV=%NV:v=%"
if %NV% LSS 18 goto installer_node
goto node_ok

:installer_node
echo    Node.js est absent ou trop ancien. Installation avec winget...
winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
if errorlevel 1 (
  echo.
  echo [ERREUR] Installation automatique de Node.js impossible.
  echo    ^> Installez Node.js "LTS" depuis https://nodejs.org puis relancez ce fichier.
  echo    ^> Sur le PC du travail, l'installation peut etre bloquee : utilisez alors la page Claude.
  start "" https://nodejs.org
  pause
  exit /b 1
)
set "PATH=%PATH%;%ProgramFiles%\nodejs"

:node_ok
for /f %%v in ('node -v') do echo    OK Node.js %%v
echo.

echo Etape 2/4 : telechargement des composants (quelques minutes, ~300 Mo)...
call npm install --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo [ERREUR] Le telechargement des composants a echoue.
  echo    ^> Verifiez la connexion Internet et relancez ce fichier.
  pause
  exit /b 1
)
echo.

echo Etape 3/4 : construction de l'application...
call npx electron-builder --win dir --x64
if not exist "dist\win-unpacked\%NOM%.exe" (
  echo.
  echo [ERREUR] La construction a echoue.
  echo    ^> Faites une capture de cette fenetre et envoyez-la a Claude.
  pause
  exit /b 1
)
echo.

echo Etape 4/4 : copie et raccourcis...
set "DEST=%LOCALAPPDATA%\Programs\%NOM%"
taskkill /im "%NOM%.exe" /f >nul 2>nul
if exist "%DEST%" rmdir /s /q "%DEST%"
xcopy /e /i /q /y "dist\win-unpacked" "%DEST%" >nul
powershell -NoProfile -ExecutionPolicy Bypass -Command "$w=New-Object -ComObject WScript.Shell; foreach($d in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))){ $s=$w.CreateShortcut((Join-Path $d '%NOM%.lnk')); $s.TargetPath='%DEST%\%NOM%.exe'; $s.WorkingDirectory='%DEST%'; $s.Save() }"
echo    OK Installee dans %DEST%
echo    OK Raccourci sur le Bureau et dans le menu Demarrer
echo.
echo Installation terminee ! L'application va s'ouvrir.
echo    Vos donnees : %APPDATA%\%NOM%
start "" "%DEST%\%NOM%.exe"
pause
