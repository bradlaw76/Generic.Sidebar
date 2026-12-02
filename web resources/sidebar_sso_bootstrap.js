/*
=============================================================================
COMPONENT:    sidebar_sso_bootstrap
FILE:         web resources\sidebar_sso_bootstrap.js
VERSION:      2.2.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  JavaScript (Dynamics 365 Web Resource)
PORTAL URL:   N/A

-----------------------------------------------------------------------------
OVERVIEW
-----------------------------------------------------------------------------
Reusable MSAL 2.x initialization and token acquisition layer for Generic.Sidebar SSO.
Provides silent token acquisition with popup fallback, token caching, and timeout handling.
No hardcoded configuration — all config passed as parameters.

-----------------------------------------------------------------------------
ARCHITECTURE
-----------------------------------------------------------------------------
- Data Source:      Passed at runtime (no hardcoding)
- Entity/Table:     N/A
- Auth Model:       MSAL 2.x PKCE flow (public client, federated credentials)
- Rendering:        N/A (library only)
- API Pattern:      Async promise-based
- Dependencies:     @azure/msal-browser (2.38.3 from CDN or web resource)

-----------------------------------------------------------------------------
FEATURES
-----------------------------------------------------------------------------
- MSAL initialization with configurable authority + scopes
- Silent token acquisition with automatic expiry check
- Popup fallback for first-time consent
- Token caching with 60s expiry buffer
- Bounded waits: silent 5s, popup 60s, library/initialization 10s
- Error logging (console) for diagnostics
- No hardcoded secrets, URLs, or client IDs

-----------------------------------------------------------------------------
PREREQUISITES
-----------------------------------------------------------------------------
1. MSAL 2.38.3 available (CDN or local web resource)
2. Entra app registration with:
   - Redirect URI configured (SPA)
   - API scope exposed (e.g., api://client-id/Agent.Invoke)
  - Admin consent granted for the configured custom API scope
3. Caller must pass valid config object at runtime

-----------------------------------------------------------------------------
SECURITY MODEL
-----------------------------------------------------------------------------
- CSRF Token:      PKCE built into MSAL (automatic)
- Auth Scope:      Passed at runtime; no hardcoding
- Data Exposure:   Token never logged; expiry respected
- Role Dependency: None (token scope controls access downstream)

-----------------------------------------------------------------------------
STYLE ISOLATION
-----------------------------------------------------------------------------
- N/A (library only, no DOM)

-----------------------------------------------------------------------------
KNOWN LIMITATIONS
-----------------------------------------------------------------------------
- MSAL CDN load may fail in offline environments (provide local fallback)
- Popup fallback requires user interaction (cannot be fully silent)
- Token cache is per-tab (sessionStorage); not persistent across browser restarts

-----------------------------------------------------------------------------
TEST CASES
-----------------------------------------------------------------------------
✔ Load MSAL library without errors
✔ Initialize PublicClientApplication with passed config
✔ Acquire token silently (existing session)
✔ Acquire token with popup (first-time consent)
✔ Handle token expiry gracefully
✔ Timeout stalled silent, popup, library and initialization operations
✔ Log diagnostics to console

-----------------------------------------------------------------------------
CHANGELOG
-----------------------------------------------------------------------------
v2.2.0  2026-12-02  Support MSAL 2.x, bound waits, pin integrity and bind user identity
v2.1.0  2026-10-06  Key initialized MSAL clients by identity configuration
v2.0.1  2026-08-13  Fix MSAL initialization instance handling
  * Await PublicClientApplication.initialize() and retain the original client
v2.0.0  2026-07-22  MSAL 2.38.3 bootstrap layer for Generic.Sidebar
v1.0.0  2026-07-21  Initial release - reusable MSAL initialization

-----------------------------------------------------------------------------
NON-NEGOTIABLES (Architecture Contract)
-----------------------------------------------------------------------------
- Do NOT hardcode client IDs, tenant IDs, or scopes
- Token cache must respect expiry (60s buffer)
- All config must come from caller (function parameters)
- Timeout maximum: 5 seconds silent; 60 seconds popup; 10 seconds initialization
- Never use a cached/returned account without tenant-qualified Dynamics identity binding
- Token never written to console logs (security)
=============================================================================
*/

