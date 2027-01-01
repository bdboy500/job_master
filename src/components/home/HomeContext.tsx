"use client";

import React, { createContext, useContext } from "react";
import type { useHomeController } from "@/src/hooks/home/useHomeController";

export type HomeControllerValue = ReturnType<typeof useHomeController>;

const HomeContext = createContext<HomeControllerValue | null>(null);

export function HomeProvider({
  value,
  children,
}: {
  value: HomeControllerValue;
  children: React.ReactNode;
}) {
  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>;
}

export function useHomeContext(): HomeControllerValue {
  const ctx = useContext(HomeContext);
  if (!ctx) {
    throw new Error("useHomeContext must be used inside HomeProvider");
  }
  return ctx;
}
