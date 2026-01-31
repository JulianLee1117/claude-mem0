const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const SETTINGS_DIR = path.join(os.homedir(), '.mem0-claude');
const CREDENTIALS_FILE = path.join(SETTINGS_DIR, 'credentials.json');

const MEM0_DASHBOARD_URL = 'https://app.mem0.ai/settings/api-keys';

function ensureDir() {
  if (!fs.existsSync(SETTINGS_DIR)) {
    fs.mkdirSync(SETTINGS_DIR, { recursive: true });
  }
}

/**
 * Load API key from environment variable or credentials file
 * Priority: MEM0_API_KEY env var > credentials.json
 */
function loadCredentials() {
  // Check environment variable first
  if (process.env.MEM0_API_KEY) {
    return { apiKey: process.env.MEM0_API_KEY, source: 'env' };
  }

  // Fall back to credentials file
  try {
    if (fs.existsSync(CREDENTIALS_FILE)) {
      const data = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, 'utf-8'));
      if (data.apiKey) {
        return { ...data, source: 'file' };
      }
    }
  } catch {}
  return null;
}

/**
 * Save API key to credentials file (for optional convenience storage)
 */
function saveCredentials(apiKey) {
  ensureDir();
  const data = {
    apiKey,
    savedAt: new Date().toISOString(),
  };
  fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(data, null, 2));
}

/**
 * Remove stored credentials
 */
function clearCredentials() {
  try {
    if (fs.existsSync(CREDENTIALS_FILE)) {
      fs.unlinkSync(CREDENTIALS_FILE);
    }
  } catch {}
}

/**
 * Get instructions for setting up API key
 */
function getSetupInstructions() {
  return `Mem0 API key not configured.
Set: export MEM0_API_KEY="your-key-here"
Get your key at: ${MEM0_DASHBOARD_URL}`;
}

module.exports = {
  SETTINGS_DIR,
  CREDENTIALS_FILE,
  MEM0_DASHBOARD_URL,
  loadCredentials,
  saveCredentials,
  clearCredentials,
  getSetupInstructions,
};
