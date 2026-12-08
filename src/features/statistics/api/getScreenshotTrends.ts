import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { City, GroupedCities } from "../../../types/City";
import type { CityTrendsRes, GroupPeriod } from "../types/TrendsData";

import { toTrendsData } from "../helpers/toTrendsData";
import { formatDateLabels } from "../helpers/trendFormat";
import { useMemo } from "react";

export async function getScreenshotsTrends(
  screenshotIds: string[],
  groupPeriod: GroupPeriod,
): Promise<CityTrendsRes> {
  return API.get<CityTrendsRes>("/stats/v1/series", {
    screenshots: screenshotIds.toString(),
    bucket: groupPeriod,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

export const useCityTrends = (
  { city, groupPeriod, enabled }: {
    creator: string;
    city: City | GroupedCities;
    groupPeriod: GroupPeriod;
    enabled: boolean;
  },
) => {
  const screenshotIds = "cities" in city
    ? city.cities.map((c) => c.id)
    : [city.id];
  const { data, error, isFetching, refetch } = useQuery<CityTrendsRes>({
    queryKey: ["cityTrends", screenshotIds.toString() + groupPeriod],
    queryFn: async () => getScreenshotsTrends(screenshotIds, groupPeriod),
    enabled,
    staleTime: 1000 * 60 * 30,
		refetchOnWindowFocus: false,
    retry: false,
  });

	// TODO: Offload this to a separate worker
  const trendsData = useMemo(() => {
    if (!data) {
      return {
        labels: [],
        viewsData: [],
        uniqueViewsData: [],
        favoritesData: [],
      };
    }
    console.time("Transforming trends data to include start/end epoch took");
    const d = {
      labels: formatDateLabels(data.buckets, groupPeriod),
      viewsData: toTrendsData(data.buckets, data.series[0].views),
      uniqueViewsData: toTrendsData(
        data.buckets,
        data.series[0].uniqueViews,
      ),
      favoritesData: toTrendsData(
        data.buckets,
        data.series[0].favorites,
      ),
    };
    console.timeEnd(
      "Transforming trends data to include start/end epoch took",
    );
    return d;
  }, [data, groupPeriod]);

  return {
    trendsData,
    error,
    isFetching,
    refetch,
  };
};
