# 🐳 Docker Setup - Get Full VS Code Environment Online

## Why Docker?

Your CodeDude app now supports **VS Code-like full environments** for every language. To make it work, you need Docker installed.

## Installation

### Windows Users 🪟

#### Option 1: Docker Desktop (Easiest)
1. Download: https://www.docker.com/products/docker-desktop
2. Install the .exe file
3. Restart your computer
4. Open PowerShell and verify:
```powershell
docker --version
docker ps
```

#### Option 2: WSL2 + Docker
```powershell
# Enable WSL2
wsl --install

# Then install Docker Desktop with WSL2 backend
```

### Mac Users 🍎

#### Using Homebrew
```bash
brew install --cask docker
# Or
brew install docker docker-compose
```

#### Or Docker Desktop
1. Download: https://www.docker.com/products/docker-desktop/
2. Install and run
3. Verify:
```bash
docker --version
```

### Linux Users 🐧

#### Ubuntu/Debian
```bash
# Update package list
sudo apt-get update

# Install Docker
sudo apt-get install docker.io -y

# Start Docker service
sudo systemctl start docker

# Add your user to docker group (optional)
sudo usermod -aG docker $USER

# Verify
docker --version
```

#### Fedora
```bash
sudo dnf install docker -y
sudo systemctl start docker
```

#### CentOS/RHEL
```bash
sudo yum install docker -y
sudo systemctl start docker
```

## Verify Installation

```bash
# Should show version info
docker --version

# Should show container list (should be empty initially)
docker ps

# Test pull and run
docker run hello-world
```

If these work, Docker is installed! ✅

## First Run

When you run code in CodeDude for the first time with a language:

```
⏳ Docker pulling image... (30-60 seconds first time)
✅ Docker image ready
🚀 Executing code in container...
✅ Result: success
```

**First run takes longer**, subsequent runs are <500ms!

## Docker Images Used

CodeDude will automatically pull these Docker images:

- `python:3.11-slim` (Python with all data science libs)
- `node:20-slim` (Node.js with npm packages)
- `openjdk:21-slim` (Java with Maven/Gradle)
- `gcc:13-slim` (C++ with build tools)
- `mcr.microsoft.com/dotnet/sdk:8.0` (C# with .NET)
- `golang:1.21` (Go with modules)
- `rust:latest-slim` (Rust with Cargo)
- `php:8.3-cli` (PHP with Composer)
- `ruby:3.3-slim` (Ruby with Bundler)
- `ubuntu:23.10` (Bash with utilities)

**Total size**: ~3-4 GB (grows as you use different languages)

## Storage

Docker images take disk space:

| Language | Size | First Download |
|----------|------|---|
| Python | ~450MB | 1-2 min |
| Node.js | ~280MB | 1 min |
| Java | ~500MB | 2 min |
| All Languages | ~3-4GB | On demand |

**You only download what you use!**

## Common Issues

### Issue: "Docker daemon is not running"

**Solution:**
```powershell
# Windows - Restart Docker Desktop
# Open Docker Desktop app

# Or from terminal:
docker ps  # This will start it
```

### Issue: "docker: command not found"

**Solution:**
```bash
# Verify installation
which docker  # Should show path

# If not found, reinstall Docker
```

### Issue: "Cannot connect to Docker daemon"

**Solution:**
```bash
# Linux - Start Docker service
sudo systemctl start docker

# Or add to startup
sudo systemctl enable docker
```

### Issue: "Permission denied while trying to connect"

**Solution:**
```bash
# Linux - Add user to docker group
sudo usermod -aG docker $USER

# Then logout and login again
# Or:
newgrp docker
```

## Verify It's Working

Once installed, restart CodeDude:

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Then go to http://localhost:5173 and test:

```python
# In Notebook, Cell 1:
import numpy as np
arr = np.array([1, 2, 3, 4, 5])
print(f"Mean: {arr.mean()}")
```

✅ Should work perfectly now!

## Optional: Limit Docker Resources

If Docker uses too much RAM:

### Windows/Mac
1. Open Docker Desktop
2. Settings → Resources
3. Set Memory to 4GB (or adjust)
4. Apply & Restart

### Linux
```bash
# Edit docker config
sudo nano /etc/docker/daemon.json

# Add:
{
  "memory": "4g",
  "memory-swap": "4g"
}

# Restart Docker
sudo systemctl restart docker
```

## Optional: Pre-pull Images

Speed up first use by pre-downloading images:

```bash
# Python
docker pull python:3.11-slim

# Node.js
docker pull node:20-slim

# All others (optional)
docker pull openjdk:21-slim
docker pull gcc:13-slim
```

## Optional: Clean Up

```bash
# Remove unused images
docker image prune

# Remove unused containers
docker container prune

# Remove everything (careful!)
docker system prune -a
```

## You're Ready! 🚀

Once Docker is installed and running:

1. Restart CodeDude backend and frontend
2. Go to http://localhost:5173
3. Click "📓 Notebook (Colab)" tab
4. Write code with ANY library you need
5. It works like VS Code online! ✅

---

## Questions?

If Docker isn't working:

1. Check official docs: https://docs.docker.com/
2. Verify installation: `docker ps`
3. Restart Docker Desktop
4. Restart your terminal
5. Restart CodeDude

**Everything should work now!** 🎉
