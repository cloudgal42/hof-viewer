import { useContext, useEffect } from "react";
import { API } from "../../../lib/apiClient";
import type { Screenshot } from "../../../types/City";
import type { RandomAlgoSettings } from "../../../types/RandomAlgoSettings";
import { RandomCityGcContext } from "../../../context/RandomCityGcContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export async function getWeightedScreenshot(
  query: Record<string, string>,
): Promise<Screenshot> {
  return API.get<Screenshot>(`/v1/screenshots/weighted`, query);
}

function getQueryOpts(query: Record<string, string>, page: number) {
  return {
    queryKey: ["randomCity", page],
    queryFn: () => getWeightedScreenshot(query),
    staleTime: Infinity,
    retry: false,
    gcTime: Infinity,
  };
}

export const useRandomScreenshot = (
  randomCityPage: number,
  randomAlgoSettings: RandomAlgoSettings,
  onGcCleanup: () => void,
) => {
  const context = useContext(RandomCityGcContext);

  if (!context) {
    throw new Error("useRandomCity must be used within RandomCityGcProvider");
  }

  const { startGc, needsGcCleanup, onPostGcCleanup } = context;
  const queryClient = useQueryClient();

  const convertedOptions = Object.fromEntries(
    Object.entries(randomAlgoSettings)
      .map(([key, value]) => [key, value.toString()]),
  );

  // Restart garbage collector countdown when
  // - User enters this page
  // - User loads the new page
  useEffect(() => {
    startGc();
  }, [startGc, randomCityPage]);

  useEffect(() => {
    // Since page is not a derived value from gcCount, this is fine?
    if (needsGcCleanup) {
      onGcCleanup();
      onPostGcCleanup();
    }
  }, [needsGcCleanup, onGcCleanup, onPostGcCleanup]);

  const { data, isFetching, error } = useQuery<Screenshot>({
    ...getQueryOpts(convertedOptions, randomCityPage),
    enabled: true,
  });

  // Optimistically fetch the next random city data as well as images for a snappier UX
  queryClient.fetchQuery<Screenshot>(
    getQueryOpts(convertedOptions, randomCityPage + 1),
  ).then(
    (data) => {
      const img = new Image();
      img.src = data.imageUrlFHD;
    },
  );

  return { data, isFetching, error };
};
