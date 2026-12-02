"use client";

import { createContext, useContext, type ReactNode } from "react";

/** True when a public page (Explore, Community) is shown inside the signed-in app shell instead of the landing frame. */
const EmbeddedContext = createContext(false);
export const useEmbedded = () => useContext(EmbeddedContext);

export function EmbeddedProvider({ children }: { children: ReactNode }) {
  return <EmbeddedContext.Provider value>{children}</EmbeddedContext.Provider>;
}
