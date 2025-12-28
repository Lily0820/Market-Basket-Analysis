import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { formatProductName } from "@/lib/csvParser";
import { CrossSellRecord } from "@/hooks/useMarketBasketData";

interface LiftChartProps {
  data: CrossSellRecord[];
}

export function LiftChart({ data }: LiftChartProps) {
  const chartData = data
    .slice(0, 8)
    .map((item) => ({
      name: formatProductName(item.consequents).slice(0, 15) + (formatProductName(item.consequents).length > 15 ? '...' : ''),
      lift: item.lift,
      fullName: formatProductName(item.consequents),
    }));

  const colors = [
    "hsl(220, 70%, 35%)",
    "hsl(220, 60%, 35%)",
    "hsl(220, 50%, 35%)",
    "hsl(220, 40%, 35%)",
    "hsl(220, 35%, 35%)",
    "hsl(220, 30%, 35%)",
    "hsl(220, 25%, 35%)",
    "hsl(220, 20%, 35%)",
    
  ];

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 88%)" horizontal={false} />
          <XAxis type="number" stroke="hsl(220, 15%, 45%)" fontSize={12} />
          <YAxis
            type="category"
            dataKey="name"
            stroke="hsl(220, 15%, 45%)"
            fontSize={11}
            width={100}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(0, 0%, 100%)",
              border: "1px solid hsl(220, 15%, 88%)",
              borderRadius: "8px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            }}
            formatter={(value: number, name: string, props: any) => [
              `${value.toFixed(2)}x`,
              props.payload.fullName,
            ]}
            labelFormatter={() => "Lift Score"}
          />
          <Bar dataKey="lift" radius={[0, 4, 4, 0]}>
            {chartData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
