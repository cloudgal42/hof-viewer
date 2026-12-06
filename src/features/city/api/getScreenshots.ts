import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { City } from "../../../types/City";

export function getScreenshots(creatorId: string): Promise<City[]> {
	return API.get<City[]>("/v1/screenshots", {creatorId})
}

export const useCreatorCities = (creator: string | null) => {
  return useQuery<City[]>({
    queryKey: ["cities", creator],
    queryFn: async () => creator ? getScreenshots(creator) : [],
    staleTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
    enabled: Boolean(creator)
  });
}
