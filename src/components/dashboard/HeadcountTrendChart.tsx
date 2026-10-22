import React from "react";
import { ArrowUpRight } from "lucide-react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";
import { type HeadcountChart } from "../../models/Dashboard";
import { useTheme } from "../../context/ThemeContext";
import { Card } from "../ui";


interface ChartProps {
    growthRate: number;
    chartData: HeadcountChart[];
}
const HeadcountTrendChart: React.FC<ChartProps> = ({ growthRate, chartData }) => {
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const gridColor = isDark ? "#1e293b" : "#F1F5F9";
    const tickColor = isDark ? "#64748b" : "#94A3B8";

    return (
        <Card
            title="Headcount Trend"
            description="Employee growth over the last 6 months"
            actions={
                <span className="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1">
                    <ArrowUpRight size={14} />
                    +{growthRate || '24.7'}% this year
                </span>
            }
        >
            <div className="w-full h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <defs>
                            <linearGradient id="headcountGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="#6C63FF" stopOpacity={0.0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: tickColor, fontSize: 12 }} dy={10} />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: tickColor, fontSize: 12 }}
                        />
                        <Tooltip contentStyle={{
                            background: isDark ? "#0f172a" : "#fff",
                            borderRadius: "12px",
                            border: isDark ? "1px solid #1e293b" : "1px solid #E2E8F0",
                            color: isDark ? "#e2e8f0" : "#0f172a",
                        }} />
                        <Area type="monotone" dataKey="headcount" stroke="#6C63FF" strokeWidth={3} fillOpacity={1} fill="url(#headcountGradient)" activeDot={{ r: 6 }} dot={{ r: 4 }} />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};

export default HeadcountTrendChart;