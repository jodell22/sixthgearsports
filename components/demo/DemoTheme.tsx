"use client";

import { useEffect } from "react";

function themeColor(dark: boolean) {
  return dark ? "#121820" : "#1B3653";
}

export function DemoTheme() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const color = themeColor(media.matches);
      let tag = document.querySelector('meta[name="theme-color"][data-demo-theme]');
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("name", "theme-color");
        tag.setAttribute("data-demo-theme", "true");
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", color);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return null;
}
