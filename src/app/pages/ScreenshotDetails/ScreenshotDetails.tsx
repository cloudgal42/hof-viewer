import { Badge, Button, OverlayTrigger, Tooltip } from "react-bootstrap";
import { NavLink, useParams, useSearchParams } from "react-router";
import { ChevronDown, InfoCircle, Share } from "react-bootstrap-icons";
import { lazy, Suspense, useState } from "react";
import { DEFAULT_IMAGES_PER_PAGE } from "../../../features/screenshots/components/ScreenshotGallery/ScreenshotGallery.tsx";

import PlaceholderImg from "../../../assets/placeholder.svg";
import { PlaceholderDetails } from "../../../features/screenshots/components/Details/PlaceholderDetails.tsx";
import { CityTrends } from "../../../features/statistics/components/ScreenshotTrends/ScreenshotTrends.tsx";
import { ErrorScreen } from "../../../components/errorscreen/ErrorScreen/ErrorScreen.tsx";

import { CityInsights } from "../../../features/statistics/components/CityInsights/CityInsights.tsx";

import { AdaptiveHeader } from "../../../components/navigation/AdaptiveHeader/AdaptiveHeader.tsx";

import { BackButton } from "../../../components/buttons/BackButton/BackButton.tsx";
import { CreatorPreviewTrigger } from "../../../features/creator/components/CreatorPreview/CreatorPreviewTrigger.tsx";
import { PlaceholderDetailsHeader } from "../../../features/screenshots/components/Details/PlaceholderDetailsHeader.tsx";
import { shareContent } from "../../../features/screenshots/helpers/shareContent.ts";
import { useScrollToTop } from "../../../hooks/useScrollToTop.ts";
import { Helmet } from "@dr.pogodin/react-helmet";

import { PlaceholderGallery } from "../../../features/screenshots/components/ScreenshotGallery/PlaceholderGallery.tsx";
import { useTranslation } from "../../../hooks/useTranslation.ts";

import "../../../features/screenshots/components/ScreenshotGallery/ScreenshotGallery.scss";
import "./ScreenshotDetails.css";
import { ScreenshotRankItem } from "../../../features/screenshots/components/ScreenshotRankItem/ScreenshotRankItem.tsx";
import { useScreenshotDetails } from "../../../features/screenshots/api/getScreenshot.ts";
import { CombinedDetails } from "../../layouts/CombinedDetails.tsx";

const ScreenshotGallery = lazy(() =>
  import(
    "../../../features/screenshots/components/ScreenshotGallery/ScreenshotGallery.tsx"
  )
);

