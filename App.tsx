
import React, { useState, useEffect } from 'react';
import { Plus, History, Settings, Zap, Terminal, Box, ChevronRight, Layers, Layout, Target, Cpu, Loader2, Sparkles, MessageSquare, Trash2, Save, Download, Send, FileJson, FileText, Activity } from 'lucide-react';
import { EvolutionProject, EvolutionPhase } from './types';
import { generateNextEvolutionPhase, refineExistingPhase } from './services/geminiService';
import PhaseCard from './components/PhaseCard';

const INITIAL_PROJECT_EXAMPLE = {
  id: 'numtema-evolution-demo',
  name: "Numtema Studio Evolution",
  currentArch: `
graph TB
    subgraph "Client Layer"
        User[👤 User]
        UI[Next.js UI]
        LocalStorage[(LocalStorage)]
    end
    subgraph "Service Layer"
        PocketFlow[PocketFlow Orchestrator]
        AIService[AI Service]
    end
    UI --> Store[Zustand Store]
    Store --> LocalStorage
    UI --> PocketFlow
    PocketFlow --> Gemini[Google Gemini 2.5]
  `,
  targetVision: "Microservices architecture (Phases 9-12) with API Gateway, Multi-LLM Router, PostgreSQL/Supabase, Redis, and Horizontal Scaling.",
  constraints: {
    budget: "$2000/mo infra",
    team: "3 Mid-level devs",
    timeline: "8 months",
    priorities: ["High Scalability", "Resilience", "DevOps Automation"]
  },
  phases: [],
  createdAt: Date.now()
};

