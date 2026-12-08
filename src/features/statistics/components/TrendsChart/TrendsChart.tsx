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
import { useMemo, useState } from "react";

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

import { useDebounceCallback } from "usehooks-ts";
import type { ActiveTrends } from "../../types/ActiveTrends";
import type { TrendsHookData } from "../../types/TrendsHookData";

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
    activeTrends,
    chartName,
    cityTimestamps,
  }: {
    isTrendsStale?: boolean;
    requireLoadingStatus: boolean;
    refetch: () => void;
    isProcessing: boolean;
    progress: number;
    trendsData: TrendsHookData;
    activeTrends: ActiveTrends;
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

  const labels = trendsData.labels;

  const convertedData = {
    viewsData: trendsData.viewsData ? trendsData.viewsData : [],
    uniqueViewsData: trendsData.uniqueViewsData
      ? trendsData.uniqueViewsData
      : [],
    favoritesData: trendsData.favoritesData ? trendsData.favoritesData : [],
  };

  const trendsDataForChart = {
    labels,
    datasets: [
      ...(activeTrends["views"]
        ? [{
          label: "Views",
          data: convertedData.viewsData.map((e, i) => ({ x: i, y: e.count })),
          backgroundColor: "rgba(53, 162, 235, 0.25)",
          borderColor: "rgba(53, 162, 235, 0.5)",
          borderWidth: 2,
        }]
        : []),
      ...(activeTrends["uniqueViews"]
        ? [{
          label: "Unique Views",
          data: convertedData.uniqueViewsData.map((e, i) => ({
            x: i,
            y: e.count,
          })),
          backgroundColor: "rgba(192, 121, 231, 0.25)",
          borderColor: "rgba(192, 121, 231, 0.5)",
          borderWidth: 2,
        }]
        : []),
      ...(activeTrends["favorites"]
        ? [{
          label: "Favorites",
          data: convertedData.favoritesData.map((e, i) => ({
            x: i,
            y: e.count,
          })),
          backgroundColor: "rgba(255, 99, 132, 0.25)",
          borderColor: "rgba(255, 99, 132, 0.5)",
          borderWidth: 2,
        }]
        : []),
    ],
  };

  const labelCount = trendsDataForChart.labels.length;

  const [enableAnnotations, setEnableAnnotations] = useState<boolean>(false);
  const [zoomStart, setZoomStart] = useState<number>(0);
  const [zoomEnd, setZoomEnd] = useState<number>(100);

  const [isZooming, setIsZooming] = useState<boolean>(false);
  const setIsNotZooming = useDebounceCallback(() => {
    setIsZooming(false);
  }, 200);

  const actualZoomStart = (zoomStart / 100) * labelCount;
  const actualZoomEnd = (zoomEnd / 100) * labelCount;

  // TODO: Place annotation processing within a worker to solve performance issues
  
	// console.time("Init config and create annotations took");
  const options = CONFIG.trendsChartOptions(chartName, fontColor, gridColor, {
    min: actualZoomStart,
    max: actualZoomEnd,
  }, {
    annotations: cityTimestamps && enableAnnotations && !isZooming
      ? convertedData.favoritesData.flatMap((entry, i) => {
        const amount = cityTimestamps.filter((t) => {
          const timestamp = new Date(t);
          return timestamp >= new Date(entry.startEpoch) &&
            timestamp < new Date(entry.endEpoch);
        }).length;

        if (!amount) return [];

        const useCompactMode = actualZoomEnd - actualZoomStart < 12;

        return [{
          type: "box",
          xMin: i - 0.25,
          xMax: i + 0.25,
          backgroundColor: `rgb(251, 171, 3, ${
            0.15 * Math.max(1, Math.sqrt(amount))
          })`,
          borderWidth: 0,
        }, {
          display: actualZoomEnd - actualZoomStart < 35,
          type: "label",
          xValue: useCompactMode ? i - 0.25 : i,
          yValue: (ctx) => ctx.chart.scales.y.max,
          content: useCompactMode ? amount + " posts" : amount.toString(),
          backgroundColor: "rgb(251, 171, 3)",
          borderRadius: 4,
          position: { x: useCompactMode ? "start" : "center", y: "start" },
        }];
      })
      : {},
  });
  // console.timeEnd("Init config and create annotations took");
  const clampAmount = 1;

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
    setZoomEnd(100);
  }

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
        {trendsDataForChart.datasets.length > 0 && (
          <ZoomRange
            zoomStart={zoomStart}
            zoomEnd={zoomEnd}
            maxZoom={100}
            trackColor={trendsDataForChart.datasets[0]?.borderColor}
            onChangeZoomStart={handleChangeZoomStart}
            onChangeZoomEnd={handleChangeZoomEnd}
          />
        )}
        <div className="d-flex align-items-center">
          <small className="text-muted">
            Viewing trends from {trendsDataForChart
              .labels[Math.min(Math.round(actualZoomStart), labelCount - 1)] ??
              "–"} to {trendsDataForChart
              .labels[Math.min(Math.round(actualZoomEnd), labelCount - 1)] ??
              "–"}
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
