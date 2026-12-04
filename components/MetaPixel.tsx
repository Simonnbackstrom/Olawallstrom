"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackMetaPageView } from "@/lib/metaPixel";

/* Tracks a PageView on every route change. The pixel itself only loads after consent (lib/metaPixel.ts). */
export default function MetaPixel() {
  const pathname = usePathname();

  useEffect(() => {
    trackMetaPageView(pathname);
  }, [pathname]);

  return null;
}
