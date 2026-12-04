// Parses a Server-Sent Events buffer. Returns the complete events plus the unfinished remainder.
export function parseSSE(buffer) {
  const events = [];
  let rest = buffer;
  let idx;
  while ((idx = rest.indexOf("\n\n")) !== -1) {
    const raw = rest.slice(0, idx);
    rest = rest.slice(idx + 2);
    const line = raw.split("\n").find((l) => l.startsWith("data: "));
    if (!line) continue;
    try {
      events.push(JSON.parse(line.slice(6)));
    } catch {
      /* ignore malformed event */
    }
  }
  return { events, rest };
}
