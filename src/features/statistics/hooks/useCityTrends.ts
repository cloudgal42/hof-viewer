import type { Screenshot, City } from "../../../types/City.ts";
import { useTrendsWorker } from "./useTrendsWorker.ts";
import { useCreatorCitiesViewsAndFavorites } from "./useCreatorCitiesViewsAndFavorites.ts";
import type { GroupPeriod, TrendsWorkerInput } from "../types/TrendsData.ts";
import { useGroupedScreenshots } from "../../../hooks/useGroupedScreenshots.ts";
import type { ActiveTrends } from "../types/ActiveTrends.ts";

/**
	* @deprecated Use the new useCityTrends hook instead, which will perform better than this implementation
	*/
export const useLegacyCityTrends = (
  { creator, city, groupPeriod, enabled, activeTrends }: {
    creator: string;
    city: Screenshot | City;
    groupPeriod: GroupPeriod;
    enabled: boolean;
    activeTrends: ActiveTrends;
  },
) => {
  const { groupScreenshots: groupCities } = useGroupedScreenshots(creator);

  const { data, isFetching, error, refetch } =
    useCreatorCitiesViewsAndFavorites<City | undefined>(
      creator,
      (trendsData) =>
        groupCities(trendsData)
          .find((entry) => entry.cityName === city.cityName),
    );

  // This is used for trends graph.
  // Only use data from useCreatorTrends if viewing a grouped city.
  const cityWithTrends = data &&
      Array.isArray(city.imageUrlFHD)
    ? data
    : city;

  const runWorker = Boolean(
    enabled && cityWithTrends.views && cityWithTrends.views.length > 0,
  );

  const workerInput: TrendsWorkerInput | null = cityWithTrends
    ? {
      createdAt: cityWithTrends.createdAt,
      favorites: cityWithTrends.favorites,
      views: cityWithTrends.views,
    }
    : null;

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

  const isTrendsStale = (cityWithTrends?.views &&
    cityWithTrends.views.length !== city?.viewsCount) ||
    (cityWithTrends?.favorites &&
      cityWithTrends?.favorites.length !== city?.favoritesCount);

  const requireManualFetch = Array.isArray(city.imageUrlFHD) && !data;

  return {
    trendsData,
    isProcessing,
    isFetching,
    progress,
    error,
    workerError: viewsError ?? uniqueViewsError ?? favoritesError,
    refetch,
    isTrendsStale,
    requireManualFetch,
  };
};
