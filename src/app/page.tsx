import React from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { LandingHomepage } from "@/components/home/LandingHomepage";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <LandingHomepage />
      </main>
      <SiteFooter />
    </>
  );
}
