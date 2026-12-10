import { type ChangeEvent, useState } from "react";
import {
  Accordion,
  Badge,
  Form,
  InputGroup,
  OverlayTrigger,
  ToggleButton,
  Tooltip,
} from "react-bootstrap";
import { ModCard } from "../ModCard/ModCard.tsx";

import "./Playset.scss";
import InfiniteScroll from "react-infinite-scroll-component";
import { PlaceholderModCard } from "../ModCard/PlaceholderModCard.tsx";

import type { City, GroupedCities } from "../../../../types/City.ts";

import { ErrorScreen } from "../../../../components/errorscreen/ErrorScreen/ErrorScreen.tsx";

import { useCityPlayset } from "../../api/getScreenshotPlayset.ts";
import { useFuse } from "../../../../hooks/useFuse.ts";
import { usePlaysetFilters } from "../../hooks/usePlaysetFilters.ts";

interface ModListProps {
  city: City | GroupedCities;
}

const DEFAULT_MODS_PER_PAGE = 12;

export const Playset = ({ city }: ModListProps) => {
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [isCompactMode, setIsCompactMode] = useState<boolean>(false);

  const { isFetching, data, error, refetch } = useCityPlayset(city);
  // Change page to lower value to avoid performance issues from
  // committing up to 1000+ components to DOM
  const {
    filteredModList,
    isPlaysetFiltered,
    handleSetCategory,
    handleSetType,
    packageType,
    pkgTypeAsList,
    selectedCategories,
    categoriesCount,
  } = usePlaysetFilters(data, () => setPage(2));

  function onSearch(e: ChangeEvent<HTMLInputElement>) {
    setSearch(e.currentTarget.value);
    setPage(2);
  }

  const searchedModList = useFuse(filteredModList, search, {
    threshold: 0.2,
    includeScore: false,
    keys: ["name", "authorName"],
  });
  const paginatedModList = searchedModList.toSpliced(
    page * DEFAULT_MODS_PER_PAGE,
  );

  let content;
  let accordionBody;

  if (!navigator.onLine) {
    accordionBody = (
      <ErrorScreen
        errorSummary="You are offline :("
        errorDetails="Double check your Internet connection and try again."
      />
    );
  } else if (isFetching || (!data && !error)) {
    accordionBody = (
      <div className="playset-container d-flex flex-wrap gap-2">
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
        <PlaceholderModCard />
      </div>
    );
  } else if (error) {
    accordionBody = (
      <ErrorScreen
        errorSummary={"Failed to get playset data :("}
        errorDetails={error.message}
      />
    );
  } else if (
    searchedModList.length === 0 && (search.length > 0 || isPlaysetFiltered)
  ) {
    accordionBody = (
      <ErrorScreen
        errorSummary={"No packages found :("}
        errorDetails={"Double check your query or filters and try again."}
      />
    );
  } else {
    accordionBody = (
      <InfiniteScroll
        next={() => setPage((a) => a + 1)}
        hasMore={searchedModList.length > paginatedModList.length}
        className="playset-container d-flex flex-wrap gap-2"
        dataLength={paginatedModList.length}
        loader={
          <>
            Loading
          </>
        }
      >
        {paginatedModList.map((entry) => (
          <ModCard
            key={entry.id}
            isCompactMode={isCompactMode}
            mod={entry}
          />
        ))}
      </InfiniteScroll>
    );
  }

  if (
    new Date(city.createdAt).getTime() <
      new Date("2025-03-24T00:00:00.000Z").getTime() &&
    city.paradoxModIds.length === 0
  ) {
    content = (
      <p>This screenshot was posted before playset sharing was possible.</p>
    );
  } else if (city.paradoxModIds.length === 0 && city.shareParadoxModIds) {
    content = <p>The creator did not use mods for this screenshot.</p>;
  } else if (!city.shareParadoxModIds) {
    content = (
      <p>This creator chose not to share their playset for this screenshot.</p>
    );
  } else {
    content = (
      <Accordion onSelect={() => !data && refetch()}>
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            {city.paradoxModIds.length} PDX mods packages
          </Accordion.Header>
          <Accordion.Body>
            <InputGroup className="mb-3">
              <div className="w-100 mb-2">
                <Form.Control
                  type="search"
                  name="modSearch"
                  aria-label="Search by name or author"
                  placeholder="Search by name or author..."
                  onChange={onSearch}
                />
              </div>
              <div className="d-flex w-100 flex-column gap-1 flex-wrap">
                <div className="d-inline-flex flex-wrap align-items-center gap-1">
                  <strong className="">Type:</strong>
                  <ToggleButton
                    size="sm"
                    variant="outline-primary"
                    type="checkbox"
                    name="mod"
                    id="mod"
                    value="mod"
                    checked={packageType.mod}
                    onChange={handleSetType}
                  >
                    Mods
                    <Badge className="bg-secondary-subtle text-secondary-emphasis ms-1">
                      {data?.filter((mod) =>
                        mod.tags.includes("Code Mod") &&
                        !mod.tags.includes("Prefab")
                      ).length ?? "-"}
                    </Badge>
                  </ToggleButton>
                  <ToggleButton
                    size="sm"
                    variant="outline-primary"
                    type="checkbox"
                    name="map"
                    id="map"
                    value="map"
                    checked={packageType.map}
                    onChange={handleSetType}
                  >
                    Maps
                    <Badge className="ms-1 bg-secondary-subtle text-secondary-emphasis">
                      {data?.filter((mod) => mod.tags.includes("Map")).length ??
                        "-"}
                    </Badge>
                  </ToggleButton>
                  <ToggleButton
                    size="sm"
                    variant="outline-primary"
                    type="checkbox"
                    name="prefab"
                    id="prefab"
                    value="prefab"
                    checked={packageType.prefab}
                    onChange={handleSetType}
                  >
                    Assets
                    <Badge className="ms-1 bg-secondary-subtle text-secondary-emphasis">
                      {data?.filter((mod) => mod.tags.includes("Prefab"))
                        .length ?? "-"}
                    </Badge>
                  </ToggleButton>
                </div>
                {(pkgTypeAsList.length === 0 || packageType.prefab) && (
                  <div className="d-inline-flex flex-wrap align-items-center gap-1">
                    <strong className="">Categories:</strong>
                    {categoriesCount.map((category) => (
                      <ToggleButton
                        key={category.categoryName}
                        size="sm"
                        variant="outline-primary"
                        type="checkbox"
                        value={category.value}
                        name={category.value}
                        id={category.value}
                        checked={selectedCategories.includes(category.value)}
                        onChange={handleSetCategory}
                      >
                        {category.categoryName}
                        <Badge className="bg-secondary-subtle text-secondary-emphasis ms-1">
                          {category.count}
                        </Badge>
                      </ToggleButton>
                    ))}
                  </div>
                )}
                <div className="mt-1 d-flex flex-wrap justify-content-between align-items-center">
                  <OverlayTrigger
                    overlay={
                      <Tooltip>
                        Hides mod thumbnail for a more compact view.
                      </Tooltip>
                    }
                  >
                    <div>
                      <Form.Check
                        type="checkbox"
                        name="compactMode"
                        id="compactMode"
                        label="Hide Thumbnails"
                        onChange={(e) =>
                          setIsCompactMode(e.currentTarget.checked)}
                      />
                    </div>
                  </OverlayTrigger>
                  {data && (
                    <div className="ms-xl-auto text-muted">
                      Showing {searchedModList.length} out of {data.length}{" "}
                      packages
                    </div>
                  )}
                </div>
              </div>
            </InputGroup>
            {accordionBody}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    );
  }
  return <>{content}</>;
};
