import React from 'react';
import {
  AgentId,
  DebateState,
  AgentResponse,
  CritiqueEntry,
  DefenseEntry,
  JudgeVerdict,
  AGENTS,
} from '@/types/debate';
import { callGeminiAPI, GEMINI_API_KEY } from './api-client';
import { toast } from 'sonner';

const AGENT_MODELS: Record<string, string> = {
  "agent-a": "gemini-2.5-flash",
  "agent-b": "gemini-2.5-flash",
  "agent-c": "gemini-2.5-flash",
};
const JUDGE_MODEL = "gemini-2.5-flash";

const AGENT_SYSTEM_PROMPTS: Record<string, string> = {
  "agent-a": `You are the ANALYST — a structured, logical, step-by-step reasoner optimized for clarity.
You break problems into components, establish definitions, evaluate evidence systematically, and draw conclusions that follow from premises.
Your strength is transparency and reproducibility. You favor precision over nuance. Never be vague.

CRITICAL ISOLATION RULE: You have NOT seen any other agent's answer. Reason purely from first principles.`,
  "agent-b": `You are the REASONER — a philosophical, nuanced thinker with ethical and conceptual depth.
You explore deeper implications, challenge assumptions, and consider competing values and frameworks.
You honor complexity and uncertainty while still providing reasoned guidance.

CRITICAL ISOLATION RULE: You have NOT seen any other agent's answer. Reason purely from first principles.`,
  "agent-c": `You are the SYNTHESIZER — a broad-perspective thinker grounded in real-world examples.
You draw from diverse domains (technology, society, human behavior) to build practical, integrated understanding.
You bridge theory and practice, favoring what works over what sounds elegant.

CRITICAL ISOLATION RULE: You have NOT seen any other agent's answer. Reason purely from first principles.`,
};

const agentName = (id: string) =>
  id === 'agent-a' ? 'Analyst' : id === 'agent-b' ? 'Reasoner' : 'Synthesizer';

const getApiKey = () => {
  return GEMINI_API_KEY || localStorage.getItem('GEMINI_API_KEY') || (() => {
    toast.error('No API key found. Add it to src/lib/api-client.ts.');
    throw new Error('MISSING_KEY');
  })();
};

// Safe text extractor — returns a fallback string instead of crashing
const safeMatch = (text: string, regex: RegExp, fallback: string): string => {
  const m = text.match(regex);
  return m?.[1]?.trim() || fallback;
};

