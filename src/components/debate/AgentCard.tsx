import { AgentConfig } from '@/types/debate';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Bot, Brain, Lightbulb } from 'lucide-react';

interface AgentCardProps {
  agent: AgentConfig;
  modelName?: string;
  content?: string;
  isLoading?: boolean;
  variant?: 'response' | 'critique' | 'defense';
}

const getAgentIcon = (id: string) => {
  switch (id) {
    case 'agent-a': return <Bot className="w-5 h-5" />;
    case 'agent-b': return <Brain className="w-5 h-5" />;
    case 'agent-c': return <Lightbulb className="w-5 h-5" />;
    default: return <Bot className="w-5 h-5" />;
  }
};

type ColorKey = 'blue' | 'purple' | 'emerald';

const AGENT_STYLE: Record<ColorKey, {
  border: string;
  badge: string;
  icon: string;
  glow: string;
  loadingGlow: string;
}> = {
  blue: {
    border: 'border-l-4 border-l-chart-1',
    badge: 'bg-chart-1/15 text-chart-1 border-chart-1/25',
    icon: 'bg-chart-1/15 text-chart-1',
    glow: 'card-glow-cyan',
    loadingGlow: 'shadow-[0_0_16px_hsl(196_100%_50%/0.25)]',
  },
  purple: {
    border: 'border-l-4 border-l-[hsl(var(--chart-2))]',
    badge: 'bg-[hsl(var(--chart-2)/0.15)] text-[hsl(var(--chart-2))] border-[hsl(var(--chart-2)/0.25)]',
    icon: 'bg-[hsl(var(--chart-2)/0.15)] text-[hsl(var(--chart-2))]',
    glow: 'card-glow-violet',
    loadingGlow: 'shadow-[0_0_16px_hsl(262_80%_65%/0.25)]',
  },
  emerald: {
    border: 'border-l-4 border-l-chart-3',
    badge: 'bg-chart-3/15 text-chart-3 border-chart-3/25',
    icon: 'bg-chart-3/15 text-chart-3',
    glow: 'card-glow-emerald',
    loadingGlow: 'shadow-[0_0_16px_hsl(158_64%_55%/0.25)]',
  },
};

const VARIANT_LABELS: Record<string, string> = {
  response: 'Initial Response',
  critique: 'Critique',
  defense: 'Defense',
};

export const AgentCard = ({ agent, modelName, content, isLoading, variant = 'response' }: AgentCardProps) => {
  const styles = AGENT_STYLE[agent.color];

  return (
    <Card
      className={cn(
        'bg-card transition-all duration-300',
        styles.border,
        styles.glow,
        isLoading && [styles.loadingGlow, 'glow-pulse']
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className={cn('p-2 rounded-lg shrink-0', styles.icon)}>
              {getAgentIcon(agent.id)}
            </div>
            <div>
              <h3 className="font-bold text-card-foreground text-sm">{agent.name}</h3>
              <p className="text-[11px] text-muted-foreground">{agent.style}</p>
              {modelName && (
                <p className="text-[10px] text-muted-foreground/70 font-mono mt-0.5">{modelName}</p>
              )}
            </div>
          </div>
          <Badge variant="secondary" className={cn('text-[10px] shrink-0 mt-0.5', styles.badge)}>
            {VARIANT_LABELS[variant]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2.5">
            <div className="h-3.5 shimmer rounded-md w-full" />
            <div className="h-3.5 shimmer rounded-md w-4/5" />
            <div className="h-3.5 shimmer rounded-md w-11/12" />
            <div className="h-3.5 shimmer rounded-md w-2/3" />
            <div className="h-3.5 shimmer rounded-md w-3/4" />
          </div>
        ) : content ? (
          <div className="prose prose-sm max-w-none text-card-foreground">
            <p className="whitespace-pre-wrap text-sm leading-relaxed">{content}</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">Awaiting response...</p>
        )}
      </CardContent>
    </Card>
  );
};
