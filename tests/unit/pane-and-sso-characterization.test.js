import { afterEach, describe, expect, it, vi } from "vitest";
import { SYNTHETIC_CONFIG_ID, SYNTHETIC_MSAL_ACCOUNT } from "../fixtures/sidebar-configs.js";
import { loadSidebarScript, loadSsoCanvas, loadSsoFallback, loadSsoValidator } from "../helpers/load-web-resource.js";
import { createPaneMock, createXrmMock } from "../setup/xrm-mock.js";

describe("pane and SSO characterization", () => {
  let resource;
  const tokenEndpoint = "https://synthetic.environment.api.powerplatform.com/powervirtualagents/botsbyschema/synthetic/directline/token?api-version=2022-03-01-preview";

  afterEach(() => {
    resource?.close();
    vi.useRealTimers();
  });

  function config(ssoEnabled = false, overrides = {}) {
    return {
      sidebar_genericsidebarid: SYNTHETIC_CONFIG_ID,
      sidebar_title: "Synthetic Sidebar",
      sidebar_sso_enabled: ssoEnabled,
      sidebar_auth_client_id: "22222222-2222-4222-8222-222222222222",
      sidebar_auth_tenant_id: "33333333-3333-4333-8333-333333333333",
      sidebar_auth_api_scope: "api://synthetic.test/Agent.Invoke",
      sidebar_auth_token_endpoint: tokenEndpoint,
      sidebar_auth_redirect_uri: "https://contoso.crm.dynamics.com/WebResources/sidebar_sso_canvas",
      sidebar_auth_scopes: "api://synthetic.test/Agent.Invoke api://synthetic.test/Agent.Read",
      ...overrides,
    };
  }

  function createMsal(options = {}) {
    const instance = {
      initialize: vi.fn(),
      getAllAccounts: vi.fn(() => options.accounts ?? [SYNTHETIC_MSAL_ACCOUNT]),
      acquireTokenSilent: vi.fn().mockImplementation((request) => options.silentFailure
        ? Promise.reject(new Error("Synthetic silent token failure"))
        : Promise.resolve({ accessToken: "synthetic-silent-token", account: request.account, expiresOn: new Date("2030-01-01T00:00:00Z") })),
      acquireTokenPopup: vi.fn().mockImplementation(() => options.popupFailure
        ? Promise.reject(new Error("Synthetic popup token failure"))
        : Promise.resolve({ accessToken: "synthetic-popup-token", account: SYNTHETIC_MSAL_ACCOUNT })),
      ssoSilent: vi.fn().mockImplementation(() => options.ssoFailure
        ? Promise.reject(new Error("Synthetic SSO silent failure"))
        : Promise.resolve({ accessToken: "synthetic-sso-token", account: SYNTHETIC_MSAL_ACCOUNT })),
      setActiveAccount: vi.fn(),
    };
    instance.initialize.mockResolvedValue(undefined);
    return {
      instance,
      library: {
        LogLevel: { Error: 3 },
        PublicClientApplication: vi.fn(function PublicClientApplication() { return instance; }),
      },
    };
  }

  async function load(options = {}) {
    const configRecord = config(options.ssoEnabled, options.configOverrides);
    const mocks = createXrmMock({
      configRecord,
      existingPane: options.existingPane,
      pane: options.pane,
    });
    const msal = options.msal || createMsal();
    resource = await loadSidebarScript({
      xrm: mocks.xrm,
      scriptLoad: options.scriptLoad,
      msal: msal.library,
      allowedConsoleErrors: options.allowedConsoleErrors,
    });
    return { ...mocks, ...resource, msal, configRecord };
  }

  function expectSecureSsoFailure(result, pane = result.pane) {
    expect(pane.navigate).toHaveBeenCalledWith(expect.objectContaining({
      webresourceName: "sidebar_sso_canvas_fallback.html",
    }));
    expect(pane.navigate).not.toHaveBeenCalledWith(expect.objectContaining({
      webresourceName: "sidebar_sidebar.html",
    }));
    expect(result.window.__sidebarLoadedConfigId).toBeNull();
    expect(result.window.__sidebarLoadedRoute).toBeNull();
  }

  function getHandoffId(navigation) {
    const params = new URLSearchParams(navigation.data);
    return params.get("handoffId");
  }

  it("queries for an existing pane and creates and navigates a new non-SSO pane", async () => {
    const result = await load();
    await result.window.Generic_OpenSidebar();
    expect(result.xrm.App.sidePanes.getPane).toHaveBeenCalledWith("genericSidebarPane");
    expect(result.xrm.App.sidePanes.createPane).toHaveBeenCalledOnce();
    expect(result.pane.navigate).toHaveBeenCalledWith(expect.objectContaining({ webresourceName: "sidebar_sidebar.html" }));
    expect(result.window.__sidebarLoadedConfigId).toBe(SYNTHETIC_CONFIG_ID);
    expect(result.window.__sidebarLoadedRoute).toBe("legacy-canvas");
  });

  it("reuses an existing pane and skips unnecessary navigation across simulated record navigation", async () => {
    const existingPane = createPaneMock();
    const result = await load({ existingPane });
    await result.window.Generic_OpenSidebar();
    expect(existingPane.navigate).toHaveBeenCalledOnce();
    await result.window.Generic_OpenSidebar({
      getFormContext: () => ({ data: { entity: { getEntityName: () => "incident" } } }),
    });
    expect(existingPane.navigate).toHaveBeenCalledOnce();
    expect(existingPane.select).toHaveBeenCalledTimes(2);
  });

  it("keeps new pane content mounted using the supported side pane option", async () => {
    const result = await load();
    await result.window.Generic_OpenSidebar();
    expect(result.xrm.App.sidePanes.createPane).toHaveBeenCalledWith(
      expect.objectContaining({ alwaysRender: true }),
    );
    expect(result.pane.select).toHaveBeenCalledOnce();
  });

  it("recovers a pre-fix unmounted pane once, then preserves its frames on repeated opens", async () => {
    const pane = createPaneMock();
    pane.alwaysRender = false;
    const result = await load({ existingPane: pane });
    result.window.__sidebarLoadedConfigId = SYNTHETIC_CONFIG_ID;
    result.window.__sidebarLoadedRoute = "legacy-canvas";
    await result.window.Generic_OpenSidebar();
    expect(pane.alwaysRender).toBe(true);
    expect(pane.hidden).toBe(false);
    expect(pane.navigate).toHaveBeenCalledOnce();
    await result.window.Generic_OpenSidebar();
    expect(pane.navigate).toHaveBeenCalledOnce();
    expect(pane.select).toHaveBeenCalledTimes(2);
    expect(pane.bringToFront).not.toHaveBeenCalled();
    expect(pane.setVisible).not.toHaveBeenCalled();
  });

  it("does not downgrade SSO after a configuration read denial", async () => {
    const result = await load({
      ssoEnabled: true,
      allowedConsoleErrors: [/Generic_OpenSidebar error.*Synthetic read denied/],
    });
    result.retrieveMultipleRecords.mockImplementation(async (table) => {
      if (table === "sidebar_genericsidebar") throw new Error("Synthetic read denied");
      return { entities: [] };
    });
    await result.window.Generic_OpenSidebar();
    expect(result.pane.navigate).not.toHaveBeenCalled();
    expect(result.xrm.App.sidePanes.createPane).not.toHaveBeenCalled();
    expect(result.xrm.Navigation.openAlertDialog).toHaveBeenCalledWith(
      expect.objectContaining({ text: expect.stringContaining("Synthetic read denied") }),
    );
    expect(result.retrieveMultipleRecords.mock.calls.filter(([table]) => table === "sidebar_genericsidebar")).toHaveLength(1);
  });

  it("ignores an older record open whose configuration completes after the latest open", async () => {
    const result = await load({ existingPane: createPaneMock() });
    const original = result.retrieveMultipleRecords.getMockImplementation();
    let finishOld;
    result.retrieveMultipleRecords.mockImplementationOnce(original).mockImplementationOnce(
      () => new Promise((resolve) => { finishOld = resolve; }),
    );
    const oldOpen = result.window.Generic_OpenSidebar();
    await vi.waitFor(() => expect(finishOld).toBeTypeOf("function"));
    const latestId = "77777777-7777-4777-8777-777777777777";
    result.configRecord.sidebar_genericsidebarid = latestId;
    await result.window.Generic_OpenSidebar();
    finishOld({ entities: [config(false)] });
    await oldOpen;
    expect(result.xrm.App.sidePanes.getPane).toHaveBeenCalledOnce();
    expect(result.window.__sidebarLoadedConfigId).toBe(latestId);
  });

  it("reports a stalled Core configuration read and retries without creating a fallback pane", async () => {
    const result = await load({
      allowedConsoleErrors: [/Generic_OpenSidebar error.*Dataverse Core read timeout/],
    });
    const retrieve = result.retrieveMultipleRecords.getMockImplementation();
    result.retrieveMultipleRecords.mockImplementation(table => table === "sidebar_genericsidebar"
      ? new Promise(() => {}) : Promise.resolve({ entities: [] }));
    vi.useFakeTimers();
    const opening = result.window.Generic_OpenSidebar();
    await vi.advanceTimersByTimeAsync(10001);
    expect(result.xrm.Navigation.openAlertDialog).toHaveBeenCalledWith(
      expect.objectContaining({ text: expect.stringContaining("timeout") }),
    );
    await opening;
    expect(result.xrm.App.sidePanes.createPane).not.toHaveBeenCalled();
    result.retrieveMultipleRecords.mockImplementation(retrieve);
    await result.window.Generic_OpenSidebar();
    expect(result.pane.navigate).toHaveBeenCalledOnce();
  });

  it("shares pending pane creation during rapid record switches without duplicate panes", async () => {
    const result = await load();
    let finishCreate;
    result.xrm.App.sidePanes.createPane.mockImplementation(
      () => new Promise((resolve) => { finishCreate = resolve; }),
    );
    const first = result.window.Generic_OpenSidebar();
    await vi.waitFor(() => expect(finishCreate).toBeTypeOf("function"));
    const second = result.window.Generic_OpenSidebar();
    await vi.waitFor(() => expect(result.xrm.App.sidePanes.getPane).toHaveBeenCalledTimes(2));
    expect(result.xrm.App.sidePanes.createPane).toHaveBeenCalledOnce();
    finishCreate(result.pane);
    await Promise.all([first, second]);
    expect(result.xrm.App.sidePanes.createPane).toHaveBeenCalledOnce();
    expect(result.pane.navigate).toHaveBeenCalledOnce();
  });

  it("does not navigate or show an SSO error when superseded authentication completes", async () => {
    const token = Promise.withResolvers();
    const msal = createMsal();
    msal.instance.acquireTokenSilent.mockReturnValue(token.promise);
    const pane = createPaneMock();
    const result = await load({ ssoEnabled: true, msal, existingPane: pane });
    const older = result.window.Generic_OpenSidebar();
    await vi.waitFor(() => expect(msal.instance.acquireTokenSilent).toHaveBeenCalledOnce());
    result.configRecord.sidebar_sso_enabled = false;
    await result.window.Generic_OpenSidebar();
    token.resolve({
      accessToken: "synthetic-old-token", account: SYNTHETIC_MSAL_ACCOUNT,
      expiresOn: new Date("2030-01-01T00:00:00Z"),
    });
    await older;
    expect(pane.navigate).toHaveBeenCalledOnce();
    expect(pane.navigate).toHaveBeenLastCalledWith(expect.objectContaining({ webresourceName: "sidebar_sidebar.html" }));
    expect(result.window.__sidebarLoadedRoute).toBe("legacy-canvas");
  });

  it("navigates again when the same configuration changes from legacy to SSO", async () => {
    const existingPane = createPaneMock();
    const result = await load({ existingPane });
    await result.window.Generic_OpenSidebar();
    result.configRecord.sidebar_sso_enabled = true;
    await result.window.Generic_OpenSidebar();
    expect(existingPane.navigate).toHaveBeenCalledTimes(2);
    expect(existingPane.navigate).toHaveBeenLastCalledWith(
      expect.objectContaining({ webresourceName: "sidebar_sso_canvas" }),
    );
    expect(result.window.__sidebarLoadedRoute).toBe("sso-canvas");
  });

  it("loads real SSO dependencies in order, retrieves and validates config, acquires a token, and navigates", async () => {
    const result = await load({ ssoEnabled: true });
    await result.window.Generic_OpenSidebar();
    const scriptSources = [...result.window.document.querySelectorAll("script[src]")].map((script) => script.src);
    expect(scriptSources[0]).toContain("sidebar_sso_bootstrap");
    expect(scriptSources[1]).toContain("sidebar_sso_setup");
    expect(result.window.SidebarSSO.acquireToken).toBeTypeOf("function");
    expect(result.window.SidebarSSO.handlePaneNavigation).toBeTypeOf("function");
    expect(result.retrieveRecord).toHaveBeenCalledWith(
      "sidebar_genericsidebar",
      SYNTHETIC_CONFIG_ID,
      expect.stringContaining("sidebar_auth_token_endpoint"),
    );
    expect(result.msal.library.PublicClientApplication).toHaveBeenCalledWith(expect.objectContaining({
      auth: expect.objectContaining({
        clientId: result.configRecord.sidebar_auth_client_id,
        authority: `https://login.microsoftonline.com/${result.configRecord.sidebar_auth_tenant_id}`,
      }),
    }));
    expect(result.msal.instance.acquireTokenSilent).toHaveBeenCalledWith({
      scopes: ["api://synthetic.test/Agent.Invoke", "api://synthetic.test/Agent.Read"],
      account: SYNTHETIC_MSAL_ACCOUNT,
    });
    const navigation = result.pane.navigate.mock.calls.find(([request]) => request.webresourceName === "sidebar_sso_canvas")[0];
    expect(navigation).toEqual({
      pageType: "webresource",
      webresourceName: "sidebar_sso_canvas",
      data: expect.stringMatching(/^handoffId=[a-f0-9]{32}$/),
    });
    expect(navigation.data).not.toContain("synthetic-silent-token");
    expect(navigation.data).not.toContain("powerplatform.com");
    const handoffId = getHandoffId(navigation);
    expect(result.window.SidebarSSO.consumeTokenHandoff(handoffId)).toEqual({
      userToken: "synthetic-silent-token",
      tokenEndpoint,
      expiresAt: expect.any(Number),
    });
    expect(() => result.window.SidebarSSO.consumeTokenHandoff(handoffId)).toThrow(/already used/);
    expect(result.window.__sidebarLoadedRoute).toBe("sso-canvas");
  });

  it.each(["bootstrap-failure", "setup-failure"])("fails closed when %s prevents dependency loading", async (scriptLoad) => {
    const result = await load({
      ssoEnabled: true,
      scriptLoad,
      allowedConsoleErrors: [/Secure navigation failed.*Failed to load sidebar_sso_/],
    });
    await result.window.Generic_OpenSidebar();
    expectSecureSsoFailure(result);
  });

  it("bounds a stalled Core SSO dependency load and retries without refreshing", async () => {
    const result = await load({
      ssoEnabled: true,
      allowedConsoleErrors: [/Secure navigation failed.*dependency load timeout/],
    });
    const append = result.window.document.head.appendChild;
    result.window.document.head.appendChild = node => node;
    vi.useFakeTimers();
    const opening = result.window.Generic_OpenSidebar();
    await vi.advanceTimersByTimeAsync(10001);
    expectSecureSsoFailure(result);
    await opening;
    result.window.document.head.appendChild = append;
    await result.window.Generic_OpenSidebar();
    expect(result.pane.navigate).toHaveBeenLastCalledWith(expect.objectContaining({
      webresourceName: "sidebar_sso_canvas",
    }));
  });

  it.each([
    ["missing required configuration", { sidebar_auth_client_id: "" }, /Missing required SSO fields|SSO configuration incomplete|SSO Pane Navigation Failed|SSO navigation failed/],
    ["non-HTTPS token endpoint", { sidebar_auth_token_endpoint: "http://synthetic.environment.api.powerplatform.com/directline/token" }, /approved Copilot Studio/],
    ["lookalike token endpoint host", { sidebar_auth_token_endpoint: "https://synthetic.environment.api.powerplatform.com.attacker.test/directline/token" }, /approved Copilot Studio/],
    ["token endpoint with user information", { sidebar_auth_token_endpoint: "https://user@synthetic.environment.api.powerplatform.com/directline/token" }, /approved Copilot Studio/],
    ["token endpoint on the wrong path", { sidebar_auth_token_endpoint: "https://synthetic.environment.api.powerplatform.com/directline/token/forward" }, /approved Copilot Studio/],
    ["non-custom primary scope", { sidebar_auth_api_scope: "https://graph.microsoft.com/User.Read", sidebar_auth_scopes: "" }, /API Scope must use the format api:\/\//],
    ["mixed-resource scopes", { sidebar_auth_scopes: "User.Read api://synthetic.test/Agent.Invoke" }, /Additional OAuth scopes must target the same API resource|SSO Pane Navigation Failed|Secure navigation failed/],
  ])("fails closed after %s without recording a loaded route", async (_name, configOverrides, allowedError) => {
    const result = await load({
      ssoEnabled: true,
      configOverrides,
      allowedConsoleErrors: [allowedError, /SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    await result.window.Generic_OpenSidebar();
    expectSecureSsoFailure(result);
    expect(result.msal.library.PublicClientApplication).not.toHaveBeenCalled();
  });

  it("uses the required API scope and deduplicates same-resource additional scopes", async () => {
    const result = await load({
      ssoEnabled: true,
      configOverrides: {
        sidebar_auth_scopes: "api://synthetic.test/Agent.Invoke api://synthetic.test/Agent.Read api://synthetic.test/Agent.Read",
      },
    });
    await result.window.Generic_OpenSidebar();
    expect(result.msal.instance.acquireTokenSilent).toHaveBeenCalledWith({
      scopes: ["api://synthetic.test/Agent.Invoke", "api://synthetic.test/Agent.Read"],
      account: SYNTHETIC_MSAL_ACCOUNT,
    });
  });

  it.each([
    "",
    "https://contoso.crm.dynamics.com/WebResources/sidebar_sso_canvas.html",
    "https://other.crm.dynamics.com/WebResources/sidebar_sso_canvas",
    "https://contoso.crm.dynamics.com/WebResources/sidebar_sso_canvas?extra=1",
    "https://contoso.crm.dynamics.com/WebResources/sidebar_sso_canvas#fragment",
    "http://contoso.crm.dynamics.com/WebResources/sidebar_sso_canvas",
    "https://user@contoso.crm.dynamics.com/WebResources/sidebar_sso_canvas",
  ])("rejects an unregistered redirect before authentication: %s", async (redirect) => {
    const result = await load({
      ssoEnabled: true,
      configOverrides: { sidebar_auth_redirect_uri: redirect },
      allowedConsoleErrors: [/Redirect URI|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    await result.window.Generic_OpenSidebar();
    expectSecureSsoFailure(result);
    expect(result.msal.library.PublicClientApplication).not.toHaveBeenCalled();
  });

  it("validates the same canonical redirect in the administrator page", async () => {
    resource = await loadSsoValidator();
    const values = {
      clientId: config().sidebar_auth_client_id,
      tenantId: config().sidebar_auth_tenant_id,
      apiScope: config().sidebar_auth_api_scope,
      tokenEndpoint,
      redirectUri: config().sidebar_auth_redirect_uri,
    };
    for (const [id, value] of Object.entries(values)) resource.document.getElementById(id).value = value;
    resource.window.validateConfig();
    expect(resource.document.querySelector("#results .success")).not.toBeNull();
    for (const redirect of ["", `${values.redirectUri}.html`, `${values.redirectUri}?q=1`,
      `${values.redirectUri}#fragment`, values.redirectUri.replace("contoso", "other")]) {
      resource.document.getElementById("redirectUri").value = redirect;
      resource.window.validateConfig();
      expect(resource.document.querySelector("#results .error"), redirect).not.toBeNull();
    }
  });

  it("falls back from silent token failure to the real bootstrap popup path", async () => {
    const msal = createMsal({ silentFailure: true });
    const result = await load({ ssoEnabled: true, msal });
    await result.window.Generic_OpenSidebar();
    expect(msal.instance.acquireTokenSilent).toHaveBeenCalledOnce();
    expect(msal.instance.acquireTokenPopup).toHaveBeenCalledOnce();
    expect(msal.instance.setActiveAccount).toHaveBeenCalledWith(SYNTHETIC_MSAL_ACCOUNT);
    expect(result.pane.navigate).toHaveBeenCalledWith(expect.objectContaining({
      webresourceName: "sidebar_sso_canvas",
      data: expect.stringMatching(/^handoffId=[a-f0-9]{32}$/),
    }));
    const navigation = result.pane.navigate.mock.calls.find(([request]) => request.webresourceName === "sidebar_sso_canvas")[0];
    expect(result.window.SidebarSSO.consumeTokenHandoff(getHandoffId(navigation)).userToken).toBe("synthetic-popup-token");
  });

  it("fails closed after token failure without recording a loaded route", async () => {
    const msal = createMsal({ silentFailure: true, popupFailure: true });
    const result = await load({
      ssoEnabled: true,
      msal,
      allowedConsoleErrors: [/Token acquisition failed|Synthetic popup token failure|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    await result.window.Generic_OpenSidebar();
    expect(msal.instance.acquireTokenSilent).toHaveBeenCalledOnce();
    expect(msal.instance.acquireTokenPopup).toHaveBeenCalledOnce();
    expectSecureSsoFailure(result);
  });

  it("fails closed when asynchronous pane navigation rejects", async () => {
    const pane = createPaneMock();
    pane.navigate.mockRejectedValueOnce(new Error("Synthetic pane navigation failure"));
    const result = await load({
      ssoEnabled: true,
      pane,
      allowedConsoleErrors: [/Canvas navigation failed|Synthetic pane navigation failure|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    await result.window.Generic_OpenSidebar();
    const failedNavigation = pane.navigate.mock.calls[0][0];
    expectSecureSsoFailure(result);
    expect(() => result.window.SidebarSSO.consumeTokenHandoff(getHandoffId(failedNavigation))).toThrow(/missing, expired, or already used/);
  });

  it("supports the deployed MSAL 2.x client without an initialize method", async () => {
    const msal = createMsal();
    delete msal.instance.initialize;
    const result = await load({ ssoEnabled: true, msal });
    await result.window.Generic_OpenSidebar();
    expect(result.pane.navigate).toHaveBeenLastCalledWith(expect.objectContaining({
      webresourceName: "sidebar_sso_canvas",
    }));
  });

  it("bounds the no-account silent request before popup fallback", async () => {
    const msal = createMsal({ accounts: [] });
    msal.instance.ssoSilent.mockImplementation(() => new Promise(() => {}));
    const result = await load({ ssoEnabled: true, msal });
    vi.useFakeTimers();
    const opening = result.window.Generic_OpenSidebar();
    await vi.advanceTimersByTimeAsync(5001);
    expect(msal.instance.acquireTokenPopup).toHaveBeenCalledOnce();
    await opening;
    expect(result.pane.navigate).toHaveBeenLastCalledWith(expect.objectContaining({
      webresourceName: "sidebar_sso_canvas",
    }));
  });

  it("bounds popup authentication and ignores its late success", async () => {
    const popup = Promise.withResolvers();
    const msal = createMsal({ silentFailure: true });
    msal.instance.acquireTokenPopup.mockReturnValue(popup.promise);
    const result = await load({
      ssoEnabled: true, msal,
      allowedConsoleErrors: [/Popup token request timeout|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    vi.useFakeTimers();
    const opening = result.window.Generic_OpenSidebar();
    await vi.advanceTimersByTimeAsync(60001);
    await opening;
    expectSecureSsoFailure(result);
    popup.resolve({ accessToken: "late-popup-token", account: SYNTHETIC_MSAL_ACCOUNT });
    await vi.advanceTimersByTimeAsync(0);
    expectSecureSsoFailure(result);
    expect(msal.instance.setActiveAccount).not.toHaveBeenCalled();
  });

  it("allows explicit retry after a transient MSAL library failure", async () => {
    const result = await load({
      ssoEnabled: true, msal: { library: {} },
      allowedConsoleErrors: [/PublicClientApplication not found|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    await result.window.Generic_OpenSidebar();
    expectSecureSsoFailure(result);
    result.window.msal = createMsal().library;
    await result.window.Generic_OpenSidebar();
    expect(result.pane.navigate).toHaveBeenLastCalledWith(expect.objectContaining({ webresourceName: "sidebar_sso_canvas" }));
  });

  it("bounds a stalled SSO configuration read before acquiring credentials", async () => {
    const result = await load({
      ssoEnabled: true,
      allowedConsoleErrors: [/Dataverse.*timeout|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    result.retrieveRecord.mockImplementation(() => new Promise(() => {}));
    vi.useFakeTimers();
    const opening = result.window.Generic_OpenSidebar();
    await vi.advanceTimersByTimeAsync(10001);
    expectSecureSsoFailure(result);
    await opening;
    expect(result.msal.library.PublicClientApplication).not.toHaveBeenCalled();
  });

  it("uses the original MSAL client after initialize resolves its void contract", async () => {
    const msal = createMsal();
    const result = await load({ ssoEnabled: true, msal });
    await result.window.Generic_OpenSidebar();
    expect(msal.instance.initialize).toHaveBeenCalledOnce();
    expect(msal.instance.acquireTokenSilent).toHaveBeenCalledOnce();
    expect(result.pane.navigate).toHaveBeenCalledWith(expect.objectContaining({ webresourceName: "sidebar_sso_canvas" }));
    expect(result.window.__sidebarLoadedRoute).toBe("sso-canvas");
  });

  it("reuses an MSAL client only for the same identity configuration", async () => {
    const first = createMsal();
    const second = createMsal();
    const library = {
      LogLevel: { Error: 3 },
      PublicClientApplication: vi.fn()
        .mockImplementationOnce(function PublicClientApplication() { return first.instance; })
        .mockImplementationOnce(function PublicClientApplication() { return second.instance; }),
    };
    const result = await load({ ssoEnabled: true, msal: { library, instance: first.instance } });
    await result.window.Generic_OpenSidebar();

    const baseConfig = {
      clientId: result.configRecord.sidebar_auth_client_id,
      authority: `https://login.microsoftonline.com/${result.configRecord.sidebar_auth_tenant_id}`,
      redirectUri: result.configRecord.sidebar_auth_redirect_uri,
      scopes: [result.configRecord.sidebar_auth_api_scope],
      expectedAccount: { objectId: SYNTHETIC_MSAL_ACCOUNT.localAccountId, tenantId: SYNTHETIC_MSAL_ACCOUNT.tenantId },
    };
    await result.window.SidebarSSO.acquireToken(baseConfig);
    expect(library.PublicClientApplication).toHaveBeenCalledOnce();

    await result.window.SidebarSSO.acquireToken({
      ...baseConfig,
      clientId: "44444444-4444-4444-8444-444444444444",
    });
    expect(library.PublicClientApplication).toHaveBeenCalledTimes(2);
    expect(second.instance.acquireTokenSilent).toHaveBeenCalledOnce();
  });

  it.each([false, true])("binds cached accounts to the current Dynamics user regardless of order: %s", async (reverse) => {
    const wrong = { ...SYNTHETIC_MSAL_ACCOUNT, localAccountId: "77777777-7777-4777-8777-777777777777" };
    const accounts = reverse ? [SYNTHETIC_MSAL_ACCOUNT, wrong] : [wrong, SYNTHETIC_MSAL_ACCOUNT];
    const msal = createMsal({ accounts });
    const result = await load({ ssoEnabled: true, msal });
    await result.window.Generic_OpenSidebar();
    expect(msal.instance.acquireTokenSilent).toHaveBeenCalledWith(expect.objectContaining({ account: SYNTHETIC_MSAL_ACCOUNT }));
    expect(result.retrieveRecord).toHaveBeenCalledWith("systemuser", "66666666-6666-4666-8666-666666666666",
      "?$select=azureactivedirectoryobjectid");
  });

  it("rejects a popup identity mismatch without creating a token handoff", async () => {
    const msal = createMsal({ silentFailure: true });
    msal.instance.acquireTokenPopup.mockResolvedValue({
      accessToken: "wrong-user-token",
      account: { ...SYNTHETIC_MSAL_ACCOUNT, tenantId: "77777777-7777-4777-8777-777777777777" },
    });
    const result = await load({
      ssoEnabled: true, msal,
      allowedConsoleErrors: [/identity does not match|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    await result.window.Generic_OpenSidebar();
    expectSecureSsoFailure(result);
    expect(msal.instance.setActiveAccount).not.toHaveBeenCalled();
    expect(JSON.stringify(result.pane.navigate.mock.calls)).not.toContain("wrong-user-token");
  });

  it("requires a readable Entra identity mapping before constructing MSAL", async () => {
    const result = await load({
      ssoEnabled: true,
      allowedConsoleErrors: [/no verified Entra object identity|SSO Pane Navigation Failed|Secure navigation failed/],
    });
    result.retrieveRecord.mockImplementation(async (table) => table === "systemuser" ? {} : result.configRecord);
    await result.window.Generic_OpenSidebar();
    expectSecureSsoFailure(result);
    expect(result.msal.library.PublicClientApplication).not.toHaveBeenCalled();
  });

  it("retries SSO after failure and records the route only after the retry succeeds", async () => {
    const existingPane = createPaneMock();
    const msal = createMsal();
    msal.instance.acquireTokenSilent.mockRejectedValueOnce(new Error("Synthetic silent token failure"));
    msal.instance.acquireTokenPopup.mockRejectedValueOnce(new Error("Synthetic popup token failure"));
    const result = await load({
      ssoEnabled: true,
      existingPane,
      msal,
      allowedConsoleErrors: [/Token acquisition failed|Synthetic popup token failure|SSO Pane Navigation Failed|SSO navigation failed|Secure navigation failed/],
    });
    await result.window.Generic_OpenSidebar();
    expectSecureSsoFailure(result, existingPane);
    expect(msal.instance.acquireTokenSilent).toHaveBeenCalledOnce();

    await result.window.Generic_OpenSidebar();
    expect(msal.instance.acquireTokenSilent).toHaveBeenCalledTimes(2);
    expect(existingPane.navigate).toHaveBeenLastCalledWith(expect.objectContaining({ webresourceName: "sidebar_sso_canvas" }));
    expect(result.window.__sidebarLoadedConfigId).toBe(SYNTHETIC_CONFIG_ID);
    expect(result.window.__sidebarLoadedRoute).toBe("sso-canvas");
  });

  it("exposes an explicit retry action from the real SSO failure page", async () => {
    const retry = vi.fn().mockResolvedValue(undefined);
    resource = await loadSsoFallback({ retry });

    await resource.window.retryConnection();

    expect(retry).toHaveBeenCalledOnce();
    expect(resource.document.querySelector(".btn-retry").disabled).toBe(true);
    expect(resource.document.querySelector(".btn-retry").textContent).toBe("Retrying...");
  });

  it("consumes an in-memory handoff and sends the bearer only in the exchange header", async () => {
    const consumeTokenHandoff = vi.fn(() => ({
      userToken: "synthetic-canvas-token",
      tokenEndpoint: "https://agent.example.test/token",
    }));
    const fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: "synthetic-direct-line-token" }),
    });
    const dispatch = vi.fn();
    const next = vi.fn();
    let middleware;
    const webChat = {
      createDirectLine: vi.fn(() => ({ connection: "synthetic" })),
      createStore: vi.fn((_state, factory) => {
        middleware = factory({ dispatch })(next);
        return { dispatch };
      }),
      renderWebChat: vi.fn(),
    };
    const handoffId = "0123456789abcdef0123456789abcdef";
    const postMessage = vi.fn();
    resource = await loadSsoCanvas({ handoffId, consumeTokenHandoff, fetch, webChat, postMessage });
    await resource.settle();

    expect(consumeTokenHandoff).toHaveBeenCalledWith(handoffId);
    expect(fetch).toHaveBeenCalledWith("https://agent.example.test/token", {
      method: "GET",
      redirect: "error",
      signal: expect.anything(),
      headers: { Authorization: "Bearer synthetic-canvas-token" },
    });
    expect(webChat.renderWebChat).toHaveBeenCalledWith(
      expect.any(Object),
      resource.document.getElementById("webchat"),
    );
    expect(resource.window.location.search).toBe("");
    expect(postMessage).toHaveBeenCalledWith(
      { type: "sidebar-sso-canvas", handoffId, status: "ready" }, "https://contoso.crm.dynamics.com",
    );
    const connected = { type: "DIRECT_LINE/CONNECT_FULFILLED" };
    const oauth = {
      type: "DIRECT_LINE/INCOMING_ACTIVITY",
      payload: { activity: { from: { role: "bot" }, attachments: [{ contentType: "application/vnd.microsoft.card.oauth" }] } },
    };
    const message = {
      type: "DIRECT_LINE/INCOMING_ACTIVITY",
      payload: { activity: { type: "message", from: { role: "bot" }, text: "Review your sign-in policy." } },
    };
    for (const action of [connected, oauth, message]) {
      middleware(action);
      expect(next).toHaveBeenCalledWith(action);
    }
    expect(JSON.stringify(dispatch.mock.calls)).not.toContain("synthetic-canvas-token");
  });

  it("bounds the complete token exchange, including a stalled response body", async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => new Promise(() => {}),
    });
    const webChat = { createDirectLine: vi.fn(), createStore: vi.fn(), renderWebChat: vi.fn() };
    resource = await loadSsoCanvas({
      handoffId: "0123456789abcdef0123456789abcdef",
      consumeTokenHandoff: () => ({ userToken: "synthetic-token", tokenEndpoint }),
      fetch,
      webChat,
      allowedConsoleErrors: [/Initialization failed/],
    });
    await vi.advanceTimersByTimeAsync(15001);
    expect(resource.document.querySelector(".error-detail")?.textContent).toMatch(/timeout/i);
    expect(webChat.renderWebChat).not.toHaveBeenCalled();
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
  });

  it("disposes the exchange on navigation and never renders its late completion", async () => {
    const response = Promise.withResolvers();
    const webChat = { createDirectLine: vi.fn(), createStore: vi.fn(), renderWebChat: vi.fn() };
    const postMessage = vi.fn();
    resource = await loadSsoCanvas({
      handoffId: "0123456789abcdef0123456789abcdef",
      consumeTokenHandoff: () => ({ userToken: "synthetic-token", tokenEndpoint }),
      fetch: () => response.promise,
      webChat, postMessage,
    });
    resource.window.dispatchEvent(new resource.window.Event("pagehide"));
    response.resolve({ ok: true, json: async () => ({ token: "late-directline-token" }) });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(webChat.createDirectLine).not.toHaveBeenCalled();
    expect(webChat.renderWebChat).not.toHaveBeenCalled();
    expect(postMessage).not.toHaveBeenCalled();
  });

  it("fails clearly without claiming credentials when the approved Web Chat script is blocked", async () => {
    const consumeTokenHandoff = vi.fn();
    const fetch = vi.fn();
    resource = await loadSsoCanvas({
      handoffId: "0123456789abcdef0123456789abcdef",
      consumeTokenHandoff,
      fetch,
    });
    await resource.settle();
    expect(resource.document.querySelector(".error-detail").textContent).toMatch(/Web Chat library is unavailable/);
    expect(consumeTokenHandoff).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
    const dependency = resource.document.querySelector("script[src]");
    expect(dependency.src).not.toContain("/latest/");
    expect(dependency.integrity || dependency.getAttribute("integrity")).toMatch(/^sha384-/);
  });

  it("renders untrusted canvas errors as text instead of HTML", async () => {
    const maliciousDetail = '<img src=x onerror="window.__injected=true">Synthetic failure';
    const consumeTokenHandoff = vi.fn(() => {
      throw new Error(maliciousDetail);
    });
    resource = await loadSsoCanvas({
      handoffId: "0123456789abcdef0123456789abcdef",
      consumeTokenHandoff,
      fetch: vi.fn(),
      webChat: { createDirectLine: vi.fn(), createStore: vi.fn(), renderWebChat: vi.fn() },
    });
    await resource.settle();

    expect(resource.document.querySelector(".error-detail").textContent).toBe(maliciousDetail);
    expect(resource.document.querySelector(".error-message img")).toBeNull();
    expect(resource.window.__injected).toBeUndefined();
  });

  it("rejects expired SSO handoffs without navigating to anonymous content", async () => {
    const result = await load({ ssoEnabled: true });
    await result.window.Generic_OpenSidebar();
    const navigation = result.pane.navigate.mock.calls[0][0];
    vi.spyOn(result.window.Date, "now").mockReturnValue(Date.now() + 31000);
    expect(() => result.window.SidebarSSO.consumeTokenHandoff(getHandoffId(navigation)))
      .toThrow(/missing, expired, or already used/);
    expect(result.pane.navigate).not.toHaveBeenCalledWith(
      expect.objectContaining({ webresourceName: "sidebar_sidebar.html" }),
    );
  });
});