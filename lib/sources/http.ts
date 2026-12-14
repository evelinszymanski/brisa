/** fetch with a timeout and a generic identification (no personal data). */
export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export const USER_AGENT = "Brisa/0.1 (projeto educacional sem fins lucrativos)";

export async function fetchJson(
  url: string,
  init: RequestInit = {},
  fetchImpl: FetchLike = fetch,
  timeoutMs = 15_000,
): Promise<unknown> {
  const res = await fetchImpl(url, {
    ...init,
    headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...init.headers },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new SourceError(`HTTP ${res.status} em ${new URL(url).host}`);
  return res.json();
}

/** External source error: the UI shows "unavailable", never an invented value. */
export class SourceError extends Error {
  override name = "SourceError";
}
