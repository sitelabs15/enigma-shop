import { createFileRoute } from "@tanstack/react-router";
import { CartProvider } from "@/components/site/cart";
import { MorphingIslandNavbar } from "@/components/ui/morphing-island-navbar";
import OffersBanner from "@/components/OffersBanner";
import CategoryStrip from "@/components/CategoryStrip";
import {
  Configurator, Faq, FinalCta, Footer, Paths, Process, Services, Testimonials, TrustBar,
} from "@/components/site/sections";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Enigma Shop — Piezas de PC, armado y reparación" },
      { name: "description", content: "Compra componentes con compatibilidad verificada, arma tu PC a medida y agenda mantenimiento o reparación en México." },
      { property: "og:title", content: "Enigma Shop — Piezas de PC, armado y reparación" },
      { property: "og:description", content: "Componentes, PCs a medida y servicio técnico con técnicos reales. Precios en MXN." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <CartProvider>
      <MorphingIslandNavbar />
      <main>
        {/* Banner clears the fixed navbar; hero padding is reduced below */}
        <div className="px-4 pt-24 md:pt-28">
          <OffersBanner />
        </div>
        <CategoryStrip />
        <TrustBar />
        <Paths />
        <Configurator />
        <Services />
        <Process />
        <Testimonials />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </CartProvider>
  );
}
