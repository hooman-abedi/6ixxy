"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { getShopSettings, updateShopSettings, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminSettingsPage() {
  const { token } = useAuth();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [hours, setHours] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getShopSettings()
      .then((s) => {
        setName(s.name);
        setAddress(s.address ?? "");
        setPhone(s.phone ?? "");
        setEmail(s.email ?? "");
        setHours(s.hours ?? "");
      })
      .catch(() => setError("Couldn't load shop settings."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await updateShopSettings(token, {
        name,
        address: address || undefined,
        phone: phone || undefined,
        email: email || undefined,
        hours: hours || undefined,
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-text-dim text-sm">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Shop settings</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-text/10 bg-bg-card p-5 flex flex-col gap-3 max-w-md"
      >
        <div>
          <label htmlFor="name" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Shop name</label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="address" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Address</label>
          <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Toronto, ON" />
        </div>
        <div>
          <label htmlFor="phone" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Phone</label>
          <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(416) 555-0100" />
        </div>
        <div>
          <label htmlFor="email" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Contact email</label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hello@6ixxyvape.ca" />
        </div>
        <div>
          <label htmlFor="hours" className="block text-xs uppercase tracking-wide text-text-dim mb-1.5">Store hours</label>
          <Input id="hours" value={hours} onChange={(e) => setHours(e.target.value)} placeholder="Mon–Sat 11am–8pm" />
        </div>

        {error && <p className="text-sm text-accent">{error}</p>}
        {saved && !error && <p className="text-sm text-accent-2">Saved.</p>}

        <div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}