"use client";

import { useEffect } from "react";

export function Tone({ color }: { color: string }) {
  useEffect(() => {
    document.documentElement.style.setProperty("--tone", color);
    return () => document.documentElement.style.removeProperty("--tone");
  }, [color]);
  return null;
}
