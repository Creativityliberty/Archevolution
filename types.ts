
export enum AgentRole {
  GAP_ANALYST = 'Gap Analyst',
  ARCH_PROPOSER = 'Architecture Proposer',
  RISK_ASSESSOR = 'Risk Assessor',
  COST_ESTIMATOR = 'Cost Estimator',
  DOC_WRITER = 'Documentation Writer'
}

export interface AgentThought {
  agent: string;
  thought: string;
  timestamp: number;
}

export interface MigrationStep {
  title: string;
  duration: string;
  tasks: string[];
  files: string[];
  validation: string;
  rollback: string;
}

export interface Risk {
  title: string;
  probability: 'Low' | 'Medium' | 'High';
  impact: 'Low' | 'Medium' | 'High';
  mitigation: string;
  rollback: string;
}

export interface EvolutionPhase {
  id: string;
  name: string;
  objective: string;
  gapAnalysis: string;
  mermaidDiagram: string;
  blastRadius: 'Low' | 'Medium' | 'High' | 'Critical';
  agentThoughts: AgentThought[]; // New: Log de réflexion multi-agents
  components: { name: string; responsibilities: string }[];
  migrationPlan: MigrationStep[];
  risks: Risk[];
  costs: {
    infraBefore: string;
    infraAfter: string;
    devEffort: string;
    roi: string;
  };
  benefits: string[];
  status: 'draft' | 'proposed' | 'accepted' | 'completed';
  timestamp: number;
}

export interface EvolutionProject {
  id: string;
  name: string;
  currentArch: string;
  targetVision: string;
  constraints: {
    budget: string;
    team: string;
    timeline: string;
    priorities: string[];
  };
  phases: EvolutionPhase[];
  createdAt: number;
}
