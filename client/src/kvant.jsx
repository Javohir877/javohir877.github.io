// /kvant/ sahifasi: kvant kompyuterning 3D modeli alohida, butun ekranda
import { mount, Page } from "./mount.jsx";
import Quantum from "./components/Quantum.jsx";

mount(
  <Page page="kvant">
    <main>
      <Quantum page />
    </main>
  </Page>
);
