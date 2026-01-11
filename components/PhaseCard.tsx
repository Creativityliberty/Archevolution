
import React, { useState } from 'react';
import { EvolutionPhase } from '../types';
// Fixed: Added missing icon imports Box, Sparkles, and Loader2
import { 
  ChevronRight, Calendar, AlertTriangle, DollarSign, Target, Layout, 
  ArrowRight, RotateCcw, ShieldCheck, Zap, Activity, MessageSquare, 
  Terminal, Search, ShieldAlert, BarChart3, RefreshCw, CheckCircle2,
  Box, Sparkles, Loader2
} from 'lucide-react';
import ArchitectureViewer from './ArchitectureViewer';

interface PhaseCardProps {
  phase: EvolutionPhase;
  index: number;
  isActive: boolean;
  onClick: () => void;
  onRefine: (feedback: string) => void;
  onAccept: () => void;
  isGenerating?: boolean;
}

const PhaseCard: React.FC<PhaseCardProps> = ({ phase, index, isActive, onClick, onRefine, onAccept, isGenerating }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'migration' | 'safety' | 'thoughts' | 'refine'>('overview');
  const [refinementText, setRefinementText] = useState('');

  const blastRadiusColor = {
    Low: 'text-green-500 bg-green-500/10 border-green-500/20',
    Medium: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
    High: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    Critical: 'text-red-500 bg-red-500/10 border-red-500/20'
  }[phase.blastRadius || 'Low'];

  return (
    <div 
      className={`group relative flex flex-col p-8 rounded-[48px] border transition-all ${
        isActive 
          ? 'bg-[#121214] border-blue-600/40 shadow-2xl ring-1 ring-blue-500/20' 
          : 'bg-[#0c0c0e] border-white/5 hover:border-white/10 cursor-pointer'
      }`}
      onClick={!isActive ? onClick : undefined}
    >
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div className="flex items-center gap-6">
          <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center font-black text-2xl shadow-inner ${
            isActive ? 'bg-blue-600 text-white' : 'bg-zinc-800/50 text-zinc-600'
          }`}>
            {index + 1}
          </div>
          <div className="space-y-1">
            <h3 className={`text-2xl font-black tracking-tight ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`}>
              {phase.name}
            </h3>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">
                <Calendar className="w-3.5 h-3.5" /> {new Date(phase.timestamp).toLocaleDateString()}
              </span>
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${blastRadiusColor}`}>
                <Activity className="w-3.5 h-3.5" /> Impact: {phase.blastRadius}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex -space-x-3 mr-4">
             {['Analyst', 'Arch', 'Eng', 'Risk', 'Cost'].map(role => (
               <div key={role} className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-[#09090b] flex items-center justify-center text-[7px] font-black text-zinc-500 shadow-xl" title={role}>
                 {role[0]}
               </div>
             ))}
          </div>
          <div className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border transition-colors ${
            phase.status === 'accepted' ? 'border-green-500/30 bg-green-500/10 text-green-500' : 
            'border-blue-500/30 bg-blue-500/10 text-blue-500'
          }`}>
            {phase.status}
          </div>
        </div>
      </div>

      {isActive ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex flex-wrap gap-2 p-1.5 bg-black/40 rounded-[24px] w-fit border border-white/5">
            {[
              { id: 'overview', label: 'Architecture', icon: Layout },
              { id: 'migration', label: 'Migration', icon: ArrowRight },
              { id: 'safety', label: 'Risques & Rollback', icon: ShieldAlert },
              { id: 'thoughts', label: 'Experts reasoning', icon: MessageSquare },
              ...(phase.status === 'proposed' ? [{ id: 'refine', label: 'Refine Phase', icon: RefreshCw }] : [])
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                  activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <tab.icon className={`w-3.5 h-3.5 ${activeTab === tab.id ? 'animate-pulse' : ''}`} /> {tab.label}
              </button>
            ))}
          </div>

          <div className="min-h-[400px]">
            {activeTab === 'overview' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                <ArchitectureViewer code={phase.mermaidDiagram} id={phase.id} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <section className="p-8 bg-black/30 rounded-[40px] border border-white/5 space-y-4">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-blue-500">
                      <Search className="w-4 h-4" /> Gap Analysis Dossier
                    </div>
                    <div className="text-sm text-zinc-400 font-light leading-relaxed whitespace-pre-line">
                      {phase.gapAnalysis}
                    </div>
                  </section>
                  <section className="p-8 bg-black/30 rounded-[40px] border border-white/5 space-y-6">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-purple-500">
                      <Layout className="w-4 h-4" /> Affected Components
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                      {(phase.components || []).map((comp, idx) => (
                        <div key={idx} className="p-5 bg-zinc-900/50 rounded-3xl border border-white/5 flex justify-between items-start group/comp hover:border-purple-500/20 transition-all">
                          <div>
                            <h5 className="text-xs font-bold text-white mb-1">{comp.name}</h5>
                            <p className="text-[10px] text-zinc-500">{comp.responsibilities}</p>
                          </div>
                          <div className="w-2 h-2 rounded-full bg-blue-500 mt-1 shadow-[0_0_8px_rgba(59,130,246,0.5)] group-hover/comp:scale-125 transition-transform" />
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {activeTab === 'migration' && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                <div className="flex items-center justify-between px-2">
                  <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-600">Critical Migration Path</h4>
                  <div className="flex gap-6">
                     <span className="text-[10px] text-zinc-500 flex items-center gap-2"><ArrowRight className="w-3.5 h-3.5" /> {(phase.migrationPlan || []).length} Steps</span>
                     <span className="text-[10px] text-orange-500 flex items-center gap-2 font-bold"><RotateCcw className="w-3.5 h-3.5" /> Safety Rollbacks Enabled</span>
                  </div>
                </div>
                <div className="space-y-6">
                  {(phase.migrationPlan || []).map((step, idx) => (
                    <div key={idx} className="group/step p-8 bg-black/30 rounded-[40px] border border-white/5 hover:border-blue-500/20 transition-all relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-5">
                         <Box className="w-16 h-16" />
                      </div>
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-5">
                          <span className="w-10 h-10 rounded-2xl bg-zinc-800 text-zinc-400 flex items-center justify-center text-[12px] font-black border border-white/5">{idx + 1}</span>
                          <div>
                            <h5 className="text-md font-bold text-white mb-0.5">{step.title}</h5>
                            <span className="text-[10px] text-zinc-600 uppercase font-black tracking-widest">{step.duration} Estimated</span>
                          </div>
                        </div>
                        <div className="group/rollback relative">
                          <div className="p-3 bg-orange-500/10 text-orange-500 rounded-2xl cursor-help flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-4 border border-orange-500/10 hover:bg-orange-500/20 transition-all">
                            <RotateCcw className="w-4 h-4" /> Rollback
                          </div>
                          <div className="absolute bottom-full right-0 mb-4 w-80 p-6 bg-zinc-900 border border-white/10 rounded-[32px] text-[11px] leading-relaxed opacity-0 invisible group-hover/rollback:opacity-100 group-hover/rollback:visible transition-all shadow-2xl z-50">
                            <div className="flex items-center gap-2 mb-3 text-orange-400 font-black uppercase tracking-widest border-b border-white/5 pb-3">
                              <RotateCcw className="w-4 h-4" /> Strategic Reversion
                            </div>
                            <p className="text-zinc-400 font-light italic leading-relaxed">{step.rollback}</p>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pl-14">
                        <div className="space-y-4">
                          <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Operation Checklist</span>
                          <ul className="space-y-3">
                            {(step.tasks || []).map((t, i) => (
                              <li key={i} className="text-xs text-zinc-400 flex items-start gap-4">
                                <span className="w-2 h-2 rounded-full bg-blue-500/40 mt-1.5 shrink-0 shadow-[0_0_8px_rgba(59,130,246,0.4)]" /> {t}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-4">
                          <span className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">Validation Criteria</span>
                          <div className="p-5 bg-green-500/5 border border-green-500/10 rounded-3xl flex items-start gap-4 text-xs text-green-500/80 font-light leading-relaxed">
                            <ShieldCheck className="w-5 h-5 shrink-0" /> {step.validation}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'safety' && (
              <div className="space-y-10 animate-in slide-in-from-left-4 duration-300">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                  <div className="p-10 bg-red-500/5 rounded-[48px] border border-red-500/10 space-y-8 shadow-2xl">
                    <div className="flex items-center gap-4 text-red-500">
                      <AlertTriangle className="w-8 h-8" />
                      <h4 className="text-2xl font-black uppercase tracking-tighter">Strategic Threat Matrix</h4>
                    </div>
                    <div className="space-y-6">
                      {(phase.risks || []).map((risk, idx) => (
                        <div key={idx} className="p-6 bg-black/40 rounded-[32px] border border-white/5 space-y-4 hover:border-red-500/20 transition-all">
                          <div className="flex justify-between items-center">
                            <span className="text-md font-bold text-zinc-200">{risk.title}</span>
                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase border tracking-widest ${
                              risk.impact === 'High' || risk.impact === 'Critical' ? 'border-red-500 text-red-500 bg-red-500/10' : 'border-orange-500 text-orange-500 bg-orange-500/10'
                            }`}>{risk.impact} Severity</span>
                          </div>
                          <p className="text-[11px] text-zinc-500 font-light leading-relaxed italic border-l-2 border-red-500/20 pl-4">"{risk.mitigation}"</p>
                          <div className="pt-4 border-t border-white/5 text-[10px] text-orange-500/70 flex items-center gap-3">
                             <RotateCcw className="w-4 h-4" /> Emergency Rollback: {risk.rollback}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-10 bg-blue-500/5 rounded-[48px] border border-blue-500/10 space-y-10 shadow-2xl">
                     <div className="flex items-center gap-4 text-blue-500">
                        <BarChart3 className="w-8 h-8" />
                        <h4 className="text-2xl font-black uppercase tracking-tighter">Performance & ROI Dossier</h4>
                     </div>
                     <div className="space-y-5">
                        {(phase.benefits || []).map((benefit, idx) => (
                          <div key={idx} className="flex items-center gap-5 p-5 bg-black/40 rounded-[32px] border border-white/5 group/benefit hover:bg-blue-500/5 transition-all">
                             <Zap className="w-5 h-5 text-yellow-500 group-hover/benefit:scale-110 transition-transform" />
                             <span className="text-sm text-zinc-300 font-light">{benefit}</span>
                          </div>
                        ))}
                     </div>
                     <div className="pt-10 border-t border-white/10 grid grid-cols-2 gap-10">
                        <div className="space-y-2">
                           <span className="text-[10px] font-black uppercase text-zinc-600 block mb-1 tracking-widest">Efficiency ROI</span>
                           <div className="text-3xl font-black text-green-500 tracking-tighter">{phase.costs?.roi || 'N/A'}</div>
                        </div>
                        <div className="space-y-2">
                           <span className="text-[10px] font-black uppercase text-zinc-600 block mb-1 tracking-widest">Human Capital</span>
                           <div className="text-3xl font-black text-white tracking-tighter">{phase.costs?.devEffort || 'N/A'}</div>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'thoughts' && (
              <div className="space-y-8 animate-in zoom-in-95 duration-300">
                 <div className="flex items-center gap-3 text-zinc-400 px-2 mb-2">
                    <Terminal className="w-6 h-6 text-blue-500" />
                    <h4 className="text-[12px] font-black uppercase tracking-[0.4em]">Expert Agents Reasoning Trace</h4>
                 </div>
                 <div className="bg-[#0c0c0e] rounded-[48px] border border-white/5 p-10 font-mono space-y-6 max-h-[600px] overflow-y-auto custom-scrollbar shadow-inner">
                    {(phase.agentThoughts || []).map((t, i) => (
                      <div key={i} className="flex gap-6 p-6 hover:bg-white/5 rounded-[32px] transition-all border-l-4 border-transparent hover:border-blue-500/40 group/thought">
                        <div className="w-32 shrink-0 text-[11px] font-black text-blue-500 uppercase tracking-tighter group-hover/thought:translate-x-1 transition-transform">[{t.agent}]</div>
                        <div className="text-[13px] text-zinc-400 leading-relaxed italic font-light">"{t.thought}"</div>
                      </div>
                    ))}
                    <div className="flex gap-6 p-6 border-l-4 border-green-500/40 bg-green-500/5 rounded-[32px]">
                       <div className="w-32 shrink-0 text-[11px] font-black text-green-500 uppercase tracking-tighter">[SYSTEM]</div>
                       <div className="text-[13px] text-green-500/70 font-bold">Proposal synthesized. Waiting for human approval or refinement.</div>
                    </div>
                 </div>
              </div>
            )}

            {activeTab === 'refine' && (
              <div className="space-y-10 animate-in zoom-in-95 duration-500">
                <div className="flex flex-col gap-6 p-10 bg-[#18181b] border border-blue-500/20 rounded-[48px] shadow-2xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 p-10 opacity-5">
                      <RefreshCw className="w-24 h-24" />
                   </div>
                   <div className="flex items-center gap-4 text-blue-400">
                      <Sparkles className="w-8 h-8" />
                      <h4 className="text-2xl font-black uppercase tracking-tighter">Phase Refinement Studio</h4>
                   </div>
                   <p className="text-zinc-500 text-sm max-w-2xl font-light leading-relaxed">
                     L'agent ajustera cette proposition en fonction de vos critiques spécifiques. Le raffinement permet de corriger des choix technologiques avant la validation finale.
                   </p>
                   <textarea 
                     className="w-full h-40 bg-black/40 border border-white/10 rounded-[32px] p-6 text-md font-light focus:border-blue-500 outline-none resize-none placeholder:text-zinc-700 transition-all text-white"
                     placeholder="Ex: Change the database to MongoDB, simplify the worker logic, or increase the security detail..."
                     value={refinementText}
                     onChange={e => setRefinementText(e.target.value)}
                   />
                   <div className="flex gap-4">
                     <button 
                       disabled={isGenerating || !refinementText}
                       onClick={() => {
                         onRefine(refinementText);
                         setRefinementText('');
                         setActiveTab('overview');
                       }}
                       className="flex-1 flex items-center justify-center gap-3 py-5 bg-blue-600 text-white rounded-3xl font-black uppercase tracking-widest text-[11px] shadow-xl hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all"
                     >
                       {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                       Process Refinement
                     </button>
                     <button onClick={() => setActiveTab('overview')} className="px-10 py-5 bg-zinc-800 text-zinc-400 rounded-3xl font-black uppercase tracking-widest text-[11px] hover:text-white transition-all">Cancel</button>
                   </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-4 pt-10 mt-10 border-t border-white/5">
             {phase.status === 'proposed' ? (
               <>
                 <button 
                   onClick={() => setActiveTab('refine')}
                   className="flex items-center justify-center gap-3 px-10 py-5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-3xl text-[11px] font-black uppercase tracking-widest transition-all border border-white/5"
                 >
                   <RefreshCw className="w-4 h-4" /> Refine Proposal
                 </button>
                 <button 
                   onClick={onAccept}
                   className="flex items-center justify-center gap-3 px-12 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-3xl text-[11px] font-black uppercase tracking-widest shadow-2xl transition-all shadow-blue-500/20"
                 >
                   <CheckCircle2 className="w-4 h-4" /> Approve & Lock Phase
                 </button>
               </>
             ) : (
               <div className="flex items-center gap-4 px-10 py-5 bg-green-500/10 text-green-500 rounded-[32px] border border-green-500/20 text-[11px] font-black uppercase tracking-[0.2em]">
                 <CheckCircle2 className="w-5 h-5" /> Phase Accepted & Finalized
               </div>
             )}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500 mt-8 pt-8 border-t border-white/5 gap-6">
          <div className="flex gap-10">
            <span className="flex items-center gap-2"><DollarSign className="w-4 h-4 text-green-500/50" /> ROI: {phase.costs?.roi || 'N/A'}</span>
            <span className="flex items-center gap-2"><Layout className="w-4 h-4 text-blue-500/50" /> {(phase.components || []).length} Components Impacted</span>
            <span className="flex items-center gap-2"><RotateCcw className="w-4 h-4 text-orange-500/50" /> Secure Rollback Path Ready</span>
          </div>
          <div className="flex items-center gap-3 group-hover:text-blue-500 transition-colors">
            <span>Open Architecture Dossier</span>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
          </div>
        </div>
      )}
    </div>
  );
};

export default PhaseCard;
