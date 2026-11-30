import { Alert, Button, ProgressBar, Spinner } from "react-bootstrap";
import { Bar } from "react-chartjs-2";
import { useTheme } from "../../../../hooks/useTheme";
import { CONFIG } from "../../../../config/Config";

import { ZoomRange } from "./ZoomRange";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
	defaults
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

defaults.font.family = CONFIG.chartFontFamily;

type DataForChart = {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string;
  }[];
};

export const TrendsChart = (
  {
    isTrendsStale,
    requireLoadingStatus,
    refetch,
    isProcessing,
    progress,
    trendsDataForChart,
    chartName,
  }: {
    isTrendsStale?: boolean;
    requireLoadingStatus: boolean;
    refetch: () => void;
    isProcessing: boolean;
    progress: number;
    trendsDataForChart: DataForChart;
    chartName: string;
  },
) => {
  const context = useTheme();
  const fontColor = context.theme === "dark" ? "#fff" : "#222";

  // This is memonized to make ESLint happy
  const gridColor = useMemo(
    () => context.theme === "dark" ? { color: "#3a3a3a" } : {},
    [context],
  );

  const labelCount = trendsDataForChart.labels.length;

  const [zoomStart, setZoomStart] = useState(0);
  const [zoomEnd, setZoomEnd] = useState(labelCount - 1);

  const options = CONFIG.trendsChartOptions(chartName, fontColor, gridColor, {
    min: zoomStart,
    max: zoomEnd,
  });

  const clampAmount = labelCount < 20 ? 0 : Math.floor(Math.cbrt(labelCount));

  function handleChangeZoomStart(val: number) {
    if (val < zoomEnd - clampAmount) setZoomStart(val);
  }

  function handleChangeZoomEnd(val: number) {
    if (val > zoomStart + clampAmount) setZoomEnd(val);
  }

  const resetZoom = useCallback(() => {
    setZoomStart(0);
    setZoomEnd(labelCount - 1);
  }, [labelCount]);

  // HACK: Probably not ideal, try finding a better way
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    resetZoom();
  }, [labelCount, resetZoom]);

  return (
    <>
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
