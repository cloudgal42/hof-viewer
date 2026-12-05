import {
  AccordionBody,
  AccordionContext,
  AccordionHeader,
  AccordionItem,
  Card,
  CardBody,
} from "react-bootstrap";
import type { City } from "../../../../types/City";
import { CardImg } from "../../../../components/misc/CardImg/CardImg";
import { BoxArrowUpRight, Eye, Heart, People } from "react-bootstrap-icons";
import { useTranslation } from "../../../../hooks/useTranslation";
import { NavLink } from "react-router";
import Markdown from "react-markdown";
import { Conditions } from "../../../../components/shared-features/Conditions/Conditions";
import { isEmptyObject } from "../../../../utils/isEmptyObject";
// import CityGallery from "../CityGallery/CityGallery";
import { lazy, Suspense, useContext } from "react";

import PlaceholderImg from "../../../../assets/placeholder.svg";

const CityGallery = lazy(() => import("../CityGallery/CityGallery"));

const RANK_COLOR = [
  "goldenrod",
  "silver",
  "chocolate",
];

export const ScreenshotRankItem = (
  { city, index, partOfTotal }: {
    city: City;
    index: number;
    partOfTotal: number;
    ref?: (e: Element | null) => void;
  },
) => {
  const { activeEventKey } = useContext(AccordionContext);
  const isOpen = activeEventKey === city.id;

  const { titleCityName, subCityName } = useTranslation();
  return (
    <AccordionItem
      as="li"
      eventKey={city.id}
			className="rounded-0 border-start-0 border-end-0 border-top-0 mx-1"
			style={{"--bs-accordion-inner-border-radius": 0} as object}
    >
      <AccordionHeader>
        <div className="w-100 row align-items-center gy-3">
          <div className="col-4 col-sm-2">
            <strong
              className="d-block mb-1 fs-5"
              style={{ color: RANK_COLOR[index] }}
            >
              #{index + 1}
            </strong>
            <small className="text-body-secondary d-block">
              {partOfTotal}% of total
            </small>
          </div>
          <div className="col-auto">
            <CardImg
              src={city.imageUrlThumbnail}
              alt=""
              width="64"
              height="64"
              className="object-fit-cover rounded-2"
              effect="black-and-white"
            />
          </div>
          <div className="col-3 col-md-5 ">
            <ul className="row list-unstyled gy-1">
              <li className="col-12 col-md-8">
                <Eye title="Total Views" className="mb-1 me-1" />
                {city.viewsCount.toLocaleString()}
                <span className="d-none d-md-inline">
                  {" "} (Unique: {city.uniqueViewsCount.toLocaleString()})
                </span>
              </li>
              <li className="col-12 col-md-4 d-flex align-items-center gap-1">
                <Heart title="Favorites" />
                {city.favoritesCount.toLocaleString()}
              </li>
            </ul>
          </div>{" "}
          <small className="text-body-secondary col-12 col-sm-3">
            posted {city.createdAtFormattedDistance}
          </small>
        </div>
      </AccordionHeader>
      <AccordionBody>
        <hgroup className="mb-3 mt-1">
          <h4 className="fs-5 mb-1 d-inline">
            {titleCityName(city)}{" "}
            {subCityName(city) && `(${subCityName(city)})`}
          </h4>
          <p className="d-inline text-body-secondary">
            posted on {city.createdAtFormatted}
          </p>
        </hgroup>
        <Card>
          <div
            className="d-flex align-items-center w-100"
            style={{ aspectRatio: "16/9" }}
          >
            <Suspense fallback={
							<img src={PlaceholderImg} className="w-100 h-100" alt="" />
						}>
              {isOpen && (
                <CityGallery
                  city={city}
                  page={1}
                />
              )}
            </Suspense>
          </div>

          <CardBody>
            {city.description && (
              <section className="border-start border-3 ps-2">
                <Markdown>{city.description}</Markdown>
              </section>
            )}
            <div className="row gy-2">
              {!isEmptyObject(city.renderConditions) && (
                <section className="col-12 col-md-4">
                  <Conditions renderConditions={city.renderConditions} />
                </section>
              )}
              <section
                className={`col-12 ${
                  !isEmptyObject(city.renderConditions) && "col-md-8"
                }`}
              >
                <ul className="list-unstyled d-flex flex-wrap align-items-center column-gap-3">
                  <li className="d-flex align-items-center gap-1">
                    <People title="Population" />
                    {city.cityPopulation.toLocaleString()}
                  </li>
                  <li className="d-flex align-items-center gap-1">
                    <Eye title="Views" />
                    {city.viewsCount.toLocaleString()}
                    <span className="d-none d-md-inline">
                      {" "} (Unique: {city.uniqueViewsCount.toLocaleString()})
                    </span>
                  </li>
                  <li className="d-flex align-items-center gap-1">
                    <Heart title="Favorites" />
                    {city.favoritesCount.toLocaleString()} ({Math.round(
                      100 * (city.favoritesCount / city.uniqueViewsCount),
                    )}% of unique views)
                  </li>
                  <li>
                    <NavLink to={`/city/${city.id}?groupStatus=off`}>
                      View details <BoxArrowUpRight className="mb-1" />
                    </NavLink>
                  </li>
                </ul>
              </section>
            </div>
          </CardBody>
        </Card>
      </AccordionBody>
    </AccordionItem>
  );
};
