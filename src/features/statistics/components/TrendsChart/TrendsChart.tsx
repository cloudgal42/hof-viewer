import {
  Alert,
  Button,
  FormCheck,
  ProgressBar,
  Spinner,
} from "react-bootstrap";
import { Bar } from "react-chartjs-2";
import { useTheme } from "../../../../hooks/useTheme";
import { CONFIG } from "../../../../config/Config";

import { ZoomRange } from "./ZoomRange";
import { useEffect, useMemo, useState } from "react";

import annotationPlugin from "chartjs-plugin-annotation";

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  defaults,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import type { TrendsData } from "../../types/TrendsData";
import { useDebounceCallback } from "usehooks-ts";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  annotationPlugin,
);

defaults.font.family = CONFIG.chartFontFamily;

export const TrendsChart = (
  {
    isTrendsStale,
    requireLoadingStatus,
    refetch,
    isProcessing,
    progress,
    trendsData,
    trendType,
    chartName,
    cityTimestamps,
  }: {
    isTrendsStale?: boolean;
    requireLoadingStatus: boolean;
    refetch: () => void;
    isProcessing: boolean;
    progress: number;
    trendsData: TrendsData | null;
    trendType: string;
    chartName: string;
    cityTimestamps?: string[];
  },
) => {
  const context = useTheme();
  const fontColor = context.theme === "dark" ? "#fff" : "#222";

  // This is memonized to make ESLint happy
  const gridColor = useMemo(
    () => context.theme === "dark" ? { color: "#3a3a3a" } : {},
    [context],
  );

  const labels = trendsData ? Object.keys(trendsData) : [];
  const trendEntries = useMemo(
    () => trendsData ? Object.values(trendsData) : [],
    [trendsData],
  );

  const trendsDataForChart = {
    labels,
    datasets: [
      {
        label: chartName,
        data: trendEntries.map((e) => e.count),
        backgroundColor: (trendType === "favorites")
          ? "rgba(255, 99, 132, 0.5)"
          : "rgba(53, 162, 235, 0.5)",
      },
    ],
  };

  const labelCount = trendsDataForChart.labels.length;

  const [enableAnnotations, setEnableAnnotations] = useState<boolean>(false);
  const [zoomStart, setZoomStart] = useState<number>(0);
  const [zoomEnd, setZoomEnd] = useState<number>(labelCount - 1);

  const [isZooming, setIsZooming] = useState<boolean>(false);
  const setIsNotZooming = useDebounceCallback(() => {
    setIsZooming(false);
  }, 200);

  const options = CONFIG.trendsChartOptions(chartName, fontColor, gridColor, {
    min: zoomStart,
    max: zoomEnd,
  }, {
    annotations: cityTimestamps && enableAnnotations && !isZooming
      ? cityTimestamps.map((timestamp) => {
        const axis = trendEntries.findIndex((e) =>
          e.startEpoch <= new Date(timestamp).getTime() &&
          new Date(timestamp).getTime() < e.endEpoch
        );

        return {
          type: "box",
          xMin: axis - 0.25,
          xMax: axis + 0.25,
          backgroundColor: "rgb(251, 171, 3, 0.1)",
          borderWidth: 0,
        };
      })
      : {},
  });

  const clampAmount = labelCount < 20 ? 0 : Math.floor(Math.cbrt(labelCount));

  function onZoom() {
    setIsZooming(true);
    setIsNotZooming();
  }

  function handleChangeZoomStart(val: number) {
    onZoom();
    if (val < zoomEnd - clampAmount) setZoomStart(val);
  }

  function handleChangeZoomEnd(val: number) {
    onZoom();
    if (val > zoomStart + clampAmount) setZoomEnd(val);
  }

  function resetZoom() {
    setZoomStart(0);
    setZoomEnd(labelCount - 1);
  }

  // HACK: Probably not ideal, try finding a better way
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    resetZoom();
  }, [labelCount, resetZoom]);

  return (
    <>
      {cityTimestamps && (
        <FormCheck
          type="checkbox"
          id="enableAnnotationsCheck"
          label="Highlight when screenshots are posted"
          checked={enableAnnotations}
          onChange={() => setEnableAnnotations(!enableAnnotations)}
        />
      )}

      {isTrendsStale && !requireLoadingStatus && (
        <Alert variant="warning" className="mt-3">
          <p className="mb-0 d-inline">
            <strong>Warning:</strong> Trends data is{" "}
            <strong>out of date</strong>.{" "}
            <Alert.Link
              as="button"
              className="bg-transparent border-0 p-0"
              onClick={() =>
                refetch()}
            >
              <span className="text-decoration-underline">
                Update trends?
              </span>
            </Alert.Link>{" "}
            (will take a while on popular creators!)
          </p>
        </Alert>
      )}
      <div className="position-relative">
        <div
          className={`spinner-container ${
            requireLoadingStatus && "spinner-container-active"
          } position-absolute top-50 start-50 translate-middle d-flex flex-column align-items-center`}
        >
          {isProcessing
            ? (
              <>
                <ProgressBar
                  className="w-100"
                  id="trendProgress"
                  now={progress}
                />
                <label
                  htmlFor="trendProgress"
                  className="mt-2 text-center"
                  id="spinnerLabel"
                >
                  Processing stats... {Math.round(progress)}%
                </label>
              </>
            )
            : (
              <>
                <Spinner
                  animation="border"
                  aria-describedby="spinnerLabel"
                  role="status"
                />
                <p className="mt-2 text-center" id="spinnerLabel">
                  Fetching data...
                </p>
              </>
            )}
        </div>
        <div
          className={`position-relative trends-chart-container ${
            requireLoadingStatus && "trends-chart-container-processing"
          }`}
        >
          <Bar data={trendsDataForChart} options={options} />
        </div>
        <ZoomRange
          zoomStart={zoomStart}
          zoomEnd={zoomEnd}
          maxZoom={labelCount - 1}
          trackColor={trendsDataForChart.datasets[0].backgroundColor}
          onChangeZoomStart={handleChangeZoomStart}
          onChangeZoomEnd={handleChangeZoomEnd}
        />
        <div className="d-flex align-items-center">
          <small className="text-muted">
            Viewing trends from {trendsDataForChart.labels[zoomStart] ?? "–"} to
            {" "}
            {trendsDataForChart.labels[zoomEnd] ?? "–"}
          </small>
          <Button variant="link" size="sm" onClick={resetZoom}>Reset</Button>
        </div>
        {/* <div className="d-flex gap-1"> */}
        {/*   <FormControl */}
        {/*     type="number" */}
        {/*     placeholder="Min Zoom X" */}
        {/*     value={zoomStart} */}
        {/*     onChange={(e) => setZoomStart(Number(e.currentTarget.value))} */}
        {/*   /> */}
        {/*   <FormControl */}
        {/*     type="number" */}
        {/*     placeholder="Max Zoom X" */}
        {/*     max={labelCount} */}
        {/*     value={zoomEnd} */}
        {/*     onChange={(e) => setZoomEnd(Number(e.currentTarget.value))} */}
        {/*   /> */}
        {/* </div> */}
      </div>
    </>
  );
};
