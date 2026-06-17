# StudiAssist Chat Launcher

A floating round chat button (bottom-right) that opens the StudiAssist assistant
in an `<iframe>`. Two ways to ship it — pick per customer:

| Method | Folder | When to use |
| --- | --- | --- |
| **Simple drop-in JS** | [`simple/`](simple/) | One `<script>` tag, no build, no config. Mirrors what we ship to TYPO3 customers. Colors + chat URL are baked in (HS Heilbronn). Shows wherever the `<script>` is included — on a classic multi-page site you can scope it per page, but in a Scrivito **SPA** it lives in the global app shell, so it's effectively site-wide. |
| **Scrivito widget** | [`scrivito/`](scrivito/) | Editors place it **per page** and configure colors/icon/URL in the UI. The idiomatic Scrivito integration. |

> **Which one for HS Heilbronn?** The original requirement was that the
> university chooses *which pages* show the chat — that's the **Scrivito widget**.
> Use the **simple script** only if the developer prefers plain JS and a
> site-wide launcher is acceptable (in a Scrivito SPA there's no per-page HTML,
> so a `<script>` include is effectively global).

```
studiassist-chat-widget/
├── README.md
├── demo.html                 # live preview of the configurable widget (run via a local server)
├── simple/
│   └── studiassist-chat-hhn.js   # single-file, non-configurable, HHN-branded
└── scrivito/
    └── StudiAssistChatWidget/    # the configurable Scrivito widget
        ├── StudiAssistChatWidgetClass.js
        ├── StudiAssistChatWidgetComponent.js
        ├── launcherController.js
        ├── icons.js
        └── index.js
```

Both render the **same** launcher (white ring, soft shadow, green "online" pulse
dot, pop-in panel, ESC-to-close, responsive, reduced-motion, keyboard a11y) and a
non-speech-bubble icon. The chat endpoint already sends
`Content-Security-Policy: frame-ancestors *`, so it embeds on any domain with **no
server change**.

---

## Method 1 — Simple drop-in (`simple/studiassist-chat-hhn.js`)

The single-file form the developer asked for: one self-contained script that
contains its own CSS. Nothing to configure. It shows on every page that loads
the script — in a Scrivito app that's typically a site-wide include. If the
university needs to pick specific pages, use Method 2 instead.

1. Host `studiassist-chat-hhn.js` somewhere (the university's web server, or let
   StudiAssist serve it).
2. Add this to the page(s) that should show the chat:

   ```html
   <script src="https://YOUR-HOST/studiassist-chat-hhn.js" defer></script>
   ```

Hard-coded in the file: chat URL `https://hs-heilbronn.studi-assist.de/chat`, the
HS Heilbronn blue gradient, the standard StudiAssist chat icon (the website speech bubble), and the green online dot. To change
any of it, edit the constants/CSS at the top of the file. (It auto-detects German
vs. English for the button's accessibility labels.)

---

## Method 2 — Scrivito widget (`scrivito/StudiAssistChatWidget/`)

1. Copy the folder `scrivito/StudiAssistChatWidget/` into the Scrivito app's
   source tree (e.g. next to its other widgets, often `src/Widgets/`).
2. Register it **once** from the file that imports all widgets (commonly
   `src/Widgets/index.js`, or the app entry):

   ```js
   import "./StudiAssistChatWidget"; // adjust the relative path
   ```

The "StudiAssist Chat" widget then appears in the Scrivito widget browser.
Editors add it to any page that should offer the chat and configure it in the
widget's properties panel. No extra dependencies, no build/config or server
changes (`scrivito`, `react`, `react-dom` already exist in every Scrivito app).

### Configurable attributes

| Attribute | Default | Notes |
| --- | --- | --- |
| `chatUrl` | `https://hs-heilbronn.studi-assist.de/chat` | Loaded verbatim. A `{lang}` placeholder, if present, is replaced with `de`/`en`. |
| `language` | `auto` | `auto` detects the browser language; or force `de` / `en`. |
| `iconStyle` | `chat` | `chat` (the StudiAssist website speech bubble — default), `sparkle`, `cap`, or `robot`. |
| `buttonColorStart` | `#8eb9dc` | Gradient top color of the button. |
| `buttonColorEnd` | `#346895` | Gradient bottom color (also drives the focus ring + close outline). |
| `buttonIconColor` | `#ffffff` | Icon color. |
| `windowBackgroundColor` | `#ffffff` | Background of the chat panel + iframe. |
| `statusDotColor` | `#34c759` | Color of the "online" pulse dot. |
| `showStatusDot` | `true` | Toggle the online pulse dot on/off. |
| `teaserText` | _(empty)_ | Optional prompt bubble. Empty = no teaser. |

For HS Heilbronn, set `buttonColorStart` `#009fd5` and `buttonColorEnd` `#354e91`
(see the palette below).

### Behavior notes

- **Per-page placement.** The launcher exists only on pages where the widget is
  placed, and floats bottom-right regardless of where in the content tree it sits
  (everything is appended to a single `#studiassist-root` element on `<body>`).
- **Single launcher.** Placing the widget more than once on a page still shows
  one launcher (reference-counted singleton); the most recent config wins, so
  place it **once per page**.
- **SPA navigation.** Scrivito is a single-page app: the launcher mounts/unmounts
  as the visitor moves between pages that do/don't have the widget. The iframe
  (chat session) resets on remount — expected for a per-page widget.

### Customizing the icon further

- Add another preset: add an SVG string to `icons.js` and its key to the
  `iconStyle` enum in `StudiAssistChatWidgetClass.js`.
- For an editor-uploaded image, add a `reference`/image attribute and render it
  into the button in `launcherController.js` — ask StudiAssist if you want this.

### TypeScript apps

The files are plain JavaScript and work as-is in a TS Scrivito app (`allowJs` is
on in the standard setups). For strict TS-only apps, rename to `.tsx`/`.ts` and
add types — the logic is unchanged.

---

## Live preview (`demo.html`)

**Just double-click `demo.html`** — it's fully self-contained (no server, no
build, no modules). It shows the launcher with live color controls and HS
Heilbronn / StudiAssist presets, mirroring exactly what the widget renders
(same CSS + icons as `scrivito/`).

---

## HS Heilbronn brand palette

From the HHN corporate design (their live site CSS):

| Name | Hex |
| --- | --- |
| Blue (primary) | `#354e91` |
| Light blue | `#009fd5` |
| Teal | `#037484` |
| Dark teal | `#075662` |
| Orange | `#e87109` |
| Yellow | `#f8cc1c` |

The launcher uses a light-blue → blue gradient (`#009fd5` → `#354e91`).
