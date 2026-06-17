// Imperative, framework-agnostic controller for the StudiAssist chat launcher.
//
// This is a parameterized port of the production widget that ships to TYPO3
// customers (website/public/assets/chatbot-widget.js): same fixed bottom-right
// round button, online-pulse dot, teaser bubble, pop-in panel, ESC-to-close,
// focus handling, responsive breakpoints and reduced-motion support.
//
// Differences from the TYPO3 script:
//   * No speech-bubble icon (configurable: sparkle / cap / robot).
//   * Button + window colors are configurable via CSS custom properties.
//   * Chat URL is configurable (supports a `{lang}` placeholder).
//   * It is a SINGLETON with reference counting, so the React layer can mount
//     it from a Scrivito widget on any number of pages without ever creating
//     two launchers. Everything lives in a single `#studiassist-root` container
//     appended to <body>, so it floats above the page regardless of where in
//     the content tree the Scrivito widget was placed.

import { getIcon, CLOSE_ICON, PANEL_CLOSE_ICON } from "./icons";

const ROOT_ID = "studiassist-root";

const I18N = {
  de: {
    open: "StudiAssist Chat öffnen",
    close: "StudiAssist Chat schließen",
    window: "StudiAssist Chatfenster",
    dismiss: "Schließen",
  },
  en: {
    open: "Open StudiAssist Chat",
    close: "Close StudiAssist Chat",
    window: "StudiAssist Chat Window",
    dismiss: "Dismiss",
  },
};

// ---- Singleton state -------------------------------------------------------

let refCount = 0;
let els = null; // built DOM references
let pendingConfig = null; // config supplied before the DOM was built
const state = {
  open: false,
  lang: "de",
  iconStyle: "sparkle",
  chatUrl: "",
  resolvedUrl: "",
  teaserText: "",
  teaserShown: false,
  teaserDismissedForVisit: false,
};

// ---- Helpers ---------------------------------------------------------------

function isBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

function resolveLang(language) {
  if (language === "de" || language === "en") return language;
  const nav =
    (typeof navigator !== "undefined" &&
      (navigator.language || navigator.userLanguage)) ||
    "de";
  return String(nav).toLowerCase().startsWith("en") ? "en" : "de";
}

function resolveUrl(template, lang) {
  if (!template) return "";
  return template.indexOf("{lang}") !== -1
    ? template.replace(/\{lang\}/g, lang)
    : template;
}

function t(key) {
  return (I18N[state.lang] || I18N.de)[key];
}

// ---- Styles ----------------------------------------------------------------
// Ported from chatbot-widget.js; hard-coded colors swapped for CSS variables
// scoped under #studiassist-root. A plain two-stop gradient / solid rgba is
// declared first as a fallback, then progressively enhanced with color-mix()
// where supported.

