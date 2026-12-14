import { createContext } from "react";

interface RandomCityGcContextType {
  startGc: () => void;
  needsGcCleanup: boolean;
  onPostGcCleanup: () => void;
}

export const RandomCityGcContext = createContext<
  RandomCityGcContextType | null
>(null);
