import React, { Suspense } from "react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CustomizationStudio } from "@/components/studio/CustomizationStudio";

export default function StudioPage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1280px] px-6 py-20 text-center text-sm font-mono text-[var(--cf-muted)]">
              Loading Customify Studio Workbench...
            </div>
          }
        >
          <CustomizationStudio />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
