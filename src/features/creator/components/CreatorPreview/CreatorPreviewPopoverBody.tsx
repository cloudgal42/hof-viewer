import { Placeholder, Popover } from "react-bootstrap";
import { ArrowUpRight, Eye, Heart, Images } from "react-bootstrap-icons";
import { useCreator } from "../../hooks/useCreator.ts";
import type { Creator } from "../../../../types/Creator.ts";

export const CreatorPreviewPopoverBody = (
  { creator, creatorName, showLinks }: {
    creator: Creator;
    creatorName: string;
    showLinks: boolean;
  },
) => {
  const { data, error } = useCreator(creator.creatorName);

  if (data) {
    return (
      <>
        <Popover.Body>
          <h4 className="fs-5 mb-1">
            {creatorName}
          </h4>
          <p className="text-muted mb-1">
            Created at: {new Date(data.createdAt).toLocaleString()}
          </p>
          <ul className="list-unstyled mb-2">
            <li className="d-flex gap-2 align-items-center">
              <Images />
              <span className="visually-hidden">Total Screenshots</span>
              {data.screenshotsCount.toLocaleString()}
            </li>
            <li className="d-flex gap-2 align-items-center">
              <Eye />
              <span className="visually-hidden">Views</span>
              {data.viewsCount.toLocaleString()} (Unique:{" "}
              {data.uniqueViewsCount.toLocaleString()})
            </li>
            <li className="d-flex gap-2 align-items-center">
              <Heart />
              <span className="visually-hidden">Favorites</span>
              {`${data.favoritesCount.toLocaleString()} (${
                Math.round((data.favoritesCount / data.uniqueViewsCount) * 100)
              }% of unique views)`}
            </li>
          </ul>
          {showLinks && (
            <a href={`/?creator=${data.id}`} target="blank">
              To {creatorName}'s cities
              <ArrowUpRight className="ms-2" />
            </a>
          )}
        </Popover.Body>
      </>
    );
  } else if (error) {
    return (
      <Popover.Body style={{ minWidth: "230px" }}>
        <h4 className="fs-5 mb-1">
          {creatorName}
        </h4>
        <p>Failed to get creator info :(</p>
      </Popover.Body>
    );
  } else {
    return (
      <Popover.Body style={{ minWidth: "230px" }}>
        <h4 className="fs-5 mb-1">
          {creatorName}
        </h4>
        <Placeholder as="div" animation="glow" className="mb-2">
          <Placeholder xs={12} />
        </Placeholder>
        <Placeholder animation="glow">
          <ul className="list-unstyled mb-2">
            <li className="mb-2 d-flex gap-2 align-items-center">
              <Images />
              <Placeholder xs={2} />
            </li>
            <li className="mb-2 d-flex gap-2 align-items-center">
              <Eye />
              <Placeholder xs={2} />
            </li>
            <li className="mb-2 d-flex gap-2 align-items-center">
              <Heart />
              <Placeholder xs={2} />
            </li>
          </ul>
        </Placeholder>
      </Popover.Body>
    );
  }
};

