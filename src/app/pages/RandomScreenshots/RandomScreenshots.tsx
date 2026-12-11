import { AdaptiveHeader } from "../../../components/navigation/AdaptiveHeader/AdaptiveHeader.tsx";
import { useRef, useState } from "react";
import { Button, Dropdown, OverlayTrigger, Tooltip } from "react-bootstrap";
import { MoreActionsBtn } from "../../../components/buttons/MoreActionsBtn/MoreActionsBtn.tsx";
import {
  ArrowUpRight,
  Building,
  ChevronLeft,
  ChevronRight,
  Gear,
  Person,
  Share,
} from "react-bootstrap-icons";
import { ErrorScreen } from "../../../components/errorscreen/ErrorScreen/ErrorScreen.tsx";
import { PlaceholderDetails } from "../../../features/screenshots/components/Details/PlaceholderDetails.tsx";

import { ScreenshotGallery } from "../../../features/screenshots/components/ScreenshotGallery/ScreenshotGallery.tsx";
import { CreatorPreviewTrigger } from "../../../features/creator/components/CreatorPreview/CreatorPreviewTrigger.tsx";
import {
  PlaceholderHeaderWithControls,
} from "./components/PlaceholderHeaderWithControls/PlaceholderHeaderWithControls.tsx";
import { shareContent } from "../../../features/screenshots/helpers/shareContent.ts";
import { useScrollToTop } from "../../../hooks/useScrollToTop.ts";
import { DefaultHelmet } from "../../../components/misc/DefaultHelmet/DefaultHelmet.tsx";
import { NavLink, useOutletContext } from "react-router";
import type { ContextType } from "../../App.tsx";
import { useTranslation } from "../../../hooks/useTranslation.ts";
import { useEventListener, useUnmount } from "usehooks-ts";

import { useRandomAlgoSettings } from "../../../features/settings/hooks/useRandomAlgoSettings.ts";
import { useRandomScreenshot } from "../../../features/screenshots/api/getWeightedScreenshot.ts";
import { CombinedDetails } from "../../layouts/CombinedDetails.tsx";

const DEBOUNCE_TIME = 500;

