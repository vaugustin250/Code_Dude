const { spawnSync } = require('child_process');

const CACHE_TTL_MS = 5 * 60 * 1000;
const imageCache = new Map();

const getCacheEntry = (image) => {
  const entry = imageCache.get(image);
  if (!entry) return null;
  if (Date.now() - entry.checkedAt > CACHE_TTL_MS) {
    imageCache.delete(image);
    return null;
  }
  return entry;
};

const setCacheEntry = (image, exists) => {
  imageCache.set(image, { exists, checkedAt: Date.now() });
};

const dockerImageExists = (image) => {
  if (!image) return false;

  const cached = getCacheEntry(image);
  if (cached) return cached.exists;

  try {
    const result = spawnSync('docker', ['image', 'inspect', image], {
      encoding: 'utf-8',
      timeout: 5000,
    });
    const exists = result.status === 0;
    setCacheEntry(image, exists);
    return exists;
  } catch (error) {
    setCacheEntry(image, false);
    return false;
  }
};

const parseCandidates = (primary, fallback) => {
  const raw = process.env.PYTHON_DOCKER_IMAGE_CANDIDATES || '';
  const list = raw
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (list.length > 0) {
    return list;
  }

  return [primary, fallback].filter(Boolean);
};

const prioritizeByCode = (code, candidates) => {
  if (!code) return candidates;

  // Use jupyter datascience notebook for all data science code
  // It has pandas, tensorflow, sklearn, etc all in one image
  const dataScienceImage = 'jupyter/datascience-notebook:latest';
  
  // Check if code uses data science libraries
  const lower = code.toLowerCase();
  const usesDataScience = /(pandas|tensorflow|keras|sklearn|numpy|scipy|matplotlib|seaborn|plotly)/.test(lower);
  
  if (usesDataScience) {
    return [dataScienceImage, ...candidates.filter((img) => img !== dataScienceImage)];
  }

  return candidates;
};

const resolvePythonDockerImage = (code) => {
  // Use codedude-python:quick - Custom image with ALL ML/data science libraries
  // Includes: pandas, tensorflow, sklearn, pytorch, xgboost, matplotlib, and 100+ more
  // 1.92GB pre-built image - ready to go!
  const image = 'codedude-python:quick';

  return {
    image: image,
    fallbackUsed: false,
    primary: image,
    fallback: image,
    candidates: [image],
    reason: 'codedude-python-quick-ready',
  };
};

module.exports = {
  dockerImageExists,
  resolvePythonDockerImage,
};
