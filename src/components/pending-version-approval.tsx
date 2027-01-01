"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BriefVersion } from "@/lib/contract";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

export function PendingVersionApproval({ briefId, token, title, version, previous }: {
  briefId: string;
  token: string;
  title: string;
  version: BriefVersion;
  previous: BriefVersion | null;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [approved, setApproved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const added = version.snapshot.confirmedScope.filter((item) => !previous?.snapshot.confirmedScope.includes(item));
  const removed = (previous?.snapshot.confirmedScope ?? []).filter((item) => !version.snapshot.confirmedScope.includes(item));

  async function approve(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || !confirmed) return;
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/briefs/${encodeURIComponent(briefId)}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-brief-token": token },
        body: JSON.stringify({ typedName: name.trim(), explicitApproval: true, versionId: version.id }),
      });
      if (!response.ok) throw new Error("Approval could not be saved. Reload to check the latest version and try again.");
      setApproved(true);
      router.replace(`/summary?id=${encodeURIComponent(briefId)}&token=${encodeURIComponent(token)}&role=client&version=${version.versionNumber}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save approval.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="space-y-5">
    <div className="space-y-2"><p className="font-mono text-xs uppercase text-accent">Change review · v{version.versionNumber}</p><h1 className="font-serif text-3xl">{title}</h1><p className="text-sm text-muted-foreground">Review the changes before approving the updated scope. The earlier approved version remains available.</p></div>
    <Card><CardHeader><CardTitle>Changes to scope</CardTitle></CardHeader><CardContent className="space-y-4 text-sm">
      {added.length > 0 && <div><h2 className="font-semibold">Added</h2><ul className="list-disc pl-5">{added.map((item) => <li key={item}>{item}</li>)}</ul></div>}
      {removed.length > 0 && <div><h2 className="font-semibold">Removed</h2><ul className="list-disc pl-5">{removed.map((item) => <li key={item}>{item}</li>)}</ul></div>}
      {!added.length && !removed.length && <p>No scope items changed.</p>}
      {version.timeCostNote && <p><strong>Builder time/cost note</strong> {version.timeCostNote}</p>}
      <details><summary className="cursor-pointer font-medium">Full proposed scope</summary><div className="mt-3 space-y-3">
        {([ ["Confirmed Scope", version.snapshot.confirmedScope], ["Not Included", version.snapshot.notIncluded], ["Open Decisions", version.snapshot.openDecisions], ["Who Provides What", version.snapshot.responsibilities], ["What Done Looks Like", version.snapshot.doneLooksLike] ] as const).map(([heading, items]) => <div key={heading}><h3 className="font-semibold">{heading}</h3>{items.length ? <ul className="list-disc pl-5">{items.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="text-muted-foreground">None recorded</p>}</div>)}
      </div></details>
    </CardContent></Card>
    {approved ? <div role="status" className="space-y-2"><p>Version {version.versionNumber} approved.</p><Link className="text-accent underline" href={`/summary?id=${encodeURIComponent(briefId)}&token=${encodeURIComponent(token)}&role=client`}>View approved summary</Link></div> : <form onSubmit={approve} className="space-y-3">
      <label className="block text-sm">Your name<input className="mt-1 block w-full rounded-lg border border-border bg-surface p-2" value={name} onChange={(event) => setName(event.target.value)} required maxLength={120} /></label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} required />I approve recording this updated scope.</label>
      {error && <p role="alert" className="text-sm text-missing-text">{error}</p>}
      <Button type="submit" disabled={saving || !name.trim() || !confirmed}>{saving ? "Saving…" : `Approve v${version.versionNumber}`}</Button>
    </form>}
  </div>;
}
