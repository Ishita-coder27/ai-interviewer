// Reads the JSON out of an AI reply, with or without surrounding text.
export const parseAiJson = (text) => {
  const raw = String(text || '').trim();
  try {
    return JSON.parse(raw);
  } catch {
    const start = raw.search(/[[{]/);
    if (start === -1) throw new Error('No JSON in the AI response');
    const end = raw.lastIndexOf(raw[start] === '{' ? '}' : ']');
    return JSON.parse(raw.slice(start, end + 1));
  }
};
