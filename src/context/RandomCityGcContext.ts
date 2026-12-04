import { createContext } from "react";

interface RandomCityGcContextType {
  startGc: () => void;
  gcCount: number;
}

export const RandomCityGcContext = createContext<RandomCityGcContextType | null>(null);
