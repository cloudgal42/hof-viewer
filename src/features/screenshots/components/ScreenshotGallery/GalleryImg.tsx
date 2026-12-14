import { LazyLoadImage } from "react-lazy-load-image-component";
import PlaceholderImg from "../../../../assets/placeholder.svg";
import { type MouseEventHandler, type ReactNode, useState } from "react";

import "./GalleryImg.css";
import "react-lazy-load-image-component/src/effects/opacity.css";
import { motion } from "motion/react";
import { isImageAlreadyLoaded } from "../../../../utils/isImageAlreadyLoaded";

interface GalleryItemProps {
  url: string;
  hoverCaptions?: ReactNode;
  height: string | number;
  onLoad?: () => void;
  onClick: MouseEventHandler<HTMLButtonElement>;
}

export const GalleryImg = (
  { url, hoverCaptions, height, onLoad, onClick }: GalleryItemProps,
) => {
  const [isError, setIsError] = useState<boolean>(false);
  const isAlreadyLoaded = isImageAlreadyLoaded(url);

  if (isError) {
    return (
      <button
        style={{ height: height, aspectRatio: "16/9" }}
        className="city-gallery-item p-0 border-0 bg-body text-muted w-100 d-flex align-items-center justify-content-center"
        disabled
      >
        Oops... failed to load image :(
      </button>
    );
  }

  return (
    <motion.button
      className="city-gallery-item p-0 border-0 w-100 position-relative"
      style={{ backgroundColor: "#868e96" }}
      onClick={onClick}
      aria-label="Open image on lightbox"
      exit={{ opacity: 0, zIndex: 2 }}
      transition={{ duration: 0.3 }}
    >
      <LazyLoadImage
        wrapperClassName={`curr-img w-100`}
        className="w-100"
        effect={isAlreadyLoaded ? undefined : "opacity"}
        src={url}
        alt=""
        height={height}
        onLoad={onLoad}
        onError={() => setIsError(true)}
        visibleByDefault={isAlreadyLoaded}
        placeholder={
          <img
            src={PlaceholderImg}
            className="w-100"
            height={height}
            style={{ aspectRatio: "16/9" }}
            alt=""
          />
        }
      />
      {hoverCaptions && (
        <div className="captions text-truncate text-white p-1 position-absolute w-100 bg-opacity-50 d-flex justify-content-center bg-black gap-2">
          {hoverCaptions}
        </div>
      )}
    </motion.button>
  );
};
