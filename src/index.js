#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseCsv, toCsv } from './csv.js';
import { answerQuestionnaire } from './responder.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].replace(/^--/, '');
    if (key.includes('=')) {
      const [k, v] = key.split('=');
      args[k] = v;
    } else {
      args[key] = argv[i + 1];
      i++;
    }
  }
  return args;
}

// Pull questions out of a CSV. Uses a column named "question" (case-insensitive),
// else the first column. Uses an "id" column if present, else row number.
function loadQuestions(csvPath) {
  const rows = parseCsv(readFileSync(csvPath, 'utf8'));
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const qIdx = header.indexOf('question') === -1 ? 0 : header.indexOf('question');
  const idIdx = header.indexOf('id');
  return rows.slice(1).map((r, i) => ({
    id: idIdx === -1 ? `Q${i + 1}` : r[idIdx].trim() || `Q${i + 1}`,
    question: r[qIdx].trim(),
  }));
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Missing ANTHROPIC_API_KEY.  export ANTHROPIC_API_KEY=sk-ant-...');
    process.exit(1);
  }
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.questions) {
    console.log(
      'Usage: rfp-responder --questions questionnaire.csv --kb knowledge-base.md [--format csv|md]\n' +
        '  --questions  CSV with a "question" column (and optional "id")\n' +
        '  --kb         knowledge base file (markdown/text)\n' +
        '  --format     output format (default: md)\n\n' +
        'Try the samples:\n' +
        '  rfp-responder --questions sample-questionnaire.csv --kb knowledge-base.md'
    );
    return;
  }

  const kb = readFileSync(args.kb || 'knowledge-base.md', 'utf8');
  const questions = loadQuestions(args.questions);

  console.error(`\nAnswering ${questions.length} questions from the knowledge base...\n`);
  const responses = await answerQuestionnaire(kb, questions);

  // Re-join answers to their questions in original order.
  const byId = Object.fromEntries(responses.map((r) => [r.id, r]));
  const merged = questions.map((q) => ({ ...q, ...(byId[q.id] || gap(q.id)) }));

  if ((args.format || 'md') === 'csv') {
    process.stdout.write(
      toCsv(['id', 'question', 'answer', 'confidence', 'status', 'basis'], merged)
    );
  } else {
    process.stdout.write(renderMarkdown(merged));
  }

  const gaps = merged.filter((m) => m.status !== 'answered').length;
  console.error(`\nDone. ${merged.length - gaps} answered, ${gaps} need review or are gaps.`);
}

function gap(id) {
  return { id, answer: '(no response generated)', confidence: 0, status: 'gap', basis: 'none' };
}

const BADGE = { answered: '🟢', needs_review: '🟡', gap: '🔴' };

function renderMarkdown(rows) {
  const out = ['# Security Questionnaire — Drafted Responses', ''];
  out.push('| | ID | Question | Answer | Conf. | Status |');
  out.push('|---|----|----------|--------|-------|--------|');
  for (const r of rows) {
    out.push(
      `| ${BADGE[r.status] || ''} | ${r.id} | ${esc(r.question)} | ${esc(r.answer)} | ${r.confidence} | ${r.status} |`
    );
  }
  out.push('');
  out.push('> 🟢 answered · 🟡 needs review · 🔴 gap (not in knowledge base)');
  out.push('');
  out.push('_Drafted by [rfp-responder](https://github.com/srathish/rfp-responder). Review before sending._');
  return out.join('\n') + '\n';
}

function esc(s) {
  return String(s).replace(/\n+/g, ' ').replace(/\|/g, '\\|');
}

main().catch((e) => {
  console.error('Error:', e.message);
  process.exit(1);
});
