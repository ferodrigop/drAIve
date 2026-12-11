const ELEVENLABS_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";
const ELEVENLABS_MODEL = "eleven_multilingual_v2";

type TtsRequest = {
  text?: unknown;
  lang?: unknown;
};

export async function POST(request: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return new Response("Text-to-speech is not configured", { status: 501 });
  }

  let body: TtsRequest;
  try {
    body = (await request.json()) as TtsRequest;
  } catch {
    return new Response("Invalid JSON body", { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const lang = body.lang === "es" || body.lang === "en" ? body.lang : null;

  if (!text || text.length > 300 || !lang) {
    return new Response("Expected text (1-300 characters) and lang (es or en)", { status: 400 });
  }

  let elevenLabsResponse: Response;
  try {
    elevenLabsResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}/stream`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": apiKey,
        },
        body: JSON.stringify({
          text,
          model_id: ELEVENLABS_MODEL,
          language_code: lang,
        }),
      },
    );
  } catch {
    return new Response("Text-to-speech provider unavailable", { status: 502 });
  }

  if (!elevenLabsResponse.ok || !elevenLabsResponse.body) {
    return new Response("Text-to-speech provider error", { status: 502 });
  }

  return new Response(elevenLabsResponse.body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": "audio/mpeg",
    },
  });
}
