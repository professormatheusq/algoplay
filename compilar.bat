@echo off
echo ===========================================
echo Compilando Arvore Binaria de Busca em C...
echo ===========================================

gcc -Wall -o main.exe main.c arvore.c

if %errorlevel% neq 0 (
    echo.
    echo [ERRO] Ocorreu um erro durante a compilacao! Verifique se o GCC esta instalado no PATH.
    pause
    exit /b %errorlevel%
)

echo.
echo [SUCESSO] Compilado com exito! Executando main.exe...
echo.
main.exe
pause
