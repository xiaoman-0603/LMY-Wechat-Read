@echo off
REM ============================================================
REM Name: LiuMeiyi | Student ID: 24002120211
REM Date: 2026-12-04 | Model: DeepSeek-V4.1-Flash
REM Purpose: start the Express backend on port 8211.
REM Keep this file ASCII-only (except the block after "exit /b"),
REM so it always parses correctly under any Windows code page.
REM ============================================================

chcp 65001 >nul
title WeChat Reading Backend - Port 8211

REM Enter the backend folder, independent of the current path
cd /d "%~dp0backend"
if errorlevel 1 (
    echo [ERROR] Cannot enter the backend folder.
    echo         Path: %~dp0backend
    goto :lmy_end
)

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    goto :lmy_end
)

if not exist "node_modules" (
    echo [INFO] node_modules not found, running npm install ...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        goto :lmy_end
    )
)

echo [INFO] Starting backend with: npm start
REM Same command as the "start" script in backend/package.json
call npm start
set "lmy_exit_code=%ERRORLEVEL%"

echo.
if not "%lmy_exit_code%"=="0" (
    echo [ERROR] Backend exited with code %lmy_exit_code%.
    echo         Possible reasons: port 8211 already in use,
    echo         MySQL service not running, or a code error.
    echo         Please read the messages above.
) else (
    echo [INFO] Backend stopped.
)

:lmy_end
echo.
echo Press any key to close this window ...
pause >nul
exit /b 0

REM ------------------------------------------------------------
REM 姓名：刘美怡 | 学号：24002120211
REM 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
REM 说明：中文注释放在 exit /b 之后，不会被 cmd 解析，
REM 避免文件被编辑器改存为 UTF-8 时出现乱码导致启动失败。
REM ------------------------------------------------------------
