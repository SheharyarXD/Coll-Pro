import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    ArrowDownRight,
    ArrowUpRight,
    Calendar,
    DollarSign,
    Download,
    Gauge,
    Timer,
    Users,
} from "lucide-react";
import React, { useMemo } from "react";
import {
    Bar,
    BarChart,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { useLanguage } from "../../contexts/LanguageContext";

type MetricCard = {
  title: string;
  value: string;
  deltaText: string;
  deltaDirection: "up" | "down";
  icon: React.ReactNode;
  cardClassName: string;
  iconClassName: string;
};

const formatCollections = (value: number) => {
  // Keep it simple and readable like screenshot (no decimals)
  return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
};

const WeeklyTooltip = ({ active, payload, label, t }: any) => {
  if (!active || !payload?.length) return null;
  const value = payload[0]?.value;

  return (
    <div className="rounded-md border bg-card px-3 py-2 shadow-sm">
      <div className="text-sm font-medium">{label}</div>
      <div className="text-xs text-muted-foreground">{t("label.collections")} {formatCollections(value)}</div>
    </div>
  );
};

const StatusTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  const name = entry?.name;
  const value = entry?.value;

  return (
    <div className="rounded-md border bg-card px-3 py-2 shadow-sm">
      <div className="text-sm font-medium">{name}</div>
      <div className="text-xs text-muted-foreground">{value}%</div>
    </div>
  );
};

export const AnalyticsTab: React.FC = () => {
    const { t } = useLanguage();
  const metricCards: MetricCard[] = useMemo(
    () => [
      {
        title: "Total Collections",
        value: "327 000 UZS",
        deltaText: "12.5% from last period",
        deltaDirection: "up",
        icon: <DollarSign className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-l-4 border-l-blue-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-blue-600",
      },
      {
        title: "Success Rate",
        value: "68.2%",
        deltaText: "5.3% from last period",
        deltaDirection: "up",
        icon: <Gauge className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-green-500/10 to-green-600/5 border-l-4 border-l-green-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-green-600",
      },
      {
        title: "Active Cases",
        value: "145",
        deltaText: "3.2% from last period",
        deltaDirection: "down",
        icon: <Users className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-l-4 border-l-purple-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-purple-600",
      },
      {
        title: "Avg. Collection Time",
        value: "14.5 days",
        deltaText: "8.1% from last period",
        deltaDirection: "down",
        icon: <Timer className="h-6 w-6" />,
        cardClassName:
          "bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-l-4 border-l-orange-500 border-t-0 border-r-0 border-b-0",
        iconClassName: "text-orange-600",
      },
    ],
    [],
  );

  const weeklyData = useMemo(
    () => [
      { day: "Mon", collections: 42000 },
      { day: "Tue", collections: 52000 },
      { day: "Wed", collections: 48000 },
      { day: "Thu", collections: 61000 },
      { day: "Fri", collections: 55000 },
      { day: "Sat", collections: 47000 },
      { day: "Sun", collections: 29000 },
    ],
    [],
  );

  const statusData = useMemo(
    () => [
      { name: "Active", value: 28 },
      { name: "Closed", value: 16 },
      { name: "Resolved", value: 44 },
      { name: "Pending", value: 12 },
    ],
    [],
  );

  const pieColors = useMemo(
    () => [
      "hsl(var(--primary))",
      "hsl(var(--warning))",
      "hsl(var(--accent))",
      "hsl(var(--secondary))",
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Controls row */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Calendar className="h-4 w-4" />
            {t("button.select_date_range")}
          </Button>

          <Select defaultValue="bar">
            <SelectTrigger className="h-10 w-[140px]">
              <SelectValue placeholder={t("label.chart")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bar">{t("label.bar_chart")}</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline">
            {t("button.compare_period")}
          </Button>
          <Button variant="outline">
            {t("button.metrics_4")}
          </Button>
          </div>

          <Button className="gap-2 sm:ml-auto" type="button">
          <Download className="h-4 w-4" />
          {t("button.export")}
        </Button>
        </CardContent>
      </Card>

      {/* KPI cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => {
          const isUp = card.deltaDirection === "up";
          const DeltaIcon = isUp ? ArrowUpRight : ArrowDownRight;

          return (
            <Card key={card.title} className={card.cardClassName}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-cyan-400 mb-2">{card.title}</p>
                    <p className="text-4xl font-bold text-cyan-400 mb-1">{card.value}</p>
                    <p className="text-xs text-cyan-400/70 flex items-center gap-1">
                      <DeltaIcon className="h-3 w-3" />
                      {card.deltaText}
                    </p>
                  </div>
                  <div className="bg-white rounded-2xl p-3 shadow-sm">
                    <span className={card.iconClassName}>{card.icon}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Sub-tabs row (static) */}
      <Card>
        <CardContent className="flex items-center gap-2 p-2">
          <Button className="h-9">{t("button.overview")}</Button>
          <Button variant="outline" className="h-9">{t("button.performance")}</Button>
          <Button variant="outline" className="h-9">{t("button.agents")}</Button>
          <Button variant="outline" className="h-9">{t("button.trends")}</Button>
          <Button variant="outline" className="h-9">{t("button.skills")}</Button>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("label.weekly_performance")}</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip content={(props) => <WeeklyTooltip {...props} t={t} />} />
                <Bar dataKey="collections" radius={[6, 6, 0, 0]}>
                  {weeklyData.map((_, idx) => (
                    <Cell key={idx} fill="hsl(var(--primary))" opacity={0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex h-2 w-2 rounded-sm bg-[hsl(var(--primary))]" />
              {t("label.collections")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("label.case_status_distribution")}</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<StatusTooltip />} />
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={2}
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {statusData.map((_, idx) => (
                    <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
