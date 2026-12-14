import { type CSSProperties, useState } from "react";
import PlaceholderImg from "../../../assets/placeholder.svg";
import { type Effect, LazyLoadImage } from "react-lazy-load-image-component";
import { isImageAlreadyLoaded } from "../../../utils/isImageAlreadyLoaded";

interface CardImgTopProps {
  wrapperClassName?: string;
  className?: string;
  src: string;
  style?: CSSProperties;
  alt: string;
  height?: number | string;
  width?: number | string;
  effect: Effect | undefined;
}

export const ControlledImg = (props: CardImgTopProps) => {
  const [isError, setIsError] = useState<boolean>(false);
  const isAlreadyLoaded = isImageAlreadyLoaded(props.src);

  if (isError) {
    return (
      <div
        style={{ height: props.height + "px" }}
        className="text-muted w-100 d-flex align-items-center justify-content-center"
      >
        Oops... failed to load image :(
      </div>
    );
  }

  return (
    // Height, width and style with aspect ratio is added on placeholder
    // to avoid brief layout shift when image is first mounted
    <LazyLoadImage
      {...props}
      effect={isAlreadyLoaded ? undefined : props.effect}
      visibleByDefault={isAlreadyLoaded}
      onError={() => setIsError(true)}
      placeholder={
        <img
          src={PlaceholderImg}
          height={props.height}
          width={props.width}
          style={props.style}
          alt=""
        />
      }
    />
  );
};