const App: React.FC = () => {
  const [projects, setProjects] = useState<EvolutionProject[]>(() => {
    const saved = localStorage.getItem('aes_projects_v4');
    return saved ? JSON.parse(saved) : [INITIAL_PROJECT_EXAMPLE];
  });
  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0]?.id || '');
  const [activePhaseId, setActivePhaseId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStep, setGenStep] = useState(0);
  const [view, setView] = useState<'evolution' | 'config'>('evolution');
  const [showExportMenu, setShowExportMenu] = useState(false);

  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  useEffect(() => {
    localStorage.setItem('aes_projects_v4', JSON.stringify(projects));
  }, [projects]);

  const generationSteps = [
    "Analyste de Gaps en cours d'audit...",
    "L'Architecte Solution dessine les diagrammes...",
    "L'Ingénieur Migration définit les rollbacks...",
    "Audit des Risques en cours...",
    "Spécialiste Coûts valide le budget...",
    "Finalisation du dossier AES..."
  ];

  useEffect(() => {
    if (isGenerating) {
      const interval = setInterval(() => {
        setGenStep(s => (s + 1) % generationSteps.length);
      }, 2500);
      return () => clearInterval(interval);
    } else {
      setGenStep(0);
    }
  }, [isGenerating]);

  const handleGeneratePhase = async () => {
    if (!activeProject) return;
    setIsGenerating(true);
    try {
      const nextPhase = await generateNextEvolutionPhase(activeProject, feedback);
      setProjects(prev => prev.map(p => 
        p.id === activeProject.id 
          ? { ...p, phases: [...(p.phases || []), nextPhase] } 
          : p
      ));
      setActivePhaseId(nextPhase.id);
      setFeedback('');
    } catch (error) {
      console.error("Evolution failure:", error);
      alert("Erreur lors de la génération. Vérifiez vos paramètres d'architecture.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefinePhase = async (phaseId: string, refinementFeedback: string) => {
    if (!activeProject) return;
    setIsGenerating(true);
    try {
      const currentPhase = (activeProject.phases || []).find(p => p.id === phaseId);
      if (!currentPhase) return;

      const refinedPhase = await refineExistingPhase(activeProject, currentPhase, refinementFeedback);
      setProjects(prev => prev.map(p => 
        p.id === activeProject.id 
          ? { ...p, phases: (p.phases || []).map(ph => ph.id === phaseId ? refinedPhase : ph) } 
          : p
      ));
    } catch (error) {
      console.error("Refinement failure:", error);
      alert("Erreur lors du raffinement.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAcceptPhase = (phaseId: string) => {
    setProjects(prev => prev.map(p => 
      p.id === activeProjectId 
        ? { ...p, phases: (p.phases || []).map(ph => ph.id === phaseId ? { ...ph, status: 'accepted' as const } : ph) } 
        : p
    ));
  };

  const handleExportJSON = () => {
    if (!activeProject) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeProject, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${activeProject.name.toLowerCase().replace(/\s/g, '_')}_export.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    setShowExportMenu(false);
  };

  const handleExportMarkdown = () => {
    if (!activeProject) return;
    let md = `# Architecture Evolution Project: ${activeProject.name}\n\n`;
    md += `## Vision Cible\n${activeProject.targetVision}\n\n`;
    md += `## État Initial (Mermaid)\n\`\`\`mermaid\n${activeProject.currentArch}\n\`\`\`\n\n`;
    md += `## Roadmap d'Évolution (Multi-Agent Team)\n\n`;
    (activeProject.phases || []).forEach((p, i) => {
      md += `### Phase ${i+1}: ${p.name}\n`;
      md += `**Objectif**: ${p.objective}\n\n`;
      md += `**Status**: ${p.status.toUpperCase()}\n\n`;
      md += `**Réflexion des Agents**:\n`;
      (p.agentThoughts || []).forEach(t => md += `- **${t.agent}**: ${t.thought}\n`);
      md += `\n**Gap Analysis**:\n${p.gapAnalysis}\n\n`;
      md += `**Architecture (Mermaid)**:\n\`\`\`mermaid\n${p.mermaidDiagram}\n\`\`\`\n\n`;
      md += `**Migration Plan**:\n`;
      (p.migrationPlan || []).forEach(step => {
        md += `- **${step.title}** (${step.duration}): ${(step.tasks || []).join(', ')}\n`;
        md += `  *Rollback*: ${step.rollback}\n`;
      });
      md += `\n---\n\n`;
    });

    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${activeProject.name.toLowerCase().replace(/\s/g, '_')}_roadmap.md`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    setShowExportMenu(false);
  };

  const deleteProject = (id: string) => {
    if (confirm("Supprimer définitivement ce projet ?")) {
      setProjects(prev => prev.filter(p => p.id !== id));
      if (activeProjectId === id) setActiveProjectId(projects.find(p => p.id !== id)?.id || '');
    }
  };

  const createNewProject = () => {
    const id = crypto.randomUUID();
    const newProject: EvolutionProject = {
      id,
      name: "Nouvelle Vision Architecture",
      currentArch: "graph TB\n  App[Frontend] --> API[Backend API]",
      targetVision: "Vision cible (Phases 9-12)...",
      constraints: { budget: "$1000/mo", team: "2 devs", timeline: "6 months", priorities: ["Scale", "Safety"] },
      phases: [],
      createdAt: Date.now()
    };
    setProjects([newProject, ...projects]);
    setActiveProjectId(id);
    setView('config');
  };

  const canGenerateNext = !activeProject?.phases?.some(p => p.status === 'proposed');

  return (
    <div className="flex h-screen bg-[#09090b] text-[#fafafa] overflow-hidden">
      {/* Sidebar */}
      <nav className="w-16 md:w-20 border-r border-white/5 flex flex-col items-center py-8 gap-8 bg-[#0c0c0e] sticky top-0 h-screen z-50">
        <div onClick={() => setView('evolution')} className="w-10 h-10 md:w-12 md:h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white cursor-pointer shadow-xl hover:scale-105 active:scale-95 transition-all">
          <Layers className="w-6 h-6" />
        </div>
        <div className="flex flex-col gap-6 flex-1">
          <button onClick={() => setView('evolution')} className={`p-3 rounded-2xl transition-all ${view === 'evolution' ? 'bg-blue-600/10 text-blue-600' : 'text-zinc-500 hover:text-blue-500'}`} title="Evolution Timeline"><History className="w-6 h-6" /></button>
          <button onClick={() => setView('config')} className={`p-3 rounded-2xl transition-all ${view === 'config' ? 'bg-blue-600/10 text-blue-600' : 'text-zinc-500 hover:text-blue-500'}`} title="Architecture Configuration"><Settings className="w-6 h-6" /></button>
          <div className="h-px w-8 bg-white/5 mx-auto"></div>
          <button onClick={createNewProject} className="p-3 text-zinc-500 hover:text-green-500 transition-all" title="New Project"><Plus className="w-6 h-6" /></button>
        </div>
        <div className="mt-auto flex flex-col gap-4 text-center">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse mx-auto"></div>
          <span className="text-[7px] font-black uppercase text-zinc-700 tracking-[0.2em]">AES SYSTEM</span>
        </div>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 md:h-20 px-6 md:px-10 flex justify-between items-center border-b border-white/5 glass z-40">
          <div className="flex items-center gap-4 truncate">
            <h1 className="text-lg font-black tracking-tighter uppercase flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-blue-500" />
              <span className="bg-gradient-to-r from-white via-white to-zinc-600 bg-clip-text text-transparent hidden sm:inline">Arch Evolution Specialist</span>
            </h1>
            {activeProject && (
              <div className="flex items-center gap-2 px-3 py-1 bg-zinc-800/50 rounded-full border border-white/5 ml-2">
                <span className="text-[10px] font-black uppercase text-zinc-500 truncate max-w-[150px]">{activeProject.name}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3 relative">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center gap-2 px-5 py-2.5 bg-zinc-800/80 text-white rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-zinc-700 transition-all shadow-lg"
            >
              <Download className="w-3.5 h-3.5" />
              Export Dossier
            </button>
            
            {showExportMenu && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-[#18181b] border border-white/10 rounded-2xl p-2 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2">
                <button onClick={handleExportJSON} className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">
                  <FileJson className="w-4 h-4 text-blue-500" />
                  JSON Archive
                </button>
                <button onClick={handleExportMarkdown} className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">
                  <FileText className="w-4 h-4 text-green-500" />
                  Markdown Roadmap
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-10 custom-scrollbar relative">
          <div className="max-w-6xl mx-auto space-y-12">
            
            {view === 'config' && activeProject && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in slide-in-from-bottom-4">
                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Project Workspace Name</label>
                    <input 
                      className="w-full bg-[#18181b] border border-white/5 rounded-2xl p-4 focus:border-blue-500 outline-none transition-colors" 
                      value={activeProject.name} 
                      onChange={e => setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, name: e.target.value } : p))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600">Initial State (Mermaid Syntax)</label>
                    <textarea 
                      className="w-full h-64 bg-[#0c0c0e] border border-white/5 rounded-2xl p-5 font-mono text-[11px] focus:border-blue-500 outline-none resize-none custom-scrollbar" 
                      value={activeProject.currentArch} 
                      onChange={e => setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, currentArch: e.target.value } : p))}
                    />
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-zinc-600">The Target Vision (Grand Design)</label>
                    <textarea 
                      className="w-full h-40 bg-[#18181b] border border-white/5 rounded-2xl p-5 text-sm focus:border-blue-500 outline-none resize-none italic font-light leading-relaxed" 
                      placeholder="Describe your architecture phases 9-12 dream..."
                      value={activeProject.targetVision} 
                      onChange={e => setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, targetVision: e.target.value } : p))}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5">
                      <span className="block text-[8px] font-black uppercase text-zinc-600 mb-2">Budget</span>
                      <input className="bg-transparent border-none text-xs font-bold w-full outline-none text-blue-400" value={activeProject.constraints.budget} onChange={e => setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, constraints: { ...p.constraints, budget: e.target.value } } : p))} />
                    </div>
                    <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5">
                      <span className="block text-[8px] font-black uppercase text-zinc-600 mb-2">Dev Team</span>
                      <input className="bg-transparent border-none text-xs font-bold w-full outline-none text-purple-400" value={activeProject.constraints.team} onChange={e => setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, constraints: { ...p.constraints, team: e.target.value } } : p))} />
                    </div>
                    <div className="p-5 bg-zinc-900/40 rounded-3xl border border-white/5">
                      <span className="block text-[8px] font-black uppercase text-zinc-600 mb-2">Timeline</span>
                      <input className="bg-transparent border-none text-xs font-bold w-full outline-none text-yellow-400" value={activeProject.constraints.timeline} onChange={e => setProjects(prev => prev.map(p => p.id === activeProject.id ? { ...p, constraints: { ...p.constraints, timeline: e.target.value } } : p))} />
                    </div>
                  </div>

                  <button onClick={() => setView('evolution')} className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-blue-500/20 hover:brightness-110 active:scale-95 transition-all">
                    Update Team Context
                  </button>
                  
                  <button onClick={() => deleteProject(activeProject.id)} className="w-full py-4 text-red-500/40 hover:text-red-500 transition-colors text-[9px] font-black uppercase tracking-[0.3em]">
                    Destroy Timeline
                  </button>
                </div>
              </div>
            )}

            {view === 'evolution' && activeProject && (
              <div className="space-y-12 animate-in fade-in zoom-in-95 duration-700">
                <div className="flex flex-col lg:flex-row justify-between items-start gap-8">
                  <div className="space-y-4 max-w-xl">
                    <h2 className="text-6xl font-black tracking-tighter leading-none">Architecture Journey</h2>
                    <p className="text-zinc-500 text-lg font-light leading-relaxed">
                      L'agent AES analyse les gaps technologiques pour propulser votre système vers la vision cible de manière incrémentale.
                    </p>
                  </div>
                  
                  {canGenerateNext && (
                    <div className="w-full lg:w-auto min-w-[400px] bg-[#18181b] p-8 rounded-[40px] border border-white/5 space-y-4 shadow-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Cpu className="w-12 h-12" />
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-blue-500">
                        <MessageSquare className="w-4 h-4" /> Next Step Instructions
                      </div>
                      <textarea 
                        className="w-full h-32 bg-black/40 border border-white/5 rounded-3xl p-5 text-sm font-light focus:border-blue-500 outline-none resize-none placeholder:text-zinc-700 transition-all"
                        placeholder="Ex: Prioritize data migration, avoid Kubernetes for now, use serverless..."
                        value={feedback}
                        onChange={e => setFeedback(e.target.value)}
                      />
                      <button 
                        disabled={isGenerating}
                        onClick={handleGeneratePhase}
                        className="w-full flex items-center justify-center gap-3 py-5 bg-blue-600 text-white rounded-3xl font-black uppercase tracking-widest text-[11px] shadow-xl hover:brightness-110 active:scale-95 disabled:opacity-50 transition-all shadow-blue-500/20"
                      >
                        {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                        Generate Phase {(activeProject.phases || []).length + 1}
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-12 relative">
                  <div className="absolute left-14 top-24 bottom-0 w-[2px] bg-gradient-to-b from-blue-500/20 via-zinc-800/10 to-transparent hidden md:block"></div>
                  
                  {isGenerating && (
                    <div className="p-12 bg-[#18181b] border border-blue-600/40 rounded-[48px] animate-pulse flex flex-col items-center justify-center gap-8 text-center shadow-2xl shadow-blue-500/10">
                      <div className="relative">
                        <div className="w-20 h-20 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
                        <Activity className="absolute inset-0 m-auto w-8 h-8 text-blue-400" />
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-2xl font-black tracking-tighter uppercase">{generationSteps[genStep]}</h4>
                        <div className="flex flex-wrap justify-center gap-3">
                          {['Gap Analysis', 'Pattern Matching', 'Risk Scoring', 'Cost Estimation', 'Rollback Validation'].map((tag, i) => (
                            <span key={tag} className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full border transition-colors ${i <= genStep ? 'bg-blue-500/20 text-blue-400 border-blue-500/40' : 'bg-zinc-800/20 text-zinc-600 border-white/5'}`}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {[...(activeProject.phases || [])].reverse().map((phase, idx) => (
                    <div key={phase.id} className="relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-500">
                      <PhaseCard 
                        phase={phase} 
                        index={(activeProject.phases || []).length - 1 - idx} 
                        isActive={activePhaseId === phase.id} 
                        onClick={() => setActivePhaseId(activePhaseId === phase.id ? null : phase.id)}
                        onRefine={(feedback) => handleRefinePhase(phase.id, feedback)}
                        onAccept={() => handleAcceptPhase(phase.id)}
                        isGenerating={isGenerating}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
