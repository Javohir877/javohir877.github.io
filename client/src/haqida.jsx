// /haqida/ sahifasi: qisqacha men haqimda, ish jarayoni (4 bosqich), GitHub faolligi va aloqa.
import { mount, Page } from "./mount.jsx";
import { useLang } from "./i18n.jsx";
import { useEditor } from "./hooks/useEditor.js";
import { useReveal } from "./hooks/useReveal.js";
import { FALLBACK } from "./data.js";
import SplitTitle from "./components/SplitTitle.jsx";
import Process from "./components/Process.jsx";
import GitHub from "./components/GitHub.jsx";
import Contact from "./components/Contact.jsx";

const { sites, bots } = FALLBACK;
const stats = [sites.length, bots.length, new Set(sites.flatMap((s) => s.platforms || [])).size];

function AboutPage() {
  const { t } = useLang();
  const { phase } = useEditor();
  const lead = useReveal();
  return (
    <Page page="haqida">
      <main>
        <section className="sec ab">
          <SplitTitle as="h1" text={t.about.title} className="ab-title" />
          <div className="ab-body rv" ref={lead}>
            <p className="ab-lead">{t.about.lead}</p>
            <ul className="ab-stats">
              {stats.map((n, i) => <li key={i}><b>{String(n).padStart(2, "0")}</b>{t.about.stats[i]}</li>)}
            </ul>
          </div>
        </section>
        <Process phase={phase} />
        <GitHub sites={sites} />
        <Contact />
      </main>
    </Page>
  );
}

mount(<AboutPage />);
