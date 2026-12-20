import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Period, Point } from "@sarwa/shared";
import { formatPrice } from "../../lib/format";

const TICK_FORMAT: Record<Period, Intl.DateTimeFormatOptions> = {
  "1D": { hour: "numeric", minute: "2-digit" },
  "1W": { weekday: "short" },
  "1M": { month: "short", day: "numeric" },
  "3M": { month: "short", day: "numeric" },
  "1Y": { month: "short", year: "2-digit" },
  "5Y": { month: "short", year: "numeric" },
};

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload?: Point }[] }) {
  const point = active ? payload?.[0]?.payload : undefined;
  if (!point) return null;
  return (
    <div className="rounded-lg border border-hairline bg-elevated px-3 py-2 shadow-none">
      <p className="font-num text-sm font-semibold tabular-nums">{formatPrice(point.price)}</p>
      <p className="text-xs text-muted-strong">{new Date(point.t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</p>
    </div>
  );
}

export default function PriceChart({ points, period, up }: { points: Point[]; period: Period; up: boolean }) {
  const format = new Intl.DateTimeFormat([], TICK_FORMAT[period]);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: 8 }} accessibilityLayer={false}>
        <CartesianGrid vertical={false} stroke="var(--color-hairline)" />
        <XAxis
          dataKey="t"
          type="number"
          scale="time"
          domain={["dataMin", "dataMax"]}
          tickCount={5}
          tickFormatter={(t: number) => format.format(t)}
          axisLine={false}
          tickLine={false}
          tick={{ fill: "var(--color-muted-strong)", fontSize: 12, fontFamily: "var(--font-num)" }}
          minTickGap={32}
          tickMargin={14}
        />
        <YAxis
          orientation="right"
          width="auto"
          domain={["auto", "auto"]}
          tickCount={5}
          tickFormatter={formatPrice}
          axisLine={false}
          tickLine={false}
          tick={{ fill: "var(--color-muted-strong)", fontSize: 12, fontFamily: "var(--font-num)" }}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--color-muted)", strokeDasharray: "3 3" }} isAnimationActive={false} />
        <Line
          dataKey="price"
          type="monotone"
          stroke={up ? "var(--color-up)" : "var(--color-down)"}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
