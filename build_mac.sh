#!/bin/bash
echo "========================================================"
echo " Directory Similarity Finder - MacOS (.app) Build Script"
echo "========================================================"

# Make sure we use the correct python version installed on Mac (usually python3)
PYTHON_EXE="python3"

echo "1. Installing requirements for MacOS..."
$PYTHON_EXE -m pip install pyinstaller pywebview fastapi uvicorn pydantic

echo ""
echo "2. Removing old Mac builds..."
rm -rf dist/Directory_Similarity_Finder.app
rm -rf build/

echo ""
echo "3. Compiling Packaging Process for Apple Silicon / Intel..."
$PYTHON_EXE -m PyInstaller build.spec --clean --noconfirm

echo ""
echo "========================================================"
echo " BUILD COMPLETE!"
echo " Your standalone MacOS application is located in the dist/ folder."
echo "========================================================"