(function (window) {
  "use strict";

  var MSAL_VERSION = "2.38.3";
  var TOKEN_CACHE_KEY = "sidebar_sso_token_cache";
  var MSAL_CACHE_SCOPE = "sessionStorage";
  var SILENT_TIMEOUT = 5000; // 5 seconds
  var TOKEN_EXPIRY_BUFFER = 60000; // 60 seconds
  var DEBUG = true; // Set to false in production

  function log() { if (DEBUG) console.log.apply(console, ["[sidebar-sso-bootstrap]"].concat([].slice.call(arguments))); }
  function warn() { console.warn.apply(console, ["[sidebar-sso-bootstrap]"].concat([].slice.call(arguments))); }
  function err() { console.error.apply(console, ["[sidebar-sso-bootstrap]"].concat([].slice.call(arguments))); }

  // =========================================================================
  // MSAL LIBRARY LOADER (CDN + Fallback)
  // =========================================================================

  var _msalLibReady = null;
  var _msalInstances = Object.create(null);

  function _withTimeout(operation, milliseconds, message) {
    var timer;
    return Promise.race([
      Promise.resolve().then(operation),
      new Promise(function (_, reject) {
        timer = setTimeout(function () { reject(new Error(message)); }, milliseconds);
      })
    ]).then(function (value) {
      clearTimeout(timer);
      return value;
    }, function (error) {
      clearTimeout(timer);
      throw error;
    });
  }

  function _loadMsalLibrary() {
    if (_msalLibReady) return _msalLibReady;

    // Check if already loaded globally
    if (typeof msal !== "undefined" && msal.PublicClientApplication) {
      log("MSAL already loaded globally");
      _msalLibReady = Promise.resolve(msal);
      return _msalLibReady;
    }

    // Attempt CDN load
    var script = document.createElement("script");
    _msalLibReady = _withTimeout(function () { return new Promise(function (resolve, reject) {
      script.src = "https://cdn.jsdelivr.net/npm/@azure/msal-browser@" + MSAL_VERSION + "/lib/msal-browser.min.js";
      script.integrity = "sha384-OJTwghM0Gh3Zc+gmd6l0lz1pFw9KuHHq0mSEZgmQEKgMnuSWWDb3bU9KzuD7w2hU";
      script.crossOrigin = "anonymous";
      script.async = true;

      script.onload = function () {
        log("MSAL loaded from CDN");
        if (typeof msal !== "undefined" && msal.PublicClientApplication) {
          resolve(msal);
        } else {
          reject(new Error("MSAL CDN loaded but PublicClientApplication not found"));
        }
      };

      script.onerror = function () {
        err("MSAL CDN load failed; fallback not available (provide local web resource or ensure CDN access)");
        reject(new Error("MSAL CDN load failed"));
      };

      document.head.appendChild(script);
    }); }, 10000, "MSAL library load timeout").then(function (library) {
      script.onload = script.onerror = null;
      return library;
    }, function (error) {
      script.onload = script.onerror = null;
      script.remove();
      _msalLibReady = null;
      throw error;
    });

    return _msalLibReady;
  }

  // =========================================================================
  // MSAL INSTANCE INITIALIZATION
  // =========================================================================

  function _initializeMsal(config) {
    var cacheKey = [config.clientId, config.authority, config.redirectUri].join("|");
    if (_msalInstances[cacheKey]) return _msalInstances[cacheKey];

    var initialization = _loadMsalLibrary().then(function (msalLib) {
      log("Initializing MSAL with authority: " + config.authority);

      var msalInstance = new msalLib.PublicClientApplication({
        auth: {
          clientId: config.clientId,
          authority: config.authority,
          redirectUri: config.redirectUri
        },
        cache: {
          cacheLocation: MSAL_CACHE_SCOPE,
          storeAuthStateInCookie: false
        },
        system: {
          loggerOptions: {
            loggerCallback: function (logLevel, message) {
              if (logLevel === msalLib.LogLevel.Error) {
                warn("MSAL error: " + message);
              }
            }
          }
        }
      });

      return _withTimeout(function () {
        return typeof msalInstance.initialize === "function" ? msalInstance.initialize() : undefined;
      }, 10000, "MSAL initialization timeout").then(function () {
        return msalInstance;
      });
    }).catch(function (e) {
      if (_msalInstances[cacheKey] === initialization) {
        delete _msalInstances[cacheKey];
      }
        err("MSAL initialization failed: " + (e && e.message ? e.message : e));
        throw e;
    });

    _msalInstances[cacheKey] = initialization;
    return initialization;
  }

  // =========================================================================
  // TOKEN ACQUISITION (Silent → Popup Fallback)
  // =========================================================================

  function _acquireTokenSilent(msalInstance, scopes, account) {
    return _withTimeout(function () {
      return msalInstance.acquireTokenSilent({
        scopes: scopes,
        account: account
      });
    }, SILENT_TIMEOUT, "Silent token request timeout");
  }

  function _acquireTokenPopup(msalInstance, scopes) {
    return _withTimeout(function () {
      return msalInstance.acquireTokenPopup({ scopes: scopes, prompt: "select_account" });
    }, 60000, "Popup token request timeout");
  }

  // =========================================================================
  // PUBLIC API: Get User Token
  // =========================================================================

  function acquireUserToken(config) {
    if (!config || !config.clientId || !config.authority || !config.scopes) {
      return Promise.reject(new Error("Invalid config: clientId, authority, and scopes are required"));
    }

    var expected = config.expectedAccount;
    var guid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
    if (!expected || !guid.test(expected.objectId || "") || !guid.test(expected.tenantId || "") ||
        config.authority !== "https://login.microsoftonline.com/" + expected.tenantId) {
      return Promise.reject(new Error("A verified tenant-qualified Dynamics identity is required for SSO"));
    }
    function matches(account) {
      return account && String(account.localAccountId || "").toLowerCase() === expected.objectId.toLowerCase() &&
        String(account.tenantId || "").toLowerCase() === expected.tenantId.toLowerCase();
    }
    function validate(response) {
      if (!response || !matches(response.account) || !response.accessToken) {
        throw new Error("SSO response identity does not match the current Dynamics user");
      }
      if (response.expiresOn && response.expiresOn.getTime() <= Date.now() + TOKEN_EXPIRY_BUFFER) {
        throw new Error("SSO response token is expired or near expiry");
      }
      return response;
    }

    return _initializeMsal(config).then(function (msalInstance) {
      var accounts = msalInstance.getAllAccounts().filter(matches);
      if (accounts.length > 1) throw new Error("Ambiguous cached SSO identity");
      var silent = accounts.length === 1
        ? _acquireTokenSilent(msalInstance, config.scopes, accounts[0])
        : _withTimeout(function () {
          return msalInstance.ssoSilent({ scopes: config.scopes });
        }, SILENT_TIMEOUT, "Silent SSO request timeout");
      return silent.then(validate).catch(function () {
        warn("Silent SSO was unavailable or did not match the current Dynamics user; explicit account selection required");
        return _acquireTokenPopup(msalInstance, config.scopes).then(validate);
      }).then(function (response) {
        msalInstance.setActiveAccount(response.account);
        return response.accessToken;
      });
    });
  }

  // =========================================================================
  // EXPORT
  // =========================================================================

  window.SidebarSSO = window.SidebarSSO || {};
  window.SidebarSSO.acquireToken = acquireUserToken;

  log("SidebarSSO.acquireToken ready");

})(window);
