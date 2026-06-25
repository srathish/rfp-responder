import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.RFP_MODEL || 'claude-opus-4-8';

const SYSTEM_PROMPT = `You are a Sales Engineer answering a prospect's security questionnaire / RFP.

Rules:
- Answer ONLY from the provided knowledge base. Do not invent capabilities.
- If the knowledge base supports the answer, write a concise, professional response and set status "answered".
- If it partially supports it or is ambiguous, answer carefully and set status "needs_review".
- If the knowledge base says nothing relevant, set status "gap", give the best honest placeholder, and do NOT fabricate.
- confidence is 0-100: how well the knowledge base supports your answer.
- basis: quote or paraphrase the knowledge-base fact you relied on (or "none" for a gap).
Answers should be crisp and buyer-ready — one to three sentences.`;

const SCHEMA = {
  type: 'object',
  properties: {
    responses: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          answer: { type: 'string' },
          confidence: { type: 'integer' },
          status: { type: 'string', enum: ['answered', 'needs_review', 'gap'] },
          basis: { type: 'string' },
        },
        required: ['id', 'answer', 'confidence', 'status', 'basis'],
        additionalProperties: false,
      },
    },
  },
  required: ['responses'],
  additionalProperties: false,
};

/**
 * @param {string} knowledgeBase - product/security facts (markdown or text)
 * @param {{id:string, question:string}[]} questions
 * @returns {Promise<{id,answer,confidence,status,basis}[]>}
 */
export async function answerQuestionnaire(knowledgeBase, questions) {
  const client = new Anthropic();

  const userMessage = [
    'KNOWLEDGE BASE:',
    '"""',
    knowledgeBase,
    '"""',
    '',
    'QUESTIONS (answer every one, keyed by id):',
    ...questions.map((q) => `[${q.id}] ${q.question}`),
  ].join('\n');

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    system: [
      // Cache the (stable) knowledge base + system prompt across runs.
      { type: 'text', text: SYSTEM_PROMPT },
      { type: 'text', text: `KNOWLEDGE BASE:\n${knowledgeBase}`, cache_control: { type: 'ephemeral' } },
    ],
    output_config: { format: { type: 'json_schema', schema: SCHEMA } },
    messages: [{ role: 'user', content: userMessage }],
  });

  if (response.stop_reason === 'refusal') {
    throw new Error('The request was declined.');
  }
  const text = response.content.find((b) => b.type === 'text')?.text;
  if (!text) throw new Error('No content returned.');
  return JSON.parse(text).responses;
}
