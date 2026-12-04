// Aloqa: sarlavha va ikkita karta — Telegram (asosiy) va GitHub.
import { useReveal } from "../hooks/useReveal.js";
import { useLang } from "../i18n.jsx";
import Icon from "./Icon.jsx";

const CARDS = [
  { key: "tg", icon: "telegram-logo", name: "Telegram", handle: "@ByJavohir_aep", url: "https://t.me/ByJavohir_aep", main: true },
  { key: "gh", icon: "github", name: "GitHub", handle: "Javohir877", url: "https://github.com/Javohir877" },
];

export default function Contact() {
  const { t } = useLang();
  const head = useReveal();
  const cards = useReveal();

  return (
    <section className="sec contact" id="aloqa">
      <div className="rv" ref={head}>
        <h2>{t.contact.title[0]}<em>{t.contact.title[1]}</em></h2>
        <p className="sec-sub">{t.contact.sub}</p>
      </div>
      <div className="ct-cards rv" ref={cards}>
        {CARDS.map((c) => (
          <a key={c.key} className={"ct-card" + (c.main ? " main" : "")} href={c.url} target="_blank" rel="noopener">
            <span className="ct-ic"><Icon name={c.icon} size={26} /></span>
            <span className="ct-txt">
              <b>{c.name}</b>
              <small>{c.handle}</small>
              <em>{c.main ? t.contact.tgSub : t.contact.ghSub}</em>
            </span>
            <span className="ct-go">{c.main ? t.contact.write : t.contact.view}<Icon name="out" size={15} /></span>
          </a>
        ))}
      </div>
    </section>
  );
}
