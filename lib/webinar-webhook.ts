export function webhookDestinations(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export type WebhookForwardResult = {
  ok: boolean;
  accepted: number;
  failed: number;
};

type ForwardOptions = {
  webhookUrl: string | undefined;
  secret: string | undefined;
  fetchImpl?: typeof fetch;
  log?: (entry: { webinar: string; host: string; status: number | "error" }) => void;
  timeoutMs?: number;
};

function hostOf(raw: string): string {
  try {
    return new URL(raw).host;
  } catch {
    return "invalid-url";
  }
}

async function destinationAccepted(response: Response): Promise<boolean> {
  if (!response.ok) return false;
  const text = await response.text();
  if (!text.trim()) return true;
  const type = response.headers.get("content-type") || "";
  const looksJson = type.includes("json") || text.trim().startsWith("{");
  if (!looksJson) return true;
  try {
    const json = JSON.parse(text) as { ok?: unknown };
    if (json && typeof json === "object" && "ok" in json) return json.ok === true;
    return true;
  } catch {
    return false;
  }
}

/**
 * POST the registration JSON to every URL in WEBINAR_WEBHOOK_URL.
 * Apps Script web apps cannot read custom headers, so a shared secret is sent
 * as ?key= and as a JSON `key` field. Header-capable destinations also get
 * X-Webhook-Secret. The webhook URL is never hard-coded.
 */
export async function forwardWebinarRegistration(
  payload: Record<string, string>,
  options: ForwardOptions,
): Promise<WebhookForwardResult> {
  const urls = webhookDestinations(options.webhookUrl);
  if (urls.length === 0) return { ok: false, accepted: 0, failed: 0 };

  const fetchImpl = options.fetchImpl ?? fetch;
  const secret = options.secret?.trim() || "";
  const timeoutMs = options.timeoutMs ?? 8000;
  const webinar = payload.webinar || "";
  const log =
    options.log ??
    ((entry) => {
      console.error("webinar webhook failed", entry);
    });

  const results = await Promise.all(
    urls.map(async (raw) => {
      let target: URL;
      try {
        target = new URL(raw);
      } catch {
        log({ webinar, host: "invalid-url", status: "error" });
        return false;
      }
      if (secret) target.searchParams.set("key", secret);
      const body = secret ? { ...payload, key: secret } : payload;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (secret) headers["X-Webhook-Secret"] = secret;
      try {
        const response = await fetchImpl(target.toString(), {
          method: "POST",
          headers,
          body: JSON.stringify(body),
          redirect: "follow",
          cache: "no-store",
          signal: AbortSignal.timeout(timeoutMs),
        });
        const accepted = await destinationAccepted(response);
        if (!accepted) log({ webinar, host: hostOf(raw), status: response.status });
        return accepted;
      } catch {
        log({ webinar, host: hostOf(raw), status: "error" });
        return false;
      }
    }),
  );

  const accepted = results.filter(Boolean).length;
  return { ok: accepted > 0, accepted, failed: results.length - accepted };
}
