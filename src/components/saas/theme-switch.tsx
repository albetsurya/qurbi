"use client";
import { useEffect, useState } from "react";

export default function ThemeSwitch() {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const value = root.classList.contains("dark");
      setDark(value);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", value ? "#17231c" : "#f8f5e9");
    };
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => {
      try { if (localStorage.getItem("qbk-theme")) return; } catch {}
      root.classList.toggle("dark", media.matches);
    };
    media.addEventListener("change", followSystem);
    sync();
    return () => { observer.disconnect(); media.removeEventListener("change", followSystem); };
  }, []);
  function toggle() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    try { localStorage.setItem("qbk-theme", next ? "dark" : "light"); } catch {}
    root.classList.toggle("dark", next);
  }
  return <button type="button" className="q-theme" aria-label="Tema gelap" aria-pressed={dark ?? undefined} title={dark ? "Gunakan tema terang" : "Gunakan tema gelap"} onClick={toggle}>
    <svg className="q-icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20.6 14a8.6 8.6 0 0 1-10.9-10.6A8.7 8.7 0 1 0 20.6 14Z" strokeLinejoin="round"/></svg>
    <svg className="q-icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
  </button>;
}

