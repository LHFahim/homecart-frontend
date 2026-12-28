import { cn } from "@/lib/utils";

import type { Game } from "./types";

export function seatName(game: Game, seat: number): string {
  return seat === game.mySeat ? "You" : game.seats[seat].name;
}

function formatPoints(points: number): string {
  return points > 0 ? `+${points}` : String(points).replace("-", "−");
}

function formatScore(score: number): string {
  return String(score).replace("-", "−");
}

/** The result of the last round, best total first. */
export function RoundResult({ game }: { game: Game }) {
  const round = game.rounds.at(-1);

  if (!round) {
    return null;
  }

  const order = [0, 1, 2, 3].sort((a, b) => game.scores[b] - game.scores[a]);

  return (
    <table className="w-full text-sm tabular-nums">
      <thead className="text-muted-foreground">
        <tr className="border-b">
          <th className="py-2 text-left font-medium">Player</th>
          <th className="px-1.5 text-right font-medium">Call</th>
          <th className="px-1.5 text-right font-medium">Won</th>
          <th className="px-1.5 text-right font-medium">Points</th>
          <th className="pl-2 text-right font-medium">Total</th>
        </tr>
      </thead>
      <tbody>
        {order.map((seat) => (
          <tr key={seat} className="border-b last:border-0">
            <th
              scope="row"
              className={cn(
                "max-w-24 truncate py-2.5 text-left font-medium",
                seat === game.mySeat && "text-brand-strong",
              )}
            >
              {seatName(game, seat)}
            </th>
            <td className="px-1.5 text-right">{round.calls[seat]}</td>
            <td className="px-1.5 text-right">{round.won[seat]}</td>
            <td
              className={cn(
                "px-1.5 text-right",
                round.points[seat] < 0 && "text-destructive",
              )}
            >
              {formatPoints(round.points[seat])}
            </td>
            <td className="pl-2 text-right font-semibold">
              {formatScore(game.scores[seat])}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Every round so far. */
export function ScoreHistory({ game }: { game: Game }) {
  return (
    <table className="w-full table-fixed text-sm tabular-nums">
      <thead className="text-muted-foreground">
        <tr className="border-b">
          <th className="w-14 py-2 text-left font-medium">Round</th>
          {game.seats.map((_, seat) => (
            <th
              key={seat}
              className="px-1 text-right font-medium wrap-break-word"
            >
              {seatName(game, seat)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {game.rounds.map((round, index) => (
          <tr key={index} className="border-b">
            <th scope="row" className="py-2 text-left font-normal">
              {index + 1}
            </th>
            {round.points.map((points, seat) => (
              <td
                key={seat}
                className={cn(
                  "px-1 text-right",
                  points < 0 && "text-destructive",
                )}
              >
                {formatPoints(points)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="font-semibold">
          <th scope="row" className="py-2.5 text-left">
            Total
          </th>
          {game.scores.map((score, seat) => (
            <td key={seat} className="px-1 text-right">
              {formatScore(score)}
            </td>
          ))}
        </tr>
      </tfoot>
    </table>
  );
}
