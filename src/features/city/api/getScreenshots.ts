import { API } from "../../../lib/apiClient";
import type { City } from "../../../types/City";

export function getScreenshots(creatorId: string): Promise<City[]> {
	return API.get<City[]>("/screenshots", {creatorId})
}
