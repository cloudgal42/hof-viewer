import { ButtonGroup, ToggleButton } from "react-bootstrap";

import type { ActiveTrends } from "../../types/ActiveTrends";

export const TrendTypeToggle = (
  { trendType, setTrendType }: {
    trendType: ActiveTrends;
    setTrendType: (val: "views" | "uniqueViews" | "favorites") => void;
  },
) => (
  <ButtonGroup
    className="w-100"
    aria-label="Data type"
  >
    <ToggleButton
      value="views"
      id="views"
      name="trendsType"
      type="checkbox"
      variant="outline-primary"
      checked={trendType["views"]}
      onChange={() => setTrendType("views")}
    >
      Views
    </ToggleButton>
    <ToggleButton
      value="uniqueViews"
      id="uniqueViews"
      name="trendsType"
      type="checkbox"
      variant="outline-primary"
      checked={trendType["uniqueViews"]}
      onChange={() => setTrendType("uniqueViews")}
    >
      Views (Unique)
    </ToggleButton>
    <ToggleButton
      value="favorites"
      id="favorites"
      name="trendsType"
      type="checkbox"
      variant="outline-primary"
      checked={trendType["favorites"]}
      onChange={() => setTrendType("favorites")}
    >
      Favorites
    </ToggleButton>
  </ButtonGroup>
);
