"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useAuth, ApiError } from "@/lib/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ name, email, phone: phone || undefined, password });
      setSubmittedEmail(email);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong — try again");
    } finally {
      setLoading(false);
    }
  }

  if (submittedEmail) {
    return (
      <main className="min-h-screen bg-bg text-text flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-sm text-center">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-accent-2 mb-2">Almost there</p>
          <h1 className="font-display text-3xl font-bold mb-4">Check your email</h1>
          <p className="text-sm text-text-dim">
            We sent a verification link to <span className="text-text font-semibold">{submittedEmail}</span>.
            Click it to activate your account — the link expires in 24 hours.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-sm">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-accent-2 mb-2">New here?</p>
        <h1 className="font-display text-3xl font-bold mb-8">Create your account</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="name" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Full name</label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="email" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Email</label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="phone" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Phone (optional)</label>
            <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Password</label>
            <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <p className="text-sm text-accent">{error}</p>}

          <Button type="submit" disabled={loading} className="mt-2 w-full">
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-sm text-text-dim">
          Already have an account?{" "}
          <Link href="/login" className="text-accent-2 hover:underline">Sign in</Link>.
        </p>
      </div>
    </main>
  );
}