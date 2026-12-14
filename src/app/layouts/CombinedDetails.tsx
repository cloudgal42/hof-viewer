import { Card } from "react-bootstrap";
import { ErrorScreen } from "../../components/errorscreen/ErrorScreen/ErrorScreen";
import { Details } from "../../features/screenshots/components/Details/Details";
import { FeatModCard } from "../../features/playset/components/FeatModCard/FeatModCard";
import { PlaceholderFeatModCard } from "../../features/playset/components/FeatModCard/PlaceholderFeatModCard";
import { Playset } from "../../features/playset/components/Playset/Playset";
import type { City, Screenshot } from "../../types/City";

export const CombinedDetails = (
  { cityDetails, isFetching, error, hideRank }: {
    cityDetails: Screenshot | City;
    isFetching: boolean;
    error: Error | null;
    hideRank?: boolean;
  },
) => {
  let featModSlot;

  if (isFetching && cityDetails.showcasedModId) {
    featModSlot = <PlaceholderFeatModCard />;
  } else if (error) {
    featModSlot = (
      <ErrorScreen
        errorSummary="Failed to load featured mod :("
        errorDetails={error.message}
      />
    );
  } else if (cityDetails.showcasedMod) {
    featModSlot = (
      <section className="mb-3">
        <h3>
          <Card.Title>Showcased Asset/Map</Card.Title>
        </h3>
        <FeatModCard showcasedMod={cityDetails.showcasedMod} />
      </section>
    );
  }

  return (
    <Details
      cityDetails={cityDetails}
      featModSlot={featModSlot}
      hideRank={hideRank}
    >
      <Playset city={cityDetails} />
    </Details>
  );
};
