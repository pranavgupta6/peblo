import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL
})

export async function generateNoteInsights(noteTitle, noteContent) {
  if (!noteContent || noteContent.trim().length < 20) {
    throw new Error('Note content is too short to generate insights')
  }

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'You are a smart productivity assistant. You always respond with ONLY raw valid JSON. No markdown, no backticks, no explanation, no extra text before or after the JSON.'
      },
      {
        role: 'user',
        content: `Analyze the following note and return ONLY a valid JSON object in exactly this shape:
{
  "summary": "2-3 sentence summary of the note",
  "action_items": ["action item 1", "action item 2", "action item 3"],
  "suggested_title": "A concise, better title for this note"
}

Note Title: "${noteTitle}"
Note Content:
${noteContent}`
      }
    ],
    temperature: 0.4,
    max_tokens: 1024
  })

  const text = response.choices[0].message.content.trim()

  const cleaned = text
    .replace(/^```json\n?/, '')
    .replace(/^```\n?/, '')
    .replace(/```$/, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch (err) {
    throw new Error('AI returned invalid response format. Raw: ' + cleaned)
  }
}
