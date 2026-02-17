"use client";

import { useMemo, useState } from "react";
import { diff_match_patch, DIFF_DELETE, DIFF_EQUAL, DIFF_INSERT } from "diff-match-patch";

type Mode = "Student" | "Content Team";

type Preset = {
  id: string;
  label: string;
  mode: Mode;
  hint: string;
};

const PRESETS: Preset[] = [
  
    // Student
  { id: "student-essay", label: "Essay clarity", mode: "Student", hint: "More natural academic flow, less filler." },
  { id: "student-assignment", label: "Assignment polish", mode: "Student", hint: "Direct, clear, readable answers." },
  { id: "student-ps", label: "Personal statement (authentic)", mode: "Student", hint: "Warm, human, personal voice." },
  { id: "student-structure", label: "Improve structure", mode: "Student", hint: "Better organization and transitions." },
  { id: "student-fluff", label: "Reduce fluff", mode: "Student", hint: "Cuts repetition and empty phrasing." },

  // Content Team
  { id: "content-blog", label: "Blog (conversational)", mode: "Content Team", hint: "Scannable, friendly, clear." },
  { id: "content-marketing", label: "Marketing (punchy)", mode: "Content Team", hint: "Benefit-led, energetic, concise." },
  { id: "content-email", label: "Email (friendly)", mode: "Content Team", hint: "Warm, crisp, easy to read." },
  { id: "content-linkedin", label: "Professional rewrite", mode: "Content Team", hint: "Confident, modern, professional." },
  { id: "content-seo", label: "SEO clarity", mode: "Content Team", hint: "Keeps keywords, improves readability." },
];
type Template = {
  id: string;
  mode: Mode;
  title: string;
  text: string;
};

