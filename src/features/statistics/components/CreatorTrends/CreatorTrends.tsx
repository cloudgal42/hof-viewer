import { Alert, Button, Card, Spinner } from "react-bootstrap";
import { TrendTypeToggle } from "../ScreenshotTrends/TrendTypeToggle.tsx";
import { GroupBySelect } from "../ScreenshotTrends/GroupBySelect.tsx";
import { useIntersectionObserver } from "usehooks-ts";
import { useTrendsOptions } from "../../hooks/useTrendsOptions.ts";
import type { CreatorDetails } from "../../../../types/Creator.ts";

import { ErrorScreen } from "../../../../components/errorscreen/ErrorScreen/ErrorScreen.tsx";

import { formatActiveTrends } from "../../helpers/trendFormat.ts";

import "../../css/TrendsChart.css";
import { useTheme } from "../../../../hooks/useTheme.ts";
import { TrendsChart } from "../TrendsChart/TrendsChart.tsx";
import { useCreatorTrends } from "../../api/getCreatorTrends.ts";
import type { Screenshot } from "../../../../types/City.ts";

const DAYS_IN_MILLISECONDS = 86400000;

export const CreatorTrends = (
  { creator, isLoading, fetchError, creatorCities }: {
    creator: CreatorDetails;
    isLoading: boolean;
    fetchError: Error | null;
    creatorCities: Screenshot[];
  },
) => {
  const createdAtEpoch = creator?.createdAt
    ? new Date(creator.createdAt).getTime()
    : new Date().getTime();
  const currEpoch = new Date().getTime();
  const { isIntersecting, ref } = useIntersectionObserver({
    threshold: 0.4,
    freezeOnceVisible: true,
  });

  const context = useTheme();

  if (!context) {
    throw new Error("Theme context is null.");
  }

  const { activeTrends, setTrendType, groupPeriod, setGroupPeriod } =
    useTrendsOptions(currEpoch, createdAtEpoch);

  const {
    refetch,
    trendsData,
    isFetching,
    error,
  } = useCreatorTrends({
    creator,
    groupPeriod,
    enabled: isIntersecting,
  });

  let trendsBody;

  const chartName = `${formatActiveTrends(activeTrends)} per ${
    groupPeriod === "halfyear" ? "6 months" : groupPeriod
  }`;

  const requireManualFetch = false;
  const isProcessing = false;
  const progress = 100;

  const cityTimestamps = creatorCities
    ? creatorCities.map((c) => c.createdAt)
    : undefined;
  const requireLoadingStatus = isLoading || isFetching;

  if (requireManualFetch) {
    trendsBody = (
      <Alert variant="warning" className="my-3">
        <p className="mb-2">
          <strong>Warning:</strong> Loading trends for creators{" "}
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
            !trendsData.viewsData && !trendsData.uniqueViewsData &&
            !trendsData.favoritesData && refetch()}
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
  } else if (fetchError) {
    trendsBody = (
      <ErrorScreen
        errorSummary="Failed to get views/favorites data timestamps of this creator :("
        errorDetails={fetchError?.message || error?.message}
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
        chartName={chartName}
        cityTimestamps={cityTimestamps}
        groupPeriod={groupPeriod}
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
