#!/bin/bash
# CodeBuddy - Install Common Python Packages
# This script installs popular Python packages needed for code execution

echo "🔧 Installing common Python packages for CodeBuddy..."
echo ""

# List of packages to install
packages=(
    "speech-recognition"
    "numpy"
    "pandas"
    "requests"
    "matplotlib"
    "beautifulsoup4"
    "selenium"
    "pytest"
    "flask"
    "django"
    "scipy"
    "pillow"
    "sklearn"
    "tensorflow"
    "pygame"
)

# Try pip3 first, then pip
pip_cmd=$(command -v pip3 || command -v pip)

if [ -z "$pip_cmd" ]; then
    echo "❌ pip not found. Please install Python first."
    exit 1
fi

echo "📦 Using: $pip_cmd"
echo ""

# Install each package
for package in "${packages[@]}"; do
    echo "📥 Installing $package..."
    $pip_cmd install "$package" --quiet || echo "⚠️ Failed to install $package (may not be available)"
done

echo ""
echo "✅ Installation complete!"
echo ""
echo "Now you can use these packages in your CodeBuddy code editor:"
echo "  - import numpy"
echo "  - import pandas"
echo "  - import requests"
echo "  - import speech_recognition"
echo "  - etc."
