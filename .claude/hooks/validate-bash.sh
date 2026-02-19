#!/bin/bash
# Validates bash commands before execution

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

if [ -z "$COMMAND" ]; then
  exit 0
fi

# Block npm/yarn/pnpm -- this project uses Bun
if echo "$COMMAND" | grep -qE '^(npm|yarn|pnpm)\s+(install|add|remove|run|exec)'; then
  jq -n '{
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: "This project uses Bun. Use bun instead of npm/yarn/pnpm."
    }
  }'
  exit 0
fi

exit 0
