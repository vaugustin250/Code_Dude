# 📓 CodeDude Notebook (Google Colab Clone)

## Overview

CodeDude Notebook is a web-based code execution environment inspired by Google Colab. It allows you to write, execute, and share code in multiple languages directly from your browser.

## Features

### 1. **Cell-Based Execution** ✅
- Write code in individual cells
- Execute cells one at a time or all together
- Each cell maintains its own state
- Support for 14+ programming languages

### 2. **Multi-Language Support** ✅
- **Python** - Full package support with pip
- **JavaScript** - Node.js execution
- **Java** - Compiled and executed
- **C++** - Full compilation support
- **C#** - .NET execution
- **Go** - Direct execution
- **Rust** - Cargo support
- **PHP** - Server-side execution
- **Ruby** - Dynamic execution
- **Bash** - Shell scripts
- **SQL** - Database queries
- **HTML/CSS/JSON/YAML** - Configuration and markup languages

### 3. **Package Installation** ✅
- Install Python packages on-the-fly
- Works with pip and PyPI
- Supports thousands of packages (numpy, pandas, requests, matplotlib, etc.)
- Automatic error handling for missing packages

### 4. **Rich Output Formatting** ✅
- **Plain Text** - Standard console output
- **JSON** - Pretty-printed with formatting
- **Tables** - Formatted tabular data
- **Errors** - Color-coded error messages with line numbers
- **Performance Metrics** - Execution time tracking

### 5. **Execution Pipeline** ✅
```
Local Machine (preferred) → Judge0 (fallback) → Piston (fallback)
```
- **Local**: Runs code on your machine with all installed packages
- **Judge0**: Cloud-based execution (50+ languages)
- **Piston**: Open-source fallback (multiple languages)

### 6. **Real-Time Collaboration** ✅
- Share notebooks with team members
- Live execution updates
- Activity logging for all operations

## How to Use

### Running Code

#### Method 1: Run Single Cell
1. Click the **Play** button in the cell toolbar
2. Output appears below the cell
3. Execution time is displayed

#### Method 2: Run All Cells
1. Click **Run All** button at the top
2. Cells execute sequentially
3. Each cell waits for the previous to complete

#### Method 3: Keyboard Shortcut
- Press `Ctrl+Enter` (or `Cmd+Enter` on Mac) to run current cell

### Adding Cells

1. Click **Add Cell** button below any cell
2. New cell is added with default language (Python)
3. Change language using the dropdown
4. Start typing your code

### Deleting Cells

1. Click **Delete** button in cell toolbar
2. Cell is removed (cannot delete if only 1 cell exists)
3. Cannot be undone (refresh page to revert)

### Installing Packages

#### For Python:
1. Click **Install Package** button at the top
2. Enter package name (e.g., `requests`, `numpy`, `pandas`)
3. Click **Install**
4. Package is available in all subsequent Python cells

#### Popular Packages:
```python
# Data Science
pip install numpy pandas scipy matplotlib

# Web Scraping
pip install requests beautifulsoup4 selenium

# Machine Learning
pip install scikit-learn tensorflow pytorch

# Web Frameworks
pip install flask django fastapi

# Speech & Audio
pip install SpeechRecognition librosa pydub

# Computer Vision
pip install opencv-python pillow

# Utilities
pip install requests, ipython, jupyter
```

## Example Usage

### Example 1: Data Analysis (Python)

**Cell 1:**
```python
import pandas as pd
import numpy as np

# Create sample data
data = {
    'Name': ['Alice', 'Bob', 'Charlie'],
    'Age': [25, 30, 35],
    'Salary': [50000, 60000, 75000]
}
df = pd.DataFrame(data)
print(df)
```

**Output:**
```
      Name  Age  Salary
0    Alice   25   50000
1      Bob   30   60000
2  Charlie   35   75000
```

**Cell 2:**
```python
# Calculate statistics
print(f"Average Age: {df['Age'].mean()}")
print(f"Median Salary: {df['Salary'].median()}")
```

### Example 2: Web Request (Python)

**Cell 1:**
```python
import requests

response = requests.get('https://api.github.com/users/github')
user_data = response.json()
print(f"Name: {user_data['name']}")
print(f"Public Repos: {user_data['public_repos']}")
```

