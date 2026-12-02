// The Worker Cloudflare runs: the OpenNext build of the site, plus two things Vercel did for it:
//  - the visitor's city and region as request headers (the site's visit log and leads read them);
//  - the daily email run (the backup for Supabase pg_cron that vercel.json's cron used to provide).
// @ts-ignore built by `opennextjs-cloudflare build`
import site from './.open-next/worker.js'

type Ctx = { waitUntil(p: Promise<unknown>): void }
type Env = { CRON_SECRET?: string; WORKER_SELF_REFERENCE: { fetch: typeof fetch } }
type Geo = { city?: string; region?: string }
const next = site as { fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> }

export default {
  fetch(request: Request, env: Env, ctx: Ctx) {
    // Always overwritten from Cloudflare's own lookup, so a visitor can't send their own
    const geo = ((request as unknown as { cf?: Geo }).cf || {}) as Geo
    const headers = new Headers(request.headers)
    headers.delete('cf-ipcity')
    headers.delete('cf-region')
    if (geo.city) headers.set('cf-ipcity', encodeURIComponent(geo.city))
    if (geo.region) headers.set('cf-region', encodeURIComponent(geo.region))
    return next.fetch(new Request(request, { headers }), env, ctx)
  },
  async scheduled(_event: unknown, env: Env, ctx: Ctx) {
    if (!env.CRON_SECRET) return
    ctx.waitUntil(
      env.WORKER_SELF_REFERENCE.fetch('https://sabi-consults.internal/api/email/worker', {
        headers: { authorization: `Bearer ${env.CRON_SECRET}`, 'x-worker-source': 'cloudflare-cron' },
      }),
    )
  },
}
