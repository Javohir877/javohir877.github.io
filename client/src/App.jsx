// Bosh sahifa (qisqa): hero, ishlar, botlar, aloqa. Jarayon va GitHub — /haqida/ da,
// har bir loyihaning to'liq hikoyasi — /ish/<id>/ da.
import { useEffect, useState } from "react";
import { getProjects, countVisit } from "./api.js";
import { FALLBACK } from "./data.js";
import { useEditor } from "./hooks/useEditor.js";
import { Page } from "./mount.jsx";
import Hero from "./components/Hero.jsx";
import Works from "./components/Works.jsx";
import Bots from "./components/Bots.jsx";
import Contact from "./components/Contact.jsx";

// StrictMode effektni ikki marta ishlatadi — tashrif bir marta sanalsin
let visitCounted = false;

// eski havolalar: #ish-opus → /ish/opus/, #jarayon va #github → /haqida/
const legacy = location.hash.match(/^#ish-(.+)$/);
if (legacy) location.replace(`/ish/${legacy[1]}/`);
else if (location.hash === "#jarayon" || location.hash === "#github") location.replace("/haqida/" + location.hash);

const openProject = (id) => location.assign(`/ish/${id}/`);

export default function App() {
  const [data, setData] = useState(FALLBACK);
  const [views, setViews] = useState(null);
  const editor = useEditor();

  useEffect(() => {
    getProjects().then(setData);
    if (!visitCounted) {
      visitCounted = true;
      countVisit().then(setViews);
    }
  }, []);

  return (
    <Page page="home" views={views} sites={data.sites} bots={data.bots}>
      <Hero phase={editor.phase} bots={data.bots} />
      <main>
        <Works sites={data.sites} bots={data.bots} onOpen={(i) => openProject(data.sites[i].id)} />
        <Bots bots={data.bots} />
        <Contact />
      </main>
    </Page>
  );
}
