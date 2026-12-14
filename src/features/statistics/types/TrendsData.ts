import type { Favorites, Views } from "../../../types/City.ts";

// TODO: Remove "halfyear" from options
export type GroupPeriod = "day" | "week" | "month" | "year";

export interface WorkerParams {
  inputData: TrendsWorkerInput;
  period: GroupPeriod;
  type: string;
}

export interface TrendsWorkerInput {
  createdAt: string;
  views: Views[] | undefined;
  favorites: Favorites[] | undefined;
}

interface SeriesCityData {
  name: string;
  creator: string;
  screenshots: string[];
}

export interface TrendsSeries {
  city?: SeriesCityData;
  views: number[];
  uniqueViews: number[];
  favorites: number[];
}

export interface HofTrendsRes {
  asOf: string;
  timezone: string;
  bucket: GroupPeriod;
  buckets: string[];
  series: TrendsSeries[];
}
