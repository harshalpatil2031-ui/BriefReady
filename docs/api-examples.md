# Person 2 API examples

All routes are Next.js server routes. Use the tokens returned on creation as capability credentials: send `x-brief-token: <token>` or a `token` query parameter. Keep the builder token private. Share only the client token with the client. The service role key and Gemini key stay server-side.

## Create and analyze

`POST /api/briefs`

```json
{
  "projectTitle": "Crumb & Hearth Bakery Website",
  "rawText": "[12/30/26, 10:14 AM] Ananya (Client): We need pickup orders from our Pune shop.",
  "inputMode": "chat",
  "aiNoticeAccepted": true,
  "useDemoMode": false
}
```

Returns the `CreateBriefResponseSchema` payload plus `builderToken`, `clientToken`, and `latencyMs`. `mode` is `live` when Gemini is configured and successful; otherwise it is explicitly `demo`.

Demo analysis does not require a Gemini key, but this route still saves the brief in Supabase. If Supabase is not configured, the route returns `503`; use the browser-only sample preview for a no-database walkthrough.

## Read, review, and share

- `GET /api/briefs/:id?role=builder&token=...` returns the private builder record.
- `GET /api/briefs/:id?role=client&token=...` returns the client view without the raw pasted chat.
- `PUT /api/briefs/:id/review` with the builder token saves reviewed questions, plans and evidence. Confirmed evidence is rechecked against a client message.
- `POST /api/briefs/:id/share` with the builder token returns separate builder and client URLs.
- `PUT /api/briefs/:id/answers` with the client token accepts `{ "answers": [{ "questionId": "q1", "selectedOptionId": "q1-a", "decideLater": false }] }`.
- `POST /api/briefs/:id/approve` with the client token accepts `{ "typedName": "Ananya", "explicitApproval": true }`. Missing explicit approval is rejected.
- `DELETE /api/briefs/:id` with the builder token removes the brief and cascades versions, evidence, choices, and both links.

## Change versions and exports

- `POST /api/briefs/:id/versions` with the builder token accepts `{ "requestedChanges": ["Add online payment checkout"], "removeItems": [], "timeCostNote": "Adds payment integration and testing." }`. It creates a pending v2 snapshot and leaves approved v1 unchanged.
- `GET /api/briefs/:id/versions?token=...` returns saved snapshots.
- `GET /api/briefs/:id/versions/:versionId/export?format=markdown&token=...` downloads Markdown. Use `format=whatsapp` for chat-ready text.

## Example response shape

```json
{
  "briefId": "generated-id",
  "projectTitle": "Crumb & Hearth Bakery Website",
  "mode": "demo",
  "createdAt": "2027-01-01T00:00:00.000Z",
  "messages": [{ "id": "m1", "speaker": "Ananya", "role": "client", "text": "We need pickup orders from our Pune shop." }],
  "vagueWords": [],
  "evidence": [{ "id": "e1", "topic": "Pickup", "summary": "Client stated this directly.", "status": "confirmed", "exactQuote": "We need pickup orders from our Pune shop.", "sourceMessageId": "m1", "speakerRole": "client" }],
  "plans": [],
  "questions": []
}
```
