@echo off
setlocal
title Aura Bistro (ROS) - Automated Test Suite

echo ================================================================
echo   AURA BISTRO (ROS) - EXECUTING AUTOMATED TEST SUITE
echo ================================================================
echo.

cd /d "%~dp0"

REM Builds an isolated test database, boots the backend on port 5051,
REM runs every suite, then shuts the server down again.
node tests\run-tests-with-server.js
set TEST_EXIT=%ERRORLEVEL%

if %TEST_EXIT% EQU 0 (
    echo [TEST SUCCESS] All End-to-End tests executed cleanly.
) else (
    echo [TEST FAILED] Some tests encountered errors. Check output above.
)

echo.

REM Pass --ci to skip the interactive pause (useful for build pipelines).
if /I "%~1"=="--ci" exit /b %TEST_EXIT%

pause
exit /b %TEST_EXIT%
