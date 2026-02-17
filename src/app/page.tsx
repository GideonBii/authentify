import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-6xl px-6 py-16">
        {/* Top Nav */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl border border-slate-200 bg-slate-50 grid place-items-center">
              <span className="text-sm font-semibold">A</span>
            </div>
            <span className="text-base font-semibold tracking-tight">Authentify</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/editor"
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Try Authentify
            </Link>
          </div>
        </header>

        {/* Hero */}
        <section className="mt-14 grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Make your writing <span className="underline decoration-slate-200">sound like you</span>.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Authentify refines AI-assisted drafts into clear, natural, authentic writing — while preserving meaning.
              Built for students and content teams.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/editor"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Start for free
              </Link>
              <a
                href="#example"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                See example
              </a>
            </div>

            <div className="mt-8 flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="rounded-full border border-slate-200 px-3 py-1">Meaning preserved</span>
              <span className="rounded-full border border-slate-200 px-3 py-1">Natural tone</span>
              <span className="rounded-full border border-slate-200 px-3 py-1">No new facts</span>
              <span className="rounded-full border border-slate-200 px-3 py-1">Student + Team modes</span>
            </div>
          </div>

          {/* Preview Card */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-slate-900">Preview</div>
              <div className="text-xs text-slate-500">Ultra-minimal editor</div>
            </div>

            <div className="mt-4 grid gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">Before</div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  This essay will discuss many important things about leadership and how it is very important for
                  society and teams in general, and it will show…
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="text-xs font-medium text-slate-500">After</div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  Leadership matters because it shapes how people make decisions, work together, and respond under
                  pressure. In this essay, I’ll explain…
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>Mode: Student</span>
              <span>Preset: Essay clarity</span>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mt-20">
          <h2 className="text-xl font-semibold tracking-tight">How it works</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { title: "Paste your draft", desc: "Bring your AI-assisted writing or rough draft." },
              { title: "Choose style", desc: "Pick Student or Content mode, then a preset." },
              { title: "Authentify", desc: "Get clearer, more natural writing that still means the same thing." },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="text-sm font-medium">{item.title}</div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Example */}
        <section id="example" className="mt-20">
          <h2 className="text-xl font-semibold tracking-tight">Example</h2>
          <p className="mt-2 text-sm text-slate-600">
            Authentify improves flow, varies sentences, removes filler, and keeps your meaning intact.
          </p>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">Before</div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                The purpose of this personal statement is to explain my interest in computer science, and I have always
                been interested because technology is important and I like solving problems.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="text-xs font-medium text-slate-500">After</div>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                I’m drawn to computer science because I enjoy solving real problems with clear, logical thinking. The
                moments that excite me most are when an idea becomes something useful people can actually rely on.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <Link
              href="/editor"
              className="inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Try it now
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-24 border-t border-slate-200 pt-8 text-sm text-slate-500">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} Authentify</span>
            <span className="text-xs">
              Prototype MVP — focuses on clarity, authenticity, and meaning preservation.
            </span>
          </div>
        </footer>
      </div>
    </main>
  );
}
