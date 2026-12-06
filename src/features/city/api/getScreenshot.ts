import { useLocation } from "react-router";
import { API } from "../../../lib/apiClient";
import type { City, GroupedCities } from "../../../types/City";

import { useGroupedCities } from "../../../hooks/useGroupedCities";
import { useQuery } from "@tanstack/react-query";
import { useCreatorCities } from "./getScreenshots";

export function getScreenshot(
  id: string,
  options = { favorites: false, views: false },
): Promise<City> {
  const o = {
    favorites: options.favorites.toString(),
    views: options.favorites.toString(),
  };
  return API.get<City>(`/v1/screenshots/${id}`, o);
}

export const useCityDetails = (
  { isCitiesGrouped, cityCreator, cityParam }: {
    isCitiesGrouped: boolean;
    cityCreator: string;
    cityParam: string | undefined;
  },
) => {
  const location = useLocation();
  const placeholderCity = location.state?.placeholderData as
    | City
    | GroupedCities
    | undefined;

  const {
    data: creatorCities,
    error: creatorCitiesError,
    isFetching: isCreatorCitiesFetching,
  } = useCreatorCities(cityCreator);

  const { groupCities } = useGroupedCities(cityCreator);

  const { error, data, isFetching } = useQuery<City | undefined>({
    queryKey: ["city", { id: cityParam }],
		// TODO: Remove the favorites and views params once we begin using the new stats API
    queryFn: () => cityParam ? getScreenshot(cityParam, {favorites: true, views: true}) : undefined,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 10, // 10 minutes
    enabled: Boolean(
      cityParam && (!placeholderCity?.favorites && !placeholderCity?.views &&
          !isCitiesGrouped ||
        placeholderCity?.showcasedModId && !isCitiesGrouped ||
        !isCitiesGrouped),
    ),
    retry: false,
  });

  const fetchError = error || creatorCitiesError;

  const cityDetails = isCitiesGrouped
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
