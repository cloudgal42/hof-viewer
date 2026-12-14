import { useContext } from "react";
import { GroupOverrideSettingsContext } from "../context/GroupOverridePresetSettingsContext.ts";
import { useGroupOverridePresetGenSettings } from "./useGroupOverridePresetGenSettings.ts";
import type { Screenshot } from "../types/City.ts";
import { groupScreenshots } from "../utils/groupScreenshots.ts";

export const useGroupedScreenshots = (
  creator: string,
) => {
  const context = useContext(GroupOverrideSettingsContext);

  if (!context) {
    throw new Error(
      "useGroupedCities must be used within am GroupedCitiesOverrideSettingsProvider.",
    );
  }

  const [groupedCitiesGenSettings] = useGroupOverridePresetGenSettings();
  const { groupedCitiesOverrideSettings } = context;

  const settingUsed = groupedCitiesGenSettings.useDefault
    ? undefined
    : new Map(groupedCitiesOverrideSettings).get(creator);

  return {
    groupScreenshots: (cities: Screenshot[]) =>
      groupScreenshots(cities, settingUsed),
  };
};
