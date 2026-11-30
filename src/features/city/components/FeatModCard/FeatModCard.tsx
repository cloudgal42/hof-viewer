import { Button, ButtonGroup, Card } from "react-bootstrap";
import { BoxArrowUpRight, People } from "react-bootstrap-icons";

import type { Mod } from "../../../../types/Mod.ts";
import { ErrorScreen } from "../../../../components/errorscreen/ErrorScreen/ErrorScreen.tsx";

import pdxModsIcon from "../../assets/pdx-mods.webp";
import skyveIcon from "../../assets/skyve.webp";
import { CardImg } from "../../../../components/misc/CardImg/CardImg.tsx";
import { SkyveCompatibility } from "../Playset/SkyveCompatibility.tsx";

interface ModCardProps {
  fetchError?: Error | null;
  showcasedMod: Mod;
}

const formatter = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 2,
});

export const FeatModCard = ({ fetchError, showcasedMod }: ModCardProps) => {
  let content;

  if (fetchError) {
    content = (
      <Card>
        <ErrorScreen
          errorSummary="Failed to get showcased mod details :("
          errorDetails={fetchError.message}
        />
      </Card>
    );
  } else {
    content = (
      <Card className="row flex-sm-row gx-0">
        <CardImg
          wrapperClassName="col-12 col-sm-5 col-md-4 w-100 w-sm-33 w-md-25"
          className="h-100 w-100 object-fit-cover"
          src={showcasedMod?.thumbnailUrl}
          style={{ aspectRatio: "1/1" }}
          alt=""
          effect="black-and-white"
        />
        <Card.Body className="col-12 col-sm-7 col-md-8">
          <div className="mb-md-1">
            <Card.Title as="h4" className="fs-5 me-2 d-inline">
              {showcasedMod?.name}
            </Card.Title>
            <Card.Subtitle className="text-muted d-inline">
              by {showcasedMod?.authorName}
            </Card.Subtitle>
          </div>
          <Card.Text className="text-muted mb-1">
            <People /> {formatter.format(showcasedMod.subscribersCount)} ·{" "}
            {showcasedMod.sizeFormatted}
          </Card.Text>
          <p className="mt-1 mb-1 text-muted">
            {showcasedMod?.shortDescription}
          </p>
          <div className="mb-2">
            <SkyveCompatibility mod={showcasedMod} />
          </div>
          <ButtonGroup className="mt-1">
            <Button
              variant="outline-primary"
              className="d-flex gap-2 align-items-center"
              href={`https://mods.paradoxplaza.com/mods/${showcasedMod?.paradoxModId}/Windows`}
              target="_blank"
            >
              <img src={pdxModsIcon} width="18" height="16" alt="" />
              PDX Mods
              <BoxArrowUpRight width="14" height="14" />
            </Button>
            <Button
              variant="outline-primary"
              className="d-flex gap-2 align-items-center"
              href={`https://skyve-mod.com/app/mods/${showcasedMod?.paradoxModId}`}
              target="_blank"
            >
              <img src={skyveIcon} width="18" height="18" alt="" />
              Skyve
              <BoxArrowUpRight width="14" height="14" />
            </Button>
          </ButtonGroup>
        </Card.Body>
      </Card>
    );
  }

  return (
    <>
      {content}
    </>
  );
};
