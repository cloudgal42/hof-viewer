import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { City, GroupedCities } from "../../../types/City";
import type { GroupPeriod, HofTrendsRes } from "../types/TrendsData";

import { toTrendsData } from "../helpers/toTrendsData";
import { formatDateLabels } from "../helpers/trendFormat";
import { useMemo } from "react";
import type { FetchError } from "../../../types/FetchError";
import type { TrendsHookData } from "../types/TrendsHookData";

export async function getScreenshotsTrends(
  screenshotIds: string[],
  groupPeriod: GroupPeriod,
): Promise<HofTrendsRes> {
  return API.get<HofTrendsRes>("/stats/v1/series", {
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
  const { data, error, isFetching, refetch } = useQuery<
    HofTrendsRes,
    FetchError,
    TrendsHookData
  >({
    queryKey: ["cityTrends", screenshotIds.toString() + groupPeriod],
    queryFn: async () => getScreenshotsTrends(screenshotIds, groupPeriod),
    select: toTrendsData,
    enabled,
    staleTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    retry: false,
  });

  return {
    trendsData: data ?? {
      labels: [],
      viewsData: [],
      uniqueViewsData: [],
      favoritesData: [],
    },
    error,
    isFetching,
    refetch,
  };
};