function buildCss() {
  return `
    #${ROOT_ID} {
      --sa-btn-start: #8eb9dc;
      --sa-btn-end: #346895;
      --sa-btn-icon: #ffffff;
      --sa-window-bg: #ffffff;
      --sa-status: #34c759;
    }
    #studiassist-launcher {
      position: fixed;
      bottom: 30px;
      right: 30px;
      width: 78px;
      height: 78px;
      background: linear-gradient(145deg, var(--sa-btn-start), var(--sa-btn-end));
      background: linear-gradient(145deg, var(--sa-btn-start) 0%, color-mix(in srgb, var(--sa-btn-start), var(--sa-btn-end)) 58%, var(--sa-btn-end) 100%);
      color: var(--sa-btn-icon);
      padding: 0;
      border-radius: 50%;
      border: 3px solid rgba(255, 255, 255, 0.86);
      cursor: pointer;
      z-index: 9999;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 20px 42px rgba(31, 60, 91, 0.26), 0 6px 14px rgba(31, 60, 91, 0.16);
      transition: transform 180ms ease, box-shadow 180ms ease;
      -webkit-tap-highlight-color: transparent;
    }
    #studiassist-launcher::after {
      content: "";
      position: absolute;
      top: 9px;
      right: 9px;
      width: 14px;
      height: 14px;
      border-radius: 999px;
      background: var(--sa-status);
      border: 2.5px solid #ffffff;
      box-shadow: 0 0 0 0 color-mix(in srgb, var(--sa-status) 50%, transparent);
      animation: studiassist-pulse 2.4s ease-out infinite;
    }
    @keyframes studiassist-pulse {
      0%   { box-shadow: 0 0 0 0 color-mix(in srgb, var(--sa-status) 45%, transparent); }
      70%  { box-shadow: 0 0 0 8px color-mix(in srgb, var(--sa-status) 0%, transparent); }
      100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--sa-status) 0%, transparent); }
    }
    #studiassist-launcher:hover {
      transform: translateY(-3px) scale(1.02);
      box-shadow: 0 24px 50px rgba(31, 60, 91, 0.3), 0 8px 18px rgba(31, 60, 91, 0.18);
    }
    #studiassist-launcher:active {
      transform: translateY(0) scale(0.97);
    }
    #studiassist-launcher svg {
      position: relative;
      z-index: 1;
      width: 42px;
      height: 42px;
    }
    #studiassist-launcher:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--sa-btn-start) 45%, transparent), 0 12px 28px rgba(31, 60, 91, 0.22);
    }
    #studiassist-launcher[data-open="true"]::after,
    #studiassist-launcher[data-status="off"]::after { display: none; }

    #studiassist-teaser {
      position: fixed;
      bottom: 40px;
      right: 122px;
      width: max-content;
      max-width: min(280px, calc(100vw - 150px));
      color: #102844;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      z-index: 9998;
      display: none;
      opacity: 0;
      transform: translateY(8px) scale(0.98);
      transition: opacity 220ms ease, transform 220ms ease;
      cursor: pointer;
      pointer-events: none;
    }
    #studiassist-teaser[data-visible="true"] {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }
    #studiassist-teaser::after {
      content: "";
      position: absolute;
      right: -6px;
      bottom: 18px;
      width: 12px;
      height: 12px;
      background: #ffffff;
      transform: rotate(45deg);
      border-radius: 2px;
      box-shadow: 2px -2px 4px rgba(15, 31, 48, 0.04);
    }
    #studiassist-teaser-content {
      position: relative;
      width: max-content;
      max-width: 100%;
      background: #ffffff;
      border: 1px solid rgba(93, 141, 187, 0.16);
      border-radius: 18px;
      box-shadow: 0 14px 30px rgba(15, 31, 48, 0.16), 0 4px 10px rgba(15, 31, 48, 0.08);
      line-height: 1.25;
      padding: 12px 40px 12px 15px;
      font-size: 14px;
      font-weight: 750;
    }
    #studiassist-teaser-close {
      position: absolute;
      top: 6px;
      right: 6px;
      width: 22px;
      height: 22px;
      border: 0;
      background: transparent;
      color: #6b7785;
      cursor: pointer;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      line-height: 1;
    }
    #studiassist-teaser-close:hover { background: rgba(15, 31, 48, 0.06); }

    #studiassist-chatbox {
      position: fixed;
      border-radius: 24px;
      bottom: 122px;
      right: 32px;
      width: min(560px, calc(100vw - 64px));
      height: min(760px, calc(100dvh - 150px));
      border: 1px solid rgba(15, 31, 48, 0.08);
      z-index: 9999;
      display: none;
      background: var(--sa-window-bg);
      overflow: visible;
      box-shadow: 0 24px 60px rgba(15, 31, 48, 0.22), 0 8px 20px rgba(15, 31, 48, 0.12);
      animation: studiassist-pop-in 200ms cubic-bezier(.2,.8,.2,1);
      transform-origin: bottom right;
    }
    @keyframes studiassist-pop-in {
      from { opacity: 0; transform: translateY(10px) scale(0.97); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }

    #studiassist-close {
      position: absolute;
      top: -22px;
      right: -22px;
      z-index: 5;
      appearance: none;
      border: 0;
      background: #ffffff;
      color: #102844;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 12px 28px rgba(15, 31, 48, 0.18), 0 0 0 1px rgba(15, 31, 48, 0.08);
      transition: background 160ms ease, transform 160ms ease;
    }
    #studiassist-close:hover {
      background: #f4f8fb;
      transform: translateY(-1px);
    }
    #studiassist-close:focus-visible {
      outline: 2px solid var(--sa-btn-end);
      outline-offset: 2px;
    }

    #studiassist-iframe {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      border: 0;
      display: block;
      border-radius: inherit;
      background: var(--sa-window-bg);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.72);
    }

    @media (max-width: 1200px) {
      #studiassist-launcher { bottom: 24px; right: 24px; }
      #studiassist-teaser { bottom: 34px; right: 112px; }
      #studiassist-chatbox {
        bottom: 114px;
        right: 24px;
        width: min(500px, calc(100vw - 48px));
        height: min(720px, calc(100dvh - 144px));
      }
    }

    @media (max-width: 560px) {
      #studiassist-launcher {
        bottom: 16px;
        right: 16px;
        width: 64px;
        height: 64px;
      }
      #studiassist-launcher svg { width: 34px; height: 34px; }
      #studiassist-teaser {
        right: 16px;
        bottom: 92px;
        max-width: calc(100vw - 32px);
      }
      #studiassist-teaser::after {
        right: 26px;
        bottom: -5px;
      }
      #studiassist-chatbox {
        width: calc(100vw - 20px);
        height: calc(100dvh - 102px);
        right: 10px;
        bottom: 84px;
        border-radius: 20px;
      }
      #studiassist-close {
        top: 8px;
        right: 8px;
        width: 38px;
        height: 38px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #studiassist-launcher,
      #studiassist-launcher:hover,
      #studiassist-launcher:active,
      #studiassist-close,
      #studiassist-teaser {
        transition: none;
      }
      #studiassist-launcher::after { animation: none; }
      #studiassist-chatbox { animation: none; }
    }
  `;
}

