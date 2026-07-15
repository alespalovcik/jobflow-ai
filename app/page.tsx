"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

type ModalType = "login" | "signup" | "demo" | null;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default function Home() {
  const [modal, setModal] = useState<ModalType>(null);
  const [sent, setSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  function closeModal() {
    setModal(null);
    setSent(false);
    setAuthError("");
  }

  function handleDemoSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  async function signInWithGoogle() {
    setLoading(true);
    setAuthError("");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      setAuthError(error.message);
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-100 via-white to-blue-100 text-slate-900">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="text-xl font-bold">JobFlow AI</div>

        <div className="hidden gap-8 md:flex">
          <a href="#funkce" className="hover:text-blue-600">
            Funkce
          </a>

          <a href="#jak" className="hover:text-blue-600">
            Jak to funguje
          </a>

          <a href="#cenik" className="hover:text-blue-600">
            Ceník
          </a>
        </div>

        <button
          type="button"
          onClick={() => setModal("login")}
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Přihlásit se
        </button>
      </nav>

      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center">
        <div className="mb-6 rounded-full border bg-white px-4 py-2 text-sm">
          Nová generace AI náboru
        </div>

        <h1 className="max-w-4xl text-5xl font-bold tracking-tight md:text-7xl">
          AI personalista pro náborové agentury
        </h1>

        <p className="mt-8 max-w-2xl text-lg text-slate-600">
          Automaticky odpovídá uchazečům, domlouvá pohovory a šetří
          recruiterům hodiny práce.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <button
            type="button"
            onClick={() => setModal("signup")}
            className="rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white hover:bg-blue-700"
          >
            Vyzkoušet zdarma →
          </button>

          <button
            type="button"
            onClick={() => setModal("demo")}
            className="rounded-xl border bg-white px-7 py-4 font-semibold hover:bg-slate-50"
          >
            Domluvit ukázku
          </button>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-slate-600">
          <span>✓ Bez kreditní karty</span>
          <span>✓ Spuštění za 5 minut</span>
          <span>✓ Zrušení kdykoliv</span>
        </div>
      </section>

      <section
        id="funkce"
        className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 md:grid-cols-3"
      >
        <div className="rounded-3xl bg-white p-7 shadow-lg">
          <h2 className="text-xl font-bold">Automatické odpovědi</h2>
          <p className="mt-3 text-slate-600">
            AI reaguje uchazečům během několika sekund.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-7 shadow-lg">
          <h2 className="text-xl font-bold">Domlouvání pohovorů</h2>
          <p className="mt-3 text-slate-600">
            Najde vhodný termín a zapíše ho do kalendáře.
          </p>
        </div>

        <div className="rounded-3xl bg-white p-7 shadow-lg">
          <h2 className="text-xl font-bold">Přehledný dashboard</h2>
          <p className="mt-3 text-slate-600">
            Kandidáti a konverzace na jednom místě.
          </p>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                {modal === "login" && "Přihlášení"}
                {modal === "signup" && "Registrace zdarma"}
                {modal === "demo" && "Domluvit ukázku"}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                className="text-2xl text-slate-500 hover:text-slate-900"
                aria-label="Zavřít"
              >
                ×
              </button>
            </div>

            {(modal === "login" || modal === "signup") && (
              <div className="mt-6">
                <p className="mb-5 text-sm text-slate-600">
                  Pokračuj bezpečně pomocí svého Google účtu.
                </p>

                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Přesměrovávám…" : "Pokračovat přes Google"}
                </button>

                {authError && (
                  <div className="mt-4 rounded-xl bg-red-100 p-3 text-sm text-red-700">
                    {authError}
                  </div>
                )}
              </div>
            )}

            {modal === "demo" &&
              (sent ? (
                <div className="mt-6 rounded-2xl bg-green-100 p-4 font-semibold text-green-800">
                  Hotovo. Formulář byl odeslán.
                </div>
              ) : (
                <form
                  onSubmit={handleDemoSubmit}
                  className="mt-6 space-y-4"
                >
                  <input
                    type="email"
                    required
                    placeholder="E-mail"
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500"
                  />

                  <input
                    type="text"
                    required
                    placeholder="Jméno nebo firma"
                    className="w-full rounded-xl border px-4 py-3 outline-none focus:border-blue-500"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                  >
                    Odeslat
                  </button>
                </form>
              ))}
          </div>
        </div>
      )}
    </main>
  );
}