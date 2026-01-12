"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";
import { WeeklyHoursData, MonthlyHoursData, ActivityTypeStats, IncomeByWeek, IncomeByMonth } from "@/lib/api";

// Hook to prevent SSR rendering of charts (recharts has hydration issues)
function useClientOnly() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

// Activity type colors
const activityTypeColors: Record<string, string> = {
  walk: "#3B82F6", // blue
  feed: "#F97316", // orange
  clean: "#22C55E", // green
  groom: "#A855F7", // purple
  play: "#EC4899", // pink
  medical: "#EF4444", // red
  transport: "#6366F1", // indigo
  training: "#EAB308", // yellow
  photo: "#06B6D4", // cyan
  other: "#6B7280", // gray
};

// Activity type emojis
const activityTypeEmoji: Record<string, string> = {
  walk: "🚶",
  feed: "🍽️",
  clean: "🧹",
  groom: "✂️",
  play: "🎾",
  medical: "💊",
  transport: "🚗",
  training: "🎓",
  photo: "📸",
  other: "📝",
};

interface HoursChartProps {
  weeklyData: WeeklyHoursData[];
  monthlyData: MonthlyHoursData[];
}

export function HoursChart({ weeklyData, monthlyData }: HoursChartProps) {
  const [period, setPeriod] = useState<"week" | "month">("week");
  const isClient = useClientOnly();

  const data = period === "week" ? weeklyData : monthlyData;
  const labelKey = period === "week" ? "weekLabel" : "monthLabel";
  const hasData = data.some((d) => d.hours > 0);
  const hasPaidData = data.some((d) => d.paidHours > 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">
          Hours {period === "week" ? "per Week" : "per Month"}
        </h3>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as "week" | "month")}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="week">By Week</option>
          <option value="month">By Month</option>
        </select>
      </div>

      {!isClient ? (
        <div className="flex items-center justify-center h-[240px] text-gray-400">
          Loading chart...
        </div>
      ) : !hasData ? (
        <div className="flex items-center justify-center h-48 text-gray-400">
          No activity data for this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey={labelKey}
              tick={{ fontSize: 11, fill: "#6B7280" }}
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#6B7280" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}h`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              formatter={(value, name) => {
                const label = name === "paidHours" ? "Paid" : "Volunteering";
                return [`${value} hours`, label];
              }}
              labelFormatter={(label) =>
                period === "week" ? `Week of ${label}` : `${label}`
              }
            />
            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (value === "paidHours" ? "Paid" : "Volunteering")}
              wrapperStyle={{ fontSize: "12px" }}
            />
            <Bar
              dataKey="unpaidHours"
              stackId="hours"
              fill="#8B5CF6"
              name="unpaidHours"
              radius={hasPaidData ? [0, 0, 0, 0] : [4, 4, 0, 0]}
              maxBarSize={40}
            />
            <Bar
              dataKey="paidHours"
              stackId="hours"
              fill="#10B981"
              name="paidHours"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

// Legacy export for backwards compatibility
interface WeeklyHoursChartProps {
  data: WeeklyHoursData[];
}

