/** A client link identifies one saved brief and its client view. */
export function clientBriefPath(briefId: string, clientToken: string): string {
  return `/c/${encodeURIComponent(clientToken)}?id=${encodeURIComponent(briefId)}`;
}
