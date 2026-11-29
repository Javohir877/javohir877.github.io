// /ish/<id>/ — bitta loyihaning to'liq sahifasi: skrinshotlar, tavsif, platformalar,
// texnologiyalar, yuklab olish havolalari va oldingi/keyingi loyiha.
// /ish/ (yoki noma'lum id) — barcha loyihalar ro'yxati.
import { useState } from "react";
import { mount, Page } from "./mount.jsx";
import { useLang } from "./i18n.jsx";
import { useReveal } from "./hooks/useReveal.js";
import { FALLBACK } from "./data.js";
import SplitTitle from "./components/SplitTitle.jsx";
import Contact from "./components/Contact.jsx";
import Icon, { Lbl } from "./components/Icon.jsx";

const { sites } = FALLBACK;
const PLATFORM = {
  web: { name: "Web", icon: null },
  android: { name: "Android", icon: "android" },
  windows: { name: "Windows", icon: "windows" },
  linux: { name: "Linux", icon: "linux" },
};
const id = location.pathname.match(/^\/ish\/([^/]+)/)?.[1];
const index = sites.findIndex((s) => s.id === id);
if (index >= 0) document.title = `${sites[index].name} — Javohir`;
const host = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

function Shots({ site }) {
  const { t } = useLang();
  const [view, setView] = useState("desktop");
  const ref = useReveal();
  return (
    <figure className={"pj-shots rv " + view} ref={ref}>
      <div className="pm-browser pj-desk">
        <p className="pm-bar"><i /><i /><i /><span>{host(site.url)}</span></p>
        <img src={site.img} alt={site.name} width="2880" height="1800" />
      </div>
      {site.phone && <div className="pm-phone pj-phone"><img src={site.phone} alt="" width="1170" height="2532" /></div>}
      {site.phone && (
        <div className="seg pj-seg" role="tablist">
          <button role="tab" aria-selected={view === "desktop"} className={view === "desktop" ? "on" : ""} onClick={() => setView("desktop")}>{t.works.desktop}</button>
          <button role="tab" aria-selected={view === "mobile"} className={view === "mobile" ? "on" : ""} onClick={() => setView("mobile")}>{t.works.mobile}</button>
        </div>
      )}
    </figure>
  );
}

function Project({ site, i }) {
  const { t, pick } = useLang();
  const body = useReveal();
  const more = useReveal();
  const prev = sites[(i - 1 + sites.length) % sites.length];
  const next = sites[(i + 1) % sites.length];
  return (
    <main className="pj">
      <header className="sec pj-head">
        <a className="link pj-back" href="/#ishlar"><Lbl s={t.pj.back} /></a>
        <p className="pj-n">
          <b>{String(i + 1).padStart(2, "0")}</b> / {String(sites.length).padStart(2, "0")}
          <span className="pj-plat">
            {(site.platforms || []).map((p) => PLATFORM[p] && (
              <span key={p}>{PLATFORM[p].icon && <Icon name={PLATFORM[p].icon} size={13} />}{PLATFORM[p].name}</span>
            ))}
          </span>
        </p>
        <SplitTitle as="h1" text={site.name} className="pj-title" />
        <p className="pj-lead">{pick(site.text)}</p>
        <p className="pj-links">
          <a className="btn" href={site.url} target="_blank" rel="noopener"><Lbl s={t.works.open} /></a>
          {site.exe && <a className="link" href={site.exe} rel="noopener"><Lbl s={t.works.exe} icon="windows" /></a>}
          {site.linux && <a className="link" href={site.linux} rel="noopener"><Lbl s={t.works.linux} icon="linux" /></a>}
          {site.apk && <a className="link" href={site.apk} rel="noopener"><Lbl s={t.works.apk} icon="android" /></a>}
        </p>
      </header>

      <div className="sec pj-shots-wrap"><Shots site={site} /></div>

      <section className="sec pj-body rv" ref={body}>
        <div className="pj-about">
          <h2>{t.pj.about}</h2>
          <p>{pick(site.about)}</p>
        </div>
        <dl className="pj-facts">
          <div>
            <dt>{t.pj.platforms}</dt>
            <dd>{(site.platforms || []).map((p) => PLATFORM[p]?.name).filter(Boolean).join(" · ")}</dd>
          </div>
          <div>
            <dt>{t.pj.stack}</dt>
            <dd><ul className="c-tags">{site.tags.map((tg) => <li key={tg}>{tg}</li>)}</ul></dd>
          </div>
          {site.repo && (
            <div>
              <dt>{t.pj.source}</dt>
              <dd><a className="link" href={site.repo} target="_blank" rel="noopener"><Lbl s={host(site.repo).replace("github.com/", "") + " ↗"} icon="github" /></a></dd>
            </div>
          )}
        </dl>
      </section>

      <nav className="sec pj-more rv" ref={more} aria-label={t.pj.all}>
        {[[prev, t.pj.prev, "prev"], [next, t.pj.next, "next"]].map(([s, label, dir]) => (
          <a key={dir} className={"pj-nb " + dir} href={`/ish/${s.id}/`}>
            <img src={s.img} alt="" loading="lazy" width="2880" height="1800" />
            <span className="pj-nb-t">
              <small>{dir === "prev" && <Icon name="prev" size={13} />}{label}{dir === "next" && <Icon name="next" size={13} />}</small>
              <b>{s.name}</b>
            </span>
          </a>
        ))}
      </nav>
      <Contact />
    </main>
  );
}

function AllProjects() {
  const { t, pick } = useLang();
  const list = useReveal();
  return (
    <main className="pj">
      <section className="sec">
        <a className="link pj-back" href="/"><Lbl s="← Javohir" /></a>
        <SplitTitle as="h1" text={t.pj.all} className="pj-title" />
        <p className="sec-sub">{t.pj.allSub}</p>
        <ul className="pj-grid rv" ref={list}>
          {sites.map((s, i) => (
            <li key={s.id} style={{ "--d": i * 0.06 + "s" }}>
              <a href={`/ish/${s.id}/`}>
                <img src={s.img} alt="" loading="lazy" width="2880" height="1800" />
                <span className="pj-n"><b>{String(i + 1).padStart(2, "0")}</b></span>
                <b className="pj-gname">{s.name}</b>
                <span className="pj-gtext">{pick(s.text)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <Contact />
    </main>
  );
}

mount(
  <Page page="ishlar">
    {index >= 0 ? <Project site={sites[index]} i={index} /> : <AllProjects />}
  </Page>
);
