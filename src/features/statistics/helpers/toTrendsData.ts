import type { HofTrendsRes } from "../types/TrendsData";

export function toTrendsData(data: HofTrendsRes) {
  return {
    labels: data.buckets,
    viewsData: data.series[0].views,
    uniqueViewsData: data.series[0].uniqueViews,
    favoritesData: data.series[0].favorites,
  };
}
