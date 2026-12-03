import { afterEach, describe, expect, it, vi } from "vitest";
import { SYNTHETIC_CONFIG_ID, SYNTHETIC_MSAL_ACCOUNT } from "../fixtures/sidebar-configs.js";
import { loadLinkedAgentPicker, waitForCondition } from "../helpers/load-web-resource.js";
import { createXrmMock } from "../setup/xrm-mock.js";

function syntheticSidebarRecord() {
  return {
    sidebar_genericsidebarid: SYNTHETIC_CONFIG_ID,
    sidebar_title: "Synthetic Sidebar",
    sidebar_sso_enabled: true,
    sidebar_auth_client_id: "22222222-2222-4222-8222-222222222222",
    sidebar_auth_tenant_id: "33333333-3333-4333-8333-333333333333",
    sidebar_auth_api_scope: "api://synthetic.test/Test.Read",
    sidebar_auth_redirect_uri: "https://contoso.crm.dynamics.com/WebResources/sidebar_sso_canvas",
    sidebar_auth_scopes: "",
  };
}

function syntheticAgent(overrides = {}) {
  return {
    sidebar_genericsidebaragentid: "44444444-4444-4444-8444-444444444444",
    sidebar_name: "synthetic-agent",
    sidebar_agentkey: "synthetic-agent",
    sidebar_displayname: "Synthetic Agent",
    sidebar_description: "Synthetic agent for characterization",
    sidebar_tokenendpoint: "https://agent.example.test/token",
    sidebar_embedcode: "",
    sidebar_sortorder: 1,
    sidebar_isactive: true,
    sidebar_isdefaultagent: false,
    sidebar_authscopeoverride: "",
    sidebar_agenttype: "Copilot Studio",
    sidebar_iconurl: "",
    statecode: 0,
    statuscode: 1,
    ...overrides,
  };
}

