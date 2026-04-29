import { useState, useCallback } from 'react';
import { PhaseIndicator } from '@/components/debate/PhaseIndicator';
import { PromptInput } from '@/components/debate/PromptInput';
import { AgentCard } from '@/components/debate/AgentCard';
import { DebateSection } from '@/components/debate/DebateSection';
import { JudgePanel } from '@/components/debate/JudgePanel';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  DebateState,
  DebatePhase,
  AgentResponse,
  CritiqueEntry,
  DefenseEntry,
  JudgeVerdict,
  AGENTS,
  getAgent,
} from '@/types/debate';
import { runDebate } from '@/lib/debate-engine';
import { useDebateSession } from '@/hooks/useDebateSession';
import { RotateCcw, Cpu, Users, Scale, Zap, Brain, Lightbulb, Bot, History } from 'lucide-react';

const AGENT_MODELS: Record<string, string> = {
  'agent-a': 'Gemini 2.5 Flash',
  'agent-b': 'Gemini 2.5 Flash',
  'agent-c': 'Gemini 2.5 Flash',
};

const Index = () => {
  const {
    phase, setPhase,
    prompt, setPrompt,
    responses, setResponses,
    critiques, setCritiques,
    defenses, setDefenses,
    verdict, setVerdict,
    resetSession,
    isRestoredSession,
  } = useDebateSession();

  const [isRunning, setIsRunning] = useState(false);

  const handleStartDebate = useCallback(async (userPrompt: string) => {
    setPrompt(userPrompt);
    setIsRunning(true);
    setPhase('prompt-intake'); // exit idle instantly so the landing hero unmounts
    setResponses([]);
    setCritiques([]);
    setDefenses([]);
    setVerdict(null);

    try {
      await runDebate(
        userPrompt,
        setPhase,
        setResponses,
        setCritiques,
        setDefenses,
        setVerdict
      );
    } catch (e: any) {
      console.error("Debate engine threw an error:", e);
      // Always land on 'complete' — never go back to idle — so the user sees whatever was generated
      setPhase('complete');
    } finally {
      setIsRunning(false);
    }
  }, []);

  const handleReset = () => {
    resetSession();
    setIsRunning(false);
  };

  const getAgentResponse = (agentId: string) => {
    return responses.find(r => r.agentId === agentId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border glass sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, hsl(196 100% 50%), hsl(262 80% 65%))',
                  boxShadow: '0 0 16px hsl(196 100% 50% / 0.4)',
                }}>
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-foreground">DebateGPT</h1>
                <p className="text-[11px] text-muted-foreground font-medium tracking-wide uppercase">
                  Multi-Model Debate & Evaluation Engine
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2">
                <Badge variant="secondary" className="gap-1.5 text-xs font-medium bg-chart-1/15 text-chart-1 border-chart-1/25">
                  <Users className="w-3 h-3" /> 3 Agents
                </Badge>
                <Badge variant="secondary" className="gap-1.5 text-xs font-medium bg-accent/15 text-accent border-accent/25">
                  <Scale className="w-3 h-3" /> 1 Judge
                </Badge>
                <Badge variant="secondary" className="gap-1.5 text-xs font-medium bg-chart-3/15 text-chart-3 border-chart-3/25">
                  <Zap className="w-3 h-3" /> Live
                </Badge>
              </div>
              {phase !== 'idle' && (
                <Button variant="outline" size="sm" onClick={handleReset} className="text-xs">
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  New Debate
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Phase Indicator */}
        {phase !== 'idle' && (
          <div className="glass rounded-xl p-6 shadow-md">
            <PhaseIndicator currentPhase={phase} />
          </div>
        )}

        {/* ── IDLE: Landing Hero ── */}
        {phase === 'idle' && (
          <div className="max-w-4xl mx-auto space-y-12">
            {/* Hero */}
            <div className="hero-gradient rounded-2xl p-10 text-center space-y-6 border border-border/60">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-semibold tracking-widest uppercase mb-2">
                <Zap className="w-3.5 h-3.5" />
                Multi-Model AI Debate System
              </div>
              <h2 className="text-5xl font-extrabold leading-tight">
                <span className="gradient-text">Three AI Minds.</span>
                <br />
                <span className="text-foreground">One Question.</span>
              </h2>
              <p className="text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Submit a complex question and watch three AI agents with distinct reasoning styles independently
                analyze, debate, and defend their positions. A ruthless Judge scores each one. You decide who won.
              </p>

              {/* System flow pills */}
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {[
                  'Independent Analysis',
                  'Cross-Agent Critique',
                  'Defense Round',
                  'Judge Scoring',
                ].map((step, i) => (
                  <span
                    key={step}
                    className="px-3 py-1 rounded-full text-xs font-medium border border-border bg-card text-muted-foreground"
                  >
                    {`${i + 1}. ${step}`}
                  </span>
                ))}
              </div>
            </div>

            {/* Agent Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Analyst */}
              <div className="group relative bg-card rounded-xl p-5 border-l-4 border-l-chart-1 border border-border card-glow-cyan transition-all duration-300 cursor-default">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-chart-1/15 flex items-center justify-center text-chart-1">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-card-foreground text-sm">Analyst</h3>
                    <p className="text-[11px] text-muted-foreground">GPT-Style</p>
                  </div>
                  <Badge className="ml-auto text-[10px] bg-chart-1/15 text-chart-1 border-chart-1/25">
                    {AGENT_MODELS['agent-a']}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Structured, logical, step-by-step reasoning optimized for clarity and reproducibility.
                </p>
              </div>

              {/* Reasoner */}
              <div className="group relative bg-card rounded-xl p-5 border-l-4 border-l-[hsl(var(--chart-2))] border border-border card-glow-violet transition-all duration-300 cursor-default">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-[hsl(var(--chart-2)/0.15)] flex items-center justify-center text-[hsl(var(--chart-2))]">
                    <Brain className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-card-foreground text-sm">Reasoner</h3>
                    <p className="text-[11px] text-muted-foreground">Claude-Style</p>
                  </div>
                  <Badge className="ml-auto text-[10px] bg-[hsl(var(--chart-2)/0.15)] text-[hsl(var(--chart-2))] border-[hsl(var(--chart-2)/0.25)]">
                    {AGENT_MODELS['agent-b']}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Philosophical, nuanced thinking with ethical depth and conceptual rigor.
                </p>
              </div>

              {/* Synthesizer */}
              <div className="group relative bg-card rounded-xl p-5 border-l-4 border-l-chart-3 border border-border card-glow-emerald transition-all duration-300 cursor-default">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-chart-3/15 flex items-center justify-center text-chart-3">
                    <Lightbulb className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-card-foreground text-sm">Synthesizer</h3>
                    <p className="text-[11px] text-muted-foreground">Gemini-Style</p>
                  </div>
                  <Badge className="ml-auto text-[10px] bg-chart-3/15 text-chart-3 border-chart-3/25">
                    {AGENT_MODELS['agent-c']}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Broad-perspective, real-world grounded, example-driven integration.
                </p>
              </div>
            </div>

            {/* Judge info strip */}
            <div className="flex items-center gap-4 bg-card rounded-xl p-5 border border-border">
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center text-primary shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-semibold text-sm text-card-foreground">Judge AI</span>
                  <Badge className="text-[10px] bg-primary/10 text-primary border-primary/20">Gemini Flash</Badge>
                  <Badge variant="destructive" className="text-[10px]">No empathy</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Scores each agent out of 100 on Correctness (30) · Depth (25) · Reasoning (25) · Originality (10) · Clarity (10). Declares a winner for evaluation only.
                </p>
              </div>
            </div>

            <PromptInput onSubmit={handleStartDebate} isDisabled={isRunning} />
          </div>
        )}

        {/* ── Restored Session Banner ── */}
        {isRestoredSession && phase !== 'idle' && (
          <div className="flex items-center gap-3 bg-chart-3/10 border border-chart-3/25 rounded-xl px-4 py-3">
            <History className="w-4 h-4 text-chart-3 shrink-0" />
            <p className="text-xs text-chart-3 font-medium flex-1">
              Session restored from your last debate — your progress was automatically saved.
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              className="text-xs text-destructive hover:text-destructive h-7 px-2"
            >
              <RotateCcw className="w-3 h-3 mr-1" /> Start fresh
            </Button>
          </div>
        )}

        {/* ── ACTIVE: Active Prompt Banner ── */}
        {phase !== 'idle' && (
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <Zap className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground uppercase tracking-widest font-semibold mb-1">Active Question</p>
                <p className="text-foreground font-medium text-sm leading-relaxed">{prompt}</p>
              </div>
            </div>
          </div>
        )}

        {/* ── Agent Responses ── */}
        {phase !== 'idle' && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-bold text-foreground uppercase tracking-widest">
                Phase 2 — Independent Responses
              </h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {AGENTS.map((agent) => {
                const response = getAgentResponse(agent.id);
                const isLoading = isRunning && !response && phase === 'independent-analysis';
                return (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    modelName={AGENT_MODELS[agent.id]}
                    content={response ? `${response.analysis}\n\n${response.answer}` : undefined}
                    isLoading={isLoading}
                    variant="response"
                  />
                );
              })}
            </div>
          </section>
        )}

        {/* ── Debate Section ── */}
        {phase !== 'idle' && (
          <section className="space-y-4">
            <Separator />
            <DebateSection
              critiques={critiques}
              defenses={defenses}
              currentPhase={phase}
            />
          </section>
        )}

        {/* ── Judge Panel ── */}
        {(phase === 'judge-evaluation' || phase === 'complete') && (
          <section className="space-y-4">
            <Separator />
            <JudgePanel verdict={verdict} isLoading={phase === 'judge-evaluation' && !verdict} />
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, hsl(196 100% 50%), hsl(262 80% 65%))' }}>
                <Cpu className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-bold text-foreground">DebateGPT</span>
              <span className="text-xs text-muted-foreground">— Multi-Model Debate & Evaluation Engine</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>3 Models · 4 Phases · 1 Ruthless Judge</span>
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-mono text-[10px]">v1.0</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
