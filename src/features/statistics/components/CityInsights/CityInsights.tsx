import { Button, Card, ToggleButton, ToggleButtonGroup } from "react-bootstrap";
import type { GroupedCities } from "../../../../types/City.ts";
import { type ReactNode, useState } from "react";
import type { InsightData } from "../../types/InsightData.ts";

import { Virtualizer } from "@tanstack/react-virtual";
import { InsightListContainer } from "./InsightListContainer.tsx";

interface CityInsightsProps {
  city: GroupedCities;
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

  const cities: InsightData[] = insightType === "favorites"
    ? city.cities
      .toSorted((a, b) => b.favoritesCount - a.favoritesCount)
      .map((c) => ({
        ...c,
        partOfTotal: Math.round(100 * (c.favoritesCount / city.favoritesCount)),
      }))
    : city.cities
      .toSorted((a, b) => b.viewsCount - a.viewsCount).map((c) => ({
        ...c,
        partOfTotal: Math.round(100 * (c.viewsCount / city.viewsCount)),
      }));

  const paginatedCities = showAll ? cities : cities.toSpliced(5);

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
            paginatedCities={paginatedCities}
            rankItemSlot={rankItemSlot}
          />
          {!showAll && (
            <Button
              type="button"
              className="w-100"
              variant="outline-primary"
              onClick={() => setShowAll(true)}
            >
              Show all entries ({cities.length - paginatedCities.length}{" "}
              to load)
            </Button>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};
