import type { Screenshot } from "../../../types/City.ts";

export interface PercentageStat {
  id: string;
  label: string;
  data: number[];
  backgroundColor: string;
  details: Screenshot;
  link: string;
}
