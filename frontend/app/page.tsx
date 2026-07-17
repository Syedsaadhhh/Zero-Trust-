/**
 * app/page.tsx — Landing Page
 *
 * The public home page of ZeroTrace.
 * Explains the project and links to login.
 */

import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ZeroTrace — Zero Trust Security Architecture Demo",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Navbar */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔒</span>
          <span className="text-lg font-bold">ZeroTrace</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/about" className="text-sm text-gray-400 hover:text-white transition-colors">
            About
          </Link>
          <Link
            href="/login"
            className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            Sign In →
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center py-20 px-4">
        <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-600/30 text-blue-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          🎓 University Project · Group Delta
        </div>
        <h1 className="text-5xl font-bold mb-4 leading-tight">
          Zero Trust Security
          <br />
          <span className="text-blue-400">Made Simple.</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
          ZeroTrace demonstrates how modern access control works. 
          Instead of trusting users with just a password, it checks device trust, 
          MFA status, location, and login history — then calculates a risk score.
        </p>
        <Link
          href="/login"
          className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-3 rounded-xl text-lg transition-colors"
        >
          Try the Demo →
        </Link>
      </section>

      {/* Zero Trust Principle */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="bg-red-950/40 border border-red-800/40 rounded-2xl p-6">
            <p className="text-red-400 font-bold text-sm mb-3">❌ Traditional Login</p>
            <code className="text-gray-300 text-sm block bg-gray-900/60 rounded-lg p-3">
              Username + Password = Access ✓
            </code>
            <p className="text-red-300/70 text-xs mt-3">
              One stolen password = full compromise
            </p>
          </div>
          <div className="bg-emerald-950/40 border border-emerald-800/40 rounded-2xl p-6">
            <p className="text-emerald-400 font-bold text-sm mb-3">✅ Zero Trust (ZeroTrace)</p>
            <code className="text-gray-300 text-xs block bg-gray-900/60 rounded-lg p-3 leading-relaxed">
              Username + Password<br />
              + Device Trust<br />
              + MFA Status<br />
              + Location<br />
              + Risk Score → Decision
            </code>
          </div>
        </div>

        {/* Features */}
        <h2 className="text-2xl font-bold text-center mb-8">Core Features</h2>
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          {[
            {
              icon: "⚖️",
              title: "Risk Engine",
              desc: "Calculates a score (0–100) based on 4 security factors. Pure if/else logic.",
            },
            {
              icon: "🛡️",
              title: "Policy Engine",
              desc: "Allow, Require MFA, or Deny — determined by the risk score automatically.",
            },
            {
              icon: "📋",
              title: "Audit Logs",
              desc: "Every login attempt is recorded. Full traceability for every access decision.",
            },
            {
              icon: "👥",
              title: "Role-Based Access",
              desc: "Students, Teachers, and Admins each see only their own dashboard.",
            },
            {
              icon: "🔑",
              title: "JWT Authentication",
              desc: "Secure stateless tokens. No sessions stored on the server.",
            },
            {
              icon: "🎓",
              title: "Beginner Friendly",
              desc: "Every file is commented. Easy to read, explain, and defend in a viva.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5"
            >
              <span className="text-2xl">{f.icon}</span>
              <h3 className="font-bold text-white mt-2 mb-1">{f.title}</h3>
              <p className="text-gray-400 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Demo accounts */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 text-center">
          <h3 className="font-bold text-lg mb-2">Demo Accounts</h3>
          <p className="text-gray-400 text-sm mb-5">
            Use these to test different roles. Password for all:{" "}
            <code className="text-blue-400">pass123</code>
          </p>
          <div className="grid grid-cols-3 gap-4">
            {[
              { role: "Student", user: "student1", color: "text-emerald-400" },
              { role: "Teacher", user: "teacher1", color: "text-blue-400" },
              { role: "Admin", user: "admin1", color: "text-purple-400" },
            ].map((d) => (
              <div key={d.role} className="bg-gray-800 rounded-xl p-4">
                <p className={`font-bold ${d.color}`}>{d.role}</p>
                <p className="text-gray-400 text-sm mt-1">{d.user}</p>
              </div>
            ))}
          </div>
          <Link
            href="/login"
            className="inline-block mt-5 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-2.5 rounded-xl transition-colors"
          >
            Go to Login →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-6 text-center text-xs text-gray-600">
        ZeroTrace · University Cybersecurity Project · Group Delta ·{" "}
        <Link href="/about" className="hover:text-gray-400">
          About Project
        </Link>
      </footer>
    </div>
  );
}
