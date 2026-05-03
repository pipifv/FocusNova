@echo off
echo 🚀 清理旧进程...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000.*LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
    echo 已终止 PID %%a
)

echo 🚀 启动 FocusNova...
start "" http://localhost:3000
npm run dev
pause
