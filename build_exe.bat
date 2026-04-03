@echo off
echo ========================================================
echo  Directory Similarity Finder - Single EXE Build Script
echo ========================================================

:: Use the exact Python interpreter
set PYTHON_EXE="C:\Users\USER\AppData\Local\Programs\Python\Python312\python.exe"

echo 1. Installing PyInstaller...
%PYTHON_EXE% -m pip install pyinstaller

echo.
echo 2. Removing old builds...
if exist dist\Directory_Similarity_Finder.exe del dist\Directory_Similarity_Finder.exe
if exist build rmdir /s /q build

echo.
echo 3. Starting Compiling Packaging Process...
%PYTHON_EXE% -m PyInstaller build.spec --clean --noconfirm

echo.
echo ========================================================
echo  BUILD COMPLETE!
echo  Your standalone application is located in the \dist folder.
echo  You can copy and distribute this .exe file anywhere!
echo ========================================================
pause
