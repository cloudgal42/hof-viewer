import { Alert, ProgressBar, Spinner } from "react-bootstrap";
import { Bar } from "react-chartjs-2";
import { useTheme } from "../../../../hooks/useTheme";
import { CONFIG } from "../../../../config/Config";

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
  const gridColor = context.theme === "dark" ? { color: "#3a3a3a" } : {};

  const options = CONFIG.trendsChartOptions(chartName, fontColor, gridColor);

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
      </div>
    </>
  );
};
