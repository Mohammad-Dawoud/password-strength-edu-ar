@echo off
setlocal
set "NODE_OPTIONS="
set "NODE_PATH="
if not exist "%~dp0runtime\node.exe" (
  echo The bundled Node.js runtime is missing. See README-AR.txt.
  pause
  exit /b 1
)
"%~dp0runtime\node.exe" "%~dp0server.cjs" start
if errorlevel 1 (
  pause
  exit /b 1
)
