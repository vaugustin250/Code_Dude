# 🧪 Testing CodeDude Notebook - Complete Test Suite

## Pre-Test Checklist

- ✅ Backend running on http://localhost:5000
- ✅ Frontend running on http://localhost:5174
- ✅ Python packages installed (SpeechRecognition, numpy, pandas, etc.)
- ✅ MongoDB connected
- ✅ Project created in CodeDude

## Test Suite

### Test 1: Access Notebook

**Steps:**
1. Open http://localhost:5174
2. Click on a project
3. Look for **"📓 Notebook (Colab)"** tab
4. Click the tab

**Expected Result:** ✅
- Notebook interface loads
- First cell is visible with Python code
- "Run All" and "Install Package" buttons visible

---

### Test 2: Run Python Code

**Cell Code:**
```python
print("Hello from CodeDude Notebook!")
print("Testing basic Python execution")
numbers = [1, 2, 3, 4, 5]
print(f"Sum: {sum(numbers)}")
```

**Steps:**
1. Clear the default code
2. Paste the code above
3. Click **Run** button
4. Wait for execution

**Expected Result:** ✅
```
Hello from CodeDude Notebook!
Testing basic Python execution
Sum: 15
```
- Output appears below cell
- Execution time shows (e.g., "145ms")
- No errors

---

### Test 3: Add Multiple Cells

**Steps:**
1. Click **"Add Cell"** below first cell
2. Second cell appears
3. Click **"Add Cell"** again
4. Third cell appears

**Expected Result:** ✅
- Three cells visible
- Each has its own language selector
- Each has Run button
- All are editable

---

### Test 4: Multi-Cell Variables

**Cell 1:**
```python
total = 0
print("Cell 1: Initialized total = 0")
```

**Cell 2:**
```python
total += 100
print(f"Cell 2: Added 100, total = {total}")
```

**Cell 3:**
```python
total += 50
print(f"Cell 3: Added 50, total = {total}")
```

**Steps:**
1. Create three cells with code above
2. Click **"Run All"**
3. Observe sequential execution

**Expected Result:** ✅
```
Cell 1: Initialized total = 0
Cell 2: Added 100, total = 100
Cell 3: Added 50, total = 150
```

---

### Test 5: Install Package (Local Execution)

**Steps:**
1. Click **"Install Package"** button
2. Input field appears
3. Type: `requests`
4. Click **"Install"** button
5. Wait for success message

**Expected Result:** ✅
```
✅ Package 'requests' installed successfully!
```
- Package appears in "📦 Installed Packages" list
- Dialog closes

---

### Test 6: Use Installed Package

**Cell Code (after installing requests):**
```python
import requests

# Fetch GitHub API
response = requests.get('https://api.github.com/repos/facebook/react')
data = response.json()
print(f"Repository: {data['name']}")
print(f"Stars: {data['stargazers_count']}")
print(f"Forks: {data['forks_count']}")
```

**Steps:**
1. Create new cell
2. Paste code above
3. Click **Run**

**Expected Result:** ✅
```
Repository: react
Stars: 219563
Forks: 45123
```

---

### Test 7: JSON Output Formatting

**Cell Code:**
```python
import json

data = {
    "name": "CodeDude",
    "version": "1.0",
    "features": ["Notebook", "Chat", "IDE"],
    "active": True
}

print(json.dumps(data, indent=2))
```

**Steps:**
1. Create new cell
2. Paste code
3. Click **Run**

**Expected Result:** ✅
```json
{
  "name": "CodeDude",
  "version": "1.0",
  "features": [
    "Notebook",
    "Chat",
    "IDE"
  ],
  "active": true
}
```
- JSON is pretty-printed
- Properly indented

---

### Test 8: Error Handling

**Cell Code (intentional error):**
```python
print(undefined_variable)
```

**Steps:**
1. Create new cell
2. Paste code
3. Click **Run**

**Expected Result:** ✅
```
❌ Error: NameError: name 'undefined_variable' is not defined
```
- Error message shows
- Cell shows error in red background
- Error color-coded

---

### Test 9: Delete Cell

**Steps:**
1. Have 3+ cells
2. Click **Delete** on middle cell
3. Confirm deletion

**Expected Result:** ✅
- Cell is removed
- Remaining cells stay intact
- Can't delete if only 1 cell exists

---

### Test 10: Copy Output

**Steps:**
1. Run a cell with output
2. Click **copy icon** in output section
3. Paste elsewhere (notepad, etc.)

**Expected Result:** ✅
- Output text copied to clipboard
- Can be pasted in other applications

---

### Test 11: Different Languages

**JavaScript Cell:**
```javascript
let numbers = [1, 2, 3, 4, 5];
let sum = numbers.reduce((a, b) => a + b, 0);
console.log(`JavaScript Sum: ${sum}`);
```

**Bash Cell:**
```bash
echo "Current time:"
date
echo "List files:"
ls -la | head -5
```

**Python Cell (NumPy):**
```python
import numpy as np

arr = np.array([1, 2, 3, 4, 5])
print(f"Array: {arr}")
print(f"Mean: {arr.mean()}")
print(f"Std Dev: {arr.std()}")
```

**Steps:**
1. Create three cells with languages above
2. Set appropriate language in dropdown
3. Run each cell

**Expected Result:** ✅
- Each language executes correctly
- All outputs display properly

---

### Test 12: Execution Time Tracking

**Steps:**
1. Create a cell with code that takes time:
```python
import time
time.sleep(0.5)
print("Completed after 0.5 seconds")
```
2. Run the cell
3. Check execution time

**Expected Result:** ✅
- Execution time shows (e.g., "501ms")
- Time is reasonably accurate (around 500ms+)

