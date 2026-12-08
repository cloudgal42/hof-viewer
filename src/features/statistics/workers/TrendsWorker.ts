import type { Views } from "../../../types/City.ts";
import { formatDatesLabel } from "../helpers/trendFormat.ts";
import type {
  GroupPeriod,
  TrendsData_Legacy,
  TrendsWorkerInput,
  WorkerMsg,
  WorkerParams,
} from "../types/TrendsData.ts";

const DAYS_IN_MILLISECONDS = 86400000;

function send(params: WorkerMsg) {
  self.postMessage(params);
}

self.onmessage = ({ data }: { data: WorkerParams }) => {
  const { inputData, period, type } = data;
  const result = groupData(inputData, period, type);
  send({
    type: "calculationCompleted",
    payload: result,
  });
};

function filterUniqueViews(views: Views[]) {
  if (import.meta.env.DEV) console.time("Filtering unique views took");
  const uniqueIdPair: (string)[] = [];
  const result = views.filter((entry) => {
    const isUnique =
      !(uniqueIdPair.includes(entry.creatorId + entry.screenshotId));
    uniqueIdPair.push(entry.creatorId + entry.screenshotId);
    return isUnique;
  });
  if (import.meta.env.DEV) console.timeEnd("Filtering unique views took");
	return result;
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  const targetMonth = result.getMonth() + months;

  result.setMonth(targetMonth);

  // If the month overflowed, we went too far — clamp to last day
  // of the intended month
  if (result.getMonth() !== ((targetMonth % 12) + 12) % 12) {
    result.setDate(0); // setDate(0) = last day of previous month
  }

  return result;
}

function addYears(date: Date, years: number) {
  const result = new Date(date);
  const expectedMonth = result.getMonth();

  result.setFullYear(result.getFullYear() + years);

  if (result.getMonth() !== expectedMonth) {
    result.setDate(0);
  }

  return result;
}

function groupDates(start: Date, end: Date, period: GroupPeriod) {
  const startEpoch = start.getTime();
  const endEpoch = end.getTime();

  if (import.meta.env.DEV) console.time("Date range helper time taken");

  let currEpoch = startEpoch;
  const groupedDates = [];

  if (period === "day" || period === "week") {
    const interval = period === "day" ? 1 : 7;

    while (currEpoch < endEpoch) {
      const startRange = new Date(currEpoch);
      startRange.setHours(0, 0);
      currEpoch = startRange.getTime() + (interval * DAYS_IN_MILLISECONDS);
      const endRange = Math.min(endEpoch, currEpoch);

      groupedDates.push([startRange, new Date(endRange)]);
    }
  } else if (period === "month" || period === "halfyear") {
    while (currEpoch < endEpoch) {
      const startRange = new Date(currEpoch);
      startRange.setDate(1);
      currEpoch = addMonths(startRange, period === "halfyear" ? 6 : 1)
        .getTime();
      const endRange = Math.min(endEpoch, currEpoch);

      groupedDates.push([startRange, new Date(endRange)]);
    }
  } else if (period === "year") {
    while (currEpoch < endEpoch) {
      const startRange = new Date(currEpoch);
      startRange.setMonth(0);
      startRange.setDate(1);
      currEpoch = addYears(startRange, 1).getTime();
      const endRange = Math.min(endEpoch, currEpoch);

      groupedDates.push([startRange, new Date(endRange)]);
    }
  }
  if (import.meta.env.DEV) console.timeEnd("Date range helper time taken");
  return groupedDates;
}

function groupData(
  data: TrendsWorkerInput,
  period: GroupPeriod,
  type: string,
): TrendsData_Legacy {
  // 1. Get the current date and the date posted in ms since the UNIX epoch
  const currDate = new Date();
  const datePosted = new Date(data.createdAt);
  // FIXME: Implement better undefined check
  if (!data.views && !data.favorites) return {};

  // 1.5. If type is "uniqueViews", filter views to only unique view entries
  const uniqueViews = type === "uniqueViews"
    ? filterUniqueViews(data.views!)
    : [];

  // 2. Get grouped dates. groupedDates contain arrays of Date object with a length of 2
  // Index 0 is start, Index 1 is end
  const groupedDates = groupDates(datePosted, currDate, period);

  let processedCounts = 0;

  const totalToProcess = type === "favorites"
    ? data.favorites?.length ?? 0
    : type === "uniqueViews"
    ? uniqueViews.length ?? 0
    : data.views?.length ?? 0;

  const progressInterval = Math.ceil(Math.log2(groupedDates.length));

  if (import.meta.env.DEV) {
    console.time(`Trends aggregation time for ${type}`);
  }
  // 3. Loop through groupedDates. Within this array, loop through the views/favorites entries
  const groupedData = groupedDates.map((range, i) => {
    const startRange = range[0].getTime();
    const endRange = range[1].getTime();

    // There is already an undefined check above, so we can assert that city.views
    // is never undefined
    let rangeCount;

    if (type === "views") {
      rangeCount = data.views!.filter((entry) => {
        const viewEpoch = new Date(entry.viewedAt).getTime();
        return viewEpoch >= startRange && viewEpoch < endRange;
      }).length;
    } else if (type === "favorites") {
      rangeCount = data.favorites!.filter((entry) => {
        const viewEpoch = new Date(entry.favoritedAt).getTime();
        return viewEpoch >= startRange && viewEpoch < endRange;
      }).length;
    } else if (type === "uniqueViews") {
      rangeCount = uniqueViews.filter((entry) => {
        const viewEpoch = new Date(entry.viewedAt).getTime();
        return viewEpoch >= startRange && viewEpoch < endRange;
      }).length;
    }

    processedCounts += rangeCount ?? 0;

    if (i % progressInterval === 0) {
      send({
        type: "progress",
        payload: {
          progressPercentage: 100 * (processedCounts / totalToProcess),
        },
      });
    }

    // TODO: Remake this format to include epoch start and end
    return [formatDatesLabel(new Date(startRange), period), {
      count: rangeCount,
      startEpoch: startRange,
      endEpoch: endRange,
    }];
  });
  if (import.meta.env.DEV) {
    console.timeEnd(`Trends aggregation time for ${type}`);
  }
  return Object.fromEntries(groupedData);
}
