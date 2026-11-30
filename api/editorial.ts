import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { createEditorialHandler } from '../server/editorial/handler.ts';
import { remoteSettings, remoteStore } from '../server/editorial/remote.ts';
import { previewSeedStore } from '../server/editorial/store.ts';
import type { Shells } from '../server/editorial/document.ts';

let handler:ReturnType<typeof createEditorialHandler> | undefined;
export default async function editorial(request:IncomingMessage,response:ServerResponse) {
  try {
    if (!handler) {
      const remote = remoteSettings();
      const origin = 'https://' + process.env.VERCEL_URL;
      if (process.env.VERCEL_ENV!=='preview' || !/^https:\/\/velksgroup-rebranding-preview-[a-z0-9-]+-velksgroups-projects\.vercel\.app$/.test(origin)) {
        response.writeHead(404,{'X-Robots-Tag':'noindex, nofollow'}).end(); return;
      }
      const shells = JSON.parse(readFileSync(join(process.cwd(),'server/editorial/shells-preview.json'),'utf8')) as Shells;
      handler = createEditorialHandler({shells,origin,store:remote?remoteStore(remote):previewSeedStore,remote});
    }
    await handler(request,response);
  } catch {
    response.writeHead(503,{'X-Robots-Tag':'noindex, nofollow','Cache-Control':'private, no-store'}).end('Editorial service unavailable');
  }
}
