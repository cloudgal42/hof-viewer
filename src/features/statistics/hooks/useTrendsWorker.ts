import { useEffect, useRef, useState } from "react";
import type {
  GroupPeriod,
  TrendsData_Legacy,
  TrendsWorkerInput,
  WorkerMsg,
  WorkerParams,
} from "../types/TrendsData.ts";

export const useTrendsWorker = (
  {
    data,
    groupPeriod,
    trendType,
    enabled,
  }: {
    data: TrendsWorkerInput | null;
    groupPeriod: GroupPeriod;
    trendType: string;
    enabled: boolean;
  },
) => {
  const [groupedCounts, setGroupedCounts] = useState<TrendsData_Legacy | null>(null);

  const [error, setError] = useState<Error | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);

  const viewsWorkerRef = useRef<Worker>(null);
  
  useEffect(() => {
    if (!enabled) return;
    if (!data) return;

    viewsWorkerRef.current = new Worker(
      new URL("../workers/TrendsWorker.ts", import.meta.url),
      {
        type: "module",
      },
    );
    const params: WorkerParams = {
      inputData: data,
      period: groupPeriod,
      type: trendType,
    };

    // We have to reset progress to 0 immediately when progress is run
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(0);

    viewsWorkerRef.current.postMessage(params);
    // Only show loading state if its taking longer than 67ms
    const timerId = setTimeout(() => {
      setIsProcessing(true);
    }, 67);

    viewsWorkerRef.current.onmessage = (e: MessageEvent<WorkerMsg>) => {
      setError(null);
      
      if (e.data.type === "calculationCompleted") {
        setGroupedCounts(e.data.payload);
        clearTimeout(timerId);
        setIsProcessing(false);
      } else if (e.data.type === "progress") {
        setProgress(e.data.payload.progressPercentage);
      }
    };

    viewsWorkerRef.current.onerror = (e: ErrorEvent) => {
      console.error(e);
      setError(new Error(e.message ?? "Something went wrong while processing trends."));
    };

    return () => {
      clearTimeout(timerId);
      if (viewsWorkerRef.current) viewsWorkerRef.current.terminate();
    };
  }, [data, groupPeriod, trendType, enabled]);

  return { data: groupedCounts, isProcessing, progress, error };
};
