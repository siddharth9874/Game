import type { ShareApiRequest, ShareApiResponse } from './share';

interface LogoApiRequest extends ShareApiRequest {
  query?: Record<string, string | string[] | undefined>;
}

interface LogoApiResponse extends ShareApiResponse {
  send?(body: Buffer): void;
}

const DOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export default async function handler(req: LogoApiRequest, res: LogoApiResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const rawDomain = Array.isArray(req.query?.domain) ? req.query?.domain[0] : req.query?.domain;
  const domain = typeof rawDomain === 'string' ? rawDomain.trim().toLowerCase() : '';

  if (!domain || domain.length > 120 || !DOMAIN_PATTERN.test(domain)) {
    res.status(400).json({ error: 'Invalid domain.' });
    return;
  }

  const candidateUrls = [
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
    `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`,
  ];

  for (const upstreamUrl of candidateUrls) {
    try {
      const upstream = await fetch(upstreamUrl, { signal: AbortSignal.timeout(4000) });
      if (!upstream.ok) continue;

      const contentType = upstream.headers.get('content-type') || 'image/png';
      if (!contentType.startsWith('image/')) continue;

      const arrayBuffer = await upstream.arrayBuffer();
      if (arrayBuffer.byteLength < 64) continue;

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200);
      if (typeof res.send === 'function') {
        res.send(Buffer.from(arrayBuffer));
      } else {
        res.json({ ok: true });
      }
      return;
    } catch {
      // Try next fallback URL
    }
  }

  res.status(404).json({ error: 'Logo not found.' });
}
