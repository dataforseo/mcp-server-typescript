import { getClientHeaders } from "./client-headers.js";

export function sanitizeUserAgent(value: unknown): string | undefined {
  const raw = Array.isArray(value)
    ? value.find((item) => typeof item === "string")
    : value;
  if (typeof raw !== "string") {
    return undefined;
  }

  const sanitized = raw.replace(/[\r\n]+/g, " ").trim();
  return sanitized.length > 0 ? sanitized : undefined;
}

/** Client product tokens first, then the DataForSEO MCP product token. */
export function combineUserAgents(
  clientUserAgent: string | undefined,
  productUserAgent: string
): string {
  const client = sanitizeUserAgent(clientUserAgent);
  if (!client) {
    return productUserAgent;
  }

  const tokens = client.split(/[ \t]+/);
  if (tokens.includes(productUserAgent)) {
    return client;
  }

  return `${client} ${productUserAgent}`;
}

export function resolveOutboundUserAgent(productUserAgent: string): string {
  const clientHeaders = getClientHeaders();
  const clientUserAgent = clientHeaders?.["user-agent"];
  return combineUserAgents(clientUserAgent, productUserAgent);
}
