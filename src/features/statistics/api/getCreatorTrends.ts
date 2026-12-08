import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { CreatorDetails } from "../../../types/Creator";
import type { GroupPeriod, HofTrendsRes } from "../types/TrendsData";
import type { FetchError } from "../../../types/FetchError";
import type { TrendsHookData } from "../types/TrendsHookData";
import { toTrendsData } from "../helpers/toTrendsData";

export async function getCreatorTrends(
  creatorId: string,
  groupPeriod: GroupPeriod,
): Promise<HofTrendsRes> {
  return API.get<HofTrendsRes>("/stats/v1/series", {
    creator: creatorId,
    bucket: groupPeriod,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
}

export const useCreatorTrends = (
  { creator, groupPeriod, enabled }: {
    creator: CreatorDetails;
    groupPeriod: GroupPeriod;
    enabled: boolean;
  },
) => {
  const { data, error, isFetching, refetch } = useQuery<
    HofTrendsRes,
    FetchError,
    TrendsHookData
  >({
    queryKey: ["creatorTrends", creator + groupPeriod],
    queryFn: async () => getCreatorTrends(creator.id, groupPeriod),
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
