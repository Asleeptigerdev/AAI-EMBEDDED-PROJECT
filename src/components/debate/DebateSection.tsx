import { CritiqueEntry, DefenseEntry, AGENTS, getAgent, DebatePhase } from '@/types/debate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MessageSquare, Shield, Loader2, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DebateSectionProps {
  critiques: CritiqueEntry[];
  defenses: DefenseEntry[];
  currentPhase: DebatePhase;
}

const agentBorderClass = (agentId: string) => {
  const agent = getAgent(agentId as any);
  switch (agent.color) {
    case 'blue':    return 'border-chart-1 bg-chart-1/5';
    case 'purple':  return 'border-chart-4 bg-chart-4/5';
    case 'emerald': return 'border-chart-3 bg-chart-3/5';
    default:        return 'border-muted';
  }
};

const agentAccentClass = (agentId: string) => {
  const agent = getAgent(agentId as any);
  switch (agent.color) {
    case 'blue':    return 'text-chart-1';
    case 'purple':  return 'text-chart-4';
    case 'emerald': return 'text-chart-3';
    default:        return 'text-primary';
  }
};

const agentBadgeCls = (agentId: string) => {
  const agent = getAgent(agentId as any);
  switch (agent.color) {
    case 'blue':    return 'bg-chart-1/15 text-chart-1 border-chart-1/25';
    case 'purple':  return 'bg-chart-4/15 text-chart-4 border-chart-4/25';
    case 'emerald': return 'bg-chart-3/15 text-chart-3 border-chart-3/25';
    default:        return '';
  }
};

const phaseOrder = ['critique', 'defense', 'judge-evaluation', 'complete'];
const isAtOrPast = (current: string, target: string) =>
  phaseOrder.indexOf(current) >= phaseOrder.indexOf(target);

export const DebateSection = ({ critiques, defenses, currentPhase }: DebateSectionProps) => {
  const hasContent = critiques.length > 0 || defenses.length > 0;

  const activePhases = ['critique', 'defense', 'judge-evaluation'];
  const isDebating   = activePhases.includes(currentPhase);

  if (!hasContent) {
    return (
      <Card className="bg-card/50 border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-muted-foreground">
            <MessageSquare className="w-5 h-5" />
            Debate Arena
            {isDebating && <Loader2 className="w-4 h-4 animate-spin ml-1 text-primary" />}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            {isDebating
              ? 'Agents are debating… content will appear shortly.'
              : 'The debate will begin after all agents provide their initial responses.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="flex items-center gap-2 text-card-foreground">
          <MessageSquare className="w-5 h-5 text-primary" />
          Debate Transcript
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Full structured debate — every critique, defense, and final statement visible
        </p>
      </CardHeader>

      <CardContent className="pt-6 space-y-8">
        {/* ── Per-Agent Blocks ── */}
        {AGENTS.map((agent, idx) => {
          const agentCritiques = critiques.filter(c => c.fromAgent === agent.id);
          const agentDefense  = defenses.find(d => d.agentId === agent.id);

          const inCritique = currentPhase === 'critique';
          const inDefense  = currentPhase === 'defense';

          return (
            <div key={agent.id}>
              {idx > 0 && <Separator className="mb-8" />}

              {/* Agent Header */}
              <div className={cn(
                'rounded-xl border-2 p-5 space-y-5',
                agentBorderClass(agent.id)
              )}>
                <div className="flex items-center gap-3">
                  <span className={cn('text-base font-extrabold', agentAccentClass(agent.id))}>
                    {agent.name}
                  </span>
                  <Badge variant="outline" className={cn('text-[10px]', agentBadgeCls(agent.id))}>
                    {agent.style}
                  </Badge>
                </div>

                {/* ── Critiques ── */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-destructive" />
                    <span className="text-xs font-bold uppercase tracking-widest text-destructive">
                      Critiques
                    </span>
                    {inCritique && agentCritiques.length === 0 && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                    )}
                  </div>

                  {agentCritiques.length > 0 ? (
                    <div className="space-y-2 pl-3">
                      {agentCritiques.map((c, i) => {
                        const target = getAgent(c.targetAgent as any);
                        return (
                          <div key={i} className="bg-destructive/5 border border-destructive/15 rounded-lg p-3">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <span className="text-[11px] font-bold text-destructive/80 uppercase tracking-wider">
                                Critique of
                              </span>
                              <ChevronRight className="w-3 h-3 text-muted-foreground" />
                              <span className={cn('text-[11px] font-bold', agentAccentClass(c.targetAgent))}>
                                {target.name}
                              </span>
                            </div>
                            <p className="text-sm text-card-foreground leading-relaxed whitespace-pre-wrap">
                              {c.critique}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground pl-3 italic">
                      {isAtOrPast(currentPhase, 'defense') ? 'No critiques recorded.' : 'Generating critiques…'}
                    </p>
                  )}
                </div>

                {/* ── Defense ── */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" />
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">
                      Defense
                    </span>
                    {inDefense && !agentDefense && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                    )}
                  </div>

                  {agentDefense ? (
                    <div className="bg-primary/5 border border-primary/15 rounded-lg p-3 pl-3">
                      <p className="text-sm text-card-foreground leading-relaxed whitespace-pre-wrap">
                        {agentDefense.defense}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground pl-3 italic">
                      {isAtOrPast(currentPhase, 'judge-evaluation') ? 'No defense recorded.' : 'Awaiting defense…'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};
