import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { Screenshot, City } from "../../../types/City";
import type { GroupPeriod, HofTrendsRes } from "../types/TrendsData";

import { toTrendsData } from "../helpers/toTrendsData";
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

export const useScreenshotTrends = (
  { city, groupPeriod, enabled }: {
    creator: string;
    city: Screenshot | City;
    groupPeriod: GroupPeriod;
    enabled: boolean;
  },
) => {
  const screenshotIds = "screenshots" in city
    ? city.screenshots.map((c) => c.id)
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
