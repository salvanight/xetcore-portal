import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Progress } from "../components/ui/progress"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { CheckCircle2, CircleDashed, Users, FileText, AlertTriangle, Leaf } from "lucide-react"

export default function Overview({ data }: { data: any }) {
  // Calculate milestone progress
  const completedMilestones = data.milestones.filter((m: any) => m.status === 'Completed').length;
  const totalMilestones = data.milestones.length;
  const progressPercent = totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0;

  // Format carbon data for chart
  const breakdown = data?.carbonEstimate?.breakdown || {};
  const carbonData = Object.entries(breakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1'),
    value: Number(value) || 0
  }));
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#8b5cf6'];

  const getStatusVariant = (status: string): "success" | "warning" | "destructive" | "default" => {
    if (status === 'Completed' || status === 'Settled' || status === 'ShippedAndFinanced' || status === 'Finalized') return 'success';
    if (status === 'Pending' || status === 'BuyerPaymentDue' || status === 'In-Progress') return 'warning';
    if (status === 'Disputed' || status === 'Alert') return 'destructive';
    return 'default';
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Top Row: Info & Parties */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Transaction Info */}
        <Card className="lg:col-span-2 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-bl-full -z-10" />
          <CardHeader className="pb-4">
            <CardDescription className="uppercase tracking-wider font-semibold text-blue-600 dark:text-blue-400">Transaction Profile</CardDescription>
            <CardTitle className="text-2xl mt-1">{data.caseName}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
             <div className="space-y-1">
               <p className="text-xs text-slate-500 uppercase tracking-wider">FTID</p>
               <p className="font-mono text-sm truncate font-medium text-slate-800 dark:text-slate-200" title={data.ftid}>{data.ftid}</p>
             </div>
             <div className="space-y-1">
               <p className="text-xs text-slate-500 uppercase tracking-wider">Value</p>
               <p className="font-semibold text-lg flex items-center text-emerald-600 dark:text-emerald-400">
                 {formatCurrency(data.totalValue.amount, data.totalValue.currency)}
               </p>
             </div>
             <div className="space-y-1">
               <p className="text-xs text-slate-500 uppercase tracking-wider">Status</p>
               <Badge variant={getStatusVariant(data.currentStatus)} className="mt-1">
                 {data.currentStatus}
               </Badge>
             </div>
             <div className="space-y-1 col-span-2 md:col-span-4 mt-2">
               <p className="text-xs text-slate-500 uppercase tracking-wider">Smart Contract Spec</p>
               <p className="font-mono text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 p-2 rounded-md break-all">
                 {data.fincotermCode}
               </p>
             </div>
          </CardContent>
        </Card>

        {/* Parties Panel */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-indigo-500" />
              <span>Key Parties</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(data.parties).map(([role, name]) => (
              <div key={role} className="flex flex-col">
                 <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{role.replace(/([A-Z])/g, ' $1')}</span>
                 <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{name as string}</span>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>

      {/* Middle Row: Milestones */}
      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-emerald-500" />
              <span>Transaction Milestones</span>
            </CardTitle>
            <CardDescription className="mt-1">Financial Responsibility Nodes (FRN)</CardDescription>
          </div>
          <div className="text-right">
             <span className="text-3xl font-bold text-blue-600">{Math.round(progressPercent)}%</span>
             <p className="text-xs text-slate-500 uppercase font-semibold">Completed</p>
          </div>
        </CardHeader>
        <CardContent>
           <Progress value={progressPercent} className="my-4 h-2.5" />
           
           <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
             {data.milestones.slice(0, 4).map((m: any, idx: number) => (
                <div key={idx} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-800 transition-colors shadow-sm">
                   <div className="flex justify-between items-start mb-2">
                     {m.status === 'Completed' ? (
                       <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                     ) : (
                       <CircleDashed className="w-5 h-5 text-amber-500 shrink-0 animate-pulse" />
                     )}
                     <Badge variant={getStatusVariant(m.status)} className="scale-90 origin-top-right">{m.status}</Badge>
                   </div>
                   <h4 className="text-sm font-semibold mb-1 line-clamp-2 text-slate-800 dark:text-slate-100" title={m.name}>{m.name.replace(/_/g, ' ')}</h4>
                   {m.timestamp && <p className="text-xs text-slate-500 mb-2 font-mono">{new Date(m.timestamp).toLocaleDateString()}</p>}
                   <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mt-auto" title={m.details}>{m.details}</p>
                </div>
             ))}
             {data.milestones.length > 4 && (
               <div className="col-span-full mt-2 text-center">
                 <p className="text-xs text-slate-500 font-medium">+{data.milestones.length - 4} more milestones pending or active. See Traceability for details.</p>
               </div>
             )}
           </div>
        </CardContent>
      </Card>

      {/* Bottom Row: Risk & Carbon */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Risk Card */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
               <AlertTriangle className="w-5 h-5 text-amber-500" />
               <span>Risk Assessment</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
             <div className="flex items-center space-x-5 mb-6">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center border-4 ${data.riskAssessment.overallRiskScore > 0.5 ? 'border-red-500 text-red-600' : 'border-emerald-500 text-emerald-600'} bg-white dark:bg-slate-900 shadow-sm`}>
                   <span className="text-xl font-bold">{data.riskAssessment.overallRiskScore}</span>
                </div>
                <div>
                   <h4 className="font-semibold text-slate-800 dark:text-slate-200">Overall Risk Score</h4>
                   <p className="text-sm text-slate-500">Based on active risk factors and mitigations.</p>
                </div>
             </div>

             <div className="space-y-3 flex-1">
               {(data?.riskAssessment?.riskFactors || []).map((rf: any, idx: number) => (
                 <div key={idx} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="pr-4">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{rf.factor}</p>
                      <p className="text-xs text-slate-500 mt-1">Mitigation: {rf.mitigation}</p>
                    </div>
                    <Badge variant={rf.level === 'High' ? 'destructive' : rf.level === 'Medium' ? 'warning' : 'success'}>
                      {rf.level}
                    </Badge>
                 </div>
               ))}
             </div>
          </CardContent>
        </Card>

        {/* Carbon Card */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
               <Leaf className="w-5 h-5 text-emerald-500" />
               <span>Est. Carbon Footprint</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col md:flex-row items-center flex-1">
             <div className="flex-1 w-full h-56 min-h-[224px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={carbonData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {carbonData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                       formatter={(value: any) => [`${value} kg CO2e`, 'Emissions']}
                       contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--card)', color: 'var(--card-foreground)' }}
                       itemStyle={{ color: 'var(--foreground)' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px' }}/>
                  </PieChart>
                </ResponsiveContainer>
             </div>
              <div className="flex-1 space-y-4 text-center md:text-left mt-6 md:mt-0 w-full">
                <div className="bg-emerald-50 dark:bg-emerald-900/10 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/30">
                   <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">{data?.carbonEstimate?.totalKgCO2e ?? "N/A"}</p>
                   <p className="text-xs font-semibold text-emerald-700/70 dark:text-emerald-500/70 uppercase tracking-wider mt-1">Total kg CO2e</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                   <p className="text-xs text-slate-600 dark:text-slate-400 italic">
                     "{data?.carbonEstimate?.calculationBasis || "Estimated via Fincoterm ESG oracle telemetry"}"
                   </p>
                </div>
             </div>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}