const TEMPLATES: Template[] = [
  // Student
  {
    id: "t-student-essay",
    mode: "Student",
    title: "Essay intro (leadership)",
    text:
      "Leadership is important in many environments and it helps people work together. In this essay, I will discuss why leadership matters, how it affects teams, and what makes a leader effective. I will also provide examples to support my points.",
  },
  {
    id: "t-student-assignment",
    mode: "Student",
    title: "Short answer (economics)",
    text:
      "Inflation is when prices increase over time and money buys less than before. It can happen because demand is high, costs rise, or there is more money in circulation. Governments and central banks try to manage inflation using interest rates and policy.",
  },
  {
    id: "t-student-ps",
    mode: "Student",
    title: "Personal statement (computer science)",
    text:
      "I have always been interested in technology and I want to study computer science because I like problem solving. I believe computer science is important and it can help the world. I want to learn more and build useful systems in the future.",
  },
  {
    id: "t-student-reflection",
    mode: "Student",
    title: "Reflection paragraph",
    text:
      "This experience taught me many lessons and helped me grow. I learned that I need to plan better and be more consistent. I also realized that communication is important and teamwork makes tasks easier to complete.",
  },

  // Content Team
  {
    id: "t-content-blog",
    mode: "Content Team",
    title: "Blog paragraph (productivity)",
    text:
      "Productivity is very important for people who want to achieve their goals. There are many tips that can help you be more productive, like planning your day, avoiding distractions, and taking breaks. In this blog we will discuss some important strategies.",
  },
  {
    id: "t-content-email",
    mode: "Content Team",
    title: "Email (follow-up)",
    text:
      "Hi, I am just following up on my previous message. Please let me know if you have any updates. I would appreciate it if you could respond soon. Thanks.",
  },
  {
    id: "t-content-marketing",
    mode: "Content Team",
    title: "Marketing copy (app)",
    text:
      "Our app is the best solution for people who want to manage tasks. It is very powerful and easy to use. It will improve your life and help you get more done. Download now to experience the difference.",
  },
  {
    id: "t-content-linkedin",
    mode: "Content Team",
    title: "LinkedIn post (launch)",
    text:
      "I am excited to announce that we are launching our new product. We worked hard on it and we think it will be very helpful. If you want to learn more, feel free to comment or message me.",
  },
];

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function EditorPage() {
  const [mode, setMode] = useState<Mode>("Student");
  const modePresets = useMemo(() => PRESETS.filter((p) => p.mode === mode), [mode]);

  const [presetId, setPresetId] = useState<string>("student-essay");

  // Sliders 0..100
  const [formality, setFormality] = useState(55);
  const [clarity, setClarity] = useState(60);
  const [energy, setEnergy] = useState(45);
  const [variety, setVariety] = useState(55);

  const [lockCitations, setLockCitations] = useState(true);
  const [showChanges, setShowChanges] = useState(true);

  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedPreset = useMemo(
    () => PRESETS.find((p) => p.id === presetId) ?? modePresets[0],
    [presetId, modePresets]
  );

  const handleModeChange = (m: Mode) => {
    setMode(m);
    const first = PRESETS.find((p) => p.mode === m);
    if (first) setPresetId(first.id);
    setOutput("");
    setError(null);
  };

  const wordCount = useMemo(() => {
    const wc = input.trim().split(/\s+/).filter(Boolean).length;
    return input.trim() ? wc : 0;
  }, [input]);

  const maxWords = 1200;

  const canSubmit = input.trim().length > 0 && wordCount <= maxWords && !loading;

  const onAuthentify = async () => {
    setError(null);
    setOutput("");

    if (!input.trim()) {
      setError("Paste or type something first.");
      return;
    }
    if (wordCount > maxWords) {
      setError(`Please shorten the text to ${maxWords} words or fewer (currently ${wordCount}).`);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/authentify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          preset: selectedPreset?.label ?? "Custom",
          input,
          controls: {
            formality: clamp(formality, 0, 100),
            clarity: clamp(clarity, 0, 100),
            energy: clamp(energy, 0, 100),
            variety: clamp(variety, 0, 100),
            lockCitations,
          },
        }),
      });

      const data = (await res.json()) as { output?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Request failed");

      setOutput(data.output || "");
      if (!data.output) setError("No output returned. Try again with a shorter input.");
    } catch (e: any) {
      setError(e?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      // ignore
    }
  };

  const diffNodes = useMemo(() => {
    if (!showChanges || !input || !output) return null;

    const dmp = new diff_match_patch();
    const diffs = dmp.diff_main(input, output);
    dmp.diff_cleanupSemantic(diffs);

    // Render: deletions as faint strikethrough, insertions as highlight
    return diffs.map(([op, text], idx) => {
      if (op === DIFF_EQUAL) return <span key={idx}>{text}</span>;
      if (op === DIFF_INSERT)
        return (
          <mark
            key={idx}
            className="rounded-sm bg-yellow-100 px-0.5 text-slate-900"
          >
            {text}
          </mark>
        );
      if (op === DIFF_DELETE)
        return (
          <span key={idx} className="line-through text-slate-400">
            {text}
          </span>
        );
      return <span key={idx}>{text}</span>;
    });
  }, [showChanges, input, output]);

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Top bar */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <a href="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl border border-slate-200 bg-slate-50 grid place-items-center">
                <span className="text-sm font-semibold">A</span>
              </div>
              <span className="text-base font-semibold tracking-tight">Authentify</span>
            </a>
            <span className="ml-2 hidden sm:inline text-xs text-slate-400">Prototype</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleModeChange("Student")}
              className={`rounded-xl border px-3 py-2 text-sm ${
                mode === "Student"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Student
            </button>
            <button
              onClick={() => handleModeChange("Content Team")}
              className={`rounded-xl border px-3 py-2 text-sm ${
                mode === "Content Team"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Content Team
            </button>

            <div className="mx-1 h-6 w-px bg-slate-200" />

            <select
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
            >
              {modePresets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>

            <button
              onClick={onAuthentify}
              disabled={!canSubmit}
              className={`rounded-xl px-4 py-2 text-sm font-medium ${
                canSubmit ? "bg-slate-900 text-white hover:bg-slate-800" : "bg-slate-200 text-slate-500"
              }`}
            >
              {loading ? "Authentifying…" : "Authentify"}
            </button>
          </div>
        </header>

        {/* Helper row */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-600">
            <span className="font-medium text-slate-800">{selectedPreset?.label}</span>
            <span className="mx-2 text-slate-300">•</span>
            <span>{selectedPreset?.hint}</span>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={showChanges}
                onChange={(e) => setShowChanges(e.target.checked)}
              />
              Show changes
            </label>

            <div className="text-xs text-slate-500">
              Words:{" "}
              <span className={wordCount > maxWords ? "text-red-600 font-medium" : "font-medium"}>
                {wordCount}
              </span>
              <span className="text-slate-300"> / </span>
              {maxWords}
            </div>
          </div>
        </div>

        {/* Main grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Left: Input */}
          <section className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                <div className="text-sm font-medium">Original</div>
                <button
                  onClick={() => {
                    setInput("");
                    setOutput("");
                    setError(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-700"
                >
                  Clear
                </button>
              </div>

              <div className="p-4">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Paste your draft here…"
                  className="h-[420px] w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-200"
                />
                <div className="mt-4 rounded-2xl border border-slate-200 bg-white">
  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
    <div className="text-sm font-medium">Templates</div>
    <div className="text-xs text-slate-500">Click to insert</div>
  </div>

  <div className="p-4">
    <div className="grid gap-2">
      {TEMPLATES.filter((t) => t.mode === mode).map((t) => (
        <button
          key={t.id}
          onClick={() => {
            setInput(t.text);
            setOutput("");
            setError(null);
          }}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm text-slate-800 hover:bg-slate-50"
        >
          <div className="font-medium">{t.title}</div>
          <div className="mt-1 line-clamp-2 text-xs text-slate-500">{t.text}</div>
        </button>
      ))}
    </div>
  </div>
</div>

              </div>
            </div>

            {error && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
          </section>

          {/* Middle: Controls */}
          <aside className="lg:col-span-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="text-sm font-medium">Controls</div>
              <p className="mt-1 text-xs text-slate-500">
                Minimal sliders. Meaning is preserved and no new facts are added.
              </p>

              <div className="mt-4 space-y-4">
                <Slider label="Formality" value={formality} onChange={setFormality} />
                <Slider label="Clarity" value={clarity} onChange={setClarity} />
                <Slider label="Energy" value={energy} onChange={setEnergy} />
                <Slider label="Sentence variety" value={variety} onChange={setVariety} />

                <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-3">
                  <input
                    type="checkbox"
                    checked={lockCitations}
                    onChange={(e) => setLockCitations(e.target.checked)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="text-sm font-medium">Lock quotes & citations</div>
                    <div className="text-xs text-slate-500">
                      Keep quoted text and citation-style fragments unchanged.
                    </div>
                  </div>
                </label>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                  <div className="font-medium text-slate-800">Prototype limits</div>
                  <ul className="mt-2 list-disc pl-5 space-y-1">
                    <li>Max 1200 words per request</li>
                    <li>No login/history yet</li>
                    <li>Focus: tone, clarity, authenticity</li>
                  </ul>
                </div>
              </div>
            </div>
          </aside>

          {/* Right: Output */}
          <section className="lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
  <div className="text-sm font-medium">Authentified</div>

  <div className="flex items-center gap-3">
    <button
      onClick={async () => {
        const mod = await import("./docxExport");
        await mod.downloadDocx(output || "");
      }}
      disabled={!output}
      className={`text-xs ${output ? "text-slate-600 hover:text-slate-900" : "text-slate-300"}`}
    >
      Download DOCX
    </button>

    <button
      onClick={onCopy}
      disabled={!output}
      className={`text-xs ${output ? "text-slate-600 hover:text-slate-900" : "text-slate-300"}`}
    >
      Copy
    </button>
  </div>
</div>


              <div className="p-4 space-y-3">
                {/* Diff View */}
                {showChanges && input && output ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {diffNodes}
                  </div>
                ) : null}

                {/* Plain Output */}
                <textarea
                  value={output}
                  readOnly
                  placeholder="Your improved text appears here…"
                  className="h-[340px] w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm leading-relaxed text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-600">
              <Badge title="Meaning preserved" />
              <Badge title="Natural tone" />
              <Badge title="No new facts" />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Badge({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center">
      {title}
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-slate-500">{value}</div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full"
      />
    </div>
  );
}
