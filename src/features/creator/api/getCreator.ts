import { API } from "../../../lib/apiClient";
import type {
  Creator,
  CreatorDetails,
  CreatorStats,
} from "../../../types/Creator";

export async function getCreator(creator: string): Promise<CreatorDetails> {
  const [main, stats] = await Promise.all([
    API.get<Creator>(`/creators/${creator}`),
    API.get<CreatorStats>(`/creators/${creator}/stats`),
  ]);

  return { ...main, ...stats };
}
