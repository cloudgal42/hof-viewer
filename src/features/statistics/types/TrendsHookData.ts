import type { TrendsData_Legacy } from "./TrendsData";

/**
	* @deprecated Please use TrendsHookData as the return type for hooks using the new Statistics API
	*/
export interface TrendsHookData_Legacy {
	viewsData: TrendsData_Legacy | null;
	uniqueViewsData: TrendsData_Legacy | null;
	favoritesData: TrendsData_Legacy | null;
}

// TODO: Simply use number[] entries instead; epoch calculation will be done on the fly
export interface TrendsHookData {
	labels: string[];
	viewsData: number[];
	uniqueViewsData: number[];
	favoritesData: number[];
}
