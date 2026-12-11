import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { Mod } from "../../../types/Mod";
import type { Screenshot, City } from "../../../types/City";

export function getScreenshotPlayset(screenshotId: string): Promise<Mod[]> {
  return API.get<Mod[]>(`/v1/screenshots/${screenshotId}/playset`);
}

export const useScreenshotPlayset = (
  city: Screenshot | City,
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
