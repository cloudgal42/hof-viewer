import { useCreatorCitiesViewsAndFavorites } from "./useCreatorCitiesViewsAndFavorites.ts";
import type { GroupedCities } from "../../../types/City.ts";
import type { GroupPeriod, TrendsWorkerInput } from "../types/TrendsData.ts";
import { useTrendsWorker } from "./useTrendsWorker.ts";
import { combineAllCities } from "../helpers/combineAllCities.ts";
import type { ActiveTrends } from "../types/ActiveTrends.ts";
import type { CreatorDetails } from "../../../types/Creator.ts";

/**
	* @deprecated Use useCreatorTrends from /api instead
	*/
export const useLegacyCreatorTrends = (
  { creator, groupPeriod, enabled, activeTrends }: {
    creator: CreatorDetails;
    groupPeriod: GroupPeriod;
    enabled: boolean;
    activeTrends: ActiveTrends;
  },
) => {
  const {
    data,
    isFetching,
    error,
    refetch,
  } = useCreatorCitiesViewsAndFavorites<GroupedCities | undefined>(
    creator.creatorName,
    (trendsData) => combineAllCities(trendsData),
  );

  const workerInput: TrendsWorkerInput | null = data
    ? {
      createdAt: data.creator.createdAt,
      favorites: data.favorites,
      views: data.views,
    }
    : null;

  const runWorker = Boolean(
    enabled && data && data.views && data.views.length > 0,
  );

  const {
    data: viewsData,
    isProcessing: isViewsProcessing,
    progress: viewsProgress,
    error: viewsError,
  } = useTrendsWorker({
    data: workerInput,
    groupPeriod,
    trendType: "views",
    enabled: runWorker,
  });

  const {
    data: uniqueViewsData,
    isProcessing: isUniqueViewsProcessing,
    progress: uniqueViewsProgress,
    error: uniqueViewsError,
  } = useTrendsWorker({
    data: workerInput,
    groupPeriod,
    trendType: "uniqueViews",
    enabled: runWorker,
  });

  const {
    data: favoritesData,
    isProcessing: isFavoritesProcessing,
    progress: favoritesProgress,
    error: favoritesError,
  } = useTrendsWorker({
    data: workerInput,
    groupPeriod,
    trendType: "favorites",
    enabled: runWorker,
  });

  const isProcessing = (isViewsProcessing && activeTrends["views"]) ||
    (isUniqueViewsProcessing && activeTrends["uniqueViews"]) ||
    (isFavoritesProcessing && activeTrends["favorites"]);

  const trendsData = { viewsData, uniqueViewsData, favoritesData };

  const progress = activeTrends["views"]
    ? viewsProgress
    : activeTrends["uniqueViews"]
    ? uniqueViewsProgress
    : favoritesProgress;

  const isTrendsStale = (data?.views &&
    data.views.length !== creator?.viewsCount) ||
    (data?.favorites &&
      data?.favorites.length !== creator?.favoritesCount);

  return {
    isProcessing,
    isFetching,
		isTrendsStale,
    progress,
    data,
    trendsData,
    error,
    workerError: viewsError ?? uniqueViewsError ?? favoritesError,
    requireManualFetch: Boolean(!data),
    refetch,
  };
};