export function WeeklyHoursChart({ data }: WeeklyHoursChartProps) {
  const hasData = data.some((d) => d.hours > 0);
  const hasPaidData = data.some((d) => d.paidHours > 0);

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        No activity data for the past 12 weeks
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
        <XAxis
          dataKey="weekLabel"
          tick={{ fontSize: 11, fill: "#6B7280" }}
          tickLine={false}
          axisLine={{ stroke: "#E5E7EB" }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "#6B7280" }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value}h`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "white",
            border: "1px solid #E5E7EB",
            borderRadius: "8px",
            fontSize: "12px",
          }}
          formatter={(value, name) => {
            const label = name === "paidHours" ? "Paid" : "Volunteering";
            return [`${value} hours`, label];
          }}
          labelFormatter={(label) => `Week of ${label}`}
        />
        <Legend
          verticalAlign="top"
          height={36}
          formatter={(value) => (value === "paidHours" ? "Paid" : "Volunteering")}
          wrapperStyle={{ fontSize: "12px" }}
        />
        <Bar
          dataKey="unpaidHours"
          stackId="hours"
          fill="#8B5CF6"
          name="unpaidHours"
          radius={hasPaidData ? [0, 0, 0, 0] : [4, 4, 0, 0]}
          maxBarSize={40}
        />
        <Bar
          dataKey="paidHours"
          stackId="hours"
          fill="#10B981"
          name="paidHours"
          radius={[4, 4, 0, 0]}
          maxBarSize={40}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface ActivityTypeChartProps {
  data: ActivityTypeStats[];
  mode?: "count" | "hours";
}

export function ActivityTypeChart({ data, mode = "count" }: ActivityTypeChartProps) {
  const isClient = useClientOnly();

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400">
        No activity data available
      </div>
    );
  }

  // Sort by the selected mode
  const sortedData = [...data].sort((a, b) =>
    mode === "count" ? b.count - a.count : b.hours - a.hours
  );

  const dataKey = mode === "count" ? "count" : "hours";
  const unit = mode === "count" ? "" : "h";

  if (!isClient) {
    return (
      <div className="flex items-center justify-center h-[200px] text-gray-400">
        Loading chart...
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(200, sortedData.length * 36)}>
      <BarChart
        data={sortedData}
        layout="vertical"
        margin={{ top: 5, right: 30, left: 60, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
        <XAxis
          type="number"
          tick={{ fontSize: 11, fill: "#6B7280" }}
          tickLine={false}
          axisLine={{ stroke: "#E5E7EB" }}
          tickFormatter={(value) => `${value}${unit}`}
        />
        <YAxis
          type="category"
          dataKey="label"
          tick={(props) => {
            const { x, y, payload } = props;
            const type = sortedData.find((d) => d.label === payload.value)?.type || "";
            const emoji = activityTypeEmoji[type] || "📝";
            return (
              <text
                x={x}
                y={y}
                textAnchor="end"
                fill="#374151"
                fontSize={12}
                dominantBaseline="middle"
                style={{ whiteSpace: "nowrap" }}
              >
                {emoji} {payload.value}
              </text>
            );
          }}
          tickLine={false}
          axisLine={false}
          width={100}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "white",
            border: "1px solid #E5E7EB",
            borderRadius: "8px",
            fontSize: "12px",
          }}
          formatter={(value) => {
            if (mode === "count") {
              return [`${value} activities`, "Count"];
            }
            return [`${value} hours`, "Time"];
          }}
        />
        <Bar dataKey={dataKey} radius={[0, 4, 4, 0]} maxBarSize={28}>
          {sortedData.map((entry) => (
            <Cell
              key={entry.type}
              fill={activityTypeColors[entry.type] || activityTypeColors.other}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

interface IncomeChartProps {
  weeklyData: IncomeByWeek[];
  monthlyData: IncomeByMonth[];
  totalIncome: number;
}

export function IncomeChart({ weeklyData, monthlyData, totalIncome }: IncomeChartProps) {
  const [period, setPeriod] = useState<"week" | "month">("week");
  const isClient = useClientOnly();

  const data = period === "week" ? weeklyData : monthlyData;
  const labelKey = period === "week" ? "weekLabel" : "monthLabel";
  const hasData = data.some((d) => d.income > 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-700">Income</h3>
          <p className="text-xs text-gray-500">Total: ${totalIncome.toFixed(2)}</p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as "week" | "month")}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="week">By Week</option>
          <option value="month">By Month</option>
        </select>
      </div>

      {!isClient ? (
        <div className="flex items-center justify-center h-[200px] text-gray-400">
          Loading chart...
        </div>
      ) : !hasData ? (
        <div className="flex items-center justify-center h-48 text-gray-400">
          No income recorded for this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey={labelKey}
              tick={{ fontSize: 11, fill: "#6B7280" }}
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#6B7280" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              formatter={(value) => [`$${Number(value).toFixed(2)}`, "Income"]}
              labelFormatter={(label) =>
                period === "week" ? `Week of ${label}` : `${label}`
              }
            />
            <Bar dataKey="income" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

interface CumulativeHoursChartProps {
  weeklyData: WeeklyHoursData[];
  monthlyData: MonthlyHoursData[];
}

export function CumulativeHoursChart({ weeklyData, monthlyData }: CumulativeHoursChartProps) {
  const [period, setPeriod] = useState<"week" | "month">("month");
  const isClient = useClientOnly();

  const rawData = period === "week" ? weeklyData : monthlyData;
  const labelKey = period === "week" ? "weekLabel" : "monthLabel";

  // Calculate cumulative hours
  let cumulativeTotal = 0;
  let cumulativePaid = 0;
  let cumulativeUnpaid = 0;
  const cumulativeData = rawData.map((item) => {
    cumulativeTotal += item.hours;
    cumulativePaid += item.paidHours;
    cumulativeUnpaid += item.unpaidHours;
    return {
      ...item,
      cumulativeTotal: Math.round(cumulativeTotal * 10) / 10,
      cumulativePaid: Math.round(cumulativePaid * 10) / 10,
      cumulativeUnpaid: Math.round(cumulativeUnpaid * 10) / 10,
    };
  });

  const hasData = cumulativeData.some((d) => d.cumulativeTotal > 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">
          Cumulative Hours Over Time
        </h3>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as "week" | "month")}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="week">By Week</option>
          <option value="month">By Month</option>
        </select>
      </div>

      {!isClient ? (
        <div className="flex items-center justify-center h-[240px] text-gray-400">
          Loading chart...
        </div>
      ) : !hasData ? (
        <div className="flex items-center justify-center h-48 text-gray-400">
          No activity data to display
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={cumulativeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorUnpaid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorPaid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            <XAxis
              dataKey={labelKey}
              tick={{ fontSize: 11, fill: "#6B7280" }}
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#6B7280" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}h`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              formatter={(value, name) => {
                const label = name === "cumulativePaid" ? "Paid Total" : "Volunteering Total";
                return [`${value} hours`, label];
              }}
              labelFormatter={(label) =>
                period === "week" ? `Week of ${label}` : `${label}`
              }
            />
            <Legend
              verticalAlign="top"
              height={36}
              formatter={(value) => (value === "cumulativePaid" ? "Paid" : "Volunteering")}
              wrapperStyle={{ fontSize: "12px" }}
            />
            <Area
              type="monotone"
              dataKey="cumulativeUnpaid"
              stackId="1"
              stroke="#8B5CF6"
              fill="url(#colorUnpaid)"
              name="cumulativeUnpaid"
            />
            <Area
              type="monotone"
              dataKey="cumulativePaid"
              stackId="1"
              stroke="#10B981"
              fill="url(#colorPaid)"
              name="cumulativePaid"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

interface ActivityChartsProps {
  weeklyData: WeeklyHoursData[];
  monthlyData?: MonthlyHoursData[];
  typeData: ActivityTypeStats[];
}

export function ActivityCharts({ weeklyData, monthlyData, typeData }: ActivityChartsProps) {
  const [typeMode, setTypeMode] = useState<"count" | "hours">("count");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Hours Chart with Week/Month Toggle */}
      {monthlyData ? (
        <HoursChart weeklyData={weeklyData} monthlyData={monthlyData} />
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            Hours per Week (Last 12 Weeks)
          </h3>
          <WeeklyHoursChart data={weeklyData} />
        </div>
      )}

      {/* Activity Type Chart with Count/Hours Toggle */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-700">
            Activities by Type
          </h3>
          <select
            value={typeMode}
            onChange={(e) => setTypeMode(e.target.value as "count" | "hours")}
            className="px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="count">By Count</option>
            <option value="hours">By Hours</option>
          </select>
        </div>
        <ActivityTypeChart data={typeData} mode={typeMode} />
      </div>
    </div>
  );
}

export default ActivityCharts;
