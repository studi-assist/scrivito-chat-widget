import * as React from "react";
import * as Scrivito from "scrivito";
import {
  mountLauncher,
  updateLauncher,
  unmountLauncher,
} from "./launcherController";

// The launcher itself is rendered imperatively into <body> by the singleton
// controller, so this component renders nothing in the page flow on the
// published site. In the Scrivito editor it renders a small inline marker so
// editors can locate, select and configure the widget.
Scrivito.provideComponent("StudiAssistChatWidget", ({ widget }) => {
  const config = {
    chatUrl:
      widget.get("chatUrl") || "https://hs-heilbronn.studi-assist.de/chat",
    language: widget.get("language") || "auto",
    iconStyle: widget.get("iconStyle") || "chat",
    buttonColorStart: widget.get("buttonColorStart") || "#8eb9dc",
    buttonColorEnd: widget.get("buttonColorEnd") || "#346895",
    buttonIconColor: widget.get("buttonIconColor") || "#ffffff",
    windowBackgroundColor: widget.get("windowBackgroundColor") || "#ffffff",
    statusDotColor: widget.get("statusDotColor") || "#34c759",
    // Boolean defaults to true when never set by an editor.
    showStatusDot: widget.get("showStatusDot") !== false,
    teaserText: widget.get("teaserText") || "",
  };

  // A primitive key so the config effect only re-runs on actual changes.
  const configKey = JSON.stringify(config);

  // Reference-counted mount: any number of placements share one launcher.
  React.useEffect(() => {
    mountLauncher();
    return () => unmountLauncher();
  }, []);

  // Apply (and live-update) the configuration.
  React.useEffect(() => {
    updateLauncher(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey]);

  if (Scrivito.isInPlaceEditingActive()) {
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 14px",
          borderRadius: "12px",
          border: "1px dashed rgba(52, 104, 149, 0.5)",
          background: "rgba(142, 185, 220, 0.12)",
          color: "#346895",
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontSize: "14px",
          fontWeight: 600,
        }}
      >
        StudiAssist chat launcher — shown bottom-right on this page. Configure
        icon, colors and chat URL in the widget properties.
      </div>
    );
  }

  return null;
});
