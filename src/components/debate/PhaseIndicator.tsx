import { DebatePhase } from '@/types/debate';
import { cn } from '@/lib/utils';
import { Check, Circle, Loader2 } from 'lucide-react';

interface PhaseIndicatorProps {
  currentPhase: DebatePhase;
}

const PHASES: { phase: DebatePhase; label: string; number: number }[] = [
  { phase: 'prompt-intake',         label: 'Prompt Intake',       number: 0 },
  { phase: 'independent-analysis',  label: 'Analysis',            number: 1 },
  { phase: 'critique',              label: 'Critique',            number: 2 },
  { phase: 'defense',               label: 'Defense',             number: 3 },
  { phase: 'judge-evaluation',      label: 'Judge Evaluation',    number: 4 },
  { phase: 'complete',              label: 'Complete',            number: 5 },
];

const getPhaseNumber = (phase: DebatePhase): number => {
  const found = PHASES.find(p => p.phase === phase);
  return found ? found.number : -1;
};

export const PhaseIndicator = ({ currentPhase }: PhaseIndicatorProps) => {
  const currentNumber = getPhaseNumber(currentPhase);

  return (
    <div className="w-full py-6">
      <div className="flex items-center justify-between">
        {PHASES.map((p, index) => {
          const isComplete = currentNumber > p.number;
          const isCurrent = currentNumber === p.number;
          const isPending = currentNumber < p.number;

          return (
            <div key={p.phase} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                    (isComplete || (isCurrent && p.phase === 'complete')) && 'bg-primary border-primary',
                    (isCurrent && p.phase !== 'complete') && 'border-primary bg-primary/10 animate-pulse',
                    isPending && 'border-muted bg-muted/20'
                  )}
                >
                  {isComplete || (isCurrent && p.phase === 'complete') ? (
                    <Check className="w-5 h-5 text-primary-foreground" />
                  ) : isCurrent ? (
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  ) : (
                    <Circle className="w-3 h-3 text-muted-foreground" />
                  )}
                </div>
                <span
                  className={cn(
                    'mt-2 text-xs font-medium text-center max-w-[80px]',
                    isComplete && 'text-primary',
                    isCurrent && 'text-primary font-semibold',
                    isPending && 'text-muted-foreground'
                  )}
                >
                  {p.label}
                </span>
              </div>
              {index < PHASES.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-0.5 mx-2 transition-all duration-300',
                    currentNumber > p.number ? 'bg-primary' : 'bg-muted'
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