### Example 3: JavaScript Execution

**Cell 1:**
```javascript
// Calculate fibonacci
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

for (let i = 1; i <= 10; i++) {
    console.log(`F(${i}) = ${fibonacci(i)}`);
}
```

### Example 4: Data Visualization (Python)

**Cell 1:**
```python
import matplotlib.pyplot as plt
import numpy as np

# Create plot data
x = np.linspace(0, 10, 100)
y = np.sin(x)

# Save to temporary file
plt.plot(x, y)
plt.title('Sine Wave')
plt.xlabel('X')
plt.ylabel('Y')
plt.savefig('/tmp/plot.png', dpi=100)
print("✅ Plot saved!")
```

## Performance Metrics

### Execution Time
Each cell displays execution time in milliseconds:
- Fast execution: 0-100ms (green)
- Normal execution: 100-1000ms (yellow)
- Slow execution: 1000ms+ (red)

### Memory Usage
For local execution, Python has access to:
- Full system memory (depending on machine)
- All installed packages
- File system access

## Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'X'"

**Solution 1:** Install the package
```
Click "Install Package" → Type package name → Click Install
```

**Solution 2:** Check package name (case-sensitive)
- `requests` ✅ (correct)
- `Requests` ❌ (wrong)
- `request` ❌ (wrong)

### Issue: "Execution Timeout"

**Cause:** Code takes too long to run (>10 seconds)

**Solution:**
- Optimize your code
- Break into smaller cells
- Use local machine for large computations

### Issue: "Local execution not available"

**Cause:** Language not installed on local machine

**Solution:** Code falls back to Judge0/Piston (cloud execution)

## Advanced Features

### 1. Multi-Cell Variables (Persistent State)
```python
# Cell 1
total = 0

# Cell 2
total += 10

# Cell 3
print(total)  # Prints 10
```

### 2. Importing Local Files
```python
# Cell 1
with open('/uploads/my_file.csv', 'r') as f:
    data = f.read()
print(data)
```

### 3. Running Shell Commands (Python)
```python
import subprocess
result = subprocess.run(['ls', '-la'], capture_output=True, text=True)
print(result.stdout)
```

### 4. Creating Visualizations (Python)
```python
import matplotlib.pyplot as plt
import io
import base64

# Create plot
plt.bar(['A', 'B', 'C'], [1, 2, 3])
plt.title('Sample Bar Chart')

# Save to memory
buf = io.BytesIO()
plt.savefig(buf, format='png')
buf.seek(0)
print("✅ Chart created successfully!")
```

## Limitations

1. **Execution Timeout:** Code must complete within 10 seconds
2. **Memory Limit:** 512MB per execution (varies by language)
3. **File Size:** Upload limit of 50MB per file
4. **Package Installation:** Some native packages may not work in cloud mode
5. **External APIs:** Internet access for requests/web scraping may have limits

## Tips & Best Practices

### ✅ Do's
- Break code into logical cells
- Install packages before using them
- Use meaningful variable names
- Add comments to explain logic
- Test code in small chunks first

### ❌ Don'ts
- Don't run infinite loops
- Don't install packages in every cell
- Don't execute untrusted code
- Don't upload sensitive files
- Don't expect file persistence between sessions

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Enter` / `Cmd+Enter` | Run current cell |
| `Ctrl+Shift+Enter` | Run all cells |
| `Ctrl+/` | Comment/uncomment line |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |
| `Tab` | Indent |
| `Shift+Tab` | Unindent |

## API Endpoints

### Execute Code
```
POST /compile/execute
{
  "language": "python",
  "code": "print('Hello')",
  "projectId": "xxx"
}
```

### Install Package
```
POST /compile/install-package
{
  "packageName": "requests"
}
```

### Get Installed Packages
```
GET /compile/installed-packages
```

### Get Available Languages
```
GET /compile/available-languages
```

## Support

For issues or feature requests:
- 📧 Contact support
- 🐛 Report bugs
- 💡 Suggest features
- 📚 Read documentation

---

**CodeDude Notebook** - Write, Run, Share Code Like Never Before! 🚀
