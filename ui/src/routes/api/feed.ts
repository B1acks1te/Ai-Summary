import { createFileRoute } from '@tanstack/react-router';

// Read-only pass-through of main-services' /feed: the raw MetService alerts
// and outlooks this tool has scraped (no AI-generated text). Lets other
// internal tools read them without scraping this page. Short timeout, never
// cached by the browser or Cloudflare.
export const Route = createFileRoute('/api/feed')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const resp = await fetch(`${process.env.MAIN_SERVICES_URL}/feed`, {
            signal: AbortSignal.timeout(8000),
          });
          const body = await resp.json();
          return Response.json(body, {
            status: resp.ok ? 200 : 502,
            headers: { 'Cache-Control': 'no-store' },
          });
        } catch {
          return Response.json(
            { ok: false, error: 'feed unavailable' },
            { status: 503, headers: { 'Cache-Control': 'no-store' } },
          );
        }
      },
    },
  },
});
