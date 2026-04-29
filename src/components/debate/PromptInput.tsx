import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Send, Zap, HelpCircle } from 'lucide-react';

interface PromptInputProps {
  onSubmit: (prompt: string) => void;
  isDisabled?: boolean;
}

const EXAMPLE_PROMPTS = [
  "What are the ethical implications of artificial general intelligence?",
  "Is it better to optimize for short-term gains or long-term sustainability in business?",
  "Should programming be taught in elementary schools?",
  "What makes a truly great leader?",
];

export const PromptInput = ({ onSubmit, isDisabled }: PromptInputProps) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = () => {
    const trimmed = prompt.trim();
    if (!trimmed || isDisabled) return;
    onSubmit(trimmed);
    // Parent unmounts this on phase change — no need to clear
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <Card className="bg-card border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-card-foreground">
          <HelpCircle className="w-5 h-5 text-primary" />
          Enter Your Question
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Ask a complex question... (Press Enter to start, Shift+Enter for new line)"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[120px] resize-none bg-background text-foreground placeholder:text-muted-foreground"
          disabled={isDisabled}
        />

        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-muted-foreground mr-2 self-center">Try:</span>
          {EXAMPLE_PROMPTS.map((example, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              className="text-xs h-auto py-1 px-2 hover:bg-primary/10 hover:text-primary"
              onClick={() => setPrompt(example)}
              disabled={isDisabled}
            >
              {example.substring(0, 40)}...
            </Button>
          ))}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={!prompt.trim() || isDisabled}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          size="lg"
        >
          <Zap className="w-4 h-4 mr-2" />
          Start Debate
          <Send className="w-4 h-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
};
