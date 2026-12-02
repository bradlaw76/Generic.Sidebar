/*
=============================================================================
COMPONENT:    Optional Authentication Product Regressions
FILE:         tests/dom/h007-optional-auth-regressions.test.js
VERSION:      1.1.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Vitest | jsdom | Synthetic Xrm boundary
OVERVIEW:     Protect static configured agents when optional SSO is unavailable.
ARCHITECTURE: Existing real-source loader and Xrm mocks; no runtime modifications.
FEATURES:     No-auth static selection, multiple agents, missing optional schema.
PREREQUISITES: Existing tests lockfile dependencies only.
SECURITY MODEL: Synthetic records and URLs; no browser/network/tenant operation.
KNOWN LIMITATIONS: Does not prove installed iframe or native Dynamics behavior.
TEST CASES:   H007/H008 canonical picker and Core optional-auth regressions.
CHANGELOG:    v1.1.0 2026-12-02 Supply actual Dataverse row identities.
              v1.0.0 2026-12-02 H011-R2 disjoint product regression increment.
NON-NEGOTIABLES: Never install a legacy SSO alias or treat mocks as native proof.
=============================================================================
*/
import { afterEach, describe, expect, it, vi } from "vitest";
import { SYNTHETIC_CONFIG_ID } from "../fixtures/sidebar-configs.js";
import { loadLinkedAgentPicker, loadSidebarScript, waitForCondition } from "../helpers/load-web-resource.js";
import { createXrmMock } from "../setup/xrm-mock.js";

describe("H007 optional authentication remains independent of static agents", () => {
  let resource;
  afterEach(() => resource?.close());

  it.each([false, true])("selects two static agents without SSO (optional schema missing: %s)", async (missingSchema) => {
    const config = {
      sidebar_genericsidebarid: SYNTHETIC_CONFIG_ID,
      sidebar_title: "Static agents",
      sidebar_sso_enabled: false,
    };
    const records = ["first", "second"].map((key, index) => ({
      sidebar_genericsidebaragentid: `44444444-4444-4444-8444-44444444444${index}`,
      sidebar_agentkey: key,
      sidebar_displayname: `Static ${key}`,
      sidebar_embedcode: `<iframe src="https://${key}.example.test/chat"></iframe>`,
      sidebar_sortorder: index,
      sidebar_isactive: true,
      statecode: 0,
    }));
    const mocks = createXrmMock({
      retrieveRecord: async (_table, _id, query) => {
        if (missingSchema && query.includes("sidebar_sso_enabled")) {
          throw new Error("Could not find a property named 'sidebar_sso_enabled'");
        }
        return config;
      },
      retrieveMultipleRecords: async () => ({ entities: records }),
    });
    const constructMsal = vi.fn(function PublicClientApplication() {
      throw new Error("Static embedding must never construct an authentication client");
    });
    resource = await loadLinkedAgentPicker({
      parentXrm: mocks.xrm, msal: { PublicClientApplication: constructMsal },
    });
    delete resource.window.SidebarSSO;
    for (const [index, key] of ["first", "second"].entries()) {
      const button = resource.document.querySelectorAll(".quickBtn")[index];
      button.click();
      button.dispatchEvent(new resource.window.Event("animationend"));
      await waitForCondition(
        () => resource.document.querySelector("#frame").srcdoc.includes(`https://${key}.example.test/chat`),
        `static ${key} selection`,
      );
      expect(resource.document.querySelector("#changeAgentLabel").textContent).toBe(`Static ${key}`);
      const embedded = new resource.window.DOMParser().parseFromString(
        resource.document.querySelector("#frame").srcdoc, "text/html",
      );
      expect(embedded.querySelector("iframe").getAttribute("src")).toBe(`https://${key}.example.test/chat`);
    }
    expect(constructMsal).not.toHaveBeenCalled();
    expect(mocks.retrieveRecord).toHaveBeenCalledTimes(missingSchema ? 2 : 1);
    expect(resource.document.querySelector("#frame").src).toBe("about:blank");
  });

  it("opens Core with all optional SSO script loads unavailable and never requests them", async () => {
    const mocks = createXrmMock({
      configRecord: {
        sidebar_genericsidebarid: SYNTHETIC_CONFIG_ID,
        sidebar_title: "Core without optional enterprise installation",
        sidebar_sso_enabled: false,
      },
    });
    resource = await loadSidebarScript({ xrm: mocks.xrm, scriptLoad: "failure" });
    await resource.window.Generic_OpenSidebar();
    expect(mocks.pane.navigate).toHaveBeenCalledWith(expect.objectContaining({
      webresourceName: "sidebar_sidebar.html",
    }));
    expect(resource.window.document.querySelectorAll("script[src]")).toHaveLength(0);
    expect(mocks.xrm.Navigation.openAlertDialog).not.toHaveBeenCalled();
  });
});
