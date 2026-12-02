/*
=============================================================================
COMPONENT:    sidebar_sidebar
FILE:         web resources\sidebar_sidebar.js
VERSION:      2.8.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  JavaScript
PORTAL URL:   N/A

-----------------------------------------------------------------------------
OVERVIEW
-----------------------------------------------------------------------------
SpeckKit component header applied for governance and maintainability.

-----------------------------------------------------------------------------
ARCHITECTURE
-----------------------------------------------------------------------------
- Data Source:      As implemented in file
- Entity/Table:     N/A
- Auth Model:       As implemented in host app
- Rendering:        Client-side
- API Pattern:      As implemented in file
- OData:            N/A

-----------------------------------------------------------------------------
FEATURES
-----------------------------------------------------------------------------
- Search:           As implemented
- Filtering:        As implemented
- Sorting:          As implemented
- Pagination:       As implemented
- Create:           As implemented
- Update:           As implemented
- Delete:           As implemented
- Validation:       As implemented
- UX Notes:         See file content

-----------------------------------------------------------------------------
PREREQUISITES
-----------------------------------------------------------------------------
1. Dependencies:    As required by this file and host app.

-----------------------------------------------------------------------------
SECURITY MODEL
-----------------------------------------------------------------------------
- CSRF Token:      As implemented
- Auth Scope:      As implemented
- Data Exposure:   As implemented
- Role Dependency: As implemented

-----------------------------------------------------------------------------
STYLE ISOLATION
-----------------------------------------------------------------------------
- Root Scope ID:   As implemented
- Scoped styles where applicable

-----------------------------------------------------------------------------
KNOWN LIMITATIONS
-----------------------------------------------------------------------------
- See project docs and implementation constraints.

-----------------------------------------------------------------------------
TEST CASES
-----------------------------------------------------------------------------
✔ Load component without runtime errors
✔ Core interactions behave as expected

-----------------------------------------------------------------------------
CHANGELOG
-----------------------------------------------------------------------------
v2.8.0  2026-12-02  Integrate H112 supported pane retention and recovery
  * Keep hidden pane content mounted and select through the supported API
  * Repair pre-retention panes once without resetting retained conversations
  * Ignore superseded record opens and share pending native pane creation
  * Bound Core configuration and optional dependency waits for explicit retry
v2.7.0  2026-11-17  H004 reconcile Core pane lifecycle with fail-closed SSO
  * Retain Core runtime API and same-config/route navigation suppression
  * Retry legacy schema only for an explicitly missing optional SSO column
v2.6.0  2026-08-13  Security: Fail closed when SSO initialization or navigation fails
  * Routes SSO failures to the dedicated error resource instead of legacy canvas
  * Records config and route state only after successful target navigation
  * Clears failed route state so the explicit retry path reattempts SSO
v2.2.1  2026-08-05  Reliability: hydrate SSO flag and load SSO dependencies in order
  * Reads sidebar_sso_enabled with a backward-compatible Dataverse fallback
  * Loads the MSAL bootstrap before the SSO orchestration resource
v2.2.0  2026-07-23  Minor: Keep tab host renderer as primary runtime
  * Removed forced full-page child-picker routing
  * Preserved route tracking for legacy vs SSO canvas modes
  * Kept pane reuse safety without bypassing tab-level agent integrations
v2.1.0  2026-07-23  Minor: Route to child-agent picker when linked agents exist
  * Added child-agent detection against sidebar_genericsidebaragent
  * Auto-routes pane to vz_AgentSidePanelHTML.html when linked agents exist
  * Added route tracking to avoid stale pane reuse across mode changes
  * Fixed SSO flag hydration from Dataverse config row
v2.0.0  2026-07-22  Major: Enterprise SSO integration
  * Added SSO detection + routing for Copilot Studio embeds
  * Dynamically load MSAL + orchestration for SSO configs
  * Fetch SSO fields from Dataverse (client ID, tenant, scopes)
  * Graceful fallback to standard canvas if SSO fails
  * 100% backwards compatible with non-SSO configs
  * Zero hardcoding - all secrets from Dataverse
v1.0.0  2026-03-04  Added SpeckKit component header block

-----------------------------------------------------------------------------
NON-NEGOTIABLES (Architecture Contract)
-----------------------------------------------------------------------------
- Do NOT bypass security or auth protections in host integrations.
- Changes must be additive unless explicitly approved.
=============================================================================
*/
// v2.5.0 – Persist configId tracking across form navigations using window object.

