import { useQuery } from "@tanstack/react-query";
import type { City, GroupedCities } from "../../../types/City";
import type { Mod } from "../../../types/Mod";

export const useCityPlayset = (
  city: City | GroupedCities,
) => {
  return useQuery<Mod[]>({
    queryKey: ["playset", { city: city.id }],
    queryFn: async () => {
      if (city.paradoxModIds.length === 0 || !city.shareParadoxModIds) {
        return [];
      }
      const res = await fetch(
        `${import.meta.env.VITE_HOF_SERVER}/screenshots/${city.id}/playset`,
      );
      const data = await res.json();

      if (!res.ok) {
        return Promise.reject(new Error(`${data.statusCode}: ${data.message}`));
      }

      return data;
    },
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    enabled: false,
    retry: false,
  });
};
