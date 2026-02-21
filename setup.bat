@echo off
echo ======================================
echo   BarberStock - Configuracao Inicial
echo ======================================
echo.

echo [Passo 1] Iniciando banco de dados SQL Server (Docker)...
docker-compose up -d

echo.
echo [Passo 2] Aguardando banco de dados inicializar...
timeout /t 8 /nobreak >nul

echo.
echo [Passo 3] Configurando backend...
cd Backend

echo Restaurando dependencias...
dotnet restore

echo.
echo Criando migration do banco de dados...
dotnet ef migrations add InitialCreate --output-dir Migrations

echo.
echo Aplicando migration ao banco de dados...
dotnet ef database update

cd ..

echo.
echo ======================================
echo   Configuracao concluida!
echo ======================================
echo.
echo Proximos passos:
echo.
echo 1. Execute 'start-backend.bat' para iniciar o backend
echo 2. Abra 'Frontend/login.html' no navegador
echo 3. Faca login com: admin / admin123
echo.
echo ======================================

pause
