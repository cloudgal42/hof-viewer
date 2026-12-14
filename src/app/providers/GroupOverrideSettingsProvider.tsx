import { useLocalStorage } from "usehooks-ts";
import type { GroupedCityRowSetting } from "../../types/GroupedCityRowSetting.ts";
import { type ReactNode, useState } from "react";
import { GroupOverrideSettingsContext } from "../../context/GroupOverridePresetSettingsContext.ts";

export const GroupOverrideSettingsProvider = (
  { children }: { children: ReactNode },
) => {
  const [groupedCitiesOverrideSettings, setGroupedCitiesOverrideSettings] =
    useLocalStorage<
      [string, GroupedCityRowSetting[]][]
    >(
      "groupedCitiesOverride",
      [],
    );

  const [defaultSettings, setDefaultSettings] = useState<
    GroupedCityRowSetting[]
  >(() => {
    console.debug("Default settings state init with default value");
    return [];
  });

  return (
    <GroupOverrideSettingsContext
      value={{
        groupedCitiesOverrideSettings,
        setGroupedCitiesOverrideSettings,
        defaultSettings,
        setDefaultSettings,
      }}
    >
      {children}
    </GroupOverrideSettingsContext>
  );
};
