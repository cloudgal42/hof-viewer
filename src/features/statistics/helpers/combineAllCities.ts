import type { Screenshot } from "../../../types/City.ts";
import { groupScreenshots } from "../../../utils/groupScreenshots.ts";

export function combineAllCities(citiesToCombine: Screenshot[]) {
  return groupScreenshots(citiesToCombine, [{
    groupCandidates: [...new Set(citiesToCombine.map((city) => city.cityName))]
      .map((entry) => ({
        name: entry,
        isEditable: false,
        id: entry,
      })),
    groupedCityName: "All",
    id: "All",
    isModified: false,
    isUserCreated: false,
  }])[0];
}
