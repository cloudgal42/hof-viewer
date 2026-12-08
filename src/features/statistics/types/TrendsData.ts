import type { Favorites, Views } from "../../../types/City.ts";

/**
	* @deprecated No longer used on new TrendsHookData
	*/
export interface TrendsEntry {
  count: number;
  startEpoch: number;
  endEpoch: number;
}

export interface TrendsData_Legacy {
  [key: string]: TrendsEntry;
}

// TODO: Remove "halfyear" from options
export type GroupPeriod = "day" | "week" | "month" | "halfyear" | "year";

export interface WorkerParams {
  inputData: TrendsWorkerInput;
  period: "day" | "week" | "month" | "halfyear" | "year";
  type: string;
}

export interface TrendsWorkerInput {
  createdAt: string;
  views: Views[] | undefined;
  favorites: Favorites[] | undefined;
}

export type WorkerMsg = {
  type: "progress";
  payload: { progressPercentage: number };
} | {
  type: "calculationCompleted";
  payload: TrendsData_Legacy;
};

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

export interface CityTrendsRes {
	asOf: string;
	timezone: string;
	bucket: GroupPeriod;
	buckets: string[];
	series: TrendsSeries[]
}