// ---- Behavior --------------------------------------------------------------

function hideTeaser(dismissForVisit) {
  if (!els || !state.teaserShown) return;
  els.teaser.setAttribute("data-visible", "false");
  setTimeout(() => {
    if (els) els.teaser.style.display = "none";
  }, 220);
  state.teaserShown = false;
  if (dismissForVisit) state.teaserDismissedForVisit = true;
}

function showTeaser() {
  if (!els || !state.teaserText) return;
  if (state.teaserDismissedForVisit || state.open || state.teaserShown) return;
  els.teaser.style.display = "block";
  state.teaserShown = true;
  requestAnimationFrame(() => {
    if (els) els.teaser.setAttribute("data-visible", "true");
  });
}

function setOpen(open) {
  if (!els) return;
  state.open = open;
  els.wrapper.style.display = open ? "block" : "none";
  els.button.setAttribute("aria-expanded", open ? "true" : "false");
  els.button.setAttribute("data-open", open ? "true" : "false");
  els.button.setAttribute("aria-label", open ? t("close") : t("open"));
  els.button.title = open ? t("close") : t("open");
  els.button.innerHTML = open ? CLOSE_ICON : getIcon(state.iconStyle);
  if (open) {
    hideTeaser(false);
  } else {
    els.button.focus();
    setTimeout(showTeaser, 450);
  }
}

function toggleChat() {
  setOpen(!state.open);
}

function closeChat() {
  if (!state.open) return;
  setOpen(false);
}

// ---- Build / apply / destroy ----------------------------------------------

function build() {
  const root = document.createElement("div");
  root.id = ROOT_ID;

  const style = document.createElement("style");
  style.textContent = buildCss();

  const button = document.createElement("button");
  button.id = "studiassist-launcher";
  button.setAttribute("type", "button");
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");

  const wrapper = document.createElement("div");
  wrapper.id = "studiassist-chatbox";
  wrapper.setAttribute("role", "dialog");
  wrapper.setAttribute("aria-modal", "true");

  const iframe = document.createElement("iframe");
  iframe.id = "studiassist-iframe";
  iframe.setAttribute("tabindex", "0");

  const closeBtn = document.createElement("button");
  closeBtn.id = "studiassist-close";
  closeBtn.setAttribute("type", "button");
  closeBtn.innerHTML = PANEL_CLOSE_ICON;

  wrapper.appendChild(iframe);
  wrapper.appendChild(closeBtn);

  const teaser = document.createElement("div");
  teaser.id = "studiassist-teaser";
  teaser.setAttribute("role", "button");
  teaser.setAttribute("tabindex", "0");

  root.appendChild(style);
  root.appendChild(wrapper);
  root.appendChild(teaser);
  root.appendChild(button);
  document.body.appendChild(root);

  els = { root, style, button, wrapper, iframe, closeBtn, teaser };

  // Wire up events once.
  button.addEventListener("click", () => toggleChat());
  button.addEventListener("keydown", (e) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      toggleChat();
    }
  });
  closeBtn.addEventListener("click", closeChat);
  els.onKeydown = (e) => {
    if (state.open && e.key === "Escape") closeChat();
  };
  window.addEventListener("keydown", els.onKeydown);

  teaser.addEventListener("click", (e) => {
    if (e.target && e.target.id === "studiassist-teaser-close") return;
    hideTeaser(true);
    if (!state.open) toggleChat();
  });
  teaser.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      hideTeaser(true);
      if (!state.open) toggleChat();
    }
  });
}

