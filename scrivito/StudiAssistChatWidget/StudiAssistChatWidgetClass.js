import * as Scrivito from "scrivito";

// The model class. Editors add this widget to whichever pages should show the
// StudiAssist chat launcher — that is how "the university decides where it
// appears" is satisfied: the launcher only exists on pages where the widget
// has been placed.
export const StudiAssistChatWidget = Scrivito.provideWidgetClass(
  "StudiAssistChatWidget",
  {
    attributes: {
      // Chat URL loaded inside the iframe. A `{lang}` placeholder is replaced
      // with the resolved language code (de / en). If you omit the
      // placeholder, the URL is used verbatim.
      chatUrl: "string",

      // "auto" detects the visitor's browser language; otherwise force de/en.
      language: ["enum", { values: ["auto", "de", "en"] }],

      // Launcher icon — `chat` (the website speech bubble) by default; the rest
      // are non-bubble alternatives.
      iconStyle: ["enum", { values: ["chat", "sparkle", "cap", "robot"] }],

      // Colors (any valid CSS color string, e.g. "#346895").
      buttonColorStart: "string",
      buttonColorEnd: "string",
      buttonIconColor: "string",
      windowBackgroundColor: "string",
      statusDotColor: "string",

      // Show the green "online" pulse dot on the button.
      showStatusDot: "boolean",

      // Optional teaser bubble text. Leave empty to disable the teaser.
      teaserText: "string",
    },
  }
);

// Editor experience: titles, descriptions, ordering and the default values
// applied when a new widget instance is created.
Scrivito.provideEditingConfig("StudiAssistChatWidget", {
  title: "StudiAssist Chat",
  description:
    "Floating chat launcher (bottom-right) that opens the StudiAssist assistant. Add it to any page that should offer the chat.",
  properties: [
    "chatUrl",
    "language",
    "iconStyle",
    "buttonColorStart",
    "buttonColorEnd",
    "buttonIconColor",
    "windowBackgroundColor",
    "statusDotColor",
    "showStatusDot",
    "teaserText",
  ],
  attributes: {
    chatUrl: {
      title: "Chat URL",
      description:
        "URL loaded in the chat window. Use {lang} as a placeholder for the language code.",
    },
    language: {
      title: "Language",
      description: "auto = detect from the visitor's browser.",
      values: [
        { value: "auto", title: "Auto (browser)" },
        { value: "de", title: "German" },
        { value: "en", title: "English" },
      ],
    },
    iconStyle: {
      title: "Button icon",
      values: [
        { value: "chat", title: "Chat bubble (default)" },
        { value: "sparkle", title: "Sparkle (AI)" },
        { value: "cap", title: "Graduation cap" },
        { value: "robot", title: "Robot" },
      ],
    },
    buttonColorStart: {
      title: "Button color (top)",
      description: "Gradient start color of the round launcher button.",
    },
    buttonColorEnd: {
      title: "Button color (bottom)",
      description: "Gradient end color of the round launcher button.",
    },
    buttonIconColor: { title: "Button icon color" },
    windowBackgroundColor: { title: "Chat window background" },
    statusDotColor: { title: "Status dot color" },
    showStatusDot: { title: "Show online status dot" },
    teaserText: {
      title: "Teaser text",
      description: "Optional speech-bubble prompt. Leave empty to hide it.",
    },
  },
  initialContent: {
    chatUrl: "https://hs-heilbronn.studi-assist.de/chat",
    language: "auto",
    iconStyle: "chat",
    buttonColorStart: "#8eb9dc",
    buttonColorEnd: "#346895",
    buttonIconColor: "#ffffff",
    windowBackgroundColor: "#ffffff",
    statusDotColor: "#34c759",
    showStatusDot: true,
    teaserText: "",
  },
});
