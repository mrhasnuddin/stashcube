"use client";

import { usePathname } from "next/navigation";
import { HeroShader } from "./HeroShader";

/** Renders the full-bleed interactive Bayer shader across subpages (Home renders its own inside .hero-center). */
export function SubpageShader() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <HeroShader className="hero-shader subpage-shader" />;
}
