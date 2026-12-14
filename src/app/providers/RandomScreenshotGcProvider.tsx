import { type ReactNode, useState } from "react";
import { useRandomScreenshotGc } from "../../hooks/useRandomCityGc";
import { useQueryClient } from "@tanstack/react-query";
import { RandomCityGcContext } from "../../context/RandomCityGcContext";

export const RandomScreenshotGcProvider = (
  { children }: { children: ReactNode },
) => {
  const queryClient = useQueryClient();

  const [needsGcCleanup, setNeedsGcCleanup] = useState<boolean>(false);
  const { startGc } = useRandomScreenshotGc(queryClient, () => {
    setNeedsGcCleanup(true);
  });

  function onPostGcCleanup() {
    setNeedsGcCleanup(false);
  }

  return (
    <RandomCityGcContext
      value={{ needsGcCleanup: needsGcCleanup, startGc, onPostGcCleanup }}
    >
      {children}
    </RandomCityGcContext>
  );
};
