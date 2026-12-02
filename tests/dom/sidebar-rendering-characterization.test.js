import { afterEach, describe, expect, it, vi } from "vitest";
import { SYNTHETIC_CONFIG_ID, createSidebarConfig } from "../fixtures/sidebar-configs.js";
import { loadSidebarHtml } from "../helpers/load-web-resource.js";
import { createPopupMock } from "../setup/browser-mocks.js";
import { createXrmMock } from "../setup/xrm-mock.js";

describe("sidebar rendering characterization", () => {
  let resource;

  afterEach(() => {
    resource?.close();
    vi.useRealTimers();
  });

  async function render(config, options = {}) {
    const { xrm, retrieveRecord } = createXrmMock({
      retrieveRecord: options.retrieveRecord || (async () => config),
      retrieveMultipleRecords: options.retrieveMultipleRecords,
    });
    resource = await loadSidebarHtml({
      xrm,
      popup: options.popup,
      query: options.query ?? `?data=configId%3D${SYNTHETIC_CONFIG_ID}`,
    });
    await resource.render();
    return { ...resource, retrieveRecord };
  }

  it("shows the current missing-config placeholder without retrieving a record", async () => {
    const result = await render(createSidebarConfig(), { query: "" });
    expect(result.document.querySelector("#host").textContent).toContain("No configuration selected.");
    expect(result.retrieveRecord).not.toHaveBeenCalled();
  });

  it("runs initialization through the production window load listener", async () => {
    const config = createSidebarConfig();
    const { xrm, retrieveRecord } = createXrmMock({ retrieveRecord: async () => config });
    resource = await loadSidebarHtml({ xrm, query: `?data=configId%3D${SYNTHETIC_CONFIG_ID}` });
    expect(resource.document.querySelectorAll("#panelContainer iframe")).toHaveLength(0);

    await resource.initializeFromLoad();

    expect(retrieveRecord).toHaveBeenCalledOnce();
    expect(resource.document.querySelectorAll("#panelContainer iframe")).toHaveLength(1);
    expect(resource.document.querySelector("#panelContainer iframe").src).toBe("https://example.test/app");
  });

  it("renders retrieval success and displays retrieval failures as text", async () => {
    let result = await render(createSidebarConfig());
    expect(result.document.querySelectorAll("#panelContainer iframe")).toHaveLength(1);
    resource.close();

    result = await render(createSidebarConfig(), {
      retrieveRecord: async () => { throw new Error("<strong>Synthetic failure</strong>"); },
    });
    expect(result.document.querySelector("#host .error strong")).toBeNull();
    expect(result.document.querySelector("#host .error").textContent).toContain("<strong>Synthetic failure</strong>");
  });

  it("recovers from a failed configuration read without refreshing the application", async () => {
    const config = createSidebarConfig();
    const retrieveRecord = vi.fn().mockRejectedValueOnce(new Error("Synthetic temporary read failure"))
      .mockResolvedValue(config);
    const result = await render(config, { retrieveRecord });
    expect(result.document.querySelector("#host .error").textContent).toContain("temporary read failure");
    result.document.querySelector("#host .error button").click();
    await vi.waitFor(() => expect(result.document.querySelector("#panelContainer iframe")).not.toBeNull());
    expect(result.document.querySelector("#host .error")).toBeNull();
    expect(result.document.querySelector("#panelContainer iframe").src).toBe("https://example.test/app");
  });

  it("bounds a stalled Core read and allows a later read to recover in the same page", async () => {
    const config = createSidebarConfig();
    const { xrm } = createXrmMock({
      retrieveRecord: vi.fn().mockImplementationOnce(() => new Promise(() => {})).mockResolvedValue(config),
    });
    resource = await loadSidebarHtml({ xrm, query: `?configId=${SYNTHETIC_CONFIG_ID}` });
    vi.useFakeTimers();
    const loading = resource.render();
    await vi.advanceTimersByTimeAsync(10001);
    expect(resource.document.querySelector("#host .error")?.textContent).toMatch(/timeout/i);
    await loading;
    await resource.render();
    expect(resource.document.querySelector("#panelContainer iframe").src).toBe("https://example.test/app");
  });

  it("does not replace the latest configuration with an older delayed read", async () => {
    const pending = Promise.withResolvers();
    const config = createSidebarConfig();
    const { xrm, retrieveRecord } = createXrmMock({
      retrieveRecord: vi.fn().mockReturnValueOnce(pending.promise).mockResolvedValue(config),
    });
    resource = await loadSidebarHtml({ xrm, query: `?configId=${SYNTHETIC_CONFIG_ID}` });
    const older = resource.render();
    await vi.waitFor(() => expect(retrieveRecord).toHaveBeenCalledOnce());
    const latestId = "77777777-7777-4777-8777-777777777777";
    resource.window.history.replaceState(null, "", `?configId=${latestId}`);
    await resource.render();
    const frame = resource.document.querySelector("#panelContainer iframe");
    pending.resolve(createSidebarConfig({ sidebar_embedcode: "https://older.example.test/app" }));
    await older;
    expect(resource.document.querySelector("#panelContainer iframe")).toBe(frame);
    expect(frame.dataset.configId).toBe(latestId);
  });

  it("disposes popup, frames and polling on page exit and ignores an in-flight read", async () => {
    const config = createSidebarConfig();
    const pending = Promise.withResolvers();
    const retrieveRecord = vi.fn().mockResolvedValueOnce(config).mockReturnValueOnce(pending.promise);
    const popup = createPopupMock();
    const result = await render(config, { retrieveRecord, popup });
    result.window.popOutPanel();
    const clearInterval = vi.spyOn(result.window, "clearInterval");
    result.window.history.replaceState(null, "", "?configId=77777777-7777-4777-8777-777777777777");
    const loading = result.render();
    await vi.waitFor(() => expect(retrieveRecord).toHaveBeenCalledTimes(2));
    result.window.dispatchEvent(new result.window.Event("pagehide"));
    expect(popup.close).toHaveBeenCalledOnce();
    expect(clearInterval).toHaveBeenCalledOnce();
    expect(result.document.querySelectorAll("#panelContainer iframe")).toHaveLength(0);
    pending.resolve(config);
    await loading;
    expect(result.document.querySelectorAll("#panelContainer iframe")).toHaveLength(0);
  });

  it("reinitializes disposed frames when restored from the browser back-forward cache", async () => {
    const config = createSidebarConfig();
    const result = await render(config);
    const oldFrame = result.document.querySelector("#panelContainer iframe");
    result.window.dispatchEvent(new result.window.PageTransitionEvent("pagehide", { persisted: true }));
    result.window.dispatchEvent(new result.window.PageTransitionEvent("pageshow", { persisted: true }));
    await vi.waitFor(() => expect(result.document.querySelector("#panelContainer iframe")).not.toBeNull());
    expect(result.document.querySelector("#panelContainer iframe")).not.toBe(oldFrame);
    expect(result.retrieveRecord).toHaveBeenCalledTimes(2);
  });

  it("does not intercept native hyperlink or button activation outside panel actions", async () => {
    const result = await render(createSidebarConfig({
      sidebar_instructions: '<a href="#native-menu">Native link</a><button type="button">Native action</button>',
    }));
    for (const element of result.document.querySelectorAll("#instBody a, #instBody button")) {
      const event = new result.window.MouseEvent("click", { bubbles: true, cancelable: true });
      expect(element.dispatchEvent(event)).toBe(true);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(result.browser.open).not.toHaveBeenCalled();
  });

  it("shows no-panels state for an empty configuration", async () => {
    const result = await render(createSidebarConfig({ sidebar_embedcode: "" }));
    expect(result.document.querySelector("#host").textContent).toContain("No panels configured.");
  });

  it("renders one slot-1 panel without showing the tab row", async () => {
    const result = await render(createSidebarConfig());
    expect(result.document.querySelectorAll("#panelContainer iframe")).toHaveLength(1);
    expect(result.document.querySelector("#tabRow").style.display).toBe("none");
  });

  it.each([2, 3, 4])("preserves the Core single-panel contract in sparse slot %s", async (slot) => {
    const config = createSidebarConfig({
      sidebar_embedcode: "",
      [`sidebar_title${slot}`]: `Slot ${slot}`,
      [`sidebar_embedcode${slot}`]: `https://slot-${slot}.example.test/app`,
    });
    const result = await render(config);
    expect(result.document.querySelectorAll("#panelContainer iframe")).toHaveLength(1);
    expect(result.document.querySelector("#tabRow").style.display).toBe("none");
  });

  it("creates titled tabs and all panel iframes up front", async () => {
    const result = await render(createSidebarConfig({
      sidebar_title2: "Secondary",
      sidebar_embedcode2: "https://secondary.example.test/app",
    }));
    const tabs = [...result.document.querySelectorAll(".tab")];
    const iframes = [...result.document.querySelectorAll("#panelContainer iframe")];
    expect(tabs.map((tab) => tab.textContent)).toEqual(["Primary", "Secondary"]);
    expect(iframes).toHaveLength(2);
    expect(iframes.map((frame) => frame.style.display)).toEqual(["block", "none"]);
  });

  it("renders current rich instructions and preserves iframe identity during tab switching", async () => {
    const result = await render(createSidebarConfig({
      sidebar_instructions: "<strong>Current rich instructions</strong>",
      sidebar_title2: "Secondary",
      sidebar_embedcode2: "https://secondary.example.test/app",
    }));
    const originalFrames = [...result.document.querySelectorAll("#panelContainer iframe")];
    expect(result.document.querySelector("#instBody strong")?.textContent).toBe("Current rich instructions");

    result.document.querySelectorAll(".tab")[1].click();
    const switchedFrames = [...result.document.querySelectorAll("#panelContainer iframe")];
    expect(switchedFrames[0]).toBe(originalFrames[0]);
    expect(switchedFrames[1]).toBe(originalFrames[1]);
    expect(switchedFrames.map((frame) => frame.style.display)).toEqual(["none", "block"]);
    expect(result.window.sessionStorage.getItem(`sidebar_activePanel_${SYNTHETIC_CONFIG_ID}`)).toBe("1");
  });

  it("restores the saved active panel from sessionStorage", async () => {
    const config = createSidebarConfig({
      sidebar_title2: "Secondary",
      sidebar_embedcode2: "https://secondary.example.test/app",
    });
    const { xrm } = createXrmMock({ retrieveRecord: async () => config });
    resource = await loadSidebarHtml({ xrm, query: `?data=configId%3D${SYNTHETIC_CONFIG_ID}` });
    resource.window.sessionStorage.setItem(`sidebar_activePanel_${SYNTHETIC_CONFIG_ID}`, "1");
    await resource.render();
    expect([...resource.document.querySelectorAll("#panelContainer iframe")].map((frame) => frame.style.display))
      .toEqual(["none", "block"]);
  });

  it("characterizes direct URL, webresource, raw HTML, and iframe-snippet resolution", async () => {
    let result = await render(createSidebarConfig());
    expect(result.document.querySelector("iframe").src).toBe("https://example.test/app");
    resource.close();

    result = await render(createSidebarConfig({ sidebar_embedcode: "webresource:synthetic_resource.html" }));
    expect(result.document.querySelector("iframe").src).toBe("https://contoso.crm.dynamics.com/WebResources/synthetic_resource.html");
    resource.close();

    result = await render(createSidebarConfig({ sidebar_embedcode: "<main id='raw-marker'>Raw</main>" }));
    expect(result.document.querySelector("iframe").srcdoc).toContain("raw-marker");
    expect(result.document.querySelector("iframe").dataset.hasEmbeddedIframe).toBe("false");
    resource.close();

    result = await render(createSidebarConfig({
      sidebar_embedcode: "<iframe src='https://widget.example.test/embed'></iframe>",
    }));
    const snippetFrame = result.document.querySelector("iframe");
    expect(snippetFrame.srcdoc).toContain("widget.example.test/embed");
    expect(snippetFrame.dataset.hasEmbeddedIframe).toBe("true");
    expect(snippetFrame.dataset.popoutUrl).toBe("https://widget.example.test/embed");
  });

  it("records the current unconditional permission string and absent sandbox/title", async () => {
    const result = await render(createSidebarConfig());
    const iframe = result.document.querySelector("#panelContainer iframe");
    expect(iframe.getAttribute("allow")).toBe("clipboard-write; microphone; camera; autoplay; encrypted-media");
    expect(iframe.hasAttribute("sandbox")).toBe(false);
    expect(iframe.hasAttribute("title")).toBe(false);
  });

  it("accepts a synthetic HTTPS origin without a future environment-ceiling policy", async () => {
    const result = await render(createSidebarConfig({ sidebar_embedcode: "https://outside-ceiling.example.test/app" }));
    expect(result.document.querySelector("iframe").src).toBe("https://outside-ceiling.example.test/app");
  });

  it("applies and toggles current URL-only phone zoom behavior", async () => {
    const result = await render(createSidebarConfig({ sidebar_title1: "Synthetic Phone" }));
    const iframe = result.document.querySelector("iframe");
    expect(iframe.classList.contains("force-zoom")).toBe(true);
    result.window.toggleZoom();
    expect(iframe.classList.contains("force-zoom")).toBe(false);
  });

  it("keeps HTML embeds ineligible for zoom", async () => {
    const result = await render(createSidebarConfig({
      sidebar_title1: "Synthetic Phone",
      sidebar_embedcode: "<div>Phone HTML</div>",
    }));
    expect(result.document.querySelector("#zoomToggle").style.display).toBe("none");
  });

  it("characterizes pop-out eligibility, retained reference, and identity-preserving restore", async () => {
    const popup = createPopupMock();
    const result = await render(createSidebarConfig(), { popup });
    const iframe = result.document.querySelector("iframe");
    expect(result.document.querySelector("#popoutBtn").style.display).toBe("block");

    result.window.popOutPanel();
    expect(result.browser.open).toHaveBeenCalledWith(
      "https://example.test/app",
      "SidebarPopout",
      expect.stringContaining("width=450"),
    );
    result.window.focusPopoutWindow();
    expect(popup.focus).toHaveBeenCalled();
    expect(result.document.querySelector("#popoutPlaceholder").classList.contains("active")).toBe(true);
    result.window.restoreEmbeddedContent();
    expect(result.document.querySelector("iframe")).toBe(iframe);
    expect(popup.close).toHaveBeenCalled();
  });

  it("keeps panel actions in their own flow row and popout recovery below the selectable tabs", async () => {
    const popup = createPopupMock();
    const result = await render(createSidebarConfig({
      sidebar_title2: "Secondary",
      sidebar_embedcode2: "https://secondary.example.test/app",
    }), { popup });
    const tabs = result.document.querySelectorAll(".tab");
    const action = result.document.querySelector("#popoutBtn");
    expect(action.closest('[role="group"]')?.getAttribute("aria-label")).toBe("Panel actions");
    expect(result.window.getComputedStyle(action).position).not.toBe("absolute");
    expect(result.window.getComputedStyle(result.document.querySelector("#tabRow")).flexWrap).toBe("wrap");
    expect(result.document.querySelector("#popoutPlaceholder").parentElement.id).toBe("panelContainer");
    tabs[1].click();
    expect(result.browser.open).not.toHaveBeenCalled();
    result.window.popOutPanel();
    expect(result.browser.open).toHaveBeenCalledWith(
      "https://secondary.example.test/app", "SidebarPopout", expect.any(String),
    );
    tabs[0].click();
    expect(popup.close).toHaveBeenCalledOnce();
    expect(result.document.querySelector("#popoutPlaceholder").classList.contains("active")).toBe(false);
    expect(tabs[0].classList.contains("active")).toBe(true);
  });

  it("leaves embedded content visible when the popup is blocked", async () => {
    const result = await render(createSidebarConfig(), { popup: null });
    const iframe = result.document.querySelector("iframe");
    result.window.popOutPanel();
    expect(result.browser.open).toHaveBeenCalled();
    expect(result.document.querySelector("#popoutPlaceholder").classList.contains("active")).toBe(false);
    expect(iframe.style.display).toBe("block");
  });

  it("uses only Alt+number for current keyboard tab activation", async () => {
    const result = await render(createSidebarConfig({
      sidebar_title2: "Secondary",
      sidebar_embedcode2: "https://secondary.example.test/app",
    }));
    const tabs = result.document.querySelectorAll(".tab");
    tabs[0].focus();
    result.document.dispatchEvent(new result.window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(tabs[0].classList.contains("active")).toBe(true);
    result.document.dispatchEvent(new result.window.KeyboardEvent("keydown", { key: "2", altKey: true, bubbles: true }));
    expect(tabs[1].classList.contains("active")).toBe(true);
  });

  it.each([1, 2, 3, 4, 100000004])("integrates linked agents in slot %s without replacing sibling frames", async (slot) => {
    const config = createSidebarConfig({
      sidebar_agentmenutab: slot,
      sidebar_title2: "Second",
      sidebar_embedcode2: "https://second.example.test",
      sidebar_title3: "Third",
      sidebar_embedcode3: "https://third.example.test",
      sidebar_title4: "Fourth",
      sidebar_embedcode4: "https://fourth.example.test",
    });
    const result = await render(config, {
      retrieveMultipleRecords: async () => ({ entities: [{ sidebar_genericsidebaragentid: SYNTHETIC_CONFIG_ID }] }),
    });
    const index = slot > 4 ? slot - 100000001 : slot - 1;
    const frames = [...result.document.querySelectorAll(".panel-frame")];
    expect(frames).toHaveLength(4);
    expect(frames[index].src).toContain(`/WebResources/vz_AgentSidePanelHTML.html?configId=${SYNTHETIC_CONFIG_ID}&v=2.2.0`);
    result.document.querySelectorAll(".tab")[index].click();
    expect(frames[index].style.display).toBe("block");
    result.document.querySelectorAll(".tab")[0].click();
    expect([...result.document.querySelectorAll(".panel-frame")]).toEqual(frames);
    expect(result.window.sessionStorage.getItem(`sidebar_activePanel_${SYNTHETIC_CONFIG_ID}`)).toBe("0");
  });

  it("surfaces a configured linked-agent dependency failure instead of silently showing the original embed", async () => {
    const result = await render(createSidebarConfig({ sidebar_agentmenutab: 2 }), {
      retrieveMultipleRecords: async () => { throw new Error("Linked-agent read denied"); },
    });
    expect(result.document.querySelector("#host .error").textContent).toContain("Linked-agent read denied");
    expect(result.document.querySelectorAll(".panel-frame")).toHaveLength(0);
  });

  it("retains direct panels after a successful empty linked-agent query", async () => {
    const result = await render(createSidebarConfig({ sidebar_agentmenutab: 1 }));
    expect(result.document.querySelector(".panel-frame").src).toBe("https://example.test/app");
  });
});