# Claude-Mem0

A Claude Code plugin that gives your AI persistent memory across sessions using [Mem0](https://mem0.ai).
Your agent remembers what you worked on - across sessions, across projects.

## Features

- **Context Injection**: On session start, relevant memories are automatically injected into Claude's context
- **Automatic Capture**: Conversation turns are captured and stored for future context
- **Codebase Indexing**: Index your project's architecture, patterns, and conventions

## Installation

```bash
# Set your API key first
export MEM0_API_KEY="your-api-key-here"

# Add the plugin marketplace
/plugin marketplace add /path/to/claude-mem0

# Install the plugin
/plugin install claude-mem0
```

Get your API key at [app.mem0.ai/settings/api-keys](https://app.mem0.ai/settings/api-keys).

## How It Works

### On Session Start

The plugin fetches relevant memories from Mem0 and injects them into Claude's context:

```
<mem0-context>
The following is recalled context about the user...

## User Profile (Persistent)
- Prefers TypeScript over JavaScript
- Uses Bun as package manager

## Recent Context
- Working on authentication flow

</mem0-context>
```

### During Session

Conversation turns are automatically captured on session end and stored for future context.

### Skills

**mem0-search**: When you ask about past work, previous sessions, or want to recall information, the agent automatically searches your memories.

## Commands

### /claude-mem0:index

Index your codebase into Mem0. Explores project structure, architecture, conventions, and key files.

```
/claude-mem0:index
```

### /claude-mem0:logout

Clear saved Mem0 credentials.

```
/claude-mem0:logout
```

## Configuration

### Environment Variables

```bash
# Required
MEM0_API_KEY=your-api-key-here

# Optional
MEM0_SKIP_TOOLS=Read,Glob,Grep    # Tools to not capture
MEM0_DEBUG=true                    # Enable debug logging
```

### Settings File

Create `~/.mem0-claude/settings.json`:

```json
{
  "skipTools": ["Read", "Glob", "Grep", "TodoWrite"],
  "captureTools": ["Edit", "Write", "Bash", "Task"],
  "maxProfileItems": 5,
  "debug": false
}
```

## Development

```bash
# Install dependencies
npm install

# Build plugin scripts
npm run build

# Lint
npm run lint
```

## License

MIT
