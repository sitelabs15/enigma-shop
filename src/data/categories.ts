import {
  Cpu,
  MonitorPlay,
  CircuitBoard,
  MemoryStick,
  HardDrive,
  Zap,
  Box,
  Fan,
  Monitor,
  Keyboard,
  Boxes,
  Headphones,
  Speaker,
  Mouse,
  type LucideIcon,
} from "lucide-react";

export interface Category {
  slug: string;
  label: string;
  /** /public/categorias/<slug>.webp */
  image: string;
  icon: LucideIcon;
}

export const CATEGORIES: Category[] = [
  {
    slug: "procesadores",
    label: "Procesadores",
    image: "/categorias/procesadores.webp",
    icon: Cpu,
  },
  {
    slug: "tarjetas-de-video",
    label: "Tarjetas de video",
    image: "/categorias/tarjetas-de-video.webp",
    icon: MonitorPlay,
  },
  {
    slug: "tarjetas-madre",
    label: "Tarjetas madre",
    image: "/categorias/tarjetas-madre.webp",
    icon: CircuitBoard,
  },
  {
    slug: "memoria-ram",
    label: "Memoria RAM",
    image: "/categorias/memoria-ram.webp",
    icon: MemoryStick,
  },
  {
    slug: "almacenamiento",
    label: "Almacenamiento",
    image: "/categorias/almacenamiento.webp",
    icon: HardDrive,
  },
  {
    slug: "fuentes-de-poder",
    label: "Fuentes de poder",
    image: "/categorias/fuentes-de-poder.webp",
    icon: Zap,
  },
  {
    slug: "gabinetes",
    label: "Gabinetes",
    image: "/categorias/gabinetes.webp",
    icon: Box,
  },
  {
    slug: "enfriamiento",
    label: "Enfriamiento",
    image: "/categorias/enfriamiento.webp",
    icon: Fan,
  },
  {
    slug: "monitores",
    label: "Monitores",
    image: "/categorias/monitores.webp",
    icon: Monitor,
  },
  {
    slug: "perifericos",
    label: "Periféricos",
    image: "/categorias/perifericos.webp",
    icon: Mouse,
  },
  {
    slug: "sonido",
    label: "Sonido",
    image: "/categorias/sonido.webp",
    icon: Headphones,
  },
  {
    slug: "accesorios",
    label: "Accesorios",
    image: "",
    icon: Keyboard,
  },
  {
    slug: "kits",
    label: "Kits",
    image: "/categorias/kits.webp",
    icon: Boxes,
  },
];
