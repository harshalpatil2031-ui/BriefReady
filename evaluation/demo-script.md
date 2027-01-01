# BriefReady 3-Minute Demo Script

Follows the exact demo path defined in [`ISSUES.md`](../ISSUES.md):
**Paste bakery chat → compare 3 plans → inspect evidence → answer on phone with meaning check → approve v1 → export → propose online payment in v2.**

---

## Pre-Demo Setup Checklist

- [ ] App open on desktop at the landing page (`/`) — browser zoom 100%, notifications muted.
- [ ] Phone (or narrow `375px` window) ready for the client approval link.
- [ ] Know whether you are running **`live` mode** (Gemini key set) or **`demo` mode** (deterministic fallback) — mention it honestly if asked.
- [ ] Copy of `SAMPLE_BAKERY_CHAT` ready (also available via the **Try bakery demo** button).
- [ ] Fallback screenshots/screen recording saved locally in case Wi-Fi or provider latency spikes.

---

## Timed Script (3:00 Total)

### 0:00 – 0:30 · Hook & Paste the Messy Bakery Chat
- **Show:** Landing page → click **Try bakery demo** (or **Start a brief** and paste the `Crumb & Hearth Bakery` chat).
- **Say:** *"Every freelance project starts as a messy WhatsApp chat. Here's a real-looking request for Crumb & Hearth Bakery — 'modern website', 'simple and clean', 'launch soon', plus a builder casually suggesting Razorpay and delivery tracking. BriefReady turns that into a scope both sides can trust."*
- **Action:** Confirm the AI processing notice and submit the request.

### 0:30 – 1:10 · Compare Three Plans & Inspect Evidence
- **Show:** Builder review screen (`/review`).
- **Say:** *"First, BriefReady runs the Three Builders Test — three plausible interpretations from leanest to full platform. Second, every requirement has a receipt: 'Pune shop pickup' is **Confirmed** with the exact client quote, while the builder's Razorpay suggestion stays **Unclear** — builder-only claims never silently become confirmed. And look at the shared assumptions checklist: domain, content, delivery, and payment surface even when all three plans agree."*
- **Action:** Expand one exact quote, glance at the vague-word flags (`modern`, `simple`, `soon`), and click **Share client link**.

### 1:10 – 1:55 · Answer on a Phone & Catch a Misunderstanding
- **Show:** Open the client link (`/c/<token>`) at phone width — no login needed.
- **Say:** *"The client gets up to seven tap-to-answer questions on their phone, right beside their own words. If something isn't decided yet, they tap **Not sure / Decide later** — it stays open. If a builder misunderstood, they tap **That's not what I meant** and leave a note."*
- **Action:** Select a pickup option, mark one question **Decide later**, type a short meaning correction note, enter `Ananya`, check explicit approval, and tap **Approve v1**.

### 1:55 – 2:20 · Read-Only Summary & Exports
- **Show:** Summary page (`/summary`) for **v1** (`approved`, read-only).
- **Say:** *"Approved v1 is now locked with all five sections: Confirmed Scope, Not Included in v1, Open Decisions, Who Provides What, and What Done Looks Like. The builder can download Markdown or copy a WhatsApp-ready summary directly from the saved version."*
- **Action:** Click **Download Markdown** and **Copy WhatsApp Summary**.

### 2:20 – 3:00 · Propose Online Payment in v2 & Close
- **Show:** Change request form → submit `"Online UPI/card payment checkout"` with a brief builder time/cost note (e.g., *"Adds gateway setup and refund testing"*).
- **Say:** *"Two weeks later, the client asks for online payments. Instead of editing history, BriefReady creates a **v2 draft** with a clear diff and manual time/cost note — while approved v1 stays untouched. Every requirement has a receipt. Thanks!"*
- **Action:** Point to the v1 vs. v2 diff showing online payment added in v2 and absent from v1.

---

## Fallback Plan (If Live Network / Provider Fails)

- [ ] **No AI key or API timeout:** Switch to labeled `mode: "demo"` — all steps still work cleanly.
- [ ] **No Supabase / DB error:** Open pre-recorded 3-minute walkthrough video (MP4) or step-by-step screenshots.
- [ ] **Backup screenshots checklist:**
  1. Landing page hero (`/`).
  2. Request form with bakery chat pasted (`/new`).
  3. Builder review showing 3 plans + exact client quote + shared assumptions (`/review`).
  4. Mobile client approval screen with `Decide later` and meaning correction (`/c/[token]`).
  5. Read-only v1 summary with 5 sections (`/summary`).
  6. v1 vs. v2 diff showing online payment added in v2.
