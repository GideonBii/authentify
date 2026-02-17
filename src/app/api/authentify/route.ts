import OpenAI from "openai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type Body = {
  mode: "Student" | "Content Team";
  preset: string;
  input: string;
  controls: {
    formality: number;
    clarity: number;
    energy: number;
    variety: number;
    lockCitations: boolean;
  };
};

function sliderToText(label: string, v: number) {
  if (label === "formality") {
    if (v <= 25) return "very casual and conversational";
    if (v <= 50) return "mostly neutral and approachable";
    if (v <= 75) return "professional and polished";
    return "formal, academic, and precise";
  }
  if (label === "clarity") {
    if (v <= 25) return "keep it short and simple";
    if (v <= 50) return "clear and moderately detailed";
    if (v <= 75) return "more detailed with helpful explanation";
    return "thorough and carefully explained";
  }
  if (label === "energy") {
    if (v <= 25) return "calm and measured";
    if (v <= 50) return "neutral energy";
    if (v <= 75) return "confident and lively";
    return "very punchy and persuasive";
  }
  if (label === "variety") {
    if (v <= 25) return "keep sentence structure consistent";
    if (v <= 50) return "add some variety in sentence length";
    if (v <= 75) return "use noticeable sentence rhythm variation";
    return "use high variety in cadence while staying readable";
  }
  return "";
}

// ---- Simple in-memory limiter (prototype only) ----
const hits = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60_000; // 1 minute
const MAX_REQ = 10; // per minute per IP

function getIp(req: Request) {
  // Vercel / proxies usually pass x-forwarded-for
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim() || "unknown";
  return "local";
}

function rateLimit(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);

  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { ok: true, remaining: MAX_REQ - 1 };
  }

  if (entry.count >= MAX_REQ) {
    const retryAfterSec = Math.ceil((entry.resetAt - now) / 1000);
    return { ok: false, retryAfterSec };
  }

  entry.count += 1;
  hits.set(ip, entry);
  return { ok: true, remaining: MAX_REQ - entry.count };
}
// -----------------------------------------------

export async function POST(req: Request) {
  try {
    const ip = getIp(req);
    const rl = rateLimit(ip);
    if (!rl.ok) {
      return NextResponse.json(
        { error: `Rate limit exceeded. Try again in ${rl.retryAfterSec}s.` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = (await req.json()) as Body;

    const input = (body.input || "").trim();
    if (!input) {
      return NextResponse.json({ error: "Missing input text." }, { status: 400 });
    }

    const maxChars = 12000;
    if (input.length > maxChars) {
      return NextResponse.json(
        { error: "Input is too long for the prototype. Please shorten it." },
        { status: 400 }
      );
    }

    const { mode, preset, controls } = body;

    const formality = sliderToText("formality", controls.formality);
    const clarity = sliderToText("clarity", controls.clarity);
    const energy = sliderToText("energy", controls.energy);
    const variety = sliderToText("variety", controls.variety);

    const citationRule = controls.lockCitations
      ? `- Do NOT change any text inside quotation marks.
- Do NOT change citation-like fragments (e.g., [1], (Smith, 2020), APA/MLA/IEEE styles). Preserve them exactly.`
      : "";

    const system = `You are Authentify, a writing editor. Rewrite text so it sounds naturally human and authentic.
Preserve the original meaning and NEVER add new facts, claims, data, or sources.
Reduce repetition, vary sentence rhythm, remove filler, and improve transitions.
Output ONLY the rewritten text. No headings, no bullets unless the input already uses bullets.`;

    const user = `Mode: ${mode}
Preset: ${preset}

Style targets:
- Formality: ${formality}
- Clarity: ${clarity}
- Energy: ${energy}
- Sentence variety: ${variety}

Hard rules:
- Preserve meaning. Do not add new facts or new examples.
- Keep names, numbers, dates, and technical terms unchanged unless clearly incorrect grammatically.
${citationRule}

Rewrite this text:

${input}`;

    const resp = await client.responses.create({
      model: "gpt-4.1-mini",
      input: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });

    const output = resp.output_text?.trim() || "";
    if (!output) {
      return NextResponse.json({ error: "No output returned from model." }, { status: 502 });
    }

    return NextResponse.json({ output });
  } catch (err: any) {
    const msg = err?.message || "Server error.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
