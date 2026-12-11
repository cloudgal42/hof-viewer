import { createContext, type Dispatch, type SetStateAction } from "react";
import type { GroupedCityRowSetting } from "../types/GroupedCityRowSetting.ts";

export interface GroupOverridePresetSettingsContextType {
  groupedCitiesOverrideSettings: [string, GroupedCityRowSetting[]][];
  defaultSettings: GroupedCityRowSetting[];
  setGroupedCitiesOverrideSettings: Dispatch<
    SetStateAction<[string, GroupedCityRowSetting[]][]>
  >;
  setDefaultSettings: Dispatch<SetStateAction<GroupedCityRowSetting[]>>;
}

export const GroupOverrideSettingsContext = createContext<
  GroupOverridePresetSettingsContextType | null
>(null);
