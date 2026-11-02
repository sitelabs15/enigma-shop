import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/contact";

export default function WhatsAppButton() {
  return (
    <a
      href={whatsappUrl()}
      target="_blank"
      rel="noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition duration-300 hover:-translate-y-0.5 hover:bg-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <MessageCircle className="size-5 transition-transform duration-300 group-hover:scale-110" />
      <span className="hidden sm:inline">WhatsApp</span>
      <span className="absolute -right-1 -top-1 size-2.5 animate-pulse rounded-full bg-cyan" />
    </a>
  );
}