const ScreenshotDetails = () => {
  const [page, setPage] = useState<number>(1);
  const [isLoadMoreHovered, setIsLoadMoreHovered] = useState<boolean>(false);

  const [searchParams] = useSearchParams();
  const cityParam = useParams().city;

  const {
    titleCityName,
    subCityName,
    creatorName,
  } = useTranslation();

  // Checking for prerender environment is guesswork atp
  // const isInPrerenderEnv = window.navigator.userAgent.includes("Prerender")
  //   || window.navigator.userAgent.includes("HeadlessChrome");

  const isScreenshotsGrouped = searchParams.get("groupStatus") === "on";
  const cityCreator = searchParams.get("creator") || "";

  // Scrolls to top whenever the city details page is loaded
  useScrollToTop();

  const { fetchError, cityDetails, isFetching } = useScreenshotDetails({
    isScreenshotsGrouped,
    cityCreator,
    cityParam,
  });

  if (!cityDetails) {
    if (!navigator.onLine) {
      return (
        <ErrorScreen
          errorSummary="You are offline :("
          errorDetails="Double check your Internet connection and try again."
        />
      );
    } else if (fetchError) {
      return (
        <ErrorScreen
          errorSummary="Failed to load screenshot/city details :("
          errorDetails={
            <>
              <p className="mb-1">
                {fetchError.message}. Try searching in{" "}
                <NavLink to="/">Browse by Creator ID</NavLink>?
              </p>
            </>
          }
        />
      );
    } else if (isFetching) {
      return (
        <div className="main-wrapper flex-grow-1 ms-sm-5 me-sm-5">
          <PlaceholderDetailsHeader />
          <PlaceholderDetails isGroupedCities={isScreenshotsGrouped} />
        </div>
      );
    } else {
      // TODO: There has to be a better solution to this
      return (
        <ErrorScreen
          errorSummary="Failed to load screenshot/city details :("
          errorDetails={
            <>
              <p className="mb-1">
                Cannot find city with the name "{cityParam}" by creator
                "{cityCreator}". Try searching in{" "}
                <NavLink to="/">Browse by Creator ID</NavLink>?
              </p>
            </>
          }
        />
      );
    }
  }

  const imageUrlFHD = !Array.isArray(cityDetails.imageUrlFHD)
    ? [cityDetails.imageUrlFHD]
    : cityDetails.imageUrlFHD;
  const isLastPage =
    (Math.ceil(imageUrlFHD.length / DEFAULT_IMAGES_PER_PAGE) - page) === 0;
  // Used for embeds via OpenGraph meta tags
  const bestImageUrls = ("screenshots" in cityDetails)
    ? cityDetails.screenshots
      .sort((a, b) => b.favoritesCount - a.favoritesCount)
      .toSpliced(4)
      .map((entry) => entry.imageUrlFHD)
    : imageUrlFHD;

  return (
    <div className="flex-grow-1">
      {cityDetails && (
        <Helmet>
          <title>{`${cityDetails.cityName} - Hall of Fame Viewer`}</title>
          <meta name="twitter:card" content="summary_large_image" />
          <meta
            property="twitter:description"
            content={`${
              cityDetails.description ?? ""
            }\n\n👤 ${cityDetails.cityPopulation.toLocaleString()}  ♥️ ${cityDetails.favoritesCount.toLocaleString()}  👁️ ${cityDetails.uniqueViewsCount.toLocaleString()}`}
          />
          <meta
            property="og:title"
            content={`${cityDetails.cityName} by ${cityDetails.creator.creatorName}`}
          />
          <meta property="og:type" content="article" />
          <meta
            property="og:description"
            content={`${
              cityDetails.description ?? ""
            }\n\n👤 ${cityDetails.cityPopulation.toLocaleString()}  ♥️ ${cityDetails.favoritesCount.toLocaleString()}  👁️ ${cityDetails.uniqueViewsCount.toLocaleString()}`}
          />
          {bestImageUrls.map((url) => (
            <>
              <meta property="og:image" content={url} />
              <meta property="twitter:image" content={url} />
            </>
          ))}
          <meta
            property="article:published_time"
            content={cityDetails.createdAt}
          />
          <meta
            property="profile:username"
            content={cityDetails.creator.creatorName}
          />
          <meta property="og:url" content={window.location.href} />

          <script>window.prerenderReady = true;</script>
        </Helmet>
      )}
      <AdaptiveHeader
        minY={50}
        className="d-flex justify-content-between align-items-center"
      >
        <div className="header-collapsed-body gap-0 d-flex flex-wrap">
          <div className="me-2 h2-container d-flex align-items-center">
            <BackButton />
            <h2 className="mb-0">
              {titleCityName(cityDetails)}
              {subCityName(cityDetails) && `(${subCityName(cityDetails)})`}
            </h2>
          </div>
          <div className="d-flex align-items-center flex-wrap row-gap-1">
            <CreatorPreviewTrigger
              creator={cityDetails.creator}
              creatorName={creatorName(cityDetails.creator)}
              showLinks={true}
            >
              <h3 className="me-2 mb-0 text-muted">
                by {creatorName(cityDetails.creator)}
              </h3>
            </CreatorPreviewTrigger>
            {"isUsingCustomOverrideSettings" in cityDetails &&
              cityDetails.isUsingCustomOverrideSettings &&
              (
                <OverlayTrigger
                  placement="bottom"
                  overlay={
                    <Tooltip>
                      This city uses your custom grouped city override presets.
                      {" "}
                      When this link is shared, others may not see the same{" "}
                      screenshots as you.
                    </Tooltip>
                  }
                >
                  <Badge className="mt-1 border border-info bg-info-subtle fw-normal text-info-emphasis">
                    <InfoCircle /> Using custom override presets
                  </Badge>
                </OverlayTrigger>
              )}
          </div>
        </div>
        {cityDetails && (
          <OverlayTrigger overlay={<Tooltip>Share</Tooltip>}>
            <Button
              variant="outline"
              className="d-inline"
              onClick={() =>
                shareContent({
                  title: cityDetails.cityName,
                  url: ("screenshots" in cityDetails)
                    ? `${window.location.origin}/city/${cityDetails.cityName}?groupStatus=on&creator=${cityDetails.creator.creatorName}`
                    : `${window.location.origin}/city/${cityDetails.id}?groupStatus=off`,
                })}
            >
              <span className="visually-hidden">Share</span>
              <Share />
            </Button>
          </OverlayTrigger>
        )}
      </AdaptiveHeader>
      <div className="main-wrapper m-auto">
        <section id="gallery" className="mt-3 position-relative">
          <Suspense
            fallback={
              <>
                {("screenshots" in cityDetails) ? <PlaceholderGallery /> : (
                  <img
                    src={PlaceholderImg}
                    alt=""
                    className="w-100"
                    style={{ aspectRatio: "16/9" }}
                  />
                )}
              </>
            }
          >
            <ScreenshotGallery page={page} city={cityDetails} />
          </Suspense>
          {/* TODO: Move this button to the CityGallery component. Research React's useContext hook */}
          {!isLastPage && (
            <Button
              variant="outline"
              style={{ border: "none", backgroundColor: "transparent" }}
              className="p-0 d-flex justify-content-center position-relative m-auto mt-3"
              id="loadMoreBtn"
              onClick={() => setPage(page + 1)}
              onFocus={() => setIsLoadMoreHovered(true)}
              onBlur={() => setIsLoadMoreHovered(false)}
              onMouseEnter={() => setIsLoadMoreHovered(true)}
              onMouseLeave={() => setIsLoadMoreHovered(false)}
            >
              <p className="mb-0">Load More</p>
              <ChevronDown width="24" height="24" />
            </Button>
          )}
        </section>
        <section
          id="details"
          className={`mt-3 position-relative ${
            (isLoadMoreHovered && !isLastPage) && "load-more-hovered"
          }`}
        >
          <CombinedDetails
            cityDetails={cityDetails}
            error={fetchError}
            isFetching={isFetching}
            hideRank={Array.isArray(cityDetails?.imageUrlFHD)}
          />
        </section>
        <section
          id="trends"
          className={`mt-3 position-relative ${
            (isLoadMoreHovered && !isLastPage) && "load-more-hovered"
          }`}
        >
          <CityTrends
            city={cityDetails}
            isLoading={isFetching}
            fetchError={fetchError}
          />
        </section>
        {/* City insights only available for grouped screenshots */}
        {("screenshots" in cityDetails) && (
          <section
            id="insights"
            className={`mt-3 position-relative ${
              (isLoadMoreHovered && !isLastPage) && "load-more-hovered"
            }`}
          >
            <CityInsights
              city={cityDetails}
              rankItemSlot={(cities, virtualizer) =>
                virtualizer.getVirtualItems().map((item) => {
                  const c = cities[item.index];
                  return (
                    <div
                      key={item.index}
                      ref={virtualizer.measureElement}
                      data-index={item.index}
                      style={{ position: "absolute", top: 0, left: 0 }}
                      className="w-100 accordion-item-wrapper"
                    >
                      <ScreenshotRankItem
                        city={c}
                        index={item.index}
                        partOfTotal={c.partOfTotal}
                      />
                    </div>
                  );
                })}
            />
          </section>
        )}
      </div>
    </div>
  );
};
export default ScreenshotDetails;
