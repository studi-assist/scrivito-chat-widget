/**
 * StudiAssist chat launcher — single-file drop-in for Hochschule Heilbronn.
 *
 * This is the simplest possible integration: one self-contained script, no
 * build step, no configuration. It mirrors the launcher StudiAssist ships to
 * other customers (one JS file that contains its own styling), but with HHN's
 * brand colors and chat URL baked in.
 *
 * Usage — add this to the page(s) that should show the chat:
 *   <script src="https://YOUR-HOST/studiassist-chat-hhn.js" defer></script>
 *
 * Everything below is hard-coded on purpose. If you need per-page placement,
 * editor-configurable colors, or a different icon, use the Scrivito widget in
 * ../scrivito/ instead.
 *
 * HHN brand colors (from the HHN corporate design):
 *   blue #354e91 · light-blue #009fd5 · teal #037484 · orange #e87109 · yellow #f8cc1c
 */
(function () {
  if (window.studiAssistChatInjected) return;
  window.studiAssistChatInjected = true;

  // ---- Hard-coded configuration --------------------------------------------
  var CHAT_URL = "https://hs-heilbronn.studi-assist.de/chat";

  var userLang = navigator.language || navigator.userLanguage || "de";
  var isEn = String(userLang).toLowerCase().indexOf("en") === 0;
  var L = {
    open: isEn ? "Open chat" : "Chat öffnen",
    close: isEn ? "Close chat" : "Chat schließen",
    window: isEn ? "Chat window" : "Chatfenster",
  };

  // ---- Icons (chat bubble — the icon used on the StudiAssist website) -------
  var chatIcon =
    '<svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M8.5 20.75c0-6.7 6.55-12.13 14.63-12.13s14.62 5.43 14.62 12.13-6.55 12.12-14.62 12.12c-1.42 0-2.79-.17-4.09-.5l-6.63 3.24c-.77.38-1.61-.37-1.3-1.17l1.88-5.02c-2.75-2.18-4.49-5.28-4.49-8.67Z" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M17.25 20.9h.04M23.25 20.9h.04M29.25 20.9h.04" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>' +
    "</svg>";
  var closeIcon =
    '<svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
    '<path d="M14.5 14.5 33.5 33.5M33.5 14.5 14.5 33.5" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round"/>' +
    "</svg>";
  var panelCloseIcon =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
    '<path fill-rule="evenodd" clip-rule="evenodd" d="M5.29289 5.29289C5.68342 4.90237 6.31658 4.90237 6.70711 5.29289L12 10.5858L17.2929 5.29289C17.6834 4.90237 18.3166 4.90237 18.7071 5.29289C19.0976 5.68342 19.0976 6.31658 18.7071 6.70711L13.4142 12L18.7071 17.2929C19.0976 17.6834 19.0976 18.3166 18.7071 18.7071C18.3166 19.0976 17.6834 19.0976 17.2929 18.7071L12 13.4142L6.70711 18.7071C6.31658 19.0976 5.68342 19.0976 5.29289 18.7071C4.90237 18.3166 4.90237 17.6834 5.29289 17.2929L10.5858 12L5.29289 6.70711C4.90237 6.31658 4.90237 5.68342 5.29289 5.29289Z" fill="currentColor"/>' +
    "</svg>";

  // ---- Styles (HHN brand colors baked in) ----------------------------------
  var style = document.createElement("style");
  style.innerHTML =
    "#studiassist-launcher{position:fixed;bottom:30px;right:30px;width:78px;height:78px;" +
    "background:linear-gradient(145deg,#009fd5 0%,#1b77b3 58%,#354e91 100%);color:#fff;padding:0;" +
    "border-radius:50%;border:3px solid rgba(255,255,255,.86);cursor:pointer;z-index:9999;display:flex;" +
    "justify-content:center;align-items:center;box-shadow:0 20px 42px rgba(31,60,91,.26),0 6px 14px rgba(31,60,91,.16);" +
    "transition:transform 180ms ease,box-shadow 180ms ease;-webkit-tap-highlight-color:transparent}" +
    "#studiassist-launcher::after{content:'';position:absolute;top:9px;right:9px;width:14px;height:14px;" +
    "border-radius:999px;background:#34c759;border:2.5px solid #fff;box-shadow:0 0 0 0 rgba(52,199,89,.5);" +
    "animation:studiassist-pulse 2.4s ease-out infinite}" +
    "@keyframes studiassist-pulse{0%{box-shadow:0 0 0 0 rgba(52,199,89,.45)}70%{box-shadow:0 0 0 8px rgba(52,199,89,0)}100%{box-shadow:0 0 0 0 rgba(52,199,89,0)}}" +
    "#studiassist-launcher:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 24px 50px rgba(31,60,91,.3),0 8px 18px rgba(31,60,91,.18)}" +
    "#studiassist-launcher:active{transform:translateY(0) scale(.97)}" +
    "#studiassist-launcher svg{position:relative;z-index:1;width:42px;height:42px}" +
    "#studiassist-launcher:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(0,159,213,.45),0 12px 28px rgba(31,60,91,.22)}" +
    "#studiassist-launcher[data-open='true']::after{display:none}" +
    "#studiassist-chatbox{position:fixed;border-radius:24px;bottom:122px;right:32px;width:min(560px,calc(100vw - 64px));" +
    "height:min(760px,calc(100dvh - 150px));border:1px solid rgba(15,31,48,.08);z-index:9999;display:none;background:#fff;" +
    "overflow:visible;box-shadow:0 24px 60px rgba(15,31,48,.22),0 8px 20px rgba(15,31,48,.12);" +
    "animation:studiassist-pop-in 200ms cubic-bezier(.2,.8,.2,1);transform-origin:bottom right}" +
    "@keyframes studiassist-pop-in{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}" +
    "#studiassist-close{position:absolute;top:-22px;right:-22px;z-index:5;appearance:none;border:0;background:#fff;color:#102844;" +
    "width:42px;height:42px;border-radius:50%;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;" +
    "box-shadow:0 12px 28px rgba(15,31,48,.18),0 0 0 1px rgba(15,31,48,.08);transition:background 160ms ease,transform 160ms ease}" +
    "#studiassist-close:hover{background:#f4f8fb;transform:translateY(-1px)}" +
    "#studiassist-close:focus-visible{outline:2px solid #354e91;outline-offset:2px}" +
    "#studiassist-iframe{position:relative;z-index:1;width:100%;height:100%;border:0;display:block;border-radius:inherit;" +
    "background:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.72)}" +
    "@media (max-width:1200px){#studiassist-launcher{bottom:24px;right:24px}#studiassist-chatbox{bottom:114px;right:24px;" +
    "width:min(500px,calc(100vw - 48px));height:min(720px,calc(100dvh - 144px))}}" +
    "@media (max-width:560px){#studiassist-launcher{bottom:16px;right:16px;width:64px;height:64px}" +
    "#studiassist-launcher svg{width:34px;height:34px}#studiassist-chatbox{width:calc(100vw - 20px);height:calc(100dvh - 102px);" +
    "right:10px;bottom:84px;border-radius:20px}#studiassist-close{top:8px;right:8px;width:38px;height:38px}}" +
    "@media (prefers-reduced-motion:reduce){#studiassist-launcher,#studiassist-launcher:hover,#studiassist-launcher:active,#studiassist-close{transition:none}" +
    "#studiassist-launcher::after{animation:none}#studiassist-chatbox{animation:none}}";
  document.head.appendChild(style);

  // ---- Elements ------------------------------------------------------------
  var button = document.createElement("button");
  button.id = "studiassist-launcher";
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-label", L.open);
  button.title = L.open;
  button.innerHTML = chatIcon;

  var wrapper = document.createElement("div");
  wrapper.id = "studiassist-chatbox";
  wrapper.setAttribute("role", "dialog");
  wrapper.setAttribute("aria-modal", "true");
  wrapper.setAttribute("aria-label", L.window);

  var iframe = document.createElement("iframe");
  iframe.id = "studiassist-iframe";
  iframe.src = CHAT_URL;
  iframe.setAttribute("title", L.window);
  iframe.setAttribute("tabindex", "0");

  var closeBtn = document.createElement("button");
  closeBtn.id = "studiassist-close";
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", L.close);
  closeBtn.innerHTML = panelCloseIcon;

  wrapper.appendChild(iframe);
  wrapper.appendChild(closeBtn);
  document.body.appendChild(wrapper);
  document.body.appendChild(button);

  // ---- Behavior ------------------------------------------------------------
  var open = false;

  function setOpen(next) {
    open = next;
    wrapper.style.display = open ? "block" : "none";
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.setAttribute("data-open", open ? "true" : "false");
    button.setAttribute("aria-label", open ? L.close : L.open);
    button.title = open ? L.close : L.open;
    button.innerHTML = open ? closeIcon : chatIcon;
    if (!open) button.focus();
  }

  button.addEventListener("click", function () {
    setOpen(!open);
  });
  button.addEventListener("keydown", function (e) {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setOpen(!open);
    }
  });
  closeBtn.addEventListener("click", function () {
    if (open) setOpen(false);
  });
  window.addEventListener("keydown", function (e) {
    if (open && e.key === "Escape") setOpen(false);
  });
})();
