import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "../components/ui/card"
import { Leaf, Info } from "lucide-react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"

export default function CarbonFootprint({ data }: { data: any }) {
  // Format carbon data for bar chart
  const carbonData = Object.entries(data.carbonEstimate.breakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1'),
    value: value as number
  })).sort((a, b) => b.value - a.value); // Sort descending

  const COLORS = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-emerald-50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-900/30 flex flex-col justify-center items-center p-8 text-center md:col-span-1 shadow-sm">
           <Leaf className="w-12 h-12 text-emerald-500 mb-4" />
           <p className="text-5xl font-bold text-emerald-600 dark:text-emerald-400">{data.carbonEstimate.totalKgCO2e}</p>
           <p className="text-sm font-semibold text-emerald-700/70 dark:text-emerald-500/70 uppercase tracking-wider mt-2">Total Estimated CO2e (kg)</p>
        </Card>
        
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Emission Sources Breakdown</CardTitle>
            <CardDescription>Distribution of carbon footprint across the supply chain.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={carbonData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#94a3b8" opacity={0.2} />
                  <XAxis type="number" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} width={100} />
                  <Tooltip 
                    cursor={{ fill: 'var(--accent)' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--card)', color: 'var(--card-foreground)' }}
                    formatter={(value: any) => [`${value} kg`, 'Emissions']}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                    {carbonData.map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Info className="w-5 h-5 text-blue-500" />
            <span>Calculation Methodology</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
           <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
              {data.carbonEstimate.calculationBasis}
           </div>
           <p className="text-xs text-slate-500 mt-4 px-2">
             * Note: The carbon footprint data presented in this educational dashboard is estimated based on industry averages and standard transportation metrics. In a production environment, this data would be sourced from specialized environmental oracles and verified IoT sensors tracking actual fuel consumption and processing emissions.
           </p>
        </CardContent>
      </Card>
      
    </div>
  )
}
