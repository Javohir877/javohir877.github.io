// Menyu hamma sahifada bir xil. Bosh sahifada bo'limlarga sakraydi va hozirgi bo'limni ajratadi,
// boshqa sahifalarda esa o'sha sahifaning bandi yonib turadi.
import { useEffect, useState } from "react";
import { LANGS, useLang } from "../i18n.jsx";
import Icon from "./Icon.jsx";

// [id, i18n kaliti, boshqa sahifadan havola]
const ITEMS = [
  ["ishlar", "works", "/#ishlar"],
  ["botlar", "bots", "/#botlar"],
  ["kvant", "quantum", "/kvant/"],
  ["haqida", "about", "/haqida/"],
  ["aloqa", "contact", "#aloqa"],
];

export default function Nav({ page = "home", onSearch }) {
  const { t, lang, setLang } = useLang();
  const home = page === "home";
  const [active, setActive] = useState(home ? "" : page);
  const [hidden, setHidden] = useState(false);

  // bosh sahifada: hozir ekranda turgan bo'lim menyuda ajralib turadi
  useEffect(() => {
    if (!home) return;
    const els = ["ishlar", "botlar", "aloqa"].map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
    }, { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  // pastga surilganda menyu yashirinadi, tepaga surilganda qaytadi
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (Math.abs(y - last) < 8) return;
      setHidden(y > last && y > 400);
      last = y;
      if (home && y < 300) setActive("");
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [home]);

  const href = (id, url) => {
    if (id === "kvant" || id === "haqida") return url;
    return home ? "#" + id : url;
  };

  return (
    <header className={"nav" + (hidden ? " away" : "")}>
      <a className="logo" href={home ? "#" : "/"}>Javohir<i>.</i></a>
      <nav>
        {ITEMS.map(([id, key, url]) => (
          <a key={id} href={href(id, url)} className={(active === id ? "on " : "") + "n-" + key} aria-current={active === id && !home ? "page" : undefined}>
            {t.nav[key]}
          </a>
        ))}
      </nav>
      {onSearch && (
        <button className="nav-search" onClick={onSearch} aria-label={t.palette.hint} title={t.palette.hint + " (Ctrl+K)"}>
          <Icon name="search" size={15} /><kbd>Ctrl K</kbd>
        </button>
      )}
      <div className="langs" role="group" aria-label="Til / Язык / Language">
        {LANGS.map((l) => (
          <button key={l} className={l === lang ? "on" : ""} onClick={() => setLang(l)} aria-pressed={l === lang}>{l}</button>
        ))}
      </div>
    </header>
  );
}
