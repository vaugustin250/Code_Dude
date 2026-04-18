const templates = [
  {
    id: 'python-ml-starter',
    name: 'Python ML Starter',
    description: 'Starter notebook + script with common ML imports.',
    language: 'python',
    files: [
      {
        fileName: 'main.py',
        content: `import numpy as np\nimport pandas as pd\n\n# TODO: load dataset\n# df = pd.read_csv('data.csv')\n\nprint('ML starter ready')\n`,
      },
      {
        fileName: 'requirements.txt',
        content: `numpy\npandas\nscikit-learn\nmatplotlib\n`,
      },
    ],
    tags: ['ml', 'python'],
  },
  {
    id: 'python-data-analysis',
    name: 'Python Data Analysis',
    description: 'Pandas + visualization starter files.',
    language: 'python',
    files: [
      {
        fileName: 'analysis.py',
        content: `import pandas as pd\nimport matplotlib.pyplot as plt\n\n# TODO: load data\n# df = pd.read_csv('data.csv')\n\nprint('Data analysis template ready')\n`,
      },
    ],
    tags: ['data', 'python'],
  },
  {
    id: 'node-api-starter',
    name: 'Node API Starter',
    description: 'Express API starter with health endpoint.',
    language: 'javascript',
    files: [
      {
        fileName: 'server.js',
        content: `const express = require('express');\nconst app = express();\n\napp.get('/health', (req, res) => res.json({ ok: true }));\n\napp.listen(3000, () => console.log('API running'));\n`,
      },
      {
        fileName: 'package.json',
        content: `{"name":"api-starter","version":"1.0.0","main":"server.js","dependencies":{"express":"^4.18.2"}}\n`,
      },
    ],
    tags: ['api', 'node'],
  },
  {
    id: 'frontend-react',
    name: 'React UI Starter',
    description: 'Simple React component starter.',
    language: 'javascript',
    files: [
      {
        fileName: 'App.jsx',
        content: `export default function App() {\n  return (\n    <div style={{ fontFamily: 'sans-serif', padding: 24 }}>\n      <h1>Hello, CodeBuddy!</h1>\n    </div>\n  );\n}\n`,
      },
    ],
    tags: ['frontend', 'react'],
  },
];

module.exports = { templates };
