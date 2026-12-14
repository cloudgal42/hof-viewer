import { useState } from "react";
import type { GroupPeriod } from "../types/TrendsData";
import type { ActiveTrends } from "../types/ActiveTrends";

const DAYS_IN_MILLISECONDS = 86400000;

export const useTrendsOptions = (
  currEpoch: number,
  createdAtEpoch: number,
) => {
  const [activeTrends, setActiveTrends] = useState<ActiveTrends>({
    views: true,
    uniqueViews: false,
    favorites: false,
  });
  const [groupPeriod, setGroupPeriod] = useState<GroupPeriod>(() => {
    if (currEpoch >= createdAtEpoch + (DAYS_IN_MILLISECONDS * 365 * 2)) {
      return "month";
    } else if (currEpoch >= createdAtEpoch + (DAYS_IN_MILLISECONDS * 6 * 30)) {
      return "week";
    }

    return "day";
  });

  function setTrendType(type: "views" | "uniqueViews" | "favorites") {
    const copy = { ...activeTrends };
    copy[type] = !copy[type];
    setActiveTrends(copy);
  }

  return { activeTrends, setTrendType, groupPeriod, setGroupPeriod };
};
