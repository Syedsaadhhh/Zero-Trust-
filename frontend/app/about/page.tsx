/**
 * app/about/page.tsx — About Page
 *
 * Explains the project architecture, frameworks used (SABSA/TOGAF),
 * and the team. Good to show during the viva.
 */

import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About ZeroTrace — University Project",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navbar */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🔒</span>
          <span className="text-lg font-bold">ZeroTrace</span>
        </Link>
        <Link
          href="/login"
          className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
        >
          Sign In →
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-2">About ZeroTrace</h1>
        <p className="text-gray-400 mb-10">
          University Cybersecurity Project · Security Architecture Course
        </p>

        {/* Project description */}
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-3">What is ZeroTrace?</h2>
          <p className="text-gray-300 leading-relaxed">
            ZeroTrace is a university demonstration of Zero Trust security principles. 
            Traditional systems grant access when a correct password is entered. 
            ZeroTrace goes further — it evaluates <strong>who</strong> you are, 
            <strong> what device</strong> you're using, <strong>where</strong> you're logging in from, 
            and <strong>how risky</strong> the request looks, before making an access decision.
          </p>
          <p className="text-gray-300 leading-relaxed mt-3">
            The name combines <strong>ZERO</strong> (Zero Trust — never trust automatically) and 
            <strong> TRACE</strong> (every access decision is logged and traceable).
          </p>
        </section>

        {/* Architecture */}
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-3">Architecture</h2>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 font-mono text-sm text-gray-300 leading-relaxed">
            Browser (Next.js + Tailwind)
            <br />
            &nbsp;&nbsp;&nbsp;&nbsp;↓ HTTP / JWT
            <br />
            FastAPI Backend (Python)
            <br />
            &nbsp;&nbsp;├── Risk Engine (risk_engine.py)
            <br />
            &nbsp;&nbsp;├── Policy Engine (policy_engine.py)
            <br />
            &nbsp;&nbsp;├── Auth (auth.py + JWT)
            <br />
            &nbsp;&nbsp;└── SQLite Database (zerotrace.db)
          </div>
        </section>

        {/* Frameworks */}
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-3">Frameworks Used</h2>
          <div className="space-y-3">
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <h3 className="font-bold text-blue-400 mb-1">SABSA (Security Architecture)</h3>
              <p className="text-gray-400 text-sm">
                SABSA helped us identify what we're protecting and what risks exist. 
                For example: student records need protection from unauthorized access, 
                so controls like role-based access, MFA, and audit logging were chosen.
              </p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <h3 className="font-bold text-purple-400 mb-1">TOGAF (Architecture Planning)</h3>
              <p className="text-gray-400 text-sm">
                TOGAF structured our design. Instead of building randomly, we thought about 
                business needs, data flow, application structure, and governance before coding.
              </p>
            </div>
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <h3 className="font-bold text-emerald-400 mb-1">Zero Trust Principle</h3>
              <p className="text-gray-400 text-sm">
                &quot;Never trust, always verify.&quot; Every access request is evaluated 
                independently, regardless of previous successful logins.
              </p>
            </div>
          </div>
        </section>

        {/* Risk engine explanation */}
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-3">How the Risk Engine Works</h2>
          <p className="text-gray-400 text-sm mb-4">
            No AI. No machine learning. Just simple, readable if/else logic:
          </p>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 font-mono text-sm">
            <p className="text-green-400">{"# risk_engine.py"}</p>
            <p className="text-gray-300 mt-2">
              score = 0
              <br />
              <br />
              <span className="text-yellow-400">if</span> device_trusted:&nbsp;
              <span className="text-emerald-400">score += 30</span>
              <br />
              <span className="text-yellow-400">if</span> mfa_enabled:&nbsp;
              <span className="text-emerald-400">score += 30</span>
              <br />
              <span className="text-yellow-400">if</span> location_known:&nbsp;
              <span className="text-emerald-400">score += 20</span>
              <br />
              <span className="text-yellow-400">if</span> failed_logins == 0:&nbsp;
              <span className="text-emerald-400">score += 20</span>
              <br />
              <br />
              <span className="text-green-400">{"# Policy decision:"}</span>
              <br />
              <span className="text-yellow-400">if</span> score &gt;= 80: <span className="text-emerald-400">&quot;Allow&quot;</span>
              <br />
              <span className="text-yellow-400">elif</span> score &gt;= 50: <span className="text-yellow-400">&quot;Require MFA&quot;</span>
              <br />
              <span className="text-yellow-400">else</span>: <span className="text-red-400">&quot;Deny&quot;</span>
            </p>
          </div>
        </section>

        {/* Team */}
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-3">Team — Group Delta</h2>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-2 text-sm text-gray-300">
            <p>🧑‍💻 Syed Muhammad Saad (985-2025)</p>
            <p>🧑‍💻 Raed Asim</p>
            <p>🧑‍💻 Mustafa Ahmed</p>
            <p className="text-gray-500 text-xs mt-3">
              Course: Security Architecture · Submitted to: Muhammad Ahsan Khan
            </p>
          </div>
        </section>

        {/* Tech stack */}
        <section>
          <h2 className="text-xl font-bold mb-3">Technology Stack</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              { label: "Frontend", value: "Next.js 15 + TypeScript" },
              { label: "Styling", value: "Tailwind CSS" },
              { label: "Backend", value: "Python + FastAPI" },
              { label: "Database", value: "SQLite + SQLModel" },
              { label: "Auth", value: "JWT (python-jose)" },
              { label: "Frontend Host", value: "Vercel" },
              { label: "Backend Host", value: "Railway" },
              { label: "Repo", value: "GitHub" },
            ].map((t) => (
              <div key={t.label} className="bg-gray-900 border border-gray-800 rounded-xl p-3">
                <p className="text-gray-500 text-xs">{t.label}</p>
                <p className="font-medium text-white">{t.value}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-10 text-center">
          <Link
            href="/login"
            className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-colors"
          >
            Try the Demo →
          </Link>
        </div>
      </div>

      <footer className="border-t border-gray-800 py-6 text-center text-xs text-gray-600">
        ZeroTrace · University Cybersecurity Project · Group Delta
      </footer>
    </div>
  );
}
