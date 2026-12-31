"use client";

import React, { createContext, useContext } from "react";

export type HomeContextValue = Record<string, any>;

const HomeContext = createContext<HomeContextValue | null>(null);

export function HomeProvider({
  value,
  children,
}: {
  value: HomeContextValue;
  children: React.ReactNode;
}) {
  return <HomeContext.Provider value={value}>{children}</HomeContext.Provider>;
}

export function useHomeContext<T extends HomeContextValue = HomeContextValue>(): T {
  const ctx = useContext(HomeContext);
  if (!ctx) {
    throw new Error("useHomeContext must be used inside HomeProvider");
  }
  return ctx as T;
}
