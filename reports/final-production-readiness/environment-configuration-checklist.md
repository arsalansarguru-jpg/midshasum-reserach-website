# Environment Configuration Checklist — MidShaSum Research

Derived directly from `app/api/contact/route.ts` and `app/contact/page.tsx`. No secrets are exposed in this document.

## Required Environment Variables

| Variable Name | Source Reference | Purpose | Preview Status | Production Requirement |
|---|---|---|---|---|
| `RESEND_API_KEY` | `app/api/contact/route.ts:192`, `app/contact/page.tsx:15` | Authenticates Resend SDK (`new Resend(apiKey)`) to send enquiry emails | Not configured (form disabled) | **BLOCKER** — Required to enable `/contact` |
| `CONTACT_TO_EMAIL` | `app/api/contact/route.ts:193`, `app/contact/page.tsx:15` | Destination mailbox receiving institutional enquiries (`to: recipient`); validated against `emailPattern` | Not configured | **BLOCKER** — Required; must be a valid email address |
| `CONTACT_FROM_EMAIL` | `app/api/contact/route.ts:194`, `app/contact/page.tsx:15` | Verified Resend sender address (`from: sender`); validated against `emailPattern` | Not configured | **BLOCKER** — Must use a domain verified in Resend (SPF/DKIM) |
| `UPSTASH_REDIS_REST_URL` | `app/api/contact/route.ts:77`, `app/contact/page.tsx:16` | Upstash Redis REST endpoint for distributed rate limiting (`Ratelimit.slidingWindow(5, "15 m")`) | Not configured | **BLOCKER** — Required in `NODE_ENV=production` |
| `UPSTASH_REDIS_REST_TOKEN` | `app/api/contact/route.ts:78`, `app/contact/page.tsx:16` | Upstash Redis REST bearer token | Not configured | **BLOCKER** — Required in `NODE_ENV=production` |

## Deployment Checklist

### Preview Environment (`midshasum-research-preview`)
- [x] **PASS** — `NODE_ENV=production` fails closed gracefully when Upstash/Resend env vars are absent (`deliveryConfigured = false`, form disabled with clear notice).
- [ ] **WARNING / OPTIONAL** — Configure dedicated test/sandbox `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` on Preview if end-to-end contact testing on preview is desired before promoting to Production.

### Production Environment (`main`)
- [ ] **BLOCKER** — Verify sender domain in Resend (SPF, DKIM, DMARC) matching `CONTACT_FROM_EMAIL`.
- [ ] **BLOCKER** — Provision production Upstash Redis database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- [ ] **BLOCKER** — Set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL` in Vercel Production environment variables (without modifying from local CLI).
- [ ] **PASS** — Confirm no Supabase env vars or integrations exist in the codebase (`0` references found).
