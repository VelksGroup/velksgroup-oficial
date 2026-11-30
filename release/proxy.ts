import { localeRedirect } from '../src/rebranding/localeRedirect.ts';

export default function proxy(request: Request) {
  return localeRedirect(request, true) ?? new Response(null, { headers: { 'x-middleware-next': '1' } });
}
