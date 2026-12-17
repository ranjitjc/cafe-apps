#!/usr/bin/env node
// PreToolUse hook for the agents that review, test or report on other agents' work:
// code-reviewer, release-reviewer, test-author, release and operations.
// Each agent's frontmatter runs it with its role name:
//   node "$CLAUDE_PROJECT_DIR/.claude/hooks/role-guard.mjs" <role>
//
// For each role, it allows Write and Edit only under the paths in ROLES below, and Bash
// only for the commands listed there (read-only git, the project's checks, and a few
// role-specific commands). Anything else is blocked (exit code 2), and the reason is
// shown to the agent.
//
// Like qa-guard.mjs, this is a guard against mistakes, not a security boundary: the
// checks it allows run code with the user's permissions. Claude Code runs a project
// agent's hooks only after the workspace trust dialog has been accepted.
import { readFileSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';

// Read-only git commands. `--output` is refused because it makes git write a file.
const GIT_READ = /^git (status|diff|log|show|rev-parse|merge-base|ls-files|blame|describe|branch --show-current|tag --list|tag -l)( [^;&|`<>$\\]*)?$/;

// The project's checks, as documented in docs/guides/testing.md, "The automated checks".
const CHECKS = [
  /^pnpm install --frozen-lockfile$/,
  /^pnpm (test|typecheck|lint|build|tokens:check|fonts:check|test:scripts|test:e2e:install|test:e2e:latest|test:e2e:passcode)$/,
  /^pnpm test:e2e( -g "[A-Za-z0-9 _.:()'-]+")?$/,
  /^pnpm --filter @levelbrew\/(phone|tablet|server|orders|design-system) (test|typecheck|build)$/,
  /^pnpm --filter @levelbrew\/phone icons:check$/,
];

const SCANS = [/^pnpm audit( --prod)?( --json)?$/, /^pnpm outdated( -r)?( --format (table|list|json))?$/];

const ISSUES_READ = [
  /^gh issue list( --state (open|closed|all))?( --limit \d+)?( --label "[A-Za-z0-9 _.:-]+")?( --json [a-zA-Z,]+)?$/,
  /^gh issue view \d+( --comments)?( --json [a-zA-Z,]+)?$/,
];

export const ROLES = {
  'code-reviewer': {
    write: ['docs/reviews/'],
    bash: [GIT_READ, ...CHECKS, ...SCANS],
  },
  'release-reviewer': {
    write: ['docs/reviews/'],
    bash: [GIT_READ, ...CHECKS, ...SCANS],
  },
  'test-author': {
    write: ['e2e/', 'docs/reviews/'],
    deny: ['e2e/runs/'],
    bash: [GIT_READ, ...CHECKS],
  },
  release: {
    write: [
      'CHANGELOG.md',
      'docs/releases/',
      'docs/reviews/',
      'apps/phone/package.json',
      'apps/tablet/package.json',
      'apps/server/package.json',
      'packages/orders/package.json',
    ],
    bash: [GIT_READ, ...CHECKS, ...SCANS],
  },
  operations: {
    write: ['docs/operate/', 'docs/ideas/', 'docs/reviews/'],
    bash: [GIT_READ, ...CHECKS, ...SCANS, ...ISSUES_READ],
  },
};

const block = (reason) => {
  process.stderr.write(`Blocked by the role guard: ${reason}\n`);
  process.exit(2);
};

const matches = (rel, entry) => (entry.endsWith('/') ? rel.startsWith(entry) : rel === entry);

export function check(role, input, rootDir) {
  const rules = ROLES[role];
  if (!rules) return `unknown role "${role}". Check the hook command in the agent's frontmatter.`;
  const tool = input.tool_name;
  const args = input.tool_input ?? {};
  const root = resolve(rootDir ?? input.cwd ?? process.cwd());

  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit' || tool === 'NotebookEdit') {
    const target = args.file_path ?? args.notebook_path;
    if (!target) return 'no file path given.';
    const abs = isAbsolute(target) ? resolve(target) : resolve(input.cwd ?? root, target);
    const rel = relative(root, abs).split(sep).join('/');
    if (rel.startsWith('..') || isAbsolute(rel)) return `${target} is outside the repository.`;
    if ((rules.deny ?? []).some((entry) => matches(rel, entry))) {
      return `${rel} is written by a tool, not by hand.`;
    }
    if (rules.write.some((entry) => matches(rel, entry))) return null;
    return (
      `the ${role} agent can write only in ${rules.write.join(', ')}. ${rel} belongs to another agent: ` +
      'report what needs to change and who owns it instead.'
    );
  }

  if (tool === 'Bash') {
    const command = String(args.command ?? '').trim();
    const chained = /[;&|`<>]|\$\(|\n/.test(command);
    const writesFile = /(^|\s)--output(=|\s|$)/.test(command);
    if (!chained && !writesFile && rules.bash.some((re) => re.test(command))) return null;
    return (
      `the ${role} agent can run only read-only git commands and the project's checks ` +
      '(see the agent file), one command at a time. Use Read, Glob and Grep to look at files.'
    );
  }

  return null;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const role = process.argv[2];
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const reason = check(role, input, process.env.CLAUDE_PROJECT_DIR);
  if (reason) block(reason);
  process.exit(0);
}
