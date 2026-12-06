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
