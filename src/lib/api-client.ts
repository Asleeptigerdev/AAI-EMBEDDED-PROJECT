// API key — loaded from .env.local or .env for security. Do NOT hardcode this directly.
export const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export const callGeminiAPI = async (
  model: string,
  systemInstruction: string,
  userPrompt: string,
  apiKey: string = GEMINI_API_KEY,
  isJsonMode = false
): Promise<any> => {
  const exactModel = model || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${exactModel}:generateContent?key=${apiKey}`;

  const body: any = {
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: userPrompt }],
      },
    ],
    generationConfig: {
      temperature: 0.7,
      thinkingConfig: { thinkingBudget: 0 }, // disable slow internal reasoning
      ...(isJsonMode ? { responseMimeType: "application/json" } : {}),
    },
  };

  // Retry up to 4 times with exponential backoff for 503 overload errors
  const MAX_RETRIES = 4;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      const data = await response.json();
      const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textContent) {
        throw new Error("Empty response from Gemini");
      }

      if (isJsonMode) {
        // Strip markdown code fences if present
        const cleaned = textContent.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
        try {
          return JSON.parse(cleaned);
        } catch {
          throw new Error("Failed to parse JSON from Gemini response");
        }
      }

      return textContent;
    }

    // Handle error responses
    const errorText = await response.text();
    console.error(`Gemini AI error (${response.status}) attempt ${attempt + 1}:`, errorText);

    if (response.status === 400 && errorText.includes('API key not valid')) {
      throw new Error("INVALID_KEY");
    }

    // 503 = server overload — retry with exponential backoff
    if (response.status === 503 && attempt < MAX_RETRIES) {
      const waitMs = Math.pow(2, attempt) * 3000; // 3s, 6s, 12s, 24s
      console.log(`Server overloaded, retrying in ${waitMs / 1000}s...`);
      await sleep(waitMs);
      continue;
    }

    // 429 = rate limit — wait longer then retry
    if (response.status === 429 && attempt < MAX_RETRIES) {
      const waitMs = Math.pow(2, attempt) * 5000; // 5s, 10s, 20s, 40s
      console.log(`Rate limited, retrying in ${waitMs / 1000}s...`);
      await sleep(waitMs);
      continue;
    }

    throw new Error(`Google API error: ${response.status}`);
  }

  throw new Error("Max retries exceeded — Google API unavailable");
};
