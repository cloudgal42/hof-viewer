import { useState, type ReactNode } from "react";
import { useRandomCityGc } from "../../hooks/useRandomCityGc";
import { useQueryClient } from "@tanstack/react-query";
import { RandomCityGcContext } from "../../context/RandomCityGcContext";

export const RandomCityGcProvider = (
	{children} : {children: ReactNode}
) => {
	const queryClient = useQueryClient();

  const [gcCount, setGcCount] = useState<number>(0);
  const { startGc } = useRandomCityGc(queryClient, () => {
    setGcCount((c) => c + 1);
  });

	return (
		<RandomCityGcContext value={{gcCount, startGc}}>
			{children}
		</RandomCityGcContext>
	)
};
