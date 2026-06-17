// SVG icons for the StudiAssist chat launcher.
//
// All glyphs use `currentColor`, so the button's text color (set from the
// `buttonIconColor` attribute) drives the icon color. The default `chat` glyph
// is the speech bubble used on the StudiAssist website; `sparkle`, `cap` and
// `robot` are non-bubble alternatives.
//
// Each icon is returned as a markup string because the launcher is built with
// imperative DOM (`element.innerHTML = ...`), mirroring the existing
// production widget at website/public/assets/chatbot-widget.js.

const SPARKLE = `
  <svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 5.5c1.1 8.2 5.3 12.4 13.5 13.5C29.3 20.1 25.1 24.3 24 32.5 22.9 24.3 18.7 20.1 10.5 19 18.7 17.9 22.9 13.7 24 5.5Z" fill="currentColor"/>
    <path d="M37.5 27c.5 3.4 2.1 5 5.5 5.5-3.4.5-5 2.1-5.5 5.5-.5-3.4-2.1-5-5.5-5.5 3.4-.5 5-2.1 5.5-5.5Z" fill="currentColor"/>
  </svg>
`;

const CAP = `
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 9.5 5.5 18 24 26.5 42.5 18 24 9.5Z" fill="currentColor"/>
    <path d="M13.5 22.5V31c0 2.9 4.7 5.2 10.5 5.2S34.5 33.9 34.5 31v-8.5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M42.5 18v9.5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="42.5" cy="29.5" r="2.1" fill="currentColor"/>
  </svg>
`;

const ROBOT = `
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <rect x="10.5" y="16.5" width="27" height="20" rx="6.5" stroke="currentColor" stroke-width="3.2"/>
    <path d="M24 11.5v5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="24" cy="9" r="2.4" fill="currentColor"/>
    <circle cx="19" cy="26" r="2.6" fill="currentColor"/>
    <circle cx="29" cy="26" r="2.6" fill="currentColor"/>
    <path d="M6.5 24.5v4M41.5 24.5v4" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
  </svg>
`;

// The chat bubble used on the StudiAssist website (website/public/assets/chatbot-widget.js).
const CHAT = `
  <svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M8.5 20.75c0-6.7 6.55-12.13 14.63-12.13s14.62 5.43 14.62 12.13-6.55 12.12-14.62 12.12c-1.42 0-2.79-.17-4.09-.5l-6.63 3.24c-.77.38-1.61-.37-1.3-1.17l1.88-5.02c-2.75-2.18-4.49-5.28-4.49-8.67Z" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M17.25 20.9h.04M23.25 20.9h.04M29.25 20.9h.04" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
  </svg>
`;

const ICONS = {
  chat: CHAT,
  sparkle: SPARKLE,
  cap: CAP,
  robot: ROBOT,
};

export function getIcon(style) {
  return ICONS[style] || CHAT;
}

export const CLOSE_ICON = `
  <svg viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M14.5 14.5 33.5 33.5M33.5 14.5 14.5 33.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
  </svg>
`;

// Small "X" used inside the round close button that floats on the chat panel.
export const PANEL_CLOSE_ICON = `
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path fill-rule="evenodd" clip-rule="evenodd"
      d="M5.29289 5.29289C5.68342 4.90237 6.31658 4.90237 6.70711 5.29289L12 10.5858L17.2929 5.29289C17.6834 4.90237 18.3166 4.90237 18.7071 5.29289C19.0976 5.68342 19.0976 6.31658 18.7071 6.70711L13.4142 12L18.7071 17.2929C19.0976 17.6834 19.0976 18.3166 18.7071 18.7071C18.3166 19.0976 17.6834 19.0976 17.2929 18.7071L12 13.4142L6.70711 18.7071C6.31658 19.0976 5.68342 19.0976 5.29289 18.7071C4.90237 18.3166 4.90237 17.6834 5.29289 17.2929L10.5858 12L5.29289 6.70711C4.90237 6.31658 4.90237 5.68342 5.29289 5.29289Z"
      fill="currentColor"/>
  </svg>
`;
