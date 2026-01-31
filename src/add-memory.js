const { Mem0Client } = require('./lib/mem0-client');
const { getUserId, getProjectName } = require('./lib/user-id');
const { loadSettings, getApiKey } = require('./lib/settings');
const { getSetupInstructions } = require('./lib/auth');

async function main() {
  const content = process.argv.slice(2).join(' ');

  if (!content || !content.trim()) {
    console.log(
      'No content provided. Usage: node add-memory.cjs "content to save"',
    );
    return;
  }

  const settings = loadSettings();

  let apiKey;
  try {
    apiKey = getApiKey(settings);
  } catch {
    console.log(getSetupInstructions());
    return;
  }

  const cwd = process.cwd();
  const userId = getUserId(cwd);
  const projectName = getProjectName(cwd);

  try {
    const client = new Mem0Client(apiKey, userId);
    const result = await client.addMemory(content, userId, {
      type: 'manual',
      project: projectName,
      timestamp: new Date().toISOString(),
    });

    console.log(`Memory saved to project: ${projectName}`);
    console.log(`ID: ${result.id}`);
  } catch (err) {
    console.log(`Error saving memory: ${err.message}`);
  }
}

main().catch((err) => {
  console.error(`Fatal error: ${err.message}`);
  process.exit(1);
});
