"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

const STORAGE_KEY = "6ixxy_age_verified";

export function AgeGate() {
  const [checked, setChecked] = useState(false);
  const [verified, setVerified] = useState(false);
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      setVerified(stored === "true");
    } catch {
      // localStorage unavailable — fail open rather than block the whole site
      setVerified(true);
    }
    setChecked(true);
  }, []);

  function confirmAge() {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore — still let them in for this visit
    }
    setVerified(true);
  }

  function declineAge() {
    setDeclined(true);
  }

  if (!checked || verified) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-6">
      <div className="w-full max-w-sm rounded-2xl bg-bg p-8 text-center text-text">
        {declined ? (
          <>
            <h2 className="font-display text-2xl font-bold mb-3">Sorry about that</h2>
            <p className="text-sm text-text-dim">
              6ixxy sells nicotine vaping products and is only for visitors who meet the legal vaping age in
              their province. Come back once you do.
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-sm uppercase tracking-[0.2em] text-accent-2 mb-2">Age verification</p>
            <h2 className="font-display text-2xl font-bold mb-3">Are you 19 or older?</h2>
            <p className="text-sm text-text-dim mb-6">
              6ixxy sells nicotine vaping products, which contain an addictive chemical. You must be the legal
              vaping age in your province to enter.
            </p>
            <div className="flex flex-col gap-3">
              <Button onClick={confirmAge} className="w-full">
                Yes, I&apos;m 19 or older
              </Button>
              <Button onClick={declineAge} variant="ghost" className="w-full">
                No, I&apos;m not
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}