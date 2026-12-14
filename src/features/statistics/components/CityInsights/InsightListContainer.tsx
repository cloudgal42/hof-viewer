import { useVirtualizer, Virtualizer } from "@tanstack/react-virtual";
import { type ReactNode, useRef } from "react";
import { Accordion } from "react-bootstrap";
import type { InsightData } from "../../types/InsightData";

export const InsightListContainer = (
  { paginatedScreenshots, rankItemSlot }: {
    paginatedScreenshots: InsightData[];
    rankItemSlot: (
      c: InsightData[],
      v: Virtualizer<HTMLDivElement, Element>,
    ) => ReactNode;
  },
) => {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: paginatedScreenshots.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 130,
    directDomUpdates: true,
  });

  return (
    <div
      ref={parentRef}
      className="position-relative overflow-y-scroll"
      style={{ maxHeight: "650px" }}
    >
      <Accordion
        ref={virtualizer.containerRef}
        as="ul"
        className="list-unstyled position-relative"
        flush
      >
        {rankItemSlot(paginatedScreenshots, virtualizer)}
      </Accordion>
    </div>
  );
};