function applyConfig(config) {
  if (!config) return;
  state.lang = resolveLang(config.language);
  state.iconStyle = config.iconStyle || "sparkle";
  state.chatUrl = config.chatUrl || "";
  state.teaserText = config.teaserText || "";

  if (!els) return;

  // Colors via CSS custom properties on the root container.
  const r = els.root.style;
  r.setProperty("--sa-btn-start", config.buttonColorStart || "#8eb9dc");
  r.setProperty("--sa-btn-end", config.buttonColorEnd || "#346895");
  r.setProperty("--sa-btn-icon", config.buttonIconColor || "#ffffff");
  r.setProperty("--sa-window-bg", config.windowBackgroundColor || "#ffffff");
  r.setProperty("--sa-status", config.statusDotColor || "#34c759");

  // Online status dot toggle.
  els.button.setAttribute("data-status", config.showStatusDot ? "on" : "off");

  // Labels (depend on resolved language).
  els.button.setAttribute("aria-label", state.open ? t("close") : t("open"));
  els.button.title = state.open ? t("close") : t("open");
  els.wrapper.setAttribute("aria-label", t("window"));
  els.iframe.setAttribute("title", t("window"));

  // Icon — only swap when closed (open state shows the close glyph).
  if (!state.open) els.button.innerHTML = getIcon(state.iconStyle);

  // Chat URL — only (re)assign when it actually changes to avoid reloading
  // the iframe on every re-render.
  const nextUrl = resolveUrl(state.chatUrl, state.lang);
  if (nextUrl && nextUrl !== state.resolvedUrl) {
    state.resolvedUrl = nextUrl;
    els.iframe.src = nextUrl;
  }

  // Teaser content + visibility.
  if (state.teaserText) {
    els.teaser.setAttribute("aria-label", state.teaserText);
    els.teaser.innerHTML = `
      <div id="studiassist-teaser-content">
        <span></span>
        <button id="studiassist-teaser-close" type="button" aria-label="${t(
          "dismiss"
        )}">×</button>
      </div>
    `;
    // Set text via textContent to avoid HTML injection from the attribute.
    els.teaser.querySelector("#studiassist-teaser-content span").textContent =
      state.teaserText;
    const teaserCloseEl = els.teaser.querySelector("#studiassist-teaser-close");
    if (teaserCloseEl) {
      teaserCloseEl.addEventListener("click", (e) => {
        e.stopPropagation();
        hideTeaser(true);
      });
    }
    requestAnimationFrame(showTeaser);
  } else {
    hideTeaser(false);
  }
}

function destroy() {
  if (!els) return;
  window.removeEventListener("keydown", els.onKeydown);
  if (els.root && els.root.parentNode) {
    els.root.parentNode.removeChild(els.root);
  }
  els = null;
  state.open = false;
  state.resolvedUrl = "";
  state.teaserShown = false;
  state.teaserDismissedForVisit = false;
}

// ---- Public API (used by the Scrivito component) ---------------------------

export function mountLauncher() {
  if (!isBrowser()) return;
  refCount += 1;
  if (!els) {
    build();
    if (pendingConfig) {
      applyConfig(pendingConfig);
      pendingConfig = null;
    }
  }
}

export function updateLauncher(config) {
  if (!isBrowser()) return;
  if (!els) {
    pendingConfig = config;
    return;
  }
  applyConfig(config);
}

export function unmountLauncher() {
  if (!isBrowser()) return;
  refCount = Math.max(0, refCount - 1);
  if (refCount === 0) destroy();
}
