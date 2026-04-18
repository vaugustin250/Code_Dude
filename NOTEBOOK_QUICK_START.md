# 🚀 CodeDude Notebook - Quick Start

## What is CodeDude Notebook?

It's a **Google Colab clone** built into CodeDude! Write and execute code in your browser with:
- ✅ Cell-based execution (like Jupyter/Colab)
- ✅ 14+ programming languages
- ✅ Dynamic package installation
- ✅ Local machine execution
- ✅ Cloud fallback (Judge0/Piston)
- ✅ Real-time collaboration

## How to Access

1. Open your CodeDude project
2. Click **"📓 Notebook (Colab)"** tab at the top
3. Start writing code!

## 5-Minute Tutorial

### Step 1: Run Your First Cell

```python
# Cell 1: Python
print("Hello from CodeDude Notebook!")
print("This works like Google Colab")
```

Click **Run** → See output instantly ✅

### Step 2: Install a Package

```
1. Click "Install Package" button
2. Type: requests
3. Click "Install"
4. Wait for success message
```

### Step 3: Use the Installed Package

```python
# Cell 2: Python
import requests

response = requests.get('https://api.github.com/repos/torvalds/linux')
data = response.json()
print(f"Stars: {data['stargazers_count']}")
print(f"Forks: {data['forks_count']}")
```

### Step 4: Add More Cells

Click **"Add Cell"** below any cell to create a new one

### Step 5: Run All Cells

Click **"Run All"** to execute all cells sequentially

## Common Commands

### Python Data Science
```python
# Install packages
import subprocess, sys
subprocess.check_call([sys.executable, "-m", "pip", "install", "numpy"])

# Then use it
import numpy as np
arr = np.array([1, 2, 3, 4, 5])
print(f"Mean: {arr.mean()}")
```

### JavaScript
```javascript
// Calculate sum
let numbers = [1, 2, 3, 4, 5];
let sum = numbers.reduce((a, b) => a + b);
console.log(`Sum: ${sum}`);
```

### Bash
```bash
#!/bin/bash
echo "Current directory:"
pwd
echo "List files:"
ls -la
```

## Pro Tips 💡

1. **Use Ctrl+Enter** to run code faster
2. **Install packages once**, use in multiple cells
3. **Break code into logical cells** for organization
4. **Check execution time** to optimize slow code
5. **Copy outputs** using the copy button

## Supported Languages

- 🐍 **Python** - Full package support
- 📜 **JavaScript** - Node.js
- ☕ **Java** - Full compilation
- ⚙️ **C++** - GCC compiler
- 🟦 **C#** - .NET runtime
- 🐹 **Go** - Fast compilation
- 🦀 **Rust** - Cargo build system
- 🐘 **PHP** - Server execution
- 💎 **Ruby** - Dynamic execution
- 🔗 **Bash** - Shell scripts
- 💾 **SQL** - Database queries
- 📝 **HTML/CSS/JSON/YAML** - Markup

## Popular Packages to Install

```bash
# Data Science
pip install numpy pandas matplotlib scipy

# Web Scraping
pip install requests beautifulsoup4 selenium

# Machine Learning
pip install scikit-learn tensorflow

# Web Development
pip install flask django fastapi

# Speech Processing
pip install SpeechRecognition

# All in one
pip install numpy pandas matplotlib requests
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `ModuleNotFoundError` | Use "Install Package" button |
| Code too slow | Break into smaller cells or optimize |
| Syntax error | Check code and try again |
| Not available locally | Falls back to cloud execution |

## Examples

### Example 1: API Request
```python
import requests
import json

url = "https://jsonplaceholder.typicode.com/users/1"
response = requests.get(url)
user = response.json()
print(json.dumps(user, indent=2))
```

### Example 2: Data Processing
```python
data = [10, 20, 30, 40, 50]
average = sum(data) / len(data)
squares = [x**2 for x in data]
print(f"Average: {average}")
print(f"Squares: {squares}")
```

### Example 3: File Processing
```python
# Read uploaded file
with open('/uploads/data.txt', 'r') as f:
    content = f.read()
lines = content.split('\n')
print(f"Total lines: {len(lines)}")
```

## Next Steps

- 📚 Read full [COLAB_NOTEBOOK_GUIDE.md](./COLAB_NOTEBOOK_GUIDE.md)
- 🤝 Share notebooks with team
- 💾 Save and export your work
- 🚀 Build amazing projects!

---

**Happy Coding! 🎉**
