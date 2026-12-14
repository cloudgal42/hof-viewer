import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type { Screenshot } from "../../../types/City";

export function getScreenshots(creatorId: string): Promise<Screenshot[]> {
  return API.get<Screenshot[]>("/v1/screenshots", { creatorId });
}

export const useCreatorScreenshots = (creator: string | null) => {
  return useQuery<Screenshot[]>({
    queryKey: ["cities", creator],
    queryFn: async () => creator ? getScreenshots(creator) : [],
    staleTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
    enabled: Boolean(creator),
  });
};