describe("linked-agent picker characterization", () => {
  let resource;

  afterEach(() => {
    resource?.close();
    vi.useRealTimers();
  });

  function xrmForAgents(agentResult) {
    return createXrmMock({
      retrieveRecord: async (table) => table === "systemuser"
        ? { azureactivedirectoryobjectid: SYNTHETIC_MSAL_ACCOUNT.localAccountId }
        : syntheticSidebarRecord(),
      retrieveMultipleRecords: async (entityName) => {
        if (entityName === "sidebar_genericsidebaragent") return agentResult;
        if (entityName === "webresource") return { entities: [{ name: "sidebar_sso_canvas", webresourcetype: 1 }] };
        return { entities: [syntheticSidebarRecord()] };
      },
    });
  }

  it("discovers parent.Xrm and renders a successful active-agent query", async () => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm });
    expect(mocks.retrieveRecord).toHaveBeenCalled();
    expect(mocks.retrieveMultipleRecords).toHaveBeenCalledWith(
      "sidebar_genericsidebaragent",
      expect.stringContaining("statecode eq 0"),
    );
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(1);
    expect(resource.document.querySelector(".quickBtn").textContent).toContain("Synthetic Agent");
  });

  it("uses window.opener.Xrm when parent Xrm is unavailable", async () => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    resource = await loadLinkedAgentPicker({ openerXrm: mocks.xrm });
    expect(mocks.retrieveRecord).toHaveBeenCalled();
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(1);
  });

  it("renders an empty state after a successful empty Dataverse query", async () => {
    const mocks = xrmForAgents({ entities: [] });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm });
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(0);
    expect(resource.document.querySelector("#quickActions").textContent).toContain("No active agents are configured");
  });

  it.each([
    "Generic Sidebar Agent table is missing",
    "Read access to Generic Sidebar Agent was denied",
  ])("shows an actionable dependency error when %s", async (message) => {
    const mocks = xrmForAgents({ entities: [] });
    mocks.retrieveMultipleRecords.mockImplementation(async (entityName) => {
      if (entityName === "sidebar_genericsidebaragent") throw new Error(message);
      return { entities: [syntheticSidebarRecord()] };
    });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm,
      allowedConsoleErrors: [/Linked-agent initialization failed/],
    });
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(0);
    const alert = resource.document.querySelector("#quickActions [role='alert']");
    expect(alert?.textContent).toContain("Generic Sidebar Agent table");
    expect(alert?.textContent).toContain("read permissions");
    expect(resource.document.querySelector("#quickActions").textContent).not.toContain("No active agents are configured");
    expect(resource.document.querySelector("#welcomeText").textContent).not.toContain("bundled agent list");
    expect(resource.document.querySelector("#frame").getAttribute("src")).toBe("about:blank");
  });

  it("does not substitute preview agents when no Dataverse configuration exists", async () => {
    const mocks = createXrmMock({
      retrieveRecord: async () => { throw new Error("Synthetic configuration not found"); },
      retrieveMultipleRecords: async () => ({ entities: [] }),
    });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm,
      allowedConsoleErrors: [/Linked-agent initialization failed/],
    });
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(0);
    expect(resource.document.querySelector("#quickActions [role='alert']")?.textContent).toContain("sidebar configuration");
    expect(mocks.retrieveMultipleRecords).not.toHaveBeenCalledWith(
      "sidebar_genericsidebaragent",
      expect.anything(),
    );
  });

  it("surfaces default-configuration query failures without offering bundled agents", async () => {
    const mocks = createXrmMock({
      retrieveRecord: async () => { throw new Error("Synthetic configuration not found"); },
      retrieveMultipleRecords: async () => { throw new Error("Synthetic configuration read denied"); },
    });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm,
      query: "",
      allowedConsoleErrors: [/Linked-agent initialization failed/],
    });
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(0);
    expect(resource.document.querySelector("#quickActions [role='alert']")).not.toBeNull();
    expect(resource.document.querySelector("#welcomeText").textContent).not.toContain("bundled agent list");
    expect(mocks.retrieveMultipleRecords).toHaveBeenCalledOnce();
  });

  it.each(["not found", "access denied", "temporarily unavailable"])("does not substitute a default parent when the explicit parent is %s", async (failure) => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    mocks.retrieveRecord.mockRejectedValue(new Error(`Synthetic configuration ${failure}`));
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm,
      allowedConsoleErrors: [/Linked-agent initialization failed/],
    });
    expect(mocks.retrieveMultipleRecords).not.toHaveBeenCalled();
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(0);
    expect(resource.document.querySelector("[role=alert]")).not.toBeNull();
  });

  it("filters inactive rows returned despite the active query", async () => {
    const mocks = xrmForAgents({ entities: [syntheticAgent({ sidebar_isactive: false })] });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm });
    expect(mocks.retrieveMultipleRecords).toHaveBeenCalledWith(
      "sidebar_genericsidebaragent",
      expect.stringContaining("sidebar_isactive ne false"),
    );
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(0);
    expect(resource.document.querySelector("#quickActions").textContent).toContain("No active agents are configured");
  });

  it("currently substitutes bundled fallback agents when Dynamics Xrm is unavailable", async () => {
    resource = await loadLinkedAgentPicker();
    expect(resource.document.querySelectorAll(".quickBtn").length).toBeGreaterThan(0);
    expect(resource.document.querySelector("#welcomeText").textContent).toContain("Using the bundled agent list");
  });

  it("reads only history scoped to the current parent and Dynamics user", async () => {
    const sessions = [{ key: "44444444-4444-4444-8444-444444444444", ts: 1786545808000 }];
    const sessionKey = `ai_sessions:v2:${SYNTHETIC_CONFIG_ID}:66666666-6666-4666-8666-666666666666`;
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm, sessionData: sessions, sessionKey });
    expect(JSON.parse(resource.window.sessionStorage.getItem(sessionKey))).toEqual(sessions);
    const historyItems = resource.document.querySelectorAll("#historyList .historyItem");
    expect(historyItems).toHaveLength(1);
    expect(historyItems[0].textContent).toBe("Synthetic Agent");
  });

  it.each(["ai_sessions", `ai_sessions:v2:99999999-9999-4999-8999-999999999999:66666666-6666-4666-8666-666666666666`])(
    "does not reinterpret legacy or other-parent history: %s", async (sessionKey) => {
      const sessions = [{ key: "44444444-4444-4444-8444-444444444444", ts: 1786545808000 }];
      const mocks = xrmForAgents({ entities: [syntheticAgent()] });
      resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm, sessionData: sessions, sessionKey });
      expect(resource.document.querySelectorAll(".historyItem")).toHaveLength(0);
      expect(JSON.parse(resource.window.sessionStorage.getItem(sessionKey))).toEqual(sessions);
    },
  );

  it.each(["{", "{}", "null"])("keeps the picker usable with damaged scoped history: %s", async (sessionData) => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm, sessionData,
      sessionKey: `ai_sessions:v2:${SYNTHETIC_CONFIG_ID}:66666666-6666-4666-8666-666666666666`,
    });
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(1);
    expect(resource.document.querySelectorAll(".historyItem")).toHaveLength(0);
  });

  it("keeps static selection usable when history storage is denied", async () => {
    const mocks = xrmForAgents({ entities: [syntheticAgent({ sidebar_embedcode: "<p>Storage-independent agent</p>" })] });
    mocks.retrieveRecord.mockResolvedValue({ ...syntheticSidebarRecord(), sidebar_sso_enabled: false });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm, storageFailure: true });
    const button = resource.document.querySelector(".quickBtn");
    button.click();
    button.dispatchEvent(new resource.window.Event("animationend"));
    expect(resource.document.querySelector("#frame").srcdoc).toContain("Storage-independent agent");
    resource.document.querySelector("#btnReset").click();
    expect(resource.document.querySelectorAll(".quickBtn")).toHaveLength(1);
  });

  it.each(["shared-key", "__proto__"])("routes duplicate editable keys by unique agent row identity: %s", async (key) => {
    const mocks = xrmForAgents({ entities: [
      syntheticAgent({ sidebar_agentkey: key, sidebar_embedcode: "<p>First agent</p>" }),
      syntheticAgent({
        sidebar_genericsidebaragentid: "88888888-8888-4888-8888-888888888888",
        sidebar_agentkey: key, sidebar_embedcode: "<p>Second agent</p>",
      }),
    ] });
    mocks.retrieveRecord.mockResolvedValue({ ...syntheticSidebarRecord(), sidebar_sso_enabled: false });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm });
    const buttons = resource.document.querySelectorAll(".quickBtn");
    for (const [index, label] of ["First agent", "Second agent"].entries()) {
      buttons[index].click();
      buttons[index].dispatchEvent(new resource.window.Event("animationend"));
      expect(resource.document.querySelector("#frame").srcdoc).toContain(label);
    }
  });

  it("honors the newest click even when older button animations finish later", async () => {
    const mocks = xrmForAgents({ entities: [
      syntheticAgent({ sidebar_embedcode: "<p>Older click</p>" }),
      syntheticAgent({
        sidebar_genericsidebaragentid: "88888888-8888-4888-8888-888888888888",
        sidebar_embedcode: "<p>Newest click</p>",
      }),
    ] });
    mocks.retrieveRecord.mockResolvedValue({ ...syntheticSidebarRecord(), sidebar_sso_enabled: false });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm });
    const [older, newest] = resource.document.querySelectorAll(".quickBtn");
    older.click();
    newest.click();
    newest.dispatchEvent(new resource.window.Event("animationend"));
    older.dispatchEvent(new resource.window.Event("animationend"));
    expect(resource.document.querySelector("#frame").srcdoc).toContain("Newest click");
  });

  it("keeps the newest selection when an older token request completes last", async () => {
    const endpoint = "https://synthetic.environment.api.powerplatform.com/directline/token";
    const mocks = xrmForAgents({ entities: [
      syntheticAgent({ sidebar_tokenendpoint: `${endpoint}?agent=first` }),
      syntheticAgent({ sidebar_genericsidebaragentid: "88888888-8888-4888-8888-888888888888", sidebar_agentkey: "second", sidebar_displayname: "Second", sidebar_tokenendpoint: `${endpoint}?agent=second` }),
    ] });
    const first = Promise.withResolvers();
    const second = Promise.withResolvers();
    const acquireTokenSilent = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm,
      msal: {
        LogLevel: { Error: 3 },
        PublicClientApplication: class {
          initialize() { return Promise.resolve(); }
          getAllAccounts() { return [SYNTHETIC_MSAL_ACCOUNT]; }
          acquireTokenSilent(request) { return acquireTokenSilent(request); }
          setActiveAccount() {}
        },
      },
    });
    const buttons = resource.document.querySelectorAll(".quickBtn");
    const select = (button) => {
      button.click();
      button.dispatchEvent(new resource.window.Event("animationend"));
    };
    select(buttons[0]);
    await waitForCondition(() => acquireTokenSilent.mock.calls.length === 1, "first token request");
    select(buttons[1]);
    await waitForCondition(() => acquireTokenSilent.mock.calls.length === 2, "second token request");
    second.resolve({ accessToken: "second-token", account: SYNTHETIC_MSAL_ACCOUNT });
    const frame = resource.document.querySelector("#frame");
    await waitForCondition(() => frame.src.includes("handoffId"), "second navigation");
    const newest = frame.src;
    first.resolve({ accessToken: "first-token", account: SYNTHETIC_MSAL_ACCOUNT });
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(frame.src).toBe(newest);
    const id = new URLSearchParams(new URL(frame.src).searchParams.get("data")).get("handoffId");
    expect(resource.window.SidebarSSO.consumeTokenHandoff(id).userToken).toBe("second-token");
  });

  it("does not start authentication when a superseded configuration read finishes late", async () => {
    const endpoint = "https://synthetic.environment.api.powerplatform.com/directline/token";
    const mocks = xrmForAgents({ entities: [
      syntheticAgent({ sidebar_tokenendpoint: endpoint }),
      syntheticAgent({ sidebar_genericsidebaragentid: "88888888-8888-4888-8888-888888888888", sidebar_tokenendpoint: endpoint }),
    ] });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm });
    const oldConfig = Promise.withResolvers();
    let configReads = 0;
    mocks.retrieveRecord.mockImplementation(async (table) => {
      if (table === "systemuser") return { azureactivedirectoryobjectid: SYNTHETIC_MSAL_ACCOUNT.localAccountId };
      return ++configReads === 1 ? oldConfig.promise : syntheticSidebarRecord();
    });
    const authenticate = vi.fn().mockResolvedValue("selected-token");
    resource.window.SidebarSSO.acquireToken = authenticate;
    const buttons = resource.document.querySelectorAll(".quickBtn");
    buttons[0].click();
    buttons[0].dispatchEvent(new resource.window.Event("animationend"));
    await waitForCondition(() => configReads === 1, "older configuration read");
    buttons[1].click();
    buttons[1].dispatchEvent(new resource.window.Event("animationend"));
    await waitForCondition(() => resource.document.querySelector("#frame").src.includes("handoffId"), "current selection");
    oldConfig.resolve(syntheticSidebarRecord());
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(authenticate).toHaveBeenCalledOnce();
  });

  it("waits for the selected canvas and rejects wrong-origin, source and correlation readiness", async () => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    resource = await loadLinkedAgentPicker({ parentXrm: mocks.xrm });
    const ready = vi.fn();
    const id = "0123456789abcdef0123456789abcdef";
    resource.window.SidebarSSO.handlePaneNavigation = vi.fn((_config, pane) =>
      pane.navigate({ webresourceName: "sidebar_sso_canvas", data: `handoffId=${id}` }).then(ready));
    const button = resource.document.querySelector(".quickBtn");
    button.click();
    button.dispatchEvent(new resource.window.Event("animationend"));
    const frame = resource.document.querySelector("#frame");
    await waitForCondition(() => frame.src.includes("handoffId"), "canvas navigation");
    expect(ready).not.toHaveBeenCalled();
    const signal = (overrides = {}) => resource.window.dispatchEvent(new resource.window.MessageEvent("message", {
      origin: "https://contoso.crm.dynamics.com",
      source: frame.contentWindow,
      data: { type: "sidebar-sso-canvas", handoffId: id, status: "ready" },
      ...overrides,
    }));
    signal({ origin: "https://other.example.test" });
    signal({ source: resource.window });
    signal({ data: { type: "sidebar-sso-canvas", handoffId: "old-selection", status: "ready" } });
    await Promise.resolve();
    expect(ready).not.toHaveBeenCalled();
    signal();
    await waitForCondition(() => ready.mock.calls.length === 1, "verified canvas readiness");
  });

  it.each(["timeout", "error"])("fails closed when the selected canvas reports %s", async (failure) => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm, allowedConsoleErrors: [/Linked-agent sign-in failed/],
    });
    const id = "0123456789abcdef0123456789abcdef";
    resource.window.SidebarSSO.handlePaneNavigation = vi.fn((_config, pane) =>
      pane.navigate({ webresourceName: "sidebar_sso_canvas", data: `handoffId=${id}` }));
    vi.useFakeTimers();
    const button = resource.document.querySelector(".quickBtn");
    button.click();
    button.dispatchEvent(new resource.window.Event("animationend"));
    await vi.advanceTimersByTimeAsync(0);
    if (failure === "error") {
      resource.window.dispatchEvent(new resource.window.MessageEvent("message", {
        origin: "https://contoso.crm.dynamics.com",
        source: resource.document.querySelector("#frame").contentWindow,
        data: { type: "sidebar-sso-canvas", handoffId: id, status: "error" },
      }));
    }
    await vi.advanceTimersByTimeAsync(20001);
    expect(resource.document.querySelector(".emptyTxt").textContent).toMatch(
      failure === "timeout" ? /readiness timeout/ : /initialization failed/,
    );
    expect(resource.document.querySelector("#frame").src).toBe("about:blank");
    expect(resource.document.querySelector("#frame").hasAttribute("srcdoc")).toBe(false);
  });

  it("bounds a stalled canvas inventory read without starting authentication", async () => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm, allowedConsoleErrors: [/Linked-agent sign-in failed/],
    });
    mocks.retrieveMultipleRecords.mockImplementation(() => new Promise(() => {}));
    const authenticate = vi.fn();
    resource.window.SidebarSSO.handlePaneNavigation = authenticate;
    vi.useFakeTimers();
    const button = resource.document.querySelector(".quickBtn");
    button.click();
    button.dispatchEvent(new resource.window.Event("animationend"));
    await vi.advanceTimersByTimeAsync(10001);
    expect(resource.document.querySelector(".emptyTxt").textContent).toContain("Sign-in failed");
    expect(authenticate).not.toHaveBeenCalled();
  });

  it.each(["missing", "denied", "wrong-type"])("checks canonical canvas availability before authentication: %s", async (failure) => {
    const mocks = xrmForAgents({ entities: [syntheticAgent()] });
    const read = mocks.retrieveMultipleRecords.getMockImplementation();
    mocks.retrieveMultipleRecords.mockImplementation(async (table) => {
      if (table !== "webresource") return read(table);
      if (failure === "denied") throw new Error("Synthetic access denied");
      return { entities: failure === "missing" ? [] : [{ name: "sidebar_sso_canvas", webresourcetype: 3 }] };
    });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm,
      allowedConsoleErrors: [/Linked-agent sign-in failed/],
    });
    const authenticate = vi.fn().mockResolvedValue(undefined);
    resource.window.SidebarSSO.handlePaneNavigation = authenticate;
    const button = resource.document.querySelector(".quickBtn");
    button.click();
    button.dispatchEvent(new resource.window.Event("animationend"));
    await waitForCondition(() => authenticate.mock.calls.length > 0 ||
      resource.document.querySelector(".emptyTxt").textContent.includes("Sign-in failed"), "availability result");
    expect(authenticate).not.toHaveBeenCalled();
    const detail = resource.document.querySelector(".emptyTxt").textContent;
    expect(detail).toMatch(failure === "denied" ? /availability could not be verified/ : /missing or has the wrong type/);
    expect(resource.document.querySelector("#frame").src).toBe("about:blank");
  });

  it.each([false, true])("uses shared SSO and opaque handoff for a linked agent (invalid endpoint: %s)", async (invalid) => {
    const endpoint = invalid ? "https://attacker.example.test/directline/token"
      : "https://synthetic.environment.api.powerplatform.com/powervirtualagents/botsbyschema/synthetic/directline/token";
    const mocks = xrmForAgents({ entities: [syntheticAgent({ sidebar_tokenendpoint: endpoint })] });
    const acquireTokenSilent = vi.fn().mockResolvedValue({
      accessToken: "synthetic-linked-token", account: SYNTHETIC_MSAL_ACCOUNT, expiresOn: new Date("2030-01-01")
    });
    const msal = {
      LogLevel: { Error: 3 },
      PublicClientApplication: class PublicClientApplication {
        initialize() { return Promise.resolve(); }
        getAllAccounts() { return [SYNTHETIC_MSAL_ACCOUNT]; }
        acquireTokenSilent(request) { return acquireTokenSilent(request); }
        setActiveAccount() {}
      }
    };
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm, msal,
      allowedConsoleErrors: invalid ? [/approved Copilot Studio|SSO Pane Navigation Failed|Linked-agent sign-in failed/] : [],
    });
    const button = resource.document.querySelector(".quickBtn");
    button.click();
    button.dispatchEvent(new resource.window.Event("animationend"));
    await waitForCondition(() => invalid
      ? resource.document.querySelector(".emptyTxt").textContent.includes("Sign-in failed")
      : resource.document.querySelector("#frame").src.includes("handoffId"), "linked-agent secure navigation");
    const frame = resource.document.querySelector("#frame");
    if (invalid) {
      expect(frame.getAttribute("src")).toBe("about:blank");
      expect(acquireTokenSilent).not.toHaveBeenCalled();
    } else {
      const url = new URL(frame.src);
      expect(url.pathname).toBe("/WebResources/sidebar_sso_canvas");
      expect(url.search).not.toContain("synthetic-linked-token");
      expect(url.search).not.toContain("tokenEndpoint");
      const id = new URLSearchParams(url.searchParams.get("data")).get("handoffId");
      expect(resource.window.SidebarSSO.consumeTokenHandoff(id)).toEqual({
        tokenEndpoint: endpoint, userToken: "synthetic-linked-token", expiresAt: expect.any(Number)
      });
      expect(() => resource.window.SidebarSSO.consumeTokenHandoff(id)).toThrow(/already used/);
    }
  });
});