// Tests for the agent guard hooks in .claude/hooks/: each is run as Claude Code runs it,
// with the tool call as JSON on stdin, and must exit 0 (allowed) or 2 (blocked).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';

const root = resolve(import.meta.dirname, '..');
const qaGuard = resolve(root, '.claude/hooks/qa-guard.mjs');
const roleGuard = resolve(root, '.claude/hooks/role-guard.mjs');

type Call = { tool_name: string; tool_input: Record<string, unknown> };

function run(script: string, args: string[], call: Call): number {
  const result = spawnSync(process.execPath, [script, ...args], {
    input: JSON.stringify({ ...call, cwd: root }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: 'utf8',
  });
  return result.status ?? -1;
}

const bash = (command: string): Call => ({ tool_name: 'Bash', tool_input: { command } });
const write = (file_path: string): Call => ({
  tool_name: 'Write',
  tool_input: { file_path, content: 'x' },
});

describe('qa-guard', () => {
  const qa = (call: Call) => run(qaGuard, [], call);

  it('still allows its own checks and writes', () => {
    assert.equal(qa(bash('npm --prefix tests/qa run qa -- order-ahead')), 0);
    assert.equal(qa(write('docs/qa/order-ahead/reviews/2026-12-17-code.md')), 0);
  });
  it('lets QA rerun the project checks itself', () => {
    for (const command of [
      'pnpm install --frozen-lockfile',
      'pnpm typecheck',
      'pnpm lint',
      'pnpm test',
      'pnpm tokens:check',
      'pnpm build',
      'pnpm test:e2e',
      'pnpm test:e2e -g "C4"',
      'pnpm test:e2e:passcode',
      'pnpm --filter @levelbrew/server test',
    ]) {
      assert.equal(qa(bash(command)), 0, command);
    }
  });
  it('still blocks writes to the work and other commands', () => {
    assert.equal(qa(write('apps/phone/src/main.tsx')), 2);
    assert.equal(qa(bash('pnpm test && git push')), 2);
    assert.equal(qa(bash('pnpm add left-pad')), 2);
    assert.equal(qa(bash('git commit -m x')), 2);
  });
});

describe('role-guard', () => {
  const as = (role: string, call: Call) => run(roleGuard, [role], call);

  it('blocks an unknown role', () => {
    assert.equal(as('nobody', bash('git status')), 2);
  });

  it('lets reviewers write only their reports', () => {
    for (const role of ['code-reviewer', 'release-reviewer']) {
      assert.equal(as(role, write('docs/reviews/phase7/01-code-review-x.md')), 0, role);
      assert.equal(as(role, write('apps/server/src/server.ts')), 2, role);
      assert.equal(as(role, write('docs/adr/0001-x.md')), 2, role);
      assert.equal(as(role, write('/etc/passwd')), 2, role);
      assert.equal(as(role, write('../outside.md')), 2, role);
    }
  });

  it('lets reviewers read git and run the checks, but nothing that changes the repo', () => {
    for (const command of [
      'git status',
      'git diff main...HEAD --stat',
      'git log --oneline -20',
      'git show HEAD~1:package.json',
      'pnpm test',
      'pnpm test:e2e',
      'pnpm audit',
    ]) {
      assert.equal(as('code-reviewer', bash(command)), 0, command);
    }
    for (const command of [
      'git commit -m x',
      'git push',
      'git checkout main',
      'git tag v1.0.0',
      'git diff --output=patch.txt',
      'git diff > patch.txt',
      'pnpm test; rm -rf docs',
      'git log $(whoami)',
      'sed -i s/a/b/ README.md',
      'pnpm add left-pad',
    ]) {
      assert.equal(as('code-reviewer', bash(command)), 2, command);
    }
  });

  it('keeps the test author in e2e/, away from the run records and the code', () => {
    assert.equal(as('test-author', write('e2e/tests/cancel.spec.ts')), 0);
    assert.equal(as('test-author', write('e2e/support/fixtures.ts')), 0);
    assert.equal(as('test-author', write('e2e/runs/README.md')), 2);
    assert.equal(as('test-author', write('apps/phone/src/main.tsx')), 2);
    assert.equal(as('test-author', write('tests/qa/order-ahead/x.spec.ts')), 2);
    assert.equal(as('test-author', bash('pnpm test:e2e')), 0);
  });

  it('lets the release agent change only release files, and never tag or push', () => {
    assert.equal(as('release', write('CHANGELOG.md')), 0);
    assert.equal(as('release', write('docs/releases/0.2.0.md')), 0);
    assert.equal(as('release', write('apps/phone/package.json')), 0);
    assert.equal(as('release', write('packages/orders/package.json')), 0);
    assert.equal(as('release', write('packages/design-system/package.json')), 2);
    assert.equal(as('release', write('apps/phone/src/main.tsx')), 2);
    assert.equal(as('release', bash('git tag --list v*')), 0);
    assert.equal(as('release', bash('git tag -a v0.2.0 -m x')), 2);
    assert.equal(as('release', bash('git push --tags')), 2);
  });

  it('lets operations read issues and scan dependencies, but not change GitHub', () => {
    assert.equal(as('operations', write('docs/operate/reports/2026-12-17-scan.md')), 0);
    assert.equal(as('operations', write('docs/ideas/new-idea.md')), 0);
    assert.equal(as('operations', write('docs/requirements/order-ahead/functional.md')), 2);
    assert.equal(as('operations', bash('pnpm outdated -r')), 0);
    assert.equal(as('operations', bash('pnpm audit --json')), 0);
    assert.equal(as('operations', bash('gh issue list --state open --limit 50')), 0);
    assert.equal(as('operations', bash('gh issue view 12 --comments')), 0);
    assert.equal(as('operations', bash('gh issue close 12')), 2);
    assert.equal(as('operations', bash('gh issue comment 12 --body hi')), 2);
    assert.equal(as('operations', bash('gh api repos/x/y/issues')), 2);
  });
});
