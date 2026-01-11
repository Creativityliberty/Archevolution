
import { GoogleGenAI, Type } from "@google/genai";
import { EvolutionProject, EvolutionPhase } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    objective: { type: Type.STRING },
    agentThoughts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          agent: { type: Type.STRING },
          thought: { type: Type.STRING },
          timestamp: { type: Type.NUMBER }
        }
      },
      description: "Log de la discussion entre les 5 agents experts pendant la conception."
    },
    gapAnalysis: { type: Type.STRING },
    mermaidDiagram: { type: Type.STRING },
    blastRadius: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Critical'] },
    components: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          responsibilities: { type: Type.STRING }
        }
      }
    },
    migrationPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          duration: { type: Type.STRING },
          tasks: { type: Type.ARRAY, items: { type: Type.STRING } },
          validation: { type: Type.STRING },
          rollback: { type: Type.STRING }
        }
      }
    },
    risks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          probability: { type: Type.STRING },
          impact: { type: Type.STRING },
          mitigation: { type: Type.STRING },
          rollback: { type: Type.STRING }
        }
      }
    },
    costs: {
      type: Type.OBJECT,
      properties: {
        infraBefore: { type: Type.STRING },
        infraAfter: { type: Type.STRING },
        devEffort: { type: Type.STRING },
        roi: { type: Type.STRING }
      }
    },
    benefits: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["name", "objective", "agentThoughts", "gapAnalysis", "mermaidDiagram", "blastRadius", "components", "migrationPlan", "risks", "costs", "benefits"]
};

export const generateNextEvolutionPhase = async (
  project: EvolutionProject, 
  feedback?: string
): Promise<EvolutionPhase> => {
  const model = "gemini-3-pro-preview";
  
  const systemInstruction = `
    Tu es le Système AES (Architecture Evolution Specialist) - Une équipe de 5 Agents Experts.
    Ta mission est de proposer la PROCHAINE phase logique vers la vision cible : ${project.targetVision}.

    Architecture Actuelle : ${project.currentArch}
    Historique : ${project.phases.map(p => p.name).join(' -> ')}

    Instructions de l'utilisateur : "${feedback || 'Continuer la roadmap standard'}"
    
    Réponds EXCLUSIVEMENT en JSON.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: "Génère la phase suivante.",
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA as any,
    }
  });

  const rawJson = JSON.parse(response.text);
  
  return {
    ...rawJson,
    id: crypto.randomUUID(),
    status: 'proposed',
    timestamp: Date.now()
  };
};

export const refineExistingPhase = async (
  project: EvolutionProject, 
  phaseToRefine: EvolutionPhase,
  refinementFeedback: string
): Promise<EvolutionPhase> => {
  const model = "gemini-3-pro-preview";
  
  const systemInstruction = `
    Tu es le Système AES. L'utilisateur souhaite RAFFINER une phase que tu viens de proposer.
    Ne crée pas une nouvelle phase, AJUSTE la phase actuelle en fonction du feedback.

    Phase Actuelle à raffiner : ${JSON.stringify(phaseToRefine)}
    Feedback de raffinement : "${refinementFeedback}"

    Maintiens la cohérence avec le projet global : ${project.name}
    Vision cible : ${project.targetVision}
    
    Réponds EXCLUSIVEMENT en JSON avec le même schéma.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: "Ajuste et raffine la proposition actuelle.",
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA as any,
    }
  });

  const rawJson = JSON.parse(response.text);
  
  return {
    ...rawJson,
    id: phaseToRefine.id, // Garder le même ID
    status: 'proposed',
    timestamp: Date.now()
  };
};
