import { JudgeVerdict, getAgent } from '@/types/debate';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Scale, Trophy, Award, Medal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface JudgePanelProps {
  verdict: JudgeVerdict | null;
  isLoading?: boolean;
}

const SCORE_CRITERIA = [
  { key: 'correctness', label: 'Correctness', max: 30, fillClass: 'score-fill-cyan' },
  { key: 'depth',       label: 'Depth',       max: 25, fillClass: 'score-fill-violet' },
  { key: 'reasoning',   label: 'Reasoning',   max: 25, fillClass: 'score-fill-emerald' },
  { key: 'originality', label: 'Originality', max: 10, fillClass: 'score-fill-cyan' },
  { key: 'clarity',     label: 'Clarity',     max: 10, fillClass: 'score-fill-violet' },
] as const;

const RANK_STYLES = [
  { icon: <Trophy className="w-5 h-5" style={{ color: 'hsl(38 100% 65%)' }} />, label: '1st', badgeCls: 'bg-primary text-primary-foreground' },
  { icon: <Award   className="w-5 h-5 text-muted-foreground" />,                label: '2nd', badgeCls: 'bg-muted text-muted-foreground' },
  { icon: <Medal   className="w-5 h-5 text-muted-foreground" />,                label: '3rd', badgeCls: 'bg-muted/60 text-muted-foreground' },
];

export const JudgePanel = ({ verdict, isLoading }: JudgePanelProps) => {
  if (isLoading) {
    return (
      <Card className="bg-card border-2 border-primary/25">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-card-foreground">
            <Scale className="w-6 h-6 text-primary" />
            Judge Evaluation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-16 gap-5">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
              <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-foreground font-semibold text-sm">Evaluating debate...</p>
              <p className="text-muted-foreground text-xs mt-1">The Judge is reading every argument with zero mercy</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!verdict) {
    return (
      <Card className="bg-card/50 border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-muted-foreground">
            <Scale className="w-6 h-6" />
            Judge Evaluation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            The judge will evaluate once the debate concludes.
          </p>
        </CardContent>
      </Card>
    );
  }

  const winner = getAgent(verdict.winner);

  return (
    <Card className="bg-card border-2 border-primary/30">
      <CardHeader className="border-b border-border pb-4">
        <CardTitle className="flex items-center gap-2 text-card-foreground">
          <Scale className="w-6 h-6 text-primary" />
          Judge Verdict
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-6 space-y-8">
        {/* ── Winner Banner ── */}
        <div className="winner-banner rounded-xl p-6 text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <Trophy className="w-9 h-9" style={{ color: 'hsl(38 100% 65%)' }} />
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-semibold mb-0.5">
                Winner (Evaluation Only)
              </p>
              <p className="text-2xl font-extrabold gradient-text">{winner.name}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">{verdict.summary}</p>
          <p className="text-[11px] text-muted-foreground/60 italic">
            The debate is yours to judge — this score reflects the Judge AI's merit-based evaluation only.
          </p>
        </div>

        {/* ── Per-Agent Rankings ── */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Final Rankings</h4>
          {verdict.ranking.map((agentId, index) => {
            const agent = getAgent(agentId);
            const evaluation = verdict.evaluations.find(e => e.agentId === agentId)!;
            const rankStyle = RANK_STYLES[index] ?? RANK_STYLES[2];

            return (
              <div key={agentId} className="space-y-3 bg-card/60 rounded-xl p-4 border border-border">
                {/* Agent header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {rankStyle.icon}
                    <div>
                      <span className="font-bold text-card-foreground">{agent.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">({agent.style})</span>
                    </div>
                  </div>
                  <Badge className={cn('text-sm font-bold px-3 py-1', rankStyle.badgeCls)}>
                    {evaluation.score.total}/100
                  </Badge>
                </div>

                {/* Score bars */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                  {SCORE_CRITERIA.map(({ key, label, max, fillClass }) => {
                    const raw = evaluation.score[key] as number;
                    const pct = Math.round((raw / max) * 100);
                    return (
                      <div key={key} className="space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-muted-foreground font-medium">{label}</span>
                          <span className="text-[10px] text-card-foreground font-bold">{raw}/{max}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-muted/40 overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all duration-700', fillClass)}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Justification */}
                <div className="border-t border-border/60 pt-3 space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">
                    Judge's Justification
                  </span>
                  <p className="text-sm text-card-foreground leading-relaxed bg-muted/20 rounded-lg p-3">
                    {evaluation.justification}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
