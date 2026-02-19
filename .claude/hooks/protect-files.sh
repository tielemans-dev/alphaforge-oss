#!/bin/bash
# Prevents Claude from editing generated, locked, or sensitive files

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

if [ -z "$FILE_PATH" ]; then
  exit 0
fi

BASENAME=$(basename "$FILE_PATH")

# Generated files -- never edit directly
case "$BASENAME" in
  routeTree.gen.ts|*.gen.ts)
    echo "Blocked: $FILE_PATH is a generated file. Do not edit it directly." >&2
    exit 2
    ;;
esac

# Lock files
case "$BASENAME" in
  bun.lock|package-lock.json|yarn.lock|pnpm-lock.yaml)
    echo "Blocked: $FILE_PATH is a lock file. Use bun install to modify dependencies." >&2
    exit 2
    ;;
esac

# Sensitive files
case "$BASENAME" in
  .env|.env.local|.env.production|.dev.vars)
    echo "Blocked: $FILE_PATH contains secrets. Edit .env.example instead." >&2
    exit 2
    ;;
esac

exit 0
