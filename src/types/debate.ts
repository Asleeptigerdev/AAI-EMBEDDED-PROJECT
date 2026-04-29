// CouncilGPT Type Definitions

export type AgentId = 'agent-a' | 'agent-b' | 'agent-c';
export type JudgeId = 'judge';

export interface AgentConfig {
  id: AgentId;
  name: string;
  style: string;
  description: string;
  color: 'blue' | 'purple' | 'emerald';
}

export interface AgentResponse {
  agentId: AgentId;
  analysis: string;
  answer: string;
  timestamp: Date;
}

export interface CritiqueEntry {
  fromAgent: AgentId;
  targetAgent: AgentId;
  critique: string;
}

export interface DefenseEntry {
  agentId: AgentId;
  defense: string;
}

export interface JudgeScore {
  correctness: number; // out of 30
  depth: number; // out of 25
  reasoning: number; // out of 25
  originality: number; // out of 10
  clarity: number; // out of 10
  total: number; // out of 100
}

export interface JudgeEvaluation {
  agentId: AgentId;
  score: JudgeScore;
  justification: string;
}

export interface JudgeVerdict {
  evaluations: JudgeEvaluation[];
  ranking: AgentId[];
  winner: AgentId;
  summary: string;
}

export type DebatePhase = 
  | 'idle'
  | 'prompt-intake'
  | 'independent-analysis'
  | 'critique'
  | 'defense'
  | 'judge-evaluation'
  | 'complete';

export interface DebateState {
  phase: DebatePhase;
  prompt: string;
  responses: AgentResponse[];
  critiques: CritiqueEntry[];
  defenses: DefenseEntry[];
  verdict: JudgeVerdict | null;
}

// Agent configurations
export const AGENTS: AgentConfig[] = [
  {
    id: 'agent-a',
    name: 'Analyst',
    style: 'GPT-Style',
    description: 'Structured, logical, step-by-step reasoning optimized for clarity',
    color: 'blue',
  },
  {
    id: 'agent-b',
    name: 'Reasoner',
    style: 'Claude-Style',
    description: 'Philosophical, nuanced, with ethical and conceptual depth',
    color: 'purple',
  },
  {
    id: 'agent-c',
    name: 'Synthesizer',
    style: 'Gemini-Style',
    description: 'Broad perspective, real-world grounding, example-driven',
    color: 'emerald',
  },
];

export const getAgent = (id: AgentId): AgentConfig => {
  return AGENTS.find(a => a.id === id)!;
};
