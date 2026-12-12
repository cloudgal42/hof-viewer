import LightGallery from "lightgallery/react";
import type { LightGallery as ILightGallery } from "lightgallery/lightgallery.d.ts";

import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-zoom.css";
import "lightgallery/css/lg-thumbnail.css";
import "lightgallery/css/lg-fullscreen.css";
import "lightgallery/css/lg-autoplay.css";

import "./ScreenshotGallery.scss";

import lgThumbnail from "lightgallery/plugins/thumbnail";
import lgZoom from "lightgallery/plugins/zoom";
import lgFullscreen from "lightgallery/plugins/fullscreen";
import lgAutoplay from "lightgallery/plugins/autoplay";

import { useCallback, useRef, useState } from "react";
import type { InitDetail } from "lightgallery/lg-events";
import type { City, Screenshot } from "../../../../types/City.ts";
import { GalleryImg } from "./GalleryImg.tsx";
import { ChevronDown, Eye, Heart } from "react-bootstrap-icons";
import { isEmptyObject } from "../../../../utils/isEmptyObject.ts";
import { fromDecimalTime } from "../../helpers/timeFormat.ts";
import { AnimatePresence } from "motion/react";
import { Button } from "react-bootstrap";

interface GalleryProps {
  city: Screenshot | City;
  // imageUrls: string[];
  // page: number;
  onHoverOrFocusLoadMore?: (val: boolean) => void;
  onLoadMore?: () => void;
}

export const DEFAULT_IMAGES_PER_PAGE = 12;

export const ScreenshotGallery = (
  { city, onHoverOrFocusLoadMore, onLoadMore }: GalleryProps,
) => {
  const galleryRef = useRef<ILightGallery>(null);
  const [isImageLoaded, setIsImageLoaded] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);

  const isLastPage =
    (Math.ceil(city.imageUrlFHD.length / DEFAULT_IMAGES_PER_PAGE) - page) === 0;

  const isCity = "screenshots" in city;

  const lightboxItems = isCity
    ? [...city.screenshots]
      .sort((a, b) => {
        const cityADate = new Date(a.createdAt).getTime();
        const cityBDate = new Date(b.createdAt).getTime();
        return cityBDate - cityADate;
      })
      .map((entry) => {
        return {
          src: entry.imageUrl4K,
          alt: "",
          thumb: city.imageUrlFHD.length <= 6
            ? entry.imageUrlFHD
            : entry.imageUrlThumbnail,
          cityRef: entry,
          subHtml: city.imageUrlFHD.length > 1
            ? `
            <span>
              Posted on ${
              new Date(entry.createdAt).toLocaleString()
            } (${entry.createdAtFormattedDistance}).<br />
              ${
              !isEmptyObject(entry.renderConditions)
                ? `Conditions: ${
                  fromDecimalTime(entry.renderConditions["time.hour"])
                } · ${entry.renderConditions["climate.weather"]} · ${
                  Math.round(
                    entry.renderConditions["climate.temperature"],
                  )
                }°C<br />`
                : ""
            }
              Views: ${entry.viewsCount} (Unique: ${entry.uniqueViewsCount}) · Favorites: ${entry.favoritesCount} ·
              <a href="/city/${entry.id}?groupStatus=off" target="_blank">
                Details (opens in new tab)
              </a>
            </span>
         `
            : "",
        };
      })
    : [{
      src: city.imageUrl4K,
      thumb: city.imageUrlFHD,
      alt: "",
      cityRef: city,
    }];
  const currImageUrls = lightboxItems.toSpliced(page * DEFAULT_IMAGES_PER_PAGE);

  const onInit = useCallback((detail: InitDetail) => {
    if (detail) {
      galleryRef.current = detail.instance;
    }
  }, []);

  function handleOpenGallery(index: number) {
    if (galleryRef.current) {
      if (galleryRef.current.galleryItems.length === 0) {
        galleryRef.current.refresh(lightboxItems);
      }
      galleryRef.current.openGallery(index);
    }
  }

  const galleryClassName = currImageUrls.length > 2
    ? currImageUrls.length > 6
      ? "img-gallery-container-4-grid"
      : "img-gallery-container-2-grid"
    : "img-gallery-container";

  return (
    <>
      <div
        style={lightboxItems.length <= 6 && !isImageLoaded
          ? { aspectRatio: "16/9" }
          : {}}
        className={`w-100 d-flex gap-1 flex-row flex-wrap ${galleryClassName} ${
          (!isCity || isCity && isLastPage) && "mb-3"
        }`}
      >
        <AnimatePresence mode="popLayout">
          {currImageUrls.map((entry, i) => (
            <GalleryImg
              url={entry.thumb}
              height={currImageUrls.length > 6 ? "150" : ""}
              key={entry.thumb}
              onLoad={() => setIsImageLoaded(true)}
              onClick={() => handleOpenGallery(i)}
              hoverCaptions={(isCity &&
                city.imageUrlFHD.length > 1) &&
                (
                  <>
                    <span className="d-flex align-items-center gap-1">
                      <Heart /> {entry.cityRef.favoritesCount.toLocaleString()}
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <Eye /> {entry.cityRef.viewsCount.toLocaleString()}
                    </span>
                  </>
                )}
            />
          ))}
        </AnimatePresence>
      </div>
      <div className="App">
        <LightGallery
          key={city.id}
          mobileSettings={{ showCloseIcon: true }}
          allowMediaOverlap={true}
          toggleThumb={lightboxItems.length > 1}
          mousewheel={true}
          onInit={onInit}
          speed={500}
          plugins={[lgThumbnail, lgZoom, lgFullscreen, lgAutoplay]}
          dynamic={true}
          dynamicEl={[]}
          licenseKey="0000-0000-000-000" // FIXME
        />
      </div>
      {onHoverOrFocusLoadMore && !isLastPage && isCity && (
        <Button
          variant="outline"
          style={{ border: "none", backgroundColor: "transparent" }}
          className="p-0 d-flex justify-content-center position-relative m-auto mt-3 mb-3"
          id="loadMoreBtn"
          onClick={() => {
            setPage(page + 1);
            if (onLoadMore) onLoadMore();
          }}
          onFocus={() => onHoverOrFocusLoadMore(true)}
          onBlur={() => onHoverOrFocusLoadMore(false)}
          onMouseEnter={() => onHoverOrFocusLoadMore(true)}
          onMouseLeave={() => onHoverOrFocusLoadMore(false)}
        >
          <p className="mb-0">Load More</p>
          <ChevronDown width="24" height="24" />
        </Button>
      )}
    </>
  );
};
