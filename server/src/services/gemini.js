const MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 60000;

const buildPrompt = (products) =>
  `Compare these two products for a shopper in under 80 words. Use only this data: ${JSON.stringify(products)}`;

const extractText = (data) => data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('');

export async function summarizeProducts(products) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(products) }] }] }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Gemini status ${response.status}`);
  const summary = extractText(await response.json());
  if (!summary) throw new Error('Empty Gemini response');
  return summary;
}