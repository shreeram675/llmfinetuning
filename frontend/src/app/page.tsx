import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen px-6 py-16">
      <div className="mx-auto flex min-h-[80vh] max-w-5xl flex-col justify-center">
        <div className="glass-panel p-8 md:p-12">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-blue-300">
            AdaptiveAI
          </p>
          <h1 className="max-w-3xl text-4xl font-black leading-tight text-white md:text-6xl">
            AI-assisted assessment generation, adaptive practice, and teacher review in one platform.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            This project combines a Next.js frontend, FastAPI backend, and LLM-backed assessment engine to support question generation, student practice, and graded submissions.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Link href="/login" className="btn btn-primary px-8 py-4 text-base">
              Sign In
            </Link>
            <Link href="/register" className="btn btn-outline px-8 py-4 text-base">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
