import { Button, Card, ToggleButton, ToggleButtonGroup } from "react-bootstrap";
import type { City } from "../../../../types/City.ts";
import { type ReactNode, useState } from "react";
import type { InsightData } from "../../types/InsightData.ts";

import { Virtualizer } from "@tanstack/react-virtual";
import { InsightListContainer } from "./InsightListContainer.tsx";

interface CityInsightsProps {
  city: City;
  rankItemSlot: (
    c: InsightData[],
    virtualizer: Virtualizer<HTMLDivElement, Element>,
  ) => ReactNode;
}

export const CityInsights = (
  { city, rankItemSlot }: CityInsightsProps,
) => {
  const [insightType, setInsightType] = useState<"views" | "favorites">(
    "views",
  );
  const [showAll, setShowAll] = useState(false);

  const screenshots: InsightData[] = city.screenshots
    .toSorted((a, b) => b[`${insightType}Count`] - a[`${insightType}Count`])
    .map((c) => {
      const rawPartOfTotal = 100 *
        (c[`${insightType}Count`] / city[`${insightType}Count`]);
      return {
        ...c,
        partOfTotal: rawPartOfTotal < 1
          ? "< 1"
          : Math.round(rawPartOfTotal).toLocaleString(),
      };
    });

  const paginatedScreenshots = showAll ? screenshots : screenshots.toSpliced(5);

  return (
    <Card>
      <Card.Body>
        <h3 className="h5">Best performing screenshots</h3>
        <ToggleButtonGroup
          name="insightType"
          className="w-100"
          value={insightType}
          onChange={setInsightType}
        >
          <ToggleButton variant="outline-primary" value="views" id="viewsBtn">
            By Views
          </ToggleButton>
          {/* <ToggleButton */}
          {/*   variant="outline-primary" */}
          {/*   value="uniqueViews" */}
          {/*   id="uniqueViewsBtn" */}
          {/* > */}
          {/*   By Unique Views */}
          {/* </ToggleButton> */}
          <ToggleButton
            variant="outline-primary"
            value="favorites"
            id="favoritesBtn"
          >
            By Favorites
          </ToggleButton>
        </ToggleButtonGroup>
        <div className="mt-2 mb-2">
          <InsightListContainer
            paginatedScreenshots={paginatedScreenshots}
            rankItemSlot={rankItemSlot}
          />
          {!showAll && paginatedScreenshots.length !== screenshots.length && (
            <Button
              type="button"
              className="w-100"
              variant="outline-primary"
              onClick={() => setShowAll(true)}
            >
              Show all entries ({screenshots.length -
                paginatedScreenshots.length} to load)
            </Button>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};
