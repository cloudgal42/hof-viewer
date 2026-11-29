import FormRange from "react-bootstrap/esm/FormRange";
import "./ZoomRange.css";

export const ZoomRange = (
  {
    zoomStart,
    zoomEnd,
    maxZoom,
    trackColor,
    onChangeZoomStart,
    onChangeZoomEnd,
  }: {
    zoomStart: number;
    zoomEnd: number;
    maxZoom: number;
    trackColor: string;
    onChangeZoomStart: (val: number) => void;
    onChangeZoomEnd: (val: number) => void;
  },
) => {
  return (
    <div
      className="mt-1"
      role="group"
      aria-label="Chart zoom controls"
      style={{
        "--start": `${(zoomStart / maxZoom) * 100}%`,
        "--end": `${(zoomEnd / maxZoom) * 100}%`,
        "--track-color": trackColor,
      } as object}
    >
      <FormRange
        value={zoomStart}
        id="zoomControlStart"
        min={0}
        max={maxZoom}
        onChange={(e) => onChangeZoomStart(Number(e.currentTarget.value))}
        aria-label="Minimum X axis"
        className="chart-zoom-range position-absolute"
      />
      <FormRange
        value={zoomEnd}
        id="zoomControlEnd"
        min={0}
        max={maxZoom}
        onChange={(e) => onChangeZoomEnd(Number(e.currentTarget.value))}
        aria-label="Maximum X axis"
        className="chart-zoom-range"
      />
    </div>
  );
};
