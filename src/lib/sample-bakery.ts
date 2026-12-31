import type { CreateBriefResponse } from "./contract";

export const SAMPLE_BAKERY_TITLE = "Crumb & Hearth Bakery Website";

export const SAMPLE_BAKERY_CHAT = `[12/30/26, 10:14 AM] Ananya (Client): Hey! We want a modern website for Crumb & Hearth Bakery so people can find us and order cakes quickly.
[12/30/26, 10:16 AM] Ananya (Client): Just keep it simple and clean — menu, photos, location, and maybe a way to order custom birthday cakes.
[12/30/26, 10:19 AM] Rohan (Builder): Nice! I can add a full online checkout with Razorpay and delivery tracking too.
[12/30/26, 10:21 AM] Ananya (Client): Oh we definitely need pickup orders from our Pune shop. Not sure about delivery yet.
[12/30/26, 10:22 AM] Ananya (Client): Can we launch soon? We have a weekend pop-up in two weeks.
[12/30/26, 10:25 AM] Rohan (Builder): Got it, we'll use your existing Instagram photos and write the copy.
[12/30/26, 10:26 AM] Ananya (Client): Our logo is ready, I'll send the PDF. Menu prices change sometimes so I should be able to update them easily.`;

export const SAMPLE_BAKERY_PREVIEW: CreateBriefResponse = {
  briefId: "demo-crumb-hearth",
  projectTitle: SAMPLE_BAKERY_TITLE,
  mode: "demo",
  createdAt: "2026-12-30T10:30:00.000Z",
  messages: [
    {
      id: "m1",
      speaker: "Ananya",
      role: "client",
      originalTimestamp: "12/30/26, 10:14 AM",
      text: "Hey! We want a modern website for Crumb & Hearth Bakery so people can find us and order cakes quickly.",
    },
    {
      id: "m2",
      speaker: "Ananya",
      role: "client",
      originalTimestamp: "12/30/26, 10:16 AM",
      text: "Just keep it simple and clean — menu, photos, location, and maybe a way to order custom birthday cakes.",
    },
    {
      id: "m3",
      speaker: "Rohan",
      role: "builder",
      originalTimestamp: "12/30/26, 10:19 AM",
      text: "Nice! I can add a full online checkout with Razorpay and delivery tracking too.",
    },
    {
      id: "m4",
      speaker: "Ananya",
      role: "client",
      originalTimestamp: "12/30/26, 10:21 AM",
      text: "Oh we definitely need pickup orders from our Pune shop. Not sure about delivery yet.",
    },
    {
      id: "m5",
      speaker: "Ananya",
      role: "client",
      originalTimestamp: "12/30/26, 10:22 AM",
      text: "Can we launch soon? We have a weekend pop-up in two weeks.",
    },
    {
      id: "m6",
      speaker: "Rohan",
      role: "builder",
      originalTimestamp: "12/30/26, 10:25 AM",
      text: "Got it, we'll use your existing Instagram photos and write the copy.",
    },
    {
      id: "m7",
      speaker: "Ananya",
      role: "client",
      originalTimestamp: "12/30/26, 10:26 AM",
      text: "Our logo is ready, I'll send the PDF. Menu prices change sometimes so I should be able to update them easily.",
    },
  ],
  vagueWords: [
    {
      word: "modern",
      messageId: "m1",
      reason: "Visual style means different things without reference examples.",
    },
    {
      word: "simple",
      messageId: "m2",
      reason: "Could mean a single showcase page or a custom order flow.",
    },
    {
      word: "soon",
      messageId: "m5",
      reason: "Mentions a pop-up in two weeks, but no confirmed launch date.",
    },
    {
      word: "easily",
      messageId: "m7",
      reason: "Could mean a spreadsheet/CMS update or quick builder edits.",
    },
  ],
  evidence: [
    {
      id: "e1",
      topic: "Shop pickup orders",
      summary: "Pickup from the Pune shop is explicitly requested.",
      status: "confirmed",
      exactQuote: "Oh we definitely need pickup orders from our Pune shop.",
      sourceMessageId: "m4",
      speakerRole: "client",
    },
    {
      id: "e2",
      topic: "Logo provided by client",
      summary: "Client has a logo ready and will share the PDF.",
      status: "confirmed",
      exactQuote: "Our logo is ready, I'll send the PDF.",
      sourceMessageId: "m7",
      speakerRole: "client",
    },
    {
      id: "e3",
      topic: "Online payment checkout",
      summary:
        "Builder suggested Razorpay checkout, but the client never confirmed online payment.",
      status: "unclear",
      exactQuote:
        "I can add a full online checkout with Razorpay and delivery tracking too.",
      sourceMessageId: "m3",
      speakerRole: "builder",
    },
    {
      id: "e4",
      topic: "Delivery coverage & fees",
      summary: "Client is undecided on whether home delivery is in v1.",
      status: "missing",
      exactQuote: "Not sure about delivery yet.",
      sourceMessageId: "m4",
      speakerRole: "client",
    },
    {
      id: "e5",
      topic: "Domain, hosting & copy ownership",
      summary:
        "No one confirmed who buys the domain or approves final menu photos and copy.",
      status: "silent_assumption",
    },
  ],
  plans: [
    {
      id: "plan-a",
      name: "Showcase + Inquiry Form",
      summary: "Fastest path before the weekend pop-up.",
      effortLabel: "fastest",
      keyDecisions: [
        "Menu, photos, map, and pickup hours",
        "Custom cake inquiry form to WhatsApp/email",
        "No online payment in v1",
      ],
    },
    {
      id: "plan-b",
      name: "Pickup Ordering Site",
      summary: "Balanced v1 with structured pickup requests.",
      effortLabel: "standard",
      keyDecisions: [
        "Menu catalog with editable prices",
        "Pickup time-slot order request",
        "Pay at shop on pickup",
      ],
    },
    {
      id: "plan-c",
      name: "Full E-commerce Store",
      summary: "Online payments and delivery tracking from day one.",
      effortLabel: "adds_time_cost",
      keyDecisions: [
        "Razorpay checkout + order receipts",
        "Delivery zone rules and fee logic",
        "Admin dashboard for stock and pricing",
      ],
    },
  ],
  questions: [
    {
      id: "q1",
      prompt: "How should customers place cake orders in v1?",
      whyItMatters: "Decides whether we build a form, pickup cart, or full checkout.",
      relatedQuote: "maybe a way to order custom birthday cakes",
      rank: 1,
      options: [
        {
          id: "q1-a",
          label: "Inquiry form (WhatsApp/email)",
          description: "Quick request sent to your phone",
          effortLabel: "fastest",
          preselected: false,
        },
        {
          id: "q1-b",
          label: "Pickup order request",
          description: "Customers choose item and pickup slot",
          effortLabel: "standard",
          preselected: true,
        },
        {
          id: "q1-c",
          label: "Online payment checkout",
          description: "Cards/UPI paid directly on the site",
          effortLabel: "adds_time_cost",
          preselected: false,
        },
      ],
    },
    {
      id: "q2",
      prompt: "Is home delivery needed at launch?",
      whyItMatters: "Delivery adds address validation, zones, and fee handling.",
      relatedQuote: "Not sure about delivery yet.",
      rank: 2,
      options: [
        {
          id: "q2-a",
          label: "Shop pickup only in v1",
          description: "Add delivery in a later version",
          effortLabel: "fastest",
          preselected: true,
        },
        {
          id: "q2-b",
          label: "Local delivery zones",
          description: "Fixed pin-code list with flat fee",
          effortLabel: "adds_time_cost",
          preselected: false,
        },
      ],
    },
    {
      id: "q3",
      prompt: "Who provides photos, menu text, and the domain?",
      whyItMatters: "Shared assumption across all three plans.",
      rank: 3,
      options: [
        {
          id: "q3-a",
          label: "Client sends final files",
          description: "Photos, text, and domain login ready before build",
          effortLabel: "standard",
          preselected: true,
        },
        {
          id: "q3-b",
          label: "Builder writes draft copy",
          description: "Includes one review round before launch",
          effortLabel: "adds_time_cost",
          preselected: false,
        },
      ],
    },
  ],
};