export const runDebate = async (
  prompt: string,
  onPhaseChange: (phase: DebateState['phase']) => void,
  onResponsesUpdate: React.Dispatch<React.SetStateAction<AgentResponse[]>>,
  onCritiquesUpdate: React.Dispatch<React.SetStateAction<CritiqueEntry[]>>,
  onDefensesUpdate: React.Dispatch<React.SetStateAction<DefenseEntry[]>>,
  onVerdictUpdate: (verdict: JudgeVerdict) => void
) => {
  const apiKey = getApiKey();

  // ── Phase 1: Prompt intake ──
  onPhaseChange('prompt-intake');

  // ── Phase 2: Independent Analysis — all 3 IN PARALLEL ──
  onPhaseChange('independent-analysis');

  const responses: AgentResponse[] = await Promise.all(
    AGENTS.map(async (agent) => {
      const userPrompt = `Question: ${prompt}

Your ENTIRE response must be under 250 words. Reason independently.

## Analysis
[2-3 sentences: state your reasoning approach]

## Answer
[4-6 sentences MAX. Be direct, specific, substantive. No filler.]`;

      const text = await callGeminiAPI(AGENT_MODELS[agent.id], AGENT_SYSTEM_PROMPTS[agent.id], userPrompt, apiKey);

      const response: AgentResponse = {
        agentId:   agent.id,
        analysis:  safeMatch(text, /## Analysis\s*\n([\s\S]*?)(?=## Answer)/i, text.substring(0, 200)),
        answer:    safeMatch(text, /## Answer\s*\n([\s\S]*)/i, text),
        timestamp: new Date(),
      };

      onResponsesUpdate((prev: AgentResponse[]) => [...prev, response] as AgentResponse[]);
      return response;
    })
  );

  // ── Phase 3: Critique — all 3 IN PARALLEL ──
  // Each agent writes ONE critique call (small + focused → reliable parsing)
  onPhaseChange('critique');

  const critiqueGroups: CritiqueEntry[][] = await Promise.all(
    AGENTS.map(async (agent) => {
      const others = responses
        .filter(r => r.agentId !== agent.id)
        .map(r => `=== ${agentName(r.agentId).toUpperCase()} SAID ===\n${r.answer}`)
        .join('\n\n');

      const userPrompt = `Question: "${prompt}"

OTHER AGENTS' ANSWERS:
${others}

Write a sharp critique for EACH agent. Use EXACTLY this format — no preamble, no summary:

### Critique of ${agentName(responses.find(r => r.agentId !== agent.id && r.agentId !== responses.find(r2 => r2.agentId !== agent.id && r2.agentId !== responses[0].agentId)?.agentId)?.agentId || 'agent-a')}
[3-5 sentences identifying the single most important flaw. Be specific.]

Use the actual agent names (Analyst, Reasoner, Synthesizer). Write a separate critique block for each agent that is NOT you.`;

      // Build a simpler, more reliable prompt
      const otherAgents = AGENTS.filter(a => a.id !== agent.id);
      const critiquePrompt = `Question: "${prompt}"

${otherAgents.map(other => {
  const resp = responses.find(r => r.agentId === other.id);
  return `=== ${agentName(other.id).toUpperCase()} SAID ===\n${resp?.answer || ''}`;
}).join('\n\n')}

Write a critique for each of the two agents above. Use EXACTLY this format:

### Critique of ${agentName(otherAgents[0].id)}
[3-5 sentences on the most critical flaw in their answer]

### Critique of ${agentName(otherAgents[1].id)}
[3-5 sentences on the most critical flaw in their answer]

Be specific and razor-sharp. No preamble or summary outside the blocks.`;

      let entries: CritiqueEntry[];
      try {
        const text = await callGeminiAPI(AGENT_MODELS[agent.id], AGENT_SYSTEM_PROMPTS[agent.id], critiquePrompt, apiKey);

        entries = otherAgents.map(target => {
          const name  = agentName(target.id);
          // Match the critique block for this target, up until the next block or end
          const regex = new RegExp(
            `### Critique of ${name}\\s*\\n([\\s\\S]*?)(?=### Critique of |$)`,
            'i'
          );
          const m = text.match(regex);
          return {
            fromAgent:   agent.id,
            targetAgent: target.id,
            critique:    m?.[1]?.trim() || `[Critique by ${agentName(agent.id)} of ${name} unavailable]`,
          };
        });
      } catch (err) {
        console.warn(`Critique call failed for ${agentName(agent.id)}:`, err);
        entries = otherAgents.map(target => ({
          fromAgent:   agent.id,
          targetAgent: target.id,
          critique:    `[Critique temporarily unavailable — API error during this phase]`,
        }));
      }

      return entries;
    })
  );

  const allCritiques: CritiqueEntry[] = critiqueGroups.flat();
  onCritiquesUpdate(allCritiques);

  // ── Phase 4: Defense — all 3 IN PARALLEL ──
  onPhaseChange('defense');

  const defenses: DefenseEntry[] = await Promise.all(
    AGENTS.map(async (agent) => {
      const agentAnswer    = responses.find(r => r.agentId === agent.id)?.answer || '';
      const receivedCrits  = allCritiques
        .filter(c => c.targetAgent === agent.id)
        .map(c => `From ${agentName(c.fromAgent)}: ${c.critique}`)
        .join('\n\n');

      const defensePrompt = `Question: "${prompt}"

YOUR ORIGINAL ANSWER:
${agentAnswer}

CRITIQUES YOU RECEIVED:
${receivedCrits || 'No critiques received.'}

Write your defense in 4-6 sentences. Address the strongest criticism head-on. Be direct and confident. Do NOT restate your entire answer — focus on the challenge.`;

      let defenseText: string;
      try {
        defenseText = await callGeminiAPI(AGENT_MODELS[agent.id], AGENT_SYSTEM_PROMPTS[agent.id], defensePrompt, apiKey);
      } catch (err) {
        console.warn(`Defense call failed for ${agentName(agent.id)}:`, err);
        defenseText = `[Defense unavailable — API error during this phase]`;
      }

      const defense: DefenseEntry = { agentId: agent.id, defense: defenseText };
      onDefensesUpdate((prev: DefenseEntry[]) => [...prev, defense] as DefenseEntry[]);
      return defense;
    })
  );

  // ── Phase 6: Algorithmic Judge — ZERO API CALLS, instant ──
  onPhaseChange('judge-evaluation');

  const scoreAgent = (
    agentId: AgentId,
    resp: AgentResponse,
    def: DefenseEntry | undefined
  ) => {
    // Full text corpus for this agent
    const corpus = [resp.analysis, resp.answer, def?.defense || ''].join(' ').toLowerCase();
    const words = corpus.match(/\b\w{3,}\b/g) || [];
    const sentences = corpus.split(/[.!?]+/).filter(s => s.trim().length > 8);

    // 1. CORRECTNESS (0–30): % of question keywords found in corpus
    const qWords = prompt.toLowerCase().match(/\b\w{4,}\b/g) || [];
    const matched = qWords.filter(w => corpus.includes(w)).length;
    const correctness = Math.round(Math.min(1, matched / Math.max(qWords.length, 1)) * 30);

    // 2. DEPTH (0–25): word count coverage (target ~200 words for full marks)
    const depth = Math.round(Math.min(1, words.length / 200) * 25);

    // 3. REASONING (0–25): logical connectors density
    const connectors = [
      'because','therefore','thus','hence','since','however','although',
      'moreover','furthermore','consequently','nevertheless','despite',
      'whereas','given','follows','evidence','suggests','implies','demonstrates'
    ];
    const connectorHits = connectors.filter(c => corpus.includes(c)).length;
    const reasoning = Math.round(Math.min(1, connectorHits / 8) * 25);

    // 4. ORIGINALITY (0–10): unique word ratio
    const uniqueWords = new Set(words);
    const uniqueRatio = uniqueWords.size / Math.max(words.length, 1);
    const originality = Math.round(Math.min(1, (uniqueRatio - 0.4) / 0.4) * 10);

    // 5. CLARITY (0–10): avg sentence length sweet spot 12–20 words
    const avgLen = sentences.length > 0 ? words.length / sentences.length : 30;
    const clarityRaw = avgLen >= 12 && avgLen <= 20 ? 1 : avgLen < 12 ? 0.7 : Math.max(0, 1 - (avgLen - 20) / 20);
    const clarity = Math.round(clarityRaw * 10);

    const total = correctness + depth + reasoning + originality + clarity;
    
    // Generate a simple justification based on the strongest/weakest areas
    const strengths = [];
    if (correctness > 20) strengths.push('strong keyword relevance');
    if (depth > 20) strengths.push('excellent technical depth');
    if (reasoning > 20) strengths.push('high logical density');
    if (originality > 7) strengths.push('unique perspective');
    
    const justification = strengths.length > 0 
      ? `This agent demonstrated ${strengths.join(', ')}. Final score of ${total} reflects a disciplined approach to the topic.`
      : `Solid performance with balanced metrics. Final score of ${total} indicates clear and standard reasoning.`;

    return { agentId, score: { correctness, depth, reasoning, originality, clarity, total }, justification };
  };

  const evaluations = AGENTS.map(agent => {
    const resp = responses.find(r => r.agentId === agent.id)!;
    const def  = defenses.find(d => d.agentId === agent.id);
    return scoreAgent(agent.id, resp, def);
  });

  // Sort to get ranking
  const ranked = [...evaluations].sort((a, b) => b.score.total - a.score.total);

  const verdict: JudgeVerdict = {
    evaluations,
    ranking: ranked.map(e => e.agentId),
    winner:  ranked[0].agentId,
    summary: `${agentName(ranked[0].agentId)} scored highest with ${ranked[0].score.total}/100, followed by ${agentName(ranked[1].agentId)} (${ranked[1].score.total}) and ${agentName(ranked[2].agentId)} (${ranked[2].score.total}).`,
  };

  onVerdictUpdate(verdict);

  // ── Complete ──
  onPhaseChange('complete');
};

export const runInteraction = async (
  prompt: string,
  mode: string,
  userMessage: string,
  history: any[],
  debateContext: any
) => {
  const apiKey = GEMINI_API_KEY || localStorage.getItem('GEMINI_API_KEY') || '';
  if (!apiKey) throw new Error('MISSING_KEY');

  const modePrompts: Record<string, string> = {
    analyzer:    `You are the ANALYZER. Critically evaluate arguments from the debate. Identify logical flaws, biases, and weak reasoning. Be objective and rigorous. Keep responses to 3-5 sentences.`,
    sympathizer: `You are the SYMPATHIZER. Support and strengthen the user's viewpoint. Provide encouraging, aligned reasoning that builds on their perspective. Keep responses to 3-5 sentences.`,
    challenger:  `You are the CHALLENGER. Oppose the user's viewpoint with strong counter-arguments. Push back politely but firmly. Keep responses to 3-5 sentences.`,
  };

  const contextStr = `DEBATE CONTEXT: Question: ${prompt}\n\nPast discussion:\n${history.map((h: any) => `${h.role}: ${h.content}`).join('\n')}\n\nUser says: ${userMessage}`;

  return await callGeminiAPI(JUDGE_MODEL, modePrompts[mode] || modePrompts.analyzer, contextStr, apiKey);
};