---

### Test 13: Copy All Code

**Steps:**
1. Have 3+ cells with different code
2. Click **"Copy All"** button
3. Paste in text editor

**Expected Result:** ✅
- All cell codes copied together
- Cells separated by "---"
- Can be used as backup

---

### Test 14: Keyboard Shortcut

**Steps:**
1. Focus cursor in code editor
2. Press **Ctrl+Enter** (or **Cmd+Enter** on Mac)

**Expected Result:** ✅
- Cell executes without clicking Run button
- Output appears
- Keyboard shortcut is faster

---

### Test 15: Package Installation via Code

**Cell Code:**
```python
import subprocess
import sys

# Install seaborn
subprocess.check_call([sys.executable, "-m", "pip", "install", "seaborn", "-q"])
print("✅ Seaborn installed!")

# Use it
import seaborn as sns
print(f"Seaborn version: {sns.__version__}")
```

**Steps:**
1. Create cell with code above
2. Click **Run**
3. Wait for installation

**Expected Result:** ✅
```
✅ Seaborn installed!
Seaborn version: 0.13.0
```

---

### Test 16: Data Science Workflow

**Cell 1: Import and Create Data**
```python
import pandas as pd
import numpy as np

data = {
    'Name': ['Alice', 'Bob', 'Charlie', 'David'],
    'Age': [25, 30, 35, 40],
    'Salary': [50000, 60000, 75000, 80000]
}

df = pd.DataFrame(data)
print("Dataset created:")
print(df)
```

**Cell 2: Analyze Data**
```python
print("Statistics:")
print(f"Average Age: {df['Age'].mean():.1f}")
print(f"Average Salary: ${df['Salary'].mean():,.0f}")
print(f"Highest Salary: ${df['Salary'].max():,.0f}")
```

**Steps:**
1. Create both cells
2. Click **"Run All"**
3. Observe sequential execution

**Expected Result:** ✅
```
Dataset created:
     Name  Age  Salary
0   Alice   25   50000
1     Bob   30   60000
2 Charlie   35   75000
3   David   40   80000

Statistics:
Average Age: 32.5
Average Salary: $66,250
Highest Salary: $80,000
```

---

### Test 17: File Upload and Read

**Steps:**
1. Go to File Manager
2. Upload a text file (e.g., test.txt with content "Hello World")
3. Create cell:
```python
with open('/uploads/test.txt', 'r') as f:
    content = f.read()
print(f"File content: {content}")
```
4. Run cell

**Expected Result:** ✅
```
File content: Hello World
```

---

### Test 18: Cloud Fallback (Optional)

**Steps to test fallback:**
1. Create cell with unusual language/package
2. If local execution fails, system should:
   - Try Judge0 API
   - Then try Piston
   - Show result or error

**Expected Result:** ✅
- Execution succeeds via cloud fallback
- Or shows appropriate error message

---

### Test 19: Real-Time Collaboration (with team)

**Steps:**
1. Have another user open same project
2. Both navigate to Notebook
3. First user runs a cell
4. Second user should see execution in activity log

**Expected Result:** ✅
- Activity logged in real-time
- Both users see execution
- Time shows when code ran

---

### Test 20: Page Refresh Persistence

**Steps:**
1. Create 2-3 cells with code
2. Refresh the page (F5)
3. Navigate back to Notebook

**Expected Result:** ⚠️
- Cells code should be gone (no persistence)
- This is expected behavior (like Colab fresh session)
- User can save manually if needed

---

## Performance Benchmarks

### Expected Times

| Operation | Expected Time |
|-----------|---|
| Cell creation | <100ms |
| Python execution (simple) | <200ms |
| Package installation | 10-30s |
| JSON formatting | <50ms |
| Page load | <1s |
| Code editor opening | <500ms |

---

## Error Recovery Tests

### Test: Module Not Found

**Cell Code:**
```python
import nonexistent_module
```

**Expected:** ✅
```
ModuleNotFoundError: No module named 'nonexistent_module'
```
- Error message shows clearly
- Cell marked as failed
- Can click Install Package to fix

### Test: Syntax Error

**Cell Code:**
```python
print("Missing closing quote
```

**Expected:** ✅
```
SyntaxError: unterminated string literal
```

### Test: Timeout

**Cell Code:**
```python
# Infinite loop - will timeout
while True:
    pass
```

**Expected:** ✅
```
⏱️ Execution timeout after 10 seconds
```

---

## Browser Compatibility

| Browser | Status |
|---------|--------|
| Chrome 90+ | ✅ |
| Firefox 88+ | ✅ |
| Safari 14+ | ✅ |
| Edge 90+ | ✅ |
| Mobile browsers | ⚠️ Basic |

---

## Test Completion Checklist

- ✅ All 20 tests pass
- ✅ No console errors
- ✅ No network errors
- ✅ All outputs format correctly
- ✅ Keyboard shortcuts work
- ✅ Package installation works
- ✅ Multi-language support works
- ✅ Error handling appropriate
- ✅ Performance acceptable
- ✅ UI responsive

---

## Reporting Issues

If any test fails, note:
1. Test number
2. Expected vs actual result
3. Browser and OS
4. Console errors (F12)
5. Network errors (DevTools)
6. Exact steps to reproduce

---

## Success Criteria

**All green? 🎉**
- ✅ CodeDude Notebook fully working
- ✅ Like Google Colab implemented
- ✅ Ready for production use

**Some issues? 📋**
- Review error messages
- Check backend logs
- Verify package installation
- Check Python path
- Reinstall if needed

---

**Happy Testing! 🚀**
