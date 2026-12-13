/** Direct browser call to the Gemini API with the learner's own key (stored on this device only). */
export async function generateWithGemini(prompt: string, key: string, model: string, signal?: AbortSignal): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model.trim())}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key.trim() },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
    }),
  });
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const j = (await res.json()) as { error?: { message?: string } };
      if (j.error?.message) msg = j.error.message;
    } catch {
      /* keep status text */
    }
    if (res.status === 400 && /api key/i.test(msg)) msg = 'The API key was rejected. Check it in Settings.';
    if (res.status === 404) msg = `Model "${model}" was not found. Change the model name in Settings.`;
    if (res.status === 429) msg = 'Gemini rate limit reached. Wait a minute or use the Prompt Bridge instead.';
    throw new Error(msg);
  }
  const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  if (!text) throw new Error('Gemini returned an empty answer. Try again.');
  return text;
}
