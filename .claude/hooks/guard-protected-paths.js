#!/usr/bin/env node
// PreToolUse guard: blocks Write/Edit/MultiEdit against secret/credential paths.
// Reads the hook input JSON on stdin, per Claude Code's PreToolUse hook contract.
//
// Scope is deliberately narrow: this repo's own commands (implement-story,
// raise-pr) run git add/commit/push and `gh pr create` themselves once the
// user has confirmed — that is the project's chosen workflow, so this hook
// does not block git operations the way some other projects' guards do.

const path = require('path');

const PROTECTED_PATH_PATTERNS = [
  /(^|[\\/])\.env(\.[^\\/]+)?$/i, // .env, .env.local, .env.production, etc. anywhere
  /(^|[\\/])\.mcp\.json$/i, // repo-root MCP config — holds a live SpurQuality credential
  /(^|[\\/])\.vscode[\\/]mcp\.json$/i, // same credential, VS Code copy
  /\.pem$/i,
  /\.key$/i,
  /(^|[\\/])license[^\\/]*\.json$/i,
];

// Lexically normalize a file path (resolve `.`/`..` segments) without
// depending on the process cwd, treating both `\` and `/` as separators so
// `.../routes/../config/db.js` can't sidestep the patterns above.
function normalizeFilePath(filePath) {
  if (!filePath) return filePath;
  return path.posix.normalize(String(filePath).replace(/\\/g, '/'));
}

function isProtectedPath(filePath) {
  const normalized = normalizeFilePath(filePath);
  return PROTECTED_PATH_PATTERNS.some((re) => re.test(normalized));
}

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', () => resolve(data));
  });
}

function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: reason,
      },
    })
  );
  process.exit(0);
}

function allow() {
  process.exit(0);
}

async function main() {
  let input;
  try {
    input = JSON.parse((await readStdin()) || '{}');
  } catch {
    // Fail closed: if we can't read the tool call, we can't vouch for it.
    return deny('Blocked: guard-protected-paths hook received invalid JSON input and cannot verify this tool call.');
  }

  const toolName = input.tool_name;
  const toolInput = input.tool_input || {};

  if (toolName === 'Write' || toolName === 'Edit' || toolName === 'MultiEdit') {
    const filePath = String(toolInput.file_path || '');
    if (isProtectedPath(filePath)) {
      return deny(`Blocked: "${filePath}" matches a protected path (secret/credential file). Edit manually if this is intentional.`);
    }
    return allow();
  }

  return allow();
}

main().catch((err) => {
  // Fail closed on unexpected errors rather than silently allowing.
  deny(`Blocked: guard-protected-paths hook failed (${err && err.message ? err.message : err}); cannot verify this tool call.`);
});
