@echo off
echo ========================================
echo   BarberStock - Iniciando Aplicacao
echo ========================================
echo.

echo [1/5] Encerrando processos anteriores...
taskkill /F /IM dotnet.exe >nul 2>&1
taskkill /F /IM BarberStock.exe >nul 2>&1
timeout /t 3 /nobreak >nul

echo [2/5] Liberando porta 5000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000') do taskkill /F /PID %%a >nul 2>&1
timeout /t 2 /nobreak >nul

echo [3/5] Iniciando banco de dados...
docker-compose up -d
timeout /t 5 /nobreak >nul

echo [4/6] Iniciando backend...
cd Backend
start "BarberStock Backend" cmd /k "dotnet run --launch-profile http"
cd ..

echo [5/5] Aguardando backend iniciar...
timeout /t 12 /nobreak >nul

echo.
echo ========================================
echo   BarberStock PRONTO!
echo ========================================
echo.
echo Abra no navegador: Frontend\login.html
echo Credenciais: admin / admin123
echo.
echo Pressione qualquer tecla para abrir o frontend...
pause >nul

start "" "Frontend\login.html"
