# Generic Sidebar SSO — Security Guide

**Version:** 2.2.3
**Last Updated:** 2026-12-03
**Audience:** Security Officers, Platform Administrators, Developers

---

## Table of Contents
1. [Overview](#overview)
2. [Security Architecture](#security-architecture)
3. [Token Lifecycle](#token-lifecycle)
4. [Credential Storage](#credential-storage)
5. [HIPAA Compliance](#hipaa-compliance)
6. [GCC/GCCH Considerations](#gcccch-considerations)
7. [Incident Response](#incident-response)

---

## Overview

Generic Sidebar SSO implements OAuth 2.0 PKCE (Proof Key for Code Exchange) with zero-hardcoding principles. This guide covers:

- **How tokens flow** through the system
- **Where secrets are stored** and how they're protected
- **Compliance requirements** for regulated industries
- **Regional considerations** for GCC/GCCH
- **Incident response** procedures

### Key Security Principles

✅ **Zero Hardcoding:** No Client IDs, Tenant IDs, or Token Endpoints in code  
✅ **Dataverse-Driven:** Runtime configuration is stored in Dataverse, not source code
✅ **PKCE Flow:** Proof Key for Code Exchange prevents token interception  
✅ **Session Scoped:** Tokens cached in sessionStorage, cleared on browser close  
✅ **Restricted Token Exchange:** Token endpoints must use HTTPS, an approved Copilot Studio host, and the Direct Line token path
✅ **No Token Logging:** Tokens never written to console or logs  

### Runtime Validation Notes

- The launcher keeps runtime token data in a short-lived, one-time in-memory handoff.
- The canvas URL receives only a cryptographically random handoff ID and removes it after consumption.
- End-to-end SSO verification must be performed in hosted Dynamics runtime, not `file://` preview.
- The runtime binds `systemuser.azureactivedirectoryobjectid` to MSAL
  `account.localAccountId` plus `tenantId` for both cached and returned accounts.
  Unreadable/ambiguous/mismatched identity fails closed; email is not a binding.
- The registered redirect must exactly equal the HTTPS environment origin plus
  `/WebResources/sidebar_sso_canvas`. The legacy alias and `.html` suffix are
  not redirects for this inventory; no fallback to the current page is allowed.
- The Entra bearer is confined to the authorized exchange header. No
  `tokens/response` activity is emitted and OAuth cards/messages are not hidden.
  Any agent requiring another token-exchange protocol needs a separate reviewed
  contract; local rendering does not prove authenticated bot acceptance.
- Silent/library/initialization/popup/exchange/readiness waits are bounded.
  Picker generation and iframe-source/origin/handoff checks reject stale work;
  canvas disposal aborts exchange and closes its Direct Line connection.

---

## Security Architecture

### Component Responsibilities

```
┌─────────────────────────────────────────────────────────────────┐
│ BROWSER (User's Machine)                                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  [sidebar_sidebar.js]                                           │
│  ├─ Reads SSO config from Dataverse                             │
│  ├─ Detects SSO enabled flag                                    │
│  └─ Routes to SSO canvas or standard canvas                     │
│                                                                   │
│  [sidebar_sso_bootstrap.js] - MSAL 2.38.3                       │
│  ├─ Initializes PublicClientApplication (PKCE)                 │
│  ├─ Attempts silent SSO (browser cache)                         │
│  ├─ Falls back to popup on first sign-in                        │
│  ├─ Returns accessToken (60s expiry buffer)                     │
│  └─ NO SECRETS HARDCODED                                        │
│                                                                   │
│  [sidebar_sso_setup.js]                                         │
│  ├─ Fetches config from Dataverse                               │
│  ├─ Validates required fields                                   │
│  ├─ Calls bootstrap.acquireToken()                              │
│  └─ Stores token in a one-time in-memory handoff                │
│                                                                   │
│  [sidebar_sso_canvas.html]                                      │
│  ├─ Claims token once from the same-origin parent broker        │
│  ├─ Exchanges for Direct Line token (Copilot Studio)            │
│  ├─ Rejects missing, expired, or replayed handoff IDs           │
│  ├─ Renders Web Chat without forwarding the Entra bearer        │
│  └─ Keeps Direct Line token in its in-memory client              │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
        ↓                                  ↓
┌──────────────────────────┐   ┌──────────────────────────┐
│ DATAVERSE (Tenant)       │   │ COPILOT STUDIO (Tenant)  │
├──────────────────────────┤   ├──────────────────────────┤
│ sidebar_genericsidebar   │   │ Agent + Direct Line      │
│ ├─ Client ID             │   │ ├─ Token Endpoint        │
│ ├─ Tenant ID             │   │ ├─ Session Token         │
│ ├─ API Scope             │   │ └─ Conversation State    │
│ ├─ Token Endpoint        │   │                          │
│ ├─ Redirect URI          │   │ Exchanges user tokens    │
│ └─ No browser secret     │   │ for Direct Line tokens   │
│                          │   │                          │
│ Access Control:          │   │ Access Control:          │
│ ├─ Dataverse RBAC        │   │ ├─ AAD Token Validation  │
│ ├─ D365 Org isolation    │   │ ├─ Agent Permissions     │
│ └─ Table-level security  │   │ └─ IP Restrictions (opt) │
└──────────────────────────┘   └──────────────────────────┘
```

### Security Boundaries

| Boundary | Protection | Responsibility |
|----------|-----------|-----------------|
| **Code→Dataverse** | HTTPS TLS 1.2+ | Azure infrastructure |
| **Browser→Copilot** | HTTPS TLS 1.2+ | Azure infrastructure |
| **Configuration Storage** | Dataverse RBAC + TLS | Tenant administrator |
| **Token Cache** | sessionStorage (not persistent) | Browser isolation |
| **Redirect Validation** | Exact environment-origin canonical URL, PKCE | Setup/validator + MSAL + Entra |
| **Account Binding** | Current Dynamics user's Entra object ID + tenant | Setup + MSAL response validation |

### Token Handoff

The launcher stores the Entra access token and token endpoint in memory for 30 seconds under a cryptographically random ID. The same-origin canvas claims and deletes that entry before exchanging the token. The opaque ID is removed from the visible URL after consumption. Missing, expired, malformed, and replayed IDs fail closed; bearer tokens and token endpoints are never placed in navigation URLs or browser storage by the handoff layer.

### Validation status

The local configuration validator checks supplied-value format and consistency only. It does not authenticate with Entra ID, read Dataverse, or call a Copilot Studio token endpoint. Hosted Dynamics validation is required before production SSO approval. See `ADMIN_VALIDATION_CHECKLIST.md`.

---

## Token Lifecycle

### Access Token (Entra → MSAL)

**Lifetime:** 60 minutes (default)  
**Buffer:** Sidebar checks 60 seconds before expiry → renews early  
**Storage:** sessionStorage (cleared on browser close)  
**Usage:** User identity, requested by app on behalf of user

```
User signs in (popup or silent)
    ↓
Entra issues accessToken (exp: 1 hour)
    ↓
Sidebar caches token in sessionStorage
    ↓
When token age > 1h - 60s (i.e., > 59 min old)
    ↓
Sidebar calls MSAL.acquireTokenSilent() again
    ↓
New token issued → cache updated
```

**Security:** Token never written to disk, never logged, cleared on session end.

### Direct Line Token (Copilot Studio → Canvas)

**Lifetime:** 30–60 minutes (Copilot-controlled)  
**Storage:** In-memory Direct Line client for the active page
**Usage:** Authorizes direct line WebSocket connection to Copilot agent

```
Canvas exchanges (accessToken, tokenEndpoint)
    ↓
GET to approved Copilot token endpoint with Bearer accessToken; redirects rejected
    ↓
Copilot validates accessToken via Entra
    ↓
Copilot issues Direct Line token (exp: 30–60 min)
    ↓
WebChat uses Direct Line token to connect to agent
```

**Security:** A Direct Line token is a bearer credential for its authorized bot/
conversation scope, not a browser-bound proof of user identity. Do not log or
expose it; trusted same-origin scripts and compromised clients can access it.

### Pinned browser dependencies and audit limits

| Asset | Versioned URL | Verified SHA-256 |
| --- | --- | --- |
| Web Chat 4.18.0 | `https://cdn.botframework.com/botframework-webchat/4.18.0/webchat.js` | `fdc0a6a1f7b4fafbee34f521a9bb884e0964761c3d592e9742b1fda82b1660e5` |
| MSAL Browser 2.38.3 | `https://cdn.jsdelivr.net/npm/@azure/msal-browser@2.38.3/lib/msal-browser.min.js` | `595c0a2dd235b9558f1947565bb9787ada65fc06274de64abc05230f376f54dd` |

SHA-384 SRI values are applied to the corresponding script elements. Bytes were
downloaded and hashed on 2026-12-02, not executed or vendored. This establishes
byte identity, not vulnerability clearance, licensing clearance or tenant CSP
approval. The newer npm Web Chat version is not substituted blindly: its
corresponding 4.19.2 Bot Framework CDN URL returned BlobNotFound.

### Verified development dependency remediation - 2026-12-02

The public GitHub advisory API supplied actionable evidence without enabling
Dependabot or changing identity/scopes:

| Existing dependency | Final pin | Verified finding addressed |
| --- | --- | --- |
| Vitest and coverage, both manifests | 4.1.12 | [GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9), plus mocker manual registration [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) and Windows bypass [GHSA-xp26-3454-mjgp](https://github.com/advisories/GHSA-xp26-3454-mjgp). The intermediate 4.1.11 fix is insufficient. |
| `adm-zip` | 0.6.1 | Duplicate entry interpretation, decompression bounds/DoS, extraction permission/symlink findings affecting 0.5.16; see IDs below. |

ZIP advisories excluded by the final pin: GHSA-p634-w6r4-rjp2,
GHSA-c6fg-446q-cg94, GHSA-8238-w5pm-2374, GHSA-rcw4-f5rp-g42v,
GHSA-j5f4-cc29-5x44, GHSA-7q85-xj36-vmfc, GHSA-vwc7-r8mq-g2x9 and
GHSA-xcpc-8h2w-3j85. Public affected-version queries returned no matches for
final Vitest/mocker/coverage/ZIP pins, resolved Vite 8.3.8 / Rolldown 1.2.19,
the other direct test dependencies, optional Power Apps SDK 1.2.12 and pinned
MSAL/Web Chat packages. These are scoped point-in-time queries, **not a complete
transitive or bundled-browser dependency audit**.

The same Vitest framework is retained; moving Core from unmaintained 3.x to
maintained 4.x is required for these fixes. Locks were generated with isolated
npm 11.6.4 after npm 10's optional-peer resolver crashed. Normal npm 10 clean
locked installs and the full preflight then passed; no force/legacy-peer flags,
global npm installation or npm configuration changes were used.

Full audit status remains **incomplete**: configured npm audit returns HTTP400;
the official registry attempt fails TLS negotiation; private Dependabot alert
enumeration is unavailable under existing repository configuration/scope.
No TLS, authentication or repository security setting was weakened. Successful
locked installs and scoped public queries are not a clean-audit certificate.
Existing administrator raw-HTML trust and shared native Core lifecycle findings
also remain release gates; these fixes are not blanket security clearance.

### Complete lock-inventory follow-through

A supported paginated public `GET /advisories?ecosystem=npm&type=reviewed&affects=...`
query was extended from direct dependencies to every distinct name/version in
both locks. This found actionable transitive issues beyond the first direct
package checks. Without overrides, forced peer resolution or downgrades:

- Core jsdom's `ws` moved from 8.21.3 to 8.23.0.
- ESLint moved within its existing major, 10.8.0 to 10.15.0, enabling its
  supported `@eslint/config-array` 0.23.6 / minimatch 11.0.9 chain.
- Brace expansion moved from 5.0.9 to 5.1.0; SSO jsdom's Undici from 8.10.0
  to 8.13.1, within the existing parent requirements.

The final **251 distinct locked package/version pairs** were re-queried in four
paginated batches. Remaining reviewed matches:

1. **CRITICAL, unresolved:** [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m),
   `cross-spawn` 7.0.6 under ESLint. Advisory requires 7.1.0; configured npm
   reports latest 7.0.6 and returns E404 for 7.1.0. The official npm registry
   verification route also fails transport/TLS. Subsequent authoritative
   [cross-spawn 7.1.2 release](https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.2)
   and [ESLint 10.16.0 release](https://github.com/eslint/eslint/releases/tag/v10.16.0)
   reads establish upstream source releases. ESLint 10.16.0 still declares
   `cross-spawn: ^7.0.6`; the existing 10.15.0 parent already supports patched
   7.1.2 within that range. However, the configured registry returns E404 for
   **both 7.1.2 and ESLint 10.16.0**, so no approved installable artifact and
   integrity has been verified. This supersedes the earlier completely unknown
   upstream release status, not the distribution gate. Ask the registry owner
   to make a vetted patched 7.x artifact available through the existing feed,
   then refresh the lock, clean-install, rerun Windows/Ubuntu tests and repeat
   the complete advisory inventory. Do not use the unrelated 8.x major,
   change feeds, disable TLS or install directly from Git as a bypass.
   Do not force a 6.x downgrade outside
   ESLint's supported range, vendor an unverified patch or suppress the finding.
   The inspected ESLint call sites are config inspection/environment reporting;
   the fixed repository `eslint .` command uses neither. This limits current
   exposure but is **not a waiver or clean-audit claim**. Approved maintained
   patch availability/distribution verification remains a release gate.
2. GHSA-fc5q-39xc-vjpf (picomatch) is **withdrawn**, confirmed by the upstream
   `withdrawn_at` field; not counted as an active vulnerability or blindly
   upgraded to make an advisory counter disappear.

No other reviewed matches were returned for that complete locked inventory.
This does not enumerate CDN-bundled dependencies, unpublished/unreviewed issues,
malware or tenant policy. The native/SSO and full-security-clearance gates remain.

The consolidated H112 integration repeated all **251** locked versions in four
fresh paginated batches with the same one active critical/one withdrawn result.
Neither lockfile changed: no supported approved distribution was available.
This is a development-tool dependency in ESLint's optional inspection/reporting
paths, absent from the Core/optional web-resource packages. Runtime exposure is
not inferred from a development advisory; neither is the release gate waived.

H009's 2026-12-03 approved-registry recheck still returns E404 for cross-spawn
7.1.2 and ESLint 10.16.0; latest remains 7.0.6 / 10.15.0. The later Contact
Center/demo-protection recheck again returns E404 for both patched versions.
No dependency, lockfile or archive changed, so the complete 251-version review
above remains the applicable locked-inventory result, not a fresh clean audit.
Read-only inspection proceeded independently. These development packages are
not part of either environment's web-resource archives.
The [protected operational baseline](docs/H009_OPERATIONAL_BASELINE.md) suspends
CRM9 deployment preparation; security clearance still requires approved
patched distribution and a complete post-change lock/advisory/test rerun.
No bypass or waiver was made. Existing unsandboxed raw-HTML C06 exposure is
also unresolved; a disruptive pre-demo sandbox/auth rewrite is not authorized.

Final pre-demo approved-feed checks again returned E404 for both patched
versions; neither lock changed. Existing package verifier now offers explicit
`-RequireCoreOnly` composition checks and always reports C06 isolation
unassessed/deployment unauthorized. Actual broad package fails at Incident;
matching source hashes are not security or deployment acceptance. The
[final presenter/custody/recovery card](docs/H009_PREDEMO_REHEARSAL.md) records
the post-demo raw-HTML versus trusted-context isolation decision and Microsoft's
trial backup exclusion. No native backup attempt, conversion or restore.

### Refresh Token (Entra, Silent SSO)

**Lifetime:** Up to 90 days (with activity)  
**Storage:** MSAL manages in sessionStorage  
**Usage:** Silently refresh accessToken without user interaction

```
First sign-in: User grants consent
    ↓
Entra issues accessToken + refreshToken + ID token
    ↓
MSAL caches all 3 in sessionStorage
    ↓
On next page load: MSAL calls ssoSilent()
    ↓
Uses refreshToken to get new accessToken (no user interaction)
    ↓
User signed in automatically
```

**Security:** Refresh tokens are single-use. If compromised, Entra validates and rotates. MSAL handles all refresh token logic internally.

---

## Credential Storage

### Runtime Configuration and Tokens

| Secret | Location | Protection | Rotation |
|--------|----------|-----------|----------|
| **Client ID** | Dataverse table `sidebar_auth_client_id` | Dataverse RBAC + TLS | Never (public) |
| **Tenant ID** | Dataverse table `sidebar_auth_tenant_id` | Dataverse RBAC + TLS | Never (public) |
| **API Scope** | Dataverse table `sidebar_auth_api_scope` | Dataverse RBAC + TLS | Quarterly (policy) |
| **Token Endpoint** | Dataverse table `sidebar_auth_token_endpoint` | Dataverse RBAC + TLS | On agent regeneration |
| **Redirect URI** | Dataverse table `sidebar_auth_redirect_uri` | Dataverse RBAC + TLS | On environment change |
| **Client Secret** | Not used by browser SSO | Do not store in browser-facing configuration | N/A |
| **Access Token (runtime)** | Browser sessionStorage | Browser isolation | Automatic (1h expiry) |
| **Refresh Token (runtime)** | Browser sessionStorage | Browser isolation | Automatic (90d expiry) |
| **Direct Line Token** | Active page memory | Browser isolation | On page close/reload |

### Best Practices for Secret Management

#### ✅ DO:

1. **Use environment variables for sensitive values:**
   ```powershell
   $clientId = [System.Environment]::GetEnvironmentVariable("SIDEBAR_CLIENT_ID")
   ```

2. **Keep browser SSO public-client only:**
    - Generic Sidebar uses MSAL authorization code flow with PKCE.
    - Do not add a client secret to Dataverse values read by browser web resources.
    - Store any service-to-service secret in a server-side secret store and never pass it to the browser.

3. **Rotate server-side secrets according to policy:**
    - Entra app → Certificates & secrets → Delete old secret → Create new.
    - Update the server-side secret store; never update a browser-facing configuration record.

4. **Audit access to sidebar config:**
   - Monitor Dataverse audit log for SSO field changes
   - Alert on Client ID or Token Endpoint modifications

5. **Use HTTPS everywhere:**
   - Redirect URI must be `https://` (not `http://`)
    - Token endpoints must use an approved Copilot Studio Commercial, GCC, or GCCH host and end with `/directline/token`
    - Token exchange requests reject HTTP redirects so bearer credentials cannot be forwarded

#### ❌ DON'T:

1. ❌ Hardcode Client IDs in code
2. ❌ Treat temporary query-string token handoff as a long-term security boundary
3. ❌ Log tokens to console or application logs
4. ❌ Store tokens in localStorage permanently
5. ❌ Use same Client ID across multiple environments
6. ❌ Share token endpoints in chat/email (they identify your agent)
7. ❌ Commit Dataverse configs to git

---

## HIPAA Compliance

If you're processing Protected Health Information (PHI), follow these controls:

### Encryption

✅ **In Transit:**
- HTTPS TLS 1.2+ for all API calls (enforced by Azure)
- Direct Line uses HTTPS + WebSocket Secure (WSS)

✅ **At Rest:**
- Dataverse stores secrets encrypted (via Field-level encryption)
- Enable Dataverse encryption key management in admin center

### Audit & Logging

✅ **Who accessed what:**
- Enable Dataverse audit on `sidebar_genericsidebar` table
- Log config changes (Client ID, Token Endpoint)
- Audit trail: Admin center → Dataverse → Audit

✅ **Token Usage:**
- Enable Copilot Studio conversation logging
- Archive conversations for compliance review
- Do NOT log user tokens themselves

### Data Isolation

✅ **Per-Organization:**
- Each D365 org has its own Dataverse instance
- SSO config isolated per org
- No cross-org token sharing

✅ **Per-User:**
- Each user gets own accessToken + refresh token
- Sidebar cannot access other users' tokens
- MSAL enforces browser isolation

### Consent & Privacy

✅ **First-Time Sign-In:**
- Popup shows Microsoft sign-in page
- User sees app name + scopes requested
- User grants/denies consent

✅ **Privacy:**
- Sidebar requests only delegated scopes for the configured custom API resource
- No access to health records, diagnoses, or medical data
- Copilot agent controls what data it reads

### Incident Response

If token compromise suspected:

1. **Engage the authorized identity/security owner:**
   - Browser SSO is a public client and has no client secret to rotate.
   - Rotate any actually compromised server-side credential under its approved
     runbook; never copy a replacement secret into browser-readable Dataverse.

2. **Revoke all sessions:**
   - Go to Entra app → Sessions (if available)
   - Sign out all users

3. **Review audit log:**
   - Dataverse audit → Check who accessed SSO config
   - Check token usage patterns (anomalies)

4. **Notify affected users:**
   - Security team to send security alert
   - Request password change

---

## GCC/GCCH Considerations

### Commercial Cloud
- **Entra Endpoint:** `https://login.microsoftonline.com`
- **Copilot Token Endpoint:** `https://...environment.api.powerplatform.microsoft.com/...`
- **Region:** `US (default)`

### GCC (Government Community Cloud)
- **Entra Endpoint:** `https://login.microsoftonline.com` (same public endpoint)
- **Copilot Token Endpoint:** `https://...environment.api.powerplatform.microsoft.us/...` (note `.us` suffix)
- **Region:** `US Government`
- **Isolation:** GCC isolated tenant (no commercial data)

### GCCH (GCC High)
- **Entra Endpoint:** `https://login-us.microsoftonline.us` (separate endpoint)
- **Copilot Token Endpoint:** `https://...environment.api.powerplatform.microsoft.us/...`
- **Region:** `US Government (High)`
- **Isolation:** Maximum isolation, highest sensitivity workloads
- **Requires:** Separate Entra instance, separate app registration

### Deployment Steps

**For GCC/GCCH:**

1. Create app registration **in your region-specific Entra instance**
2. Set authority to region-specific endpoint:
   ```javascript
   authority: "https://login-us.microsoftonline.us/<tenant-id>" // GCCH example
   ```
3. Copy token endpoint from region-specific Copilot Studio
4. Store all config in region-specific Dataverse

**Verify Region:**
- Check Dataverse org URL:
  - `.crm9.dynamics.com` → Commercial
  - `.crm9.dynamics.us` → GCC
  - `.crm.dyn365.cms` → GCCH

---

## Incident Response

### Token Compromise Checklist

**Immediate (0–5 minutes):**
- [ ] Engage the authorized identity owner for token/session containment
- [ ] Rotate only compromised server-side credentials; never store them in browser-readable fields
- [ ] Monitor for suspicious Copilot activity

**Short-term (5–30 minutes):**
- [ ] Check Dataverse audit log for unauthorized config changes
- [ ] Review Copilot conversation logs for unusual queries
- [ ] Gather evidence (timestamps, IP addresses, user accounts)

**Medium-term (1–24 hours):**
- [ ] Notify security team
- [ ] Conduct forensic review
- [ ] Document incident in security log

**Long-term (1–7 days):**
- [ ] Post-incident review meeting
- [ ] Update security policies if needed
- [ ] Communicate findings to stakeholders

### Suspicious Activity Indicators

⚠️ **Watch for:**
- Unexpected Client ID/Token Endpoint changes in Dataverse
- Unusual Copilot agent queries (e.g., data exfiltration attempts)
- Failed token exchanges (401 errors)
- Redirect URI changes
- API scope modifications without authorization

---

## Secrets Checklist

Before going to production:

- [ ] Client ID is UUID format (e.g., `3a669365-5420-...`)
- [ ] Tenant ID is UUID format (e.g., `a8037933-4d29-...`)
- [ ] API Scope starts with `api://` (e.g., `api://3a669365.../Test.Read`)
- [ ] Token Endpoint is HTTPS + contains `directline/token`
- [ ] Redirect URI matches your org URL exactly
- [ ] No client secret is exposed through browser-readable Dataverse configuration
- [ ] Dataverse audit enabled on SSO fields
- [ ] No secrets in source code (check git history)
- [ ] HIPAA compliance controls enabled (if applicable)
- [ ] Region-specific endpoints verified

---

## Support & Escalation

- **Security Issue:** Contact Microsoft Security Response Center (MSRC)
- **Token Problem:** Check browser console logs, validate config with validator tool
- **Entra Problem:** Contact Entra support via Azure portal
- **Copilot Problem:** Contact Copilot Studio support

---

**Version:** 2.0.1
**Last Updated:** 2026-08-05
**Next:** See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for error resolution
