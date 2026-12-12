import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (!groqKey) {
    return NextResponse.json(
      {
        transcript: null,
        fallback: true,
        message:
          "GROQ_API_KEY not configured — browser Web Speech API or sample voice preset handles transcription locally.",
      },
      { status: 200 }
    );
  }

  try {
    const formData = await req.formData();
    const audio = formData.get("audio");
    const language = String(formData.get("language") ?? "or");
    if (!(audio instanceof Blob)) {
      return NextResponse.json({ error: "audio blob missing" }, { status: 400 });
    }

    const upstream = new FormData();
    upstream.append("file", audio, "voice-note.webm");
    upstream.append("model", "whisper-large-v3-turbo");
    if (language === "hi" || language === "en") {
      upstream.append("language", language);
    }

    const res = await fetch(
      "https://api.groq.com/openai/v1/audio/transcriptions",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${groqKey}` },
        body: upstream,
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { transcript: null, fallback: true },
        { status: 200 }
      );
    }

    const data = (await res.json()) as { text?: string };
    return NextResponse.json({
      transcript: data.text ?? "",
      fallback: false,
    });
  } catch {
    return NextResponse.json(
      { transcript: null, fallback: true },
      { status: 200 }
    );
  }
}
