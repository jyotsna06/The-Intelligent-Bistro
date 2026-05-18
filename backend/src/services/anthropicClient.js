const Anthropic = require('@anthropic-ai/sdk');

function getAnthropicClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;
  return new Anthropic({ apiKey });
}

function getAnthropicModel() {
  return process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-latest';
}

/** @param {import('@anthropic-ai/sdk').Message} response */
function extractText(response) {
  const block = response.content?.find((b) => b.type === 'text');
  return block?.type === 'text' ? block.text : '';
}

/** Pull JSON object from model text (handles optional markdown fences). */
function parseJsonFromText(text) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(raw);
}

module.exports = {
  getAnthropicClient,
  getAnthropicModel,
  extractText,
  parseJsonFromText,
};
