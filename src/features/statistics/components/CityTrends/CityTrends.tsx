import { Alert, Button, Card, Spinner } from "react-bootstrap";
import type { City, GroupedCities } from "../../../../types/City.ts";
import { ErrorScreen } from "../../../../components/errorscreen/ErrorScreen/ErrorScreen.tsx";
import { useIntersectionObserver } from "usehooks-ts";

import "../../css/TrendsChart.css";
import { useLegacyCityTrends } from "../../hooks/useCityTrends.ts";
import { TrendTypeToggle } from "./TrendTypeToggle.tsx";
import { GroupBySelect } from "./GroupBySelect.tsx";
import { useTrendsOptions } from "../../hooks/useTrendsOptions.ts";

import { formatActiveTrends } from "../../helpers/trendFormat.ts";
import { useTheme } from "../../../../hooks/useTheme.ts";
import { TrendsChart } from "../TrendsChart/TrendsChart.tsx";
import { useCityTrends } from "../../api/getScreenshotTrends.ts";

interface CityTrendsProps {
  city: City | GroupedCities;
  isLoading: boolean;
  fetchError: Error | null;
}

const DAYS_IN_MILLISECONDS = 86400000;

export const CityTrends = (
  { city, isLoading, fetchError }: CityTrendsProps,
) => {
  const createdAtEpoch = city?.createdAt
    ? new Date(city.createdAt).getTime()
    : new Date().getTime();
  const currEpoch = new Date().getTime();
  const context = useTheme();

  if (!context) {
    throw new Error("Theme context is null.");
  }

  const { activeTrends, setTrendType, groupPeriod, setGroupPeriod } =
    useTrendsOptions(currEpoch, createdAtEpoch);

  const { isIntersecting, ref } = useIntersectionObserver({
    threshold: 0.4,
    freezeOnceVisible: true,
  });

  // const {
  //   error,
  //   workerError,
  //   trendsData,
  //   isFetching,
  //   progress,
  //   isProcessing,
  //   isTrendsStale,
  //   refetch,
  //   requireManualFetch,
  // } = useLegacyCityTrends({
  //   enabled: isIntersecting,
  //   groupPeriod,
  //   activeTrends,
  //   creator: city.creator.creatorName,
  //   city,
  // });

  const {
    error,
		trendsData,
    isFetching,
    refetch,
  } = useCityTrends({
    enabled: isIntersecting,
    groupPeriod,
    creator: city.creator.creatorName,
    city,
  });

	const requireManualFetch = false;
	const isProcessing = false;
	const workerError = null;
	const progress = 100;

  let trendsBody;

  // FIXME: Remake this function
  const chartName = `${formatActiveTrends(activeTrends)} per ${
    groupPeriod === "halfyear" ? "6 months" : groupPeriod
  }`;

  const requireLoadingStatus = isLoading || isFetching || isProcessing;
  const cityTimestamps = "cities" in city
    ? city.cities.map((c) => c.createdAt)
    : undefined;

  if (requireManualFetch) {
    trendsBody = (
      <Alert variant="warning" className="my-3">
        <p className="mb-2">
          <strong>Warning:</strong> Loading trends for grouped screenshots{" "}
          <strong>
            will be performance intensive
          </strong>{" "}
          on the Hall of Fame server and potentially your browser,{" "}
          <strong>
            especially on popular accounts
          </strong>. Do you want to continue?
        </p>
        <Button
          variant="outline-warning"
          className={context.theme === "light" ? "text-reset" : ""}
          onClick={() =>
            !trendsData.viewsData && !trendsData.favoritesData &&
            !trendsData.uniqueViewsData && refetch()}
          disabled={isFetching}
        >
          {isFetching
            ? (
              <>
                Fetching data from HoF...
                <Spinner
                  animation="border"
                  className="ms-2"
                  role="status"
                  size="sm"
                >
                  <span className="visually-hidden">Loading...</span>
                </Spinner>
              </>
            )
            : "Load trends"}
        </Button>
      </Alert>
    );
  } else if (
    fetchError && !fetchError.message.includes("grouped screenshots") ||
    error && city && Array.isArray(city.imageUrlFHD)
  ) {
    trendsBody = (
      <ErrorScreen
        errorSummary="Failed to get views/favorites data timestamps of this city :("
        errorDetails={fetchError?.message || error?.message}
      />
    );
  } else if (workerError) {
    trendsBody = (
      <ErrorScreen
        errorSummary="Failed to load trends of this city :("
        errorDetails={workerError.message}
      />
    );
  } else if (currEpoch - createdAtEpoch < DAYS_IN_MILLISECONDS) {
    trendsBody = (
      <p className="text-center text-muted my-5 py-5">
        Come back on another day to see your city trends!
      </p>
    );
  } else {
    trendsBody = (
      <TrendsChart
        requireLoadingStatus={requireLoadingStatus}
        refetch={refetch}
        isProcessing={isProcessing}
        progress={progress}
        trendsData={trendsData}
        activeTrends={activeTrends}
				groupPeriod={groupPeriod}
        chartName={chartName}
        cityTimestamps={cityTimestamps}
      />
    );
  }

  return (
    <Card ref={ref}>
      <Card.Body>
        <h3>
          <Card.Title>Trends</Card.Title>
        </h3>
        <section className="mb-2 d-flex flex-column flex-md-row justify-content-md-between align-items-md-center gap-2">
          <div>
            <TrendTypeToggle
              trendType={activeTrends}
              setTrendType={setTrendType}
            />
          </div>
          <div className="d-flex align-items-center gap-2 text-nowrap">
            <GroupBySelect
              groupPeriod={groupPeriod}
              setGroupPeriod={setGroupPeriod}
              currEpoch={currEpoch}
              createdAtEpoch={createdAtEpoch}
            />
          </div>
        </section>
        <section>
          {trendsBody}
        </section>
      </Card.Body>
    </Card>
  );
};
