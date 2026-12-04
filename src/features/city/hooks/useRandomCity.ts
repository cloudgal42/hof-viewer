import { useContext, useEffect } from "react";
import { RandomCityGcContext } from "../../../context/RandomCityGcContext";
import { useRandomAlgoSettings } from "../../settings/hooks/useRandomAlgoSettings";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { City } from "../../../types/City";

export const useRandomCity = (
	randomCityPage: number, onGcCleanup: () => void
) => {
  const context = useContext(RandomCityGcContext);

  if (!context) {
    throw new Error("useRandomCity must be used within RandomCityGcProvider");
  }

  const { startGc, gcCount } = context;
  const [randomAlgoSettings] = useRandomAlgoSettings();
	const queryClient = useQueryClient();

  // Restart garbage collector countdown when
  // - User enters this page
  // - User loads the new page
  useEffect(() => {
    startGc();
  }, [startGc, randomCityPage]);

  useEffect(() => {
    // Since page is not a derived value from gcCount, this is fine?
    if (gcCount > 0) onGcCleanup() 
  }, [gcCount, onGcCleanup]);

  const { data, isFetching, error } = useQuery<City>({
    queryKey: ["randomCity", randomCityPage],
    queryFn: fetchRandomCity,
    staleTime: Infinity,
    retry: false,
    enabled: true,
    gcTime: Infinity,
  });

  // Optimistically fetch the next random city data as well as images for a snappier UX
  queryClient.fetchQuery<City>({
    queryKey: ["randomCity", randomCityPage + 1],
    queryFn: fetchRandomCity,
    staleTime: Infinity,
    retry: false,
    gcTime: Infinity,
  }).then((data) => {
    const img = new Image();
    img.src = data.imageUrlFHD;
  });

  async function fetchRandomCity() {
    const options = {
      random: randomAlgoSettings.random,
      popular: randomAlgoSettings.popular,
      trending: randomAlgoSettings.trending,
      recent: randomAlgoSettings.recent,
      archeologist: randomAlgoSettings.archeologist,
      supporter: randomAlgoSettings.supporter,
      viewMaxAge: randomAlgoSettings.viewMaxAge,
    };

    const convertedOptions: string[][] = Object.entries(options)
      .map(([key, value]) => [key, value.toString()]);
    const query = new URLSearchParams(convertedOptions).toString();
    const res = await fetch(
      `${import.meta.env.VITE_HOF_SERVER}/screenshots/weighted?${query}`,
    );
    const data = await res.json();

    if (!res.ok) {
      return Promise.reject(new Error(`${data.statusCode}: ${data.message}`));
    }

    return data;
  }

	return {data, isFetching, error}
};
