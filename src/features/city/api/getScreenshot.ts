import { API } from "../../../lib/apiClient";
import type { City } from "../../../types/City";

export function getScreenshot(
  id: string,
  options = { favorites: false, views: false },
): Promise<City> {
  const o = {
    favorites: options.favorites.toString(),
    views: options.favorites.toString(),
  };
  return API.get<City>(`/screenshots/${id}`, o);
}