(function () {
  const PANE_ID = "genericSidebarPane";
  const DEFAULTS = { width: 500, fallbackTitle: "Sidebar" };
  const TABLE = "sidebar_genericsidebar";     // your table logical name
  const WEBRESOURCE_VERSION = "2026.12.02.1";
  const SSO_FAILURE_RESOURCE = "sidebar_sso_canvas_fallback.html";

  // Track the currently loaded configId on window to survive form reloads
  // This persists across record navigations within the same browser session
  if (typeof window.__sidebarLoadedConfigId === "undefined") {
    window.__sidebarLoadedConfigId = null;
  }
  if (typeof window.__sidebarLoadedRoute === "undefined") {
    window.__sidebarLoadedRoute = null;
  }

  function readDataverse(table, query) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Dataverse Core read timeout")), 10000);
      Promise.resolve().then(() => Xrm.WebApi.retrieveMultipleRecords(table, query)).then(result => {
        clearTimeout(timer);
        resolve(result);
      }, error => {
        clearTimeout(timer);
        reject(error);
      });
    });
  }

  async function getEnv(schema) {
    try {
      const defs = await readDataverse(
        "environmentvariabledefinition",
        `?$select=schemaname,environmentvariabledefinitionid&$filter=schemaname eq '${schema}'&$top=1`
      );
      if (!defs.entities.length) return null;
      const def = defs.entities[0];
      const vals = await readDataverse(
        "environmentvariablevalue",
        `?$select=value&$filter=environmentvariabledefinitionid eq ${def.environmentvariabledefinitionid}`
      );
      return vals.entities[0]?.value ?? null;
    } catch (error) {
      console.warn("Optional pane width unavailable; using the default width.", error);
      return null;
    }
  }

  // Get Default row (or most recent) with minimal fields for header setup + SSO flag.
  // Some older environments do not have the optional SSO field, so retry without it.
  async function getDefaultConfigRow() {
    const legacySelect = "$select=sidebar_genericsidebarid,sidebar_title";
    const ssoSelect = legacySelect + ",sidebar_sso_enabled";

    async function queryDefault(select) {
      const r1 = await readDataverse(
        TABLE, `?${select}&$filter=sidebar_default eq true&$orderby=modifiedon desc&$top=1`
      );
      if (r1.entities.length) return r1.entities[0];
      return null;
    }

    async function queryMostRecent(select) {
      const r2 = await readDataverse(
        TABLE, `?${select}&$orderby=modifiedon desc&$top=1`
      );
      if (r2.entities.length) return r2.entities[0];
      return null;
    }

    try {
      return await queryDefault(ssoSelect) || await queryMostRecent(ssoSelect);
    } catch (e) {
      if (!/sidebar_sso_enabled/i.test(e?.message || "") ||
          !/could not find|does not exist|not found|undeclared/i.test(e.message)) throw e;
      console.warn("Optional SSO column is not installed; loading Core configuration.");
      return await queryDefault(legacySelect) || await queryMostRecent(legacySelect);
    }
  }

  async function getConfig() {
    const cfg = { width: DEFAULTS.width, title: DEFAULTS.fallbackTitle };
      const w = await getEnv("Sidebar.PaneWidth"); if (w && !isNaN(+w)) cfg.width = +w;

      const rec = await getDefaultConfigRow();
      if (rec) {
        cfg.configId = rec.sidebar_genericsidebarid;
        if (rec.sidebar_title) cfg.title = rec.sidebar_title;
        // Optional field in some orgs; absence should never block config resolution.
        cfg.sidebar_sso_enabled = rec.sidebar_sso_enabled;
      }
    return cfg;
  }

  async function ensurePane(cfg, isCurrent = () => true) {
    let pane = Xrm.App.sidePanes.getPane(PANE_ID);
    let isNewPane = false;

    if (!pane) {
      isNewPane = true;
      const creation = window.__sidebarPaneCreation || (window.__sidebarPaneCreation = Xrm.App.sidePanes.createPane({
        paneId: PANE_ID,
        canClose: true,
        alwaysRender: true,
        width: cfg.width,
        title: cfg.title
        // No imageName property - removed icon support
      }));
      try {
        pane = await creation;
      } finally {
        if (window.__sidebarPaneCreation === creation) window.__sidebarPaneCreation = null;
      }
      if (!isCurrent()) return pane;
      // Clear tracking when creating new pane
      window.__sidebarLoadedConfigId = null;
      window.__sidebarLoadedRoute = null;
      console.log("Created new sidebar pane");
    } else {
      if (cfg.title) pane.title = cfg.title;
      if (pane.alwaysRender !== true) {
        // A previously unmounted resource cannot be recovered from config tracking alone.
        window.__sidebarLoadedConfigId = null;
        window.__sidebarLoadedRoute = null;
      }
      pane.alwaysRender = true;
      pane.hidden = false;
      console.log("Reusing existing sidebar pane");
    }
    pane.select();
    pane.__isNewPane = isNewPane;
    return pane;
  }

  async function showSsoFailure(pane, params, error) {
    window.__sidebarLoadedConfigId = null;
    window.__sidebarLoadedRoute = null;
    console.error("[SSO] Secure navigation failed; showing SSO error state", error);
    await pane.navigate({
      pageType: "webresource",
      webresourceName: SSO_FAILURE_RESOURCE,
      data: params.toString()
    });
  }

  function shouldNavigate(pane, configId, loadedConfigId, routeKey = window.__sidebarLoadedRoute) {
    return Boolean(pane?.__isNewPane || !configId || !loadedConfigId ||
      loadedConfigId !== configId || window.__sidebarLoadedRoute !== routeKey);
  }

  // Main function that opens the sidebar
  async function openSidebar(executionContext) {
    const generation = window.__sidebarOpenGeneration = (window.__sidebarOpenGeneration || 0) + 1;
    const isCurrent = () => window.__sidebarOpenGeneration === generation;
    try {
      console.log("Generic_OpenSidebar called");
      console.log("Current tracked configId:", window.__sidebarLoadedConfigId);

      // Optional allowlist by entity (if you want to add this back)
      let currentEntity = null;
      try {
        currentEntity = executionContext?.getFormContext?.()?.data?.entity?.getEntityName();
      } catch(e) {
        console.log("Could not get entity name:", e);
      }

      const cfg = await getConfig();
      if (!isCurrent()) return;
      console.log("Configuration loaded:", cfg);

      // Parse SSO flag from config record if available
      const ssoEnabledField = cfg.sidebar_sso_enabled;
      cfg.ssoEnabled = (ssoEnabledField === true || ssoEnabledField === 1 || ssoEnabledField === "true");

      const pane = await ensurePane(cfg, isCurrent);
      if (!isCurrent()) return;

      // Pass configId + SSO detection
      const params = new URLSearchParams();
      if (cfg.configId) params.set("configId", cfg.configId);
      params.set("wrv", WEBRESOURCE_VERSION);

      if (cfg.ssoEnabled) {
        try {
          console.log("[SSO] SSO enabled for this config");
          // Load SSO bootstrap + setup libraries before navigation
          await new Promise(function (resolve, reject) {
            if (typeof window.SidebarSSO !== "undefined" && typeof window.SidebarSSO.handlePaneNavigation === "function") {
              console.log("[SSO] Libraries already loaded");
              resolve();
              return;
            }

            const scripts = [];
            let settled = false;
            const timer = setTimeout(() => finish(new Error("SSO dependency load timeout")), 10000);
            function finish(error) {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              scripts.forEach(script => {
                script.onload = null;
                script.onerror = null;
                if (error) script.remove();
              });
              if (error) reject(error);
              else resolve();
            }
            var clientUrl = Xrm.Utility.getGlobalContext().getClientUrl();
            var loadScript = function (name, onLoad) {
              if (settled) return;
              var script = document.createElement("script");
              script.src = clientUrl + "/WebResources/" + name;
              script.onload = onLoad;
              script.onerror = function () { finish(new Error("Failed to load " + name)); };
              scripts.push(script);
              document.head.appendChild(script);
            };

            var loadSetup = function () {
              if (typeof window.SidebarSSO !== "undefined" && typeof window.SidebarSSO.handlePaneNavigation === "function") {
                finish();
                return;
              }
              loadScript("sidebar_sso_setup", () => finish());
            };

            if (typeof window.SidebarSSO !== "undefined" && typeof window.SidebarSSO.acquireToken === "function") {
              loadSetup();
            } else {
              loadScript("sidebar_sso_bootstrap", loadSetup);
            }
          });
        } catch (e) {
          if (!isCurrent()) return;
          await showSsoFailure(pane, params, e);
          return;
        }
      }

      if (!isCurrent()) return;
      const routeKey = cfg.ssoEnabled ? "sso-canvas" : "legacy-canvas";

      // Check if the pane already has the same config+route loaded - skip navigate to preserve chat state
        var isConfigAuthoringForm = currentEntity === "sidebar_genericsidebar";

        if (!isConfigAuthoringForm &&
          !shouldNavigate(pane, cfg.configId, window.__sidebarLoadedConfigId, routeKey)) {
        console.log("Sidebar already showing same config/route, bringing to front without reload");
        return;
      }

      if (cfg.ssoEnabled) {
        console.log("[SSO] Using SSO orchestration for pane navigation");
        try {
          await window.SidebarSSO.handlePaneNavigation(cfg.configId, {
            navigate: request => pane.navigate(request),
            isCurrent
          }, "sidebar_sso_canvas");
        } catch (e) {
          if (!isCurrent()) return;
          await showSsoFailure(pane, params, e);
          return;
        }
      } else {
        await pane.navigate({
          pageType: "webresource",
          webresourceName: "sidebar_sidebar.html",
          data: params.toString()
        });
      }

      if (!isCurrent()) return;
      // Track only navigation that completed successfully.
      window.__sidebarLoadedConfigId = cfg.configId;
      window.__sidebarLoadedRoute = routeKey;

      console.log("Sidebar opened successfully");
    } catch (e) {
      if (!isCurrent()) {
        console.log("Ignoring a superseded sidebar open failure.");
        return;
      }
      console.error("Generic_OpenSidebar error:", e);
      // Show user-friendly error
      if (typeof Xrm !== 'undefined' && Xrm.Navigation) {
        Xrm.Navigation.openAlertDialog({
          text: `Failed to open sidebar: ${e.message}`,
          title: "Sidebar Error"
        });
      }
    }
  }

  // Multiple ways to expose the function to handle different loading scenarios

  // Method 1: Direct global assignment (immediate)
  if (typeof window !== 'undefined') {
    window.Generic_OpenSidebar = openSidebar;
    window.__GenericSidebarPaneRuntime = {
      ensurePane, getConfig, getDefaultConfigRow, getEnv, openSidebar, shouldNavigate
    };
  }

  // Method 2: Assign when Xrm is ready
  function ensureGlobalFunction() {
    if (typeof Xrm !== 'undefined' && Xrm.WebApi) {
      window.Generic_OpenSidebar = openSidebar;
      console.log("Generic_OpenSidebar function registered");
      return true;
    }
    return false;
  }

  // Try immediate assignment
  if (!ensureGlobalFunction()) {
    // Method 3: Retry with intervals if Xrm not ready yet
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds max
    const retryInterval = setInterval(() => {
      attempts++;
      if (ensureGlobalFunction() || attempts >= maxAttempts) {
        clearInterval(retryInterval);
        if (attempts >= maxAttempts) {
          console.error("Failed to register Generic_OpenSidebar - Xrm not available");
        }
      }
    }, 100);
  }

  // Method 4: Also try on DOMContentLoaded
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
      ensureGlobalFunction();
    });
  }

})();
