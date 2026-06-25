# 🛡️ RFP / Security Questionnaire Auto-Responder

Sales engineers lose hours filling out **security questionnaires and RFPs** by hand. This tool drafts every answer from a **product knowledge base**, scores how confident it is, and **flags the gaps** so you only spend time where it matters.

Built with the [Claude API](https://docs.claude.com) (`claude-opus-4-8`) using structured outputs + prompt caching.

> Why this exists: questionnaire turnaround is a real deal-velocity lever in pre-sales. Answering grounded *only* in a knowledge base (never inventing capabilities) is exactly what a trustworthy SE does — and the 🔴 gap detection tells you where to bring in the security team.

---

## What it does

```
questionnaire.csv ─┐
                   ├─►  Claude (grounded in your KB)  ─►  answers + confidence + status
knowledge-base.md ─┘                                          🟢 answered
                                                              🟡 needs review
                                                              🔴 gap (not in KB)
```

- **Grounded** — answers come only from your knowledge base; it won't fabricate a SOC 2 you don't have.
- **Confidence-scored** — every answer gets a 0–100 score and a `basis` (the fact it relied on).
- **Gap detection** — questions the KB can't support are flagged 🔴 instead of bluffed.
- **Caching** — the knowledge base is prompt-cached, so re-runs are cheap.

---

## Quick start

```bash
git clone https://github.com/srathish/rfp-responder
cd rfp-responder
npm install
export ANTHROPIC_API_KEY=sk-ant-...

# Run on the bundled sample (works out of the box):
node src/index.js --questions sample-questionnaire.csv --kb knowledge-base.md
```

Output to a file, or get CSV back:

```bash
node src/index.js --questions sample-questionnaire.csv --kb knowledge-base.md > answers.md
node src/index.js --questions sample-questionnaire.csv --kb knowledge-base.md --format csv > answers.csv
```

### Use your own data
- **`--questions`** any CSV with a `question` column (an `id` column is optional).
- **`--kb`** any markdown/text file of product facts (security posture, compliance, architecture…).

| Flag | Meaning |
|------|---------|
| `--questions` | CSV of questions |
| `--kb` | knowledge base file |
| `--format` | `md` (default) or `csv` |

---

## Sample output (excerpt)

| | ID | Question | Answer | Conf. | Status |
|---|----|----------|--------|-------|--------|
| 🟢 | Q1 | Encrypted at rest & in transit? | Yes — TLS 1.2+ in transit, AES-256 at rest. | 100 | answered |
| 🟢 | Q2 | SOC 2 Type II? | Yes, audited annually; report available under NDA. | 95 | answered |
| 🔴 | Q6 | FedRAMP authorized? | We do not currently hold FedRAMP authorization. | 90 | gap |

The bundled `knowledge-base.md` intentionally includes two gaps (FedRAMP, self-hosted) to show 🔴 detection working.

---

## How it's built

- [`src/responder.js`](src/responder.js) — the Claude call: grounding system prompt + JSON schema + KB caching
- [`src/csv.js`](src/csv.js) — dependency-free CSV parse/stringify
- [`src/index.js`](src/index.js) — CLI + Markdown/CSV rendering

One dependency (`@anthropic-ai/sdk`). Easy to read, easy to extend.

## Roadmap

- xlsx input/output (security questionnaires often ship as Excel)
- Batch large questionnaires across multiple calls
- A reviewer UI with accept/edit per answer
- Cite the exact KB line for each answer

## License

MIT
