import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { MapPin, ShieldCheck, CheckCircle2, History, FileText, Anchor } from "lucide-react"

export default function Traceability({ data }: { data: any }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Route Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-indigo-500" />
            <span>Shipment Route</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
             <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Origin</p>
             <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{data.traceability.origin}</p>
           </div>
           <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
             <p className="text-xs text-slate-500 uppercase tracking-wider mb-1 font-semibold">Destination</p>
             <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{data.traceability.destination}</p>
           </div>
           <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-900/50 md:col-span-2 lg:col-span-1">
             <p className="text-xs text-blue-500 uppercase tracking-wider mb-1 font-semibold flex items-center space-x-1">
               <Anchor className="w-3 h-3" />
               <span>Current Location</span>
             </p>
             <p className="text-sm font-medium text-blue-900 dark:text-blue-100">{data.traceability.currentLocation}</p>
           </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <History className="w-5 h-5 text-emerald-500" />
              <span>Event Timeline</span>
            </CardTitle>
            <CardDescription>Chronological log of verified events.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative border-l border-slate-200 dark:border-slate-800 ml-3 space-y-6 pb-4">
              {data.traceability.keyEvents.map((event: any, idx: number) => (
                <div key={idx} className="relative pl-6">
                   <div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-slate-950" />
                   <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{event.event}</p>
                   <div className="flex items-center space-x-3 mt-1 text-xs text-slate-500">
                     <span className="font-mono">{new Date(event.timestamp).toLocaleString()}</span>
                     <span>•</span>
                     <span className="flex items-center space-x-1"><MapPin className="w-3 h-3"/> <span>{event.location}</span></span>
                   </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Document Verification Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-500" />
                <span>Document Verification Registry</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-4 py-3 font-semibold rounded-tl-lg">Document Type</th>
                      <th className="px-4 py-3 font-semibold">Data Hash (On-chain)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {Object.entries(data.traceability.documentHashes).map(([docKey, hash], idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300 capitalize">
                          {docKey.replace(/([A-Z])/g, ' $1')}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-500 break-all">{hash as string}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Oracle Triggers Log */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-indigo-500" />
                <span>Oracle Interaction Log</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.oracleTriggers.map((trigger: any, idx: number) => (
                  <div key={idx} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{trigger.oracleName}</span>
                      </div>
                      <Badge variant="success" className="scale-90 origin-top-right">Verified</Badge>
                    </div>
                    <p className="text-xs font-mono bg-white dark:bg-slate-900 p-1.5 rounded text-slate-600 dark:text-slate-400 mb-2 truncate">
                      {trigger.triggeredFor}
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">{trigger.outcome}</p>
                    <div className="mt-3 flex justify-between text-xs text-slate-500 border-t border-slate-200 dark:border-slate-700 pt-2">
                      <span className="font-mono">Hash: {trigger.verificationDataHash}</span>
                      <span>{new Date(trigger.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
