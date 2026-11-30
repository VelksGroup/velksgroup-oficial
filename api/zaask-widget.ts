import type { IncomingMessage, ServerResponse } from 'node:http';
import { zaaskWidgetUrl } from '../src/rebranding/zaaskWidget';

export default async function zaaskWidget(request: IncomingMessage, response: ServerResponse) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  try {
    // Fetch only the official image. Forward neither visitor headers nor upstream cookies.
    const upstream = await fetch(zaaskWidgetUrl, {
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (!upstream.ok || upstream.headers.get('content-type')?.split(';')[0] !== 'image/svg+xml') {
      throw new Error('Zaask widget response is not an SVG image');
    }
    const image = Buffer.from(await upstream.arrayBuffer());
    response.writeHead(200, {
      'Content-Type': 'image/svg+xml',
      'Content-Length': image.byteLength,
      'Cache-Control': 'public, max-age=300',
      'Vercel-CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      'Content-Security-Policy': "sandbox; default-src 'none'; style-src 'unsafe-inline'",
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    }).end(request.method === 'HEAD' ? undefined : image);
  } catch {
    response.writeHead(502, { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }).end();
  }
}
