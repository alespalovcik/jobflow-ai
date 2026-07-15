"use client";

import { useEffect, useState } from "react";
import { createClient, type User } from "@supabase/supabase-js";

type ModalType = "login" | "signup" | "demo" | null;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Chybí Supabase proměnné prostředí.");
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    flowType: "implicit",
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-6 w-6 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 1 0 44 24c0-1.2-.1-2.4-.4-3.5Z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8A12 12 0 0 1 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7A20 20 0 0 0 6.3 14.7Z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.1 0 9.8-2 13.3-5.2l-6.1-5A12 12 0 0 1 12.9 28.4l-6.5 5A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.8l6.1 5C41.2 35.2 44 30 44 24c0-1.2-.1-2.4-.4-3.5Z"
      />
    </svg>
  );
}

export default function Home() {
  const [modal, setModal] = useState<ModalType>(null);
  const [user, setUser] = useState<User | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [demoSent, setDemoSent] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          console.error("Chyba session:", error.message);
        }

        if (mounted) {
          setUser(session?.user ?? null);
          setCheckingSession(false);
        }

        if (
          session &&
          typeof window !== "undefined" &&
          window.location.hash
        ) {
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }
      } catch (error) {
        console.error("Chyba načítání session:", error);

        if (mounted) {
          setCheckingSession(false);
        }
      }
    }

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      setUser(session?.user ?? null);
      setCheckingSession(false);
      setLoading(false);
      setModal(null);
      setAuthError("");

      if (
        session &&
        typeof window !== "undefined" &&
        window.location.hash
      ) {
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function openModal(type: ModalType) {
    setModal(type);
    setAuthError("");
    setDemoSent(false);
    setLoading(false);
  }

  function closeModal() {
    setModal(null);
    setAuthError("");
    setDemoSent(false);
    setLoading(false);
  }

  async function signInWithGoogle() {
    setLoading(true);
    setAuthError("");

    const redirectUrl =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://jobflow-ai-saea.vercel.app";

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
      },
    });

    if (error) {
      setAuthError(error.message);
      setLoading(false);
    }
  }

  async function signOut() {
    setLoading(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Chyba odhlášení:", error.message);
    }

    setUser(null);
    setLoading(false);
  }

  function handleDemoSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setDemoSent(true);
  }

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-100 via-white to-blue-100">
        <div className="rounded-3xl bg-white px-8 py-6 text-center shadow-xl">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="mt-4 font-semibold text-slate-700">
            Načítám JobFlow AI…
          </p>
        </div>
      </main>
    );
  }

  if (user) {
    const displayName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email?.split("@")[0] ||
      "uživateli";

    const avatar =
      user.user_metadata?.avatar_url ||
      user.user_metadata?.picture ||
      "";

    return (
      <main className="min-h-screen bg-[#eef7ff] text-slate-900">
        <header className="sticky top-0 z-30 border-b border-white/80 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
            <div>
              <div className="text-xl font-extrabold tracking-tight">
                JobFlow AI
              </div>
              <div className="text-xs text-slate-500">
                AI recruitment workspace
              </div>
            </div>

            <div className="flex items-center gap-3">
              {avatar && (
                <img
                  src={avatar}
                  alt="Profil"
                  className="h-10 w-10 rounded-full border-2 border-white object-cover shadow"
                />
              )}

              <button
                type="button"
                onClick={signOut}
                disabled={loading}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold shadow-sm hover:bg-slate-50 disabled:opacity-60"
              >
                {loading ? "Odpojuji…" : "Odhlásit"}
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-7 lg:grid-cols-[240px_1fr]">
          <aside className="hidden h-fit rounded-3xl bg-white p-4 shadow-sm lg:block">
            <nav className="space-y-2">
              {[
                ["Přehled", "⌂"],
                ["Kandidáti", "👥"],
                ["Konverzace", "💬"],
                ["Pohovory", "📅"],
                ["Pracovní pozice", "💼"],
                ["Nastavení", "⚙️"],
              ].map(([label, icon], index) => (
                <button
                  key={label}
                  type="button"
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-semibold transition ${
                    index === 0
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span className="text-lg">{icon}</span>
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </aside>

          <section>
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-semibold text-blue-600">
                  Dobrý den
                </p>

                <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Vítej, {displayName}
                </h1>

                <p className="mt-2 text-slate-600">
                  Tady budeš řídit svého AI personalistu.
                </p>
              </div>

              <button
                type="button"
                className="rounded-2xl bg-blue-600 px-6 py-3 font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                + Nová pozice
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Noví kandidáti", "0", "👥"],
                ["AI konverzace", "0", "💬"],
                ["Pohovory", "0", "📅"],
                ["Ušetřený čas", "0 h", "⏱️"],
              ].map(([label, value, icon]) => (
                <article
                  key={label}
                  className="rounded-3xl border border-white bg-white/95 p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{icon}</span>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-700">
                      Aktivní
                    </span>
                  </div>

                  <div className="mt-6 text-3xl font-extrabold">
                    {value}
                  </div>

                  <div className="mt-1 text-sm text-slate-500">
                    {label}
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              <article className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold">
                      Poslední kandidáti
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Nové reakce na pracovní pozice
                    </p>
                  </div>
                </div>

                <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center">
                  <div className="text-4xl">👤</div>

                  <h3 className="mt-4 font-bold">
                    Zatím žádní kandidáti
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Po spuštění AI asistenta se objeví tady.
                  </p>
                </div>
              </article>

              <article className="rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-500 p-6 text-white shadow-lg shadow-blue-200">
                <div className="text-sm font-semibold text-blue-100">
                  Stav AI zaměstnance
                </div>

                <h2 className="mt-3 text-2xl font-extrabold">
                  Připraven k nastavení
                </h2>

                <p className="mt-3 text-sm leading-6 text-blue-50">
                  Další krok bude vytvoření první pracovní pozice a
                  spuštění náborového bota.
                </p>

                <button
                  type="button"
                  className="mt-8 w-full rounded-2xl bg-white px-5 py-3 font-bold text-blue-700 transition hover:bg-blue-50"
                >
                  Nastavit AI personalistu
                </button>
              </article>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:hidden">
              {[
                ["Kandidáti", "👥"],
                ["Konverzace", "💬"],
                ["Pohovory", "📅"],
              ].map(([label, icon]) => (
                <button
                  key={label}
                  type="button"
                  className="rounded-2xl bg-white p-4 font-semibold shadow-sm"
                >
                  <div className="text-2xl">{icon}</div>
                  <div className="mt-2 text-sm">{label}</div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-100 via-white to-blue-100 text-slate-900">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="text-xl font-extrabold tracking-tight">
          JobFlow AI
        </div>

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
          onClick={() => openModal("login")}
          className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
        >
          Přihlásit se
        </button>
      </nav>

      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 py-24 text-center">
        <div className="mb-6 rounded-full border border-white bg-white/80 px-4 py-2 text-sm shadow-sm backdrop-blur">
          Nová generace AI náboru
        </div>

        <h1 className="max-w-4xl text-5xl font-extrabold tracking-tight md:text-7xl">
          AI personalista pro náborové agentury
        </h1>

        <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-600">
          Automaticky odpovídá uchazečům, domlouvá pohovory a šetří
          recruiterům hodiny práce.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <button
            type="button"
            onClick={() => openModal("signup")}
            className="rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
          >
            Vyzkoušet zdarma →
          </button>

          <button
            type="button"
            onClick={() => openModal("demo")}
            className="rounded-xl border border-slate-300 bg-white px-7 py-4 font-semibold transition hover:bg-slate-50"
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
        {[
          [
            "Automatické odpovědi",
            "AI reaguje uchazečům během několika sekund.",
          ],
          [
            "Domlouvání pohovorů",
            "Najde vhodný termín a zapíše ho do kalendáře.",
          ],
          [
            "Přehledný dashboard",
            "Kandidáti a konverzace na jednom místě.",
          ],
        ].map(([title, description]) => (
          <article
            key={title}
            className="rounded-3xl border border-white bg-white/80 p-7 shadow-lg backdrop-blur"
          >
            <h2 className="text-xl font-bold">{title}</h2>

            <p className="mt-3 text-slate-600">
              {description}
            </p>
          </article>
        ))}
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4 backdrop-blur-sm">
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
                className="text-2xl text-slate-500 transition hover:text-slate-900"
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
                  className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <GoogleIcon />

                  {loading
                    ? "Přesměrovávám…"
                    : "Pokračovat přes Google"}
                </button>

                {authError && (
                  <div className="mt-4 rounded-xl bg-red-100 p-3 text-sm text-red-700">
                    {authError}
                  </div>
                )}
              </div>
            )}

            {modal === "demo" &&
              (demoSent ? (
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
                    className="w-full rounded-xl border px-4 py-3 outline-none transition focus:border-blue-500"
                  />

                  <input
                    type="text"
                    required
                    placeholder="Jméno nebo firma"
                    className="w-full rounded-xl border px-4 py-3 outline-none transition focus:border-blue-500"
                  />

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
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
