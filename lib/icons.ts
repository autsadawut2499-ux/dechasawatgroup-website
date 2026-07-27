import {
  Code2,
  Layers,
  Globe2,
  Rocket,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Server,
  Palette,
  LifeBuoy,
  type LucideIcon,
} from "lucide-react";
import type { IconKey } from "./types";

export const ICON_MAP: Record<IconKey, LucideIcon> = {
  code: Code2,
  layers: Layers,
  globe: Globe2,
  rocket: Rocket,
  shield: ShieldCheck,
  sparkles: Sparkles,
  smartphone: Smartphone,
  server: Server,
  palette: Palette,
  lifebuoy: LifeBuoy,
};

export const ICON_OPTIONS: { key: IconKey; label: string }[] = [
  { key: "code", label: "Code" },
  { key: "layers", label: "Layers" },
  { key: "globe", label: "Globe" },
  { key: "rocket", label: "Rocket" },
  { key: "shield", label: "Shield" },
  { key: "sparkles", label: "Sparkles" },
  { key: "smartphone", label: "Smartphone" },
  { key: "server", label: "Server" },
  { key: "palette", label: "Palette" },
  { key: "lifebuoy", label: "Life Buoy" },
];
