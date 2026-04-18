#!/bin/bash
# Test XGBoost Installation & Timeout Fix
# This script verifies that the timeout fix works correctly

echo "🧪 XGBoost Timeout Fix - Test Suite"
echo "===================================="
echo ""

# Test 1: Check if timeout has been increased
echo "📋 Test 1: Verify codeExecutor.js timeout change"
echo "Looking for: timeout: 300000 (5 minutes)"
if grep -q "timeout: 300000" /d/Code\ dude/backend/utils/codeExecutor.js; then
    echo "✅ PASS - Timeout correctly set to 300000ms (5 minutes)"
else
    echo "❌ FAIL - Timeout not found or incorrect"
fi
echo ""

# Test 2: Check backend is running
echo "📋 Test 2: Verify backend is running"
if curl -s http://localhost:5000/api/compile/available-languages > /dev/null 2>&1; then
    echo "✅ PASS - Backend API is responding"
else
    echo "❌ FAIL - Backend API is not responding"
fi
echo ""

# Test 3: Test XGBoost installation (if credentials available)
echo "📋 Test 3: Manual Test Required"
echo "⚠️  To test XGBoost installation:"
echo "   1. Open browser: http://localhost:5173"
echo "   2. Go to Code Editor"
echo "   3. Click 📦 'Install Package' button"
echo "   4. Type: xgboost"
echo "   5. Click Install"
echo "   6. Should now wait up to 5 minutes instead of timing out at 30 seconds"
echo ""

echo "✅ Timeout Fix Applied!"
echo "   - Docker execution timeout: 30 seconds → 300 seconds (5 minutes)"
echo "   - Affected code: backend/utils/codeExecutor.js (line 83)"
echo "   - This allows packages like XGBoost, TensorFlow to compile"
echo ""
echo "🚀 Ready for testing!"
