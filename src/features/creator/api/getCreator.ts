import { useQuery } from "@tanstack/react-query";
import { API } from "../../../lib/apiClient";
import type {
  Creator,
  CreatorDetails,
  CreatorStats,
} from "../../../types/Creator";

export async function getCreator(creator: string): Promise<CreatorDetails> {
  const [main, stats] = await Promise.all([
    API.get<Creator>(`/v1/creators/${creator}`),
    API.get<CreatorStats>(`/v1/creators/${creator}/stats`),
  ]);

  return { ...main, ...stats };
}

export const useCreator = (creator: string | null, enabled: boolean = true) => {
  return useQuery<CreatorDetails | undefined>({
    queryKey: ["creator", creator],
    queryFn: async () => creator ? getCreator(creator) : undefined,
    staleTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
    enabled: enabled && Boolean(creator),
  });
};
