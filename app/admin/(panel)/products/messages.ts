// Error codes the product actions put in the URL when they redirect back to a page.
const MESSAGES: Record<string, string> = {
  "slug-taken": "Another product already uses that URL slug. Pick a different slug.",
  "has-requests": "This product has customer requests, so it cannot be deleted. Untick the \"Live\" checkbox in its editor to hide it instead.",
};

export function errorMessage(code: string | undefined): string | undefined {
  return code ? MESSAGES[code] : undefined;
}
