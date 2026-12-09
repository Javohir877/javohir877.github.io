// Har bir sahifa (bosh, /kvant/, /haqida/, /ish/…) shu yerdan ishga tushadi:
// til, gradient sinovi va offline ishlash hammasida bir xil.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LangProvider } from "./i18n.jsx";
import { FALLBACK } from "./data.js";
import Backdrop from "./components/Backdrop.jsx";
import Nav from "./components/Nav.jsx";
import Footer from "./components/Footer.jsx";
import ToTop from "./components/ToTop.jsx";
import Palette from "./components/Palette.jsx";
import "./styles.css";

// gradient variantini sinash uchun: ?rang=sovish | shafaq | sadaf | olov (sessiya davomida eslab qolinadi)
try {
  const q = new URLSearchParams(location.search).get("rang");
  if (q !== null) sessionStorage.setItem("rang", q);
  const r = sessionStorage.getItem("rang");
  if (["sovish", "shafaq", "sadaf", "olov"].includes(r)) document.documentElement.dataset.palette = r;
} catch {}

export function mount(node) {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <LangProvider>{node}</LangProvider>
    </StrictMode>
  );
  // offline ishlash va telefonga o'rnatish uchun (faqat tayyor saytda)
  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }
}

// Ichki sahifalar qobig'i: fon, menyu, qidiruv, pastki qism
export function Page({ page, views = null, sites = FALLBACK.sites, bots = FALLBACK.bots, children }) {
  const [palette, setPalette] = useState(false);
  // boshqa sahifadan "#bo'lim" bilan kelinsa — sahifa chizilgach o'sha joyga suriladi
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || id.startsWith("ish-")) return;
    const tm = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }), 250);
    return () => clearTimeout(tm);
  }, []);
  return (
    <>
      <Backdrop quiet={page !== "home"} />
      <Nav page={page} onSearch={() => setPalette(true)} />
      {children}
      <Footer views={views} />
      <ToTop />
      <Palette open={palette} setOpen={setPalette} sites={sites} bots={bots} />
    </>
  );
}
