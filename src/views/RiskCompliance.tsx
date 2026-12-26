import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { AlertTriangle, ShieldAlert, ShieldCheck, ThermometerSnowflake } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts"

export default function RiskCompliance({ data }: { data: any }) {
  const isHealth = data.ftid.includes("HEALTH") || data.fincotermCode.includes("PHARMA") || data.caseName.toLowerCase().includes("vaccine");

  // Mock Cold Chain Data for Health Case Study
  const coldChainData = isHealth ? [
    { time: '08:00', temp: 4.2 },
    { time: '12:00', temp: 5.1 },
    { time: '16:00', temp: 4.8 },
    { time: '20:00', temp: 5.5 },
    { time: '00:00', temp: 6.2 },
    { time: '04:00', temp: 5.9 },
    { time: '08:00', temp: 4.5 },
  ] : [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Factors Table */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>Detailed Risk Factors</span>
            </CardTitle>
            <CardDescription>Comprehensive view of identified risks and mitigations.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Risk Factor</th>
                    <th className="px-4 py-3 font-semibold">Level</th>
                    <th className="px-4 py-3 font-semibold">Mitigation Strategy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {data.riskAssessment.riskFactors.map((rf: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-4 font-medium text-slate-800 dark:text-slate-200">{rf.factor}</td>
                      <td className="px-4 py-4">
                        <Badge variant={rf.level === 'High' ? 'destructive' : rf.level === 'Medium' ? 'warning' : 'success'}>
                          {rf.level}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-slate-600 dark:text-slate-400">{rf.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Compliance Checkpoints */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-emerald-500" />
              <span>Key Compliance Checkpoints</span>
            </CardTitle>
            <CardDescription>Regulatory and standard adherence status.</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="space-y-3">
               {/* Synthesizing Compliance points from oracle triggers for mockup purposes */}
               {data.oracleTriggers.map((ot: any, i: number) => (
                 <div key={i} className="flex items-center space-x-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                   <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                     <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                   </div>
                   <div className="flex-1 min-w-0">
                     <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{ot.outcome}</p>
                     <p className="text-xs text-slate-500 truncate">Verified by {ot.oracleName}</p>
                   </div>
                   <Badge variant="success" className="shrink-0">Compliant</Badge>
                 </div>
               ))}
               {/* Add a pending one to show state variety */}
               <div className="flex items-center space-x-4 p-4 bg-amber-50 dark:bg-amber-900/10 rounded-xl border border-amber-100 dark:border-amber-900/30">
                 <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                   <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                 </div>
                 <div className="flex-1 min-w-0">
                   <p className="text-sm font-semibold text-amber-900 dark:text-amber-200 truncate">Final Import Clearance</p>
                   <p className="text-xs text-amber-700/70 dark:text-amber-400/70 truncate">Awaiting Customs Oracle</p>
                 </div>
                 <Badge variant="warning" className="shrink-0">Pending</Badge>
               </div>
             </div>
          </CardContent>
        </Card>
      </div>

      {/* Conditionally Render Cold Chain Chart for Health */}
      {isHealth && (
        <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/30 dark:bg-blue-900/10">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-blue-800 dark:text-blue-300">
              <ThermometerSnowflake className="w-5 h-5" />
              <span>Vaccine Cold Chain Log (IoT Sensor Data)</span>
            </CardTitle>
            <CardDescription className="text-blue-600/70 dark:text-blue-400/70">Real-time temperature monitoring for quality compliance.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={coldChainData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}°C`} domain={[0, 10]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--card)', color: 'var(--card-foreground)' }}
                    itemStyle={{ color: 'var(--foreground)' }}
                    formatter={(value: any) => [`${value}°C`, 'Temperature']}
                  />
                  <ReferenceLine y={2} stroke="#3b82f6" strokeDasharray="3 3" label={{ position: 'insideTopLeft', value: 'Min (2°C)', fill: '#3b82f6', fontSize: 12 }} />
                  <ReferenceLine y={8} stroke="#ef4444" strokeDasharray="3 3" label={{ position: 'insideBottomLeft', value: 'Max (8°C)', fill: '#ef4444', fontSize: 12 }} />
                  <Line type="monotone" dataKey="temp" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

    </div>
  )
}
