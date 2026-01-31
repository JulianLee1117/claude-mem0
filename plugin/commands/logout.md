---
description: Clear saved Mem0 credentials
allowed-tools: ["Bash"]
---

# Clear Mem0 Credentials

Remove saved Mem0 credentials file.

## Steps

1. Use Bash to remove the credentials file:
   ```bash
   rm -f ~/.mem0-claude/credentials.json
   ```

2. Confirm to the user:
   ```
   Successfully cleared Mem0 credentials.

   Your credentials have been removed. Set MEM0_API_KEY environment variable
   to continue using memory features.
   Get your key at: https://app.mem0.ai/settings/api-keys
   ```
