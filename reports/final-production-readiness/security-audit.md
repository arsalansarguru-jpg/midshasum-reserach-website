# Security Audit — MidShaSum Research

**Target:** `feat/spatial-engineered-rebuild` (`c23a2e2`) & `https://midshasum-research-preview.vercel.app/`

## 1. Security Headers & Content Security Policy (`next.config.ts`)
Observed live HTTP response headers on `https://midshasum-research-preview.vercel.app/`:

| Control | Value / Behaviour | Classification |
|---|---|---|
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` | **PASS** (Note: `'unsafe-inline'` in `script-src` is standard for Next.js App Router hydration unless nonce middleware is added — **WARNING**) |
| `X-Content-Type-Options` | `nosniff` | **PASS** |
| `X-Frame-Options` | `DENY` | **PASS** |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | **PASS** |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` | **PASS** |
| `X-Powered-By` | Removed (`poweredByHeader: false`) | **PASS** |
| Vercel Preview Toolbar CSP Block | `https://vercel.live/_next-live/feedback/feedback.js` blocked by CSP on preview | **WARNING** (Expected; CSP intentionally not weakened) |

## 2. Contact API Security (`app/api/contact/route.ts`)
- **Content-Type & Payload Size Enforcement:** Requires `application/json` (`415` otherwise) and caps streaming body reads at `MAX_BODY_BYTES = 12_000` (`400` on invalid/oversized JSON). — **PASS**
- **Origin Check:** Rejects mismatched `Origin` headers with `403`. — **PASS**
- **Input Validation & Sanitization:** Enforces `name` (`2..100` chars, strips control chars), `email` (`<=254` chars, regex), `category` (allowlist `Set` of 6 institutional categories), and `message` (`20..5000` chars, control chars blocked). — **PASS**
- **Bot / Spam Protection:** Hidden `website` honeypot field returns `400` if populated; sliding-window rate limit (`5` requests per `15 m`) keyed on `SHA-256(ip)`. — **PASS**
- **Fail-Closed Production Guard:** Requires `x-real-ip` or `x-forwarded-for` in production (`503` if missing) and returns `503` if Upstash Redis env vars are missing in `NODE_ENV=production`. — **PASS**
- **Error Logging & Secret Hygiene:** Logs only `errorName` or `providerError` (`error?.name`), never raw API keys, tokens, or PII in error responses; `Cache-Control: no-store` set on all API responses. — **PASS**
- **Duplicate Submission Guard:** No server-side idempotency/deduplication cache exists beyond the 5-per-15m rate limit. — **WARNING**

## 3. Dependencies & External Services
- **`npm audit --omit=dev`:** `found 0 vulnerabilities`. — **PASS**
- **Supabase:** No Supabase client, keys, or integration code present in the repository. — **PASS**
- **Publicly Exposed Config:** Only public metadata/canonical URLs (`https://midshasumresearch.com`) and `NEXT_PUBLIC_*` (none) are exposed; all secrets are server-only in `app/api/contact/route.ts` and `app/contact/page.tsx`. — **PASS**
