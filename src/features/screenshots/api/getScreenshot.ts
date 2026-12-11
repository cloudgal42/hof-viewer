import { useLocation } from "react-router";
import { API } from "../../../lib/apiClient";
import type { Screenshot, City } from "../../../types/City";

import { useGroupedScreenshots } from "../../../hooks/useGroupedScreenshots";
import { useQuery } from "@tanstack/react-query";
import { useCreatorScreenshots } from "./getScreenshots";

export function getScreenshot(
  id: string,
  options = { favorites: false, views: false },
): Promise<Screenshot> {
  const o = {
    favorites: options.favorites.toString(),
    views: options.favorites.toString(),
  };
  return API.get<Screenshot>(`/v1/screenshots/${id}`, o);
}

export const useScreenshotDetails = (
  { isScreenshotsGrouped, cityCreator, cityParam }: {
    isScreenshotsGrouped: boolean;
    cityCreator: string;
    cityParam: string | undefined;
  },
) => {
  const location = useLocation();
  const placeholderCity = location.state?.placeholderData as
    | Screenshot
    | City
    | undefined;

  const {
    data: creatorCities,
    error: creatorCitiesError,
    isFetching: isCreatorCitiesFetching,
  } = useCreatorScreenshots(cityCreator);

  const { groupScreenshots: groupCities } = useGroupedScreenshots(cityCreator);

  const { error, data, isFetching } = useQuery<Screenshot | undefined>({
    queryKey: ["city", { id: cityParam }],
		// TODO: Remove the favorites and views params once we begin using the new stats API
    queryFn: () => cityParam ? getScreenshot(cityParam, {favorites: true, views: true}) : undefined,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 10, // 10 minutes
    enabled: Boolean(
      cityParam && (!placeholderCity?.favorites && !placeholderCity?.views &&
          !isScreenshotsGrouped ||
        placeholderCity?.showcasedModId && !isScreenshotsGrouped ||
        !isScreenshotsGrouped),
    ),
    retry: false,
  });

  const fetchError = error || creatorCitiesError;

  const cityDetails = isScreenshotsGrouped
    ? creatorCities &&
      groupCities(creatorCities).find((entry) =>
        entry.cityName.toLowerCase() === cityParam?.toLowerCase()
      )
    : data || placeholderCity;

  return {
    fetchError,
    cityDetails,
    isFetching: isCreatorCitiesFetching || isFetching,
  };
};