/**
 * Simple deterministic client-side vague-word detector for the demo preview.
 * Full server-side cleaning & evidence verification lives in Issue 2.
 */
const VAGUE_TERMS = [
  "modern",
  "simple",
  "clean",
  "soon",
  "quickly",
  "nice",
  "easily",
  "fast",
  "minimal",
  "premium",
  "asap",
];

export function detectVagueWordsInText(text: string): string[] {
  const lower = text.toLowerCase();
  return VAGUE_TERMS.filter((term) => {
    const regex = new RegExp(`\\b${term}\\b`, "i");
    return regex.test(lower);
  });
}

export function extractLinesPreview(text: string): {
  lineCount: number;
  speakerCount: number;
  hasTimestamps: boolean;
} {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const hasTimestamps = /\[\d{1,2}\/\d{1,2}\/\d{2,4}|\b\d{1,2}:\d{2}\s?(AM|PM)\b/i.test(
    text
  );
  const speakers = new Set<string>();
  for (const line of lines) {
    const match = line.match(/^(?:\[[^\]]+\]\s*)?([A-Za-z][A-Za-z\s()_-]{1,28}):/);
    if (match?.[1]) {
      speakers.add(match[1].trim());
    }
  }
  return {
    lineCount: lines.length,
    speakerCount: speakers.size,
    hasTimestamps,
  };
}
