import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { Mod } from "../../../types/Mod";
import type { City, GroupedCities } from "../../../types/City";

export function getScreenshotPlayset(screenshotId: string): Promise<Mod[]> {
  return API.get<Mod[]>(`/v1/screenshots/${screenshotId}/playset`);
}

export const useCityPlayset = (
  city: City | GroupedCities,
) => {
  return useQuery<Mod[]>({
    queryKey: ["playset", { city: city.id }],
    queryFn: async () => getScreenshotPlayset(city.id),
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    enabled: false,
    retry: false,
  });
};
