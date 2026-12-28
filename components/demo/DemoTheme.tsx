"use client";

import { useEffect } from "react";

const LIGHT_THEME = "#1B3653";
const DARK_THEME = "#121820";

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    document.head.appendChild(tag);
  }
  for (const [name, value] of Object.entries(attrs)) tag.setAttribute(name, value);
  return tag;
}

export function DemoTheme() {
  useEffect(() => {
    const scheme = document.querySelector('meta[name="color-scheme"]');
    const previousScheme = scheme?.getAttribute("content") ?? "light";
    scheme?.setAttribute("content", "light dark");

    const inherited = [...document.querySelectorAll('meta[name="theme-color"]:not([data-demo-theme])')].map((tag) => ({
      tag,
      media: tag.getAttribute("media"),
    }));
    for (const item of inherited) item.tag.setAttribute("media", "not all");

    const light = upsertMeta('meta[name="theme-color"][data-demo-theme="light"]', {
      name: "theme-color",
      content: LIGHT_THEME,
      media: "(prefers-color-scheme: light)",
      "data-demo-theme": "light",
    });
    const dark = upsertMeta('meta[name="theme-color"][data-demo-theme="dark"]', {
      name: "theme-color",
      content: DARK_THEME,
      media: "(prefers-color-scheme: dark)",
      "data-demo-theme": "dark",
    });

    return () => {
      scheme?.setAttribute("content", previousScheme);
      for (const item of inherited) {
        if (item.media) item.tag.setAttribute("media", item.media);
        else item.tag.removeAttribute("media");
      }
      light.remove();
      dark.remove();
    };
  }, []);
  return null;
}
