import Anthropic from '@anthropic-ai/sdk';

export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

const obj = (properties) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const str = { type: 'string' };
const list = { type: 'array', items: str };

const schema = obj({
  title: str,
  summary: str,
  weeks: {
    type: 'array',
    items: obj({ week: { type: 'integer' }, theme: str, tasks: list, milestone: str }),
  },
});

export async function generateWithClaude({ goal, days, hours, level }) {
  const client = new Anthropic();
  const stream = client.beta.messages.stream({
    model: 'claude-opus-5-6',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: { type: 'json_schema', schema } },
    system:
      'Kamu perancang kurikulum. Buat roadmap belajar yang realistis dalam Bahasa Indonesia. ' +
      'Satu entri per minggu, 3-5 tugas konkret per minggu, sesuaikan dengan jam belajar yang tersedia.',
    messages: [
      {
        role: 'user',
        content: `Tujuan: ${goal}\nDurasi: ${days} hari (${Math.ceil(days / 7)} minggu)\nWaktu: ${hours} jam per hari\nLevel: ${level}`,
      },
    ],
  });
  const message = await stream.finalMessage();
  if (message.stop_reason !== 'end_turn') throw new Error(`stop_reason ${message.stop_reason}`);
  const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(text);
}
