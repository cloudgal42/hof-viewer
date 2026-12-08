import type { TrendsData_Legacy, TrendsEntry } from "./TrendsData";

export interface TrendsHookData_Legacy {
	viewsData: TrendsData_Legacy | null;
	uniqueViewsData: TrendsData_Legacy | null;
	favoritesData: TrendsData_Legacy | null;
}

// TODO: Simply use number[] entries instead; epoch calculation will be done on the fly
export interface TrendsHookData {
	labels: string[];
	viewsData: TrendsEntry[];
	uniqueViewsData: TrendsEntry[];
	favoritesData: TrendsEntry[];
}
