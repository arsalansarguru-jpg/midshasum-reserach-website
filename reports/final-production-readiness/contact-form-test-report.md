# Contact Form & API Test Report — MidShaSum Research

**Endpoint:** `POST /api/contact` (`app/api/contact/route.ts`)
**UI:** `/contact` (`app/contact/page.tsx`, `components/contact-form.tsx`)

## Safe Test Matrix

| # | Test Scenario | Execution Target | Observed Result | Classification |
|---|---|---|---|---|
| 1 | Empty form submission (`{ name: "", email: "", category: "", message: "" }`) | Local prod server + Preview UI validation | UI blocks submit via `required`; API returns `400` (`"Enter a valid name."`) | **PASS** |
| 2 | Invalid email (`"bad-email"`) | Local prod server + Preview UI validation | UI `checkValidity() === false`; API returns `400` (`"Enter a valid email address."`) | **PASS** |
| 3 | Message below minimum length (`"Too short"`, `< 20` chars) | Local prod server + Preview UI (`minLength: 20`) | API returns `400` (`"Message must be between 20 and 5000 characters."`) | **PASS** |
| 4 | Valid enquiry (without production Redis/Resend configured) | Local prod server (`NODE_ENV=production`) & Preview `/contact` | Preview UI disables submit & displays unconfigured notice; API fails closed with `503` (`"The enquiry service is not configured for production."`) | **PASS** |
| 5 | Successful email delivery (`200`) | Live Resend service | Requires live `RESEND_API_KEY`, verified `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL` (not configured on preview) | **NOT TESTED** |
| 6 | Rate-limit rejection (`429` + `Retry-After`) | Live Upstash Redis (`5 req / 15 m`) | Code verified (`app/api/contact/route.ts:79-92, 186-190`), but live Upstash credentials are not configured on preview | **NOT TESTED** |
| 7 | Email delivery failure (`502`) | Live Resend provider error | Code verified (`app/api/contact/route.ts:212-227`), not triggered live without Resend credentials | **NOT TESTED** |
| 8 | Redis unavailable (`503`) | Live Upstash outage | Code verified (`app/api/contact/route.ts:177-182`), not triggered live without Upstash credentials | **NOT TESTED** |
| 9 | Duplicate submissions | Same payload submitted twice | Client disables button while `status === "sending"` and resets form on success; no server-side idempotency key exists beyond the 5/15m rate limit | **WARNING / NOT TESTED** |

### Additional Security Tests Verified (`POST /api/contact`)
- **Honeypot (`website` populated):** `400` (`"Unable to submit enquiry."`) — **PASS**
- **Cross-origin `Origin` header (`https://evil.example`):** `403` (`"Cross-origin requests are not accepted."`) — **PASS**
- **Non-JSON `Content-Type` (`text/plain`):** `415` (`"Send the enquiry as JSON."`) — **PASS**