const RandomCity = () => {
  const { dynamicCityName, creatorName } = useTranslation();

  const { randomCityPage, setRandomCityPage } = useOutletContext<ContextType>();
  const [controlsDebounced, setControlsDebounced] = useState(false);
  const [randomAlgoSettings] = useRandomAlgoSettings();

  const debounceTimerRef = useRef<number | null>(null);

  useUnmount(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
  });

  const { data, isFetching, error } = useRandomScreenshot(
    randomCityPage,
    randomAlgoSettings,
    () => setRandomCityPage(0),
  );

  useScrollToTop();

  function handleSetRandomCityPage(page: number) {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    setRandomCityPage(page);
    setControlsDebounced(true);

    debounceTimerRef.current = setTimeout(() => {
      setControlsDebounced(false);
    }, DEBOUNCE_TIME);
  }

  useEventListener("keyup", (e) => {
    const key = e.key;
    if (
      document.activeElement?.tagName !== "BODY" || e.metaKey ||
      e.shiftKey || e.ctrlKey || controlsDebounced
    ) return;

    if (["ArrowRight", "ArrowLeft"].includes(key)) {
      setControlsDebounced(true);
      setRandomCityPage(
        key === "ArrowRight"
          ? randomCityPage + 1
          : Math.max(0, randomCityPage - 1),
      );

      debounceTimerRef.current = setTimeout(() => {
        setControlsDebounced(false);
      }, DEBOUNCE_TIME);
    }
  });

  if (!navigator.onLine) {
    return (
      <ErrorScreen
        errorSummary="Failed to get random screenshots :("
        errorDetails="Double check your internet connection and try again."
      />
    );
  } else if (error) {
    return (
      <ErrorScreen
        errorSummary="Failed to get random screenshots :("
        errorDetails={error.message}
      />
    );
  } else if (isFetching || !data) {
    return (
      <div className="main-wrapper flex-grow-1 ms-sm-5 me-sm-5">
        <PlaceholderHeaderWithControls />
        <PlaceholderDetails />
      </div>
    );
  }

  return (
    <div className="flex-grow-1">
      <DefaultHelmet />
      <AdaptiveHeader
        minY={30}
        className="header-collapsed-body w-100 d-flex flex-row align-items-center justify-content-between"
      >
        <Button
          variant="link"
          onClick={() => handleSetRandomCityPage(randomCityPage - 1)}
          disabled={randomCityPage === 0 || controlsDebounced}
        >
          <span className="visually-hidden">To previous city</span>
          <OverlayTrigger overlay={<Tooltip>To previous city</Tooltip>}>
            <ChevronLeft width="20" height="20" />
          </OverlayTrigger>
        </Button>
        <div className="d-flex gap-2 gap-sm-3 flex-row align-items-center justify-content-between">
          <div className="h2-container mb-0 d-flex flex-wrap flex-column flex-sm-row justify-content-center align-items-center gap-1 gap-sm-0">
            <h2 className="mb-0 me-2 text-center flex-grow-1">
              {dynamicCityName(data)}
            </h2>
            <CreatorPreviewTrigger
              creator={data.creator}
              creatorName={creatorName(data.creator)}
              showLinks={true}
            >
              <h3 className="text-muted text-center text-sm-start mb-0 d-inline">
                by {creatorName(data.creator)}
              </h3>
            </CreatorPreviewTrigger>
          </div>
          <div className="text-nowrap">
            <OverlayTrigger overlay={<Tooltip>Settings</Tooltip>}>
              <NavLink
                to="/settings#algoSettings"
                className="d-none d-sm-inline btn btn-outline"
              >
                <span className="visually-hidden">Algorithm Settings</span>
                <Gear />
              </NavLink>
            </OverlayTrigger>
            <OverlayTrigger overlay={<Tooltip>More options...</Tooltip>}>
              <Dropdown className="d-inline">
                <Dropdown.Toggle as={MoreActionsBtn} />
                <Dropdown.Menu>
                  <Dropdown.Item
                    to={`/settings#algoSettings`}
                    className="d-flex d-sm-none align-items-center gap-2"
                    as={NavLink}
                  >
                    <Gear />
                    Settings
                  </Dropdown.Item>
                  <Dropdown.Item
                    onClick={() =>
                      shareContent({
                        title: data.cityName,
                        url:
                          `${window.location.origin}/city/${data.id}?groupStatus=off`,
                      })}
                    className="d-flex align-items-center gap-2"
                  >
                    <Share />
                    Share
                  </Dropdown.Item>
                  <Dropdown.Item
                    href={`/?creator=${data.creatorId}`}
                    className="d-flex align-items-center gap-2"
                    target="_blank"
                  >
                    <Building />
                    View creator cities
                    <ArrowUpRight />
                  </Dropdown.Item>
                  <Dropdown.Item
                    href={`/creators/?creator=${data.creatorId}`}
                    className="d-flex align-items-center gap-2"
                    target="_blank"
                  >
                    <Person />
                    View creator info
                    <ArrowUpRight />
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </OverlayTrigger>
          </div>
        </div>
        <Button
          variant="link"
          onClick={() => handleSetRandomCityPage(randomCityPage + 1)}
          disabled={controlsDebounced}
        >
          <span className="visually-hidden">To next city</span>
          <OverlayTrigger overlay={<Tooltip>To next city</Tooltip>}>
            <ChevronRight width="20" height="20" />
          </OverlayTrigger>
        </Button>
      </AdaptiveHeader>
      <div className="main-wrapper m-auto">
        <section id="gallery" className="mt-3 position-relative">
          <ScreenshotGallery page={1} city={data} />
        </section>
        <section
          id="details"
          className={`mt-3 position-relative`}
        >
          <CombinedDetails
            key={data.id}
            cityDetails={data}
            error={error}
            isFetching={isFetching}
            hideRank
          />
        </section>
      </div>
    </div>
  );
};

export default RandomCity;
