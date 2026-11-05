"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth, ApiError } from "@/lib/auth";
import { LinkButton } from "@/components/ui/Button";

function VerifyEmailContent() {
  const { verifyEmail } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setError("This verification link is missing its token.");
      return;
    }
    verifyEmail(token)
      .then(() => {
        setStatus("success");
        setTimeout(() => router.push("/account"), 1500);
      })
      .catch((err) => {
        setStatus("error");
        setError(err instanceof ApiError ? err.message : "Something went wrong verifying your email.");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <main className="min-h-screen bg-bg text-text flex items-center justify-center px-6 py-20">
      <div className="w-full max-w-sm text-center">
        {status === "verifying" && (
          <>
            <p className="font-display text-sm uppercase tracking-[0.2em] text-accent-2 mb-2">One moment</p>
            <h1 className="font-display text-3xl font-bold mb-4">Verifying your email…</h1>
          </>
        )}
        {status === "success" && (
          <>
            <p className="font-display text-sm uppercase tracking-[0.2em] text-accent-2 mb-2">You&apos;re in</p>
            <h1 className="font-display text-3xl font-bold mb-4">Email verified!</h1>
            <p className="text-sm text-text-dim">Taking you to your account…</p>
          </>
        )}
        {status === "error" && (
          <>
            <p className="font-display text-sm uppercase tracking-[0.2em] text-accent mb-2">Hmm</p>
            <h1 className="font-display text-3xl font-bold mb-4">That link didn&apos;t work</h1>
            <p className="text-sm text-text-dim mb-6">{error}</p>
            <LinkButton href="/register" variant="dark">Back to sign up</LinkButton>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}