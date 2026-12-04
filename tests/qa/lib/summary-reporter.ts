import type { FullResult, Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

// Writes a short, readable record of each run so it can be looked up later:
//   docs/qa/<feature>/runs/<run-id>/summary.md   what passed and failed, with the errors
//   docs/qa/<feature>/runs/index.md              one line per run, newest last
type Options = { runDir: string; feature: string; runId: string };
type Row = { title: string; status: string; error: string; attachments: string[] };

const clean = (s: string) =>
  s.replace(/\u001b\[[0-9;]*m/g, '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();

// Keeps the useful lines of a Playwright error: the check that failed and what it found.
const brief = (message: string) =>
  message
    .replace(/\u001b\[[0-9;]*m/g, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^Error:/.test(l) || /^\+\s+"/.test(l) || /^Received:/.test(l) || /^Locator:/.test(l))
    .map((l) => (/^\+\s+"/.test(l) ? '- ' + l.replace(/^\+\s+"/, '').replace(/",?$/, '').replace(/\\"/g, '"') : l))
    .map(clean)
    .join('<br>');

export default class SummaryReporter implements Reporter {
  private rows: Row[] = [];
  constructor(private options: Options) {}

  onTestEnd(test: TestCase, result: TestResult) {
    const title = test.titlePath().filter(Boolean).slice(2).join(' › ');
    const error = result.errors.map((e) => brief(e.message ?? '')).filter(Boolean).join('<br>').slice(0, 2000);
    const attachments = result.attachments
      .filter((a) => a.path)
      .map((a) => relative(this.options.runDir, a.path!));
    this.rows.push({ title: `${test.location.file.split(/[\\/]/).pop()} › ${title}`, status: result.status, error, attachments });
  }

  onEnd(result: FullResult) {
    const { runDir, feature, runId } = this.options;
    mkdirSync(runDir, { recursive: true });
    const count = (s: string) => this.rows.filter((r) => r.status === s).length;
    const failed = this.rows.filter((r) => r.status !== 'passed' && r.status !== 'skipped');
    const lines = [
      `# QA run ${runId}: ${feature}`,
      '',
      `- **Overall:** ${result.status}`,
      `- **Passed:** ${count('passed')}, **failed:** ${failed.length}, **skipped:** ${count('skipped')}`,
      `- **Target:** ${process.env.QA_BASE_URL ?? 'HTML designs in docs/ui/ (opened from disk)'}`,
      `- **Full results:** [results.json](results.json)`,
      '',
      '## Checks',
      '',
      '| Check | Result | Error | Evidence |',
      '| --- | --- | --- | --- |',
      ...this.rows.map(
        (r) =>
          `| ${clean(r.title)} | ${r.status} | ${r.error || ''} | ${r.attachments.map((a) => `[${a.split(/[\\/]/).pop()}](${a.replace(/\\/g, '/')})`).join(', ')} |`,
      ),
      '',
    ];
    writeFileSync(join(runDir, 'summary.md'), lines.join('\n'));

    const index = join(runDir, '..', 'index.md');
    if (!existsSync(index)) {
      writeFileSync(index, `# QA runs: ${feature}\n\n| Run | Overall | Passed | Failed | Summary |\n| --- | --- | --- | --- | --- |\n`);
    }
    appendFileSync(index, `| ${runId} | ${result.status} | ${count('passed')} | ${failed.length} | [summary](${runId}/summary.md) |\n`);
  }

  printsToStdio() {
    return false;
  }
}
