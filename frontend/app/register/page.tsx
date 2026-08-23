"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { signupAuth, toSessionUser } from "@/lib/account";
import { useUserStore } from "@/store/userStore";

const registerNotes = [
  "Register one account per business workspace.",
  "Start with company and market requirement, not random setup fields.",
  "The same brief will drive chat, tools, rollout planning, and reports."
];

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyGoal, setCompanyGoal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (companyGoal.trim().length < 10) {
      setError("Add the exact business requirement so the workspace starts with the right market move.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signupAuth({
        full_name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        company_name: companyName.trim(),
        company_goal: companyGoal.trim()
      });
      setUser(toSessionUser(result));
      router.push("/profile");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm text-white caret-white outline-none transition placeholder:text-zinc-400 focus:border-white/40";

  return (
    <div className="grid gap-3 pb-10 xl:grid-cols-[1fr_1fr]">
      
      {/* LEFT SIDE */}
      <section className="mono-panel reveal p-6 sm:p-8">
        <p className="mono-kicker">Create Workspace</p>
        <h1 className="section-title">
          Start with the company and the requirement
        </h1>
        <p className="mono-copy max-w-2xl">
          Keep this clean and specific. The company name and the objective you enter here will become the active context across the whole product.
        </p>

        <div className="mt-8 grid gap-3 md:grid-cols-3 xl:grid-cols-1">
          {registerNotes.map((note) => (
            <div key={note} className="rounded-[1.35rem] border border-zinc-200 bg-zinc-50/80 p-4 text-sm text-zinc-700">
              {note}
            </div>
          ))}
        </div>
      </section>

      {/* RIGHT SIDE */}
      <section className="mono-panel-dark mono-panel reveal p-6 sm:p-8">
        <div className="flex justify-between items-start">
          <div>
            <p className="mono-kicker">Register</p>
            <h2 className="section-title">
              Create your REVANTA AI account
            </h2>
          </div>
          <Link href="/login" className="btn-ghost border-white/25 text-white">
            Login
          </Link>
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ashish Suvarna"
            className={inputClass}
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="founder@company.com"
            className={inputClass}
          />

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className={inputClass}
          />

          <input
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Company name"
            className={inputClass}
          />

          <textarea
            value={companyGoal}
            onChange={(e) => setCompanyGoal(e.target.value)}
            placeholder="Business requirement..."
            rows={4}
            className={inputClass}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-black w-full"
          >
            {isSubmitting ? "Creating..." : "Create account"}
          </button>
        </form>

        {error && <p className="text-red-400 mt-2">{error}</p>}
      </section>
    </div>
  );
}