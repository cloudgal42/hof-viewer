import type { ScreenshotRank } from "../../../../types/City.ts";
import { Gem, Question, StarFill } from "react-bootstrap-icons";
import { getRankColor } from "../../helpers/rankColor.ts";

export const ScreenshotRankBadge = (
  { rank, size }: { rank: ScreenshotRank; size?: number },
) => (
  <>
    {rank === "diamond"
      ? <Gem size={size} color={getRankColor(rank)} />
      : rank === null
      ? (
        <Question
          color="gray"
          className="border border-2 rounded-circle"
          title="No rank"
          size={size}
        />
      )
      : (
        <StarFill
          size={size}
          className={`rounded-circle ${
            size && size > 24 ? "p-2" : "p-1"
          } border-2`}
          style={{
            borderWidth: "1px",
            borderStyle: "solid",
            borderColor: getRankColor(rank),
          }}
          color={getRankColor(rank)}
          title={"Rank: " + rank.charAt(0).toUpperCase() +
            rank.slice(1, rank.length)}
        />
      )}
  </>
);
