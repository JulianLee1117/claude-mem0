const { Mem0Client } = require('./lib/mem0-client');
const { getUserId, getProjectName } = require('./lib/user-id');
const { loadSettings, getApiKey, debugLog } = require('./lib/settings');
const { readStdin, writeOutput } = require('./lib/stdin');
const { getSetupInstructions } = require('./lib/auth');
const { formatContext } = require('./lib/format-context');

async function main() {
  const settings = loadSettings();

  try {
    const input = await readStdin();
    const cwd = input.cwd || process.cwd();
    const userId = getUserId(cwd);
    const projectName = getProjectName(cwd);

    debugLog(settings, 'SessionStart', { cwd, userId, projectName });

    let apiKey;
    try {
      apiKey = getApiKey(settings);
    } catch {
      writeOutput({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: `<mem0-status>
${getSetupInstructions()}
</mem0-status>`,
        },
      });
      return;
    }

    const client = new Mem0Client(apiKey, userId);
    const profileResult = await client
      .getProfile(userId, projectName)
      .catch(() => null);

    const additionalContext = formatContext(
      profileResult,
      true,
      false,
      settings.maxProfileItems,
    );

    if (!additionalContext) {
      writeOutput({
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: `<mem0-context>
No previous memories found for this project.
Memories will be saved as you work.
</mem0-context>`,
        },
      });
      return;
    }

    debugLog(settings, 'Context generated', {
      length: additionalContext.length,
    });

    writeOutput({
      hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext },
    });
  } catch (err) {
    debugLog(settings, 'Error', { error: err.message });
    console.error(`Mem0: ${err.message}`);
    writeOutput({
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext: `<mem0-status>
Failed to load memories: ${err.message}
Session will continue without memory context.
</mem0-status>`,
      },
    });
  }
}

main().catch((err) => {
  console.error(`Mem0 fatal: ${err.message}`);
  process.exit(1);
});
