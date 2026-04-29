// CouncilGPT Prompt Templates

export const PROMPTS = {
  independentAnswer: (agentStyle: string, userPrompt: string) => `
You are an AI agent with the following reasoning style: ${agentStyle}

TASK: Analyze the following question independently. You must NOT reference or consider any other perspectives.

USER QUESTION:
${userPrompt}

INSTRUCTIONS:
1. First, provide a brief ANALYSIS (2-3 sentences) explaining your approach
2. Then, provide your FINAL ANSWER

FORMAT:
## Analysis
[Your analytical approach]

## Answer
[Your complete answer]
`,

  critique: (agentStyle: string, userPrompt: string, otherAnswers: string) => `
You are an AI agent with the following reasoning style: ${agentStyle}

CONTEXT: You previously answered a question. Now you must critique the other agents' answers.

ORIGINAL QUESTION:
${userPrompt}

OTHER AGENTS' ANSWERS:
${otherAnswers}

INSTRUCTIONS:
Provide a sharp, rigorous critique of each answer. Focus on:
- Logical flaws
- Missing perspectives
- Incorrect assumptions
- Weak reasoning

Be direct and analytical. Do not be diplomatic.

FORMAT:
## Critique
[Your critique of each answer, clearly labeled]
`,

  defense: (agentStyle: string, userPrompt: string, originalAnswer: string, critiques: string) => `
You are an AI agent with the following reasoning style: ${agentStyle}

CONTEXT: Your answer has been critiqued by other agents. You must defend your position.

ORIGINAL QUESTION:
${userPrompt}

YOUR ORIGINAL ANSWER:
${originalAnswer}

CRITIQUES AGAINST YOU:
${critiques}

INSTRUCTIONS:
Defend your original answer against the critiques. Address each criticism directly.
- Acknowledge valid points if appropriate
- Counter incorrect criticisms with evidence and reasoning
- Strengthen your original position

FORMAT:
## Defense
[Your defense, addressing each critique]
`,

  finalStatement: (agentStyle: string, userPrompt: string) => `
You are an AI agent with the following reasoning style: ${agentStyle}

CONTEXT: The debate is concluding. Provide your final statement to convince the HUMAN READER (not other AIs).

ORIGINAL QUESTION:
${userPrompt}

INSTRUCTIONS:
Give a concise, compelling final statement. This is your last chance to convince the reader.
- Summarize your strongest points
- Address the core question directly
- Be persuasive but honest

FORMAT:
## Final Statement
[Your concluding argument - 3-4 sentences maximum]
`,

  judgeEvaluation: (userPrompt: string, fullDebate: string) => `
You are the JUDGE AI. You are neutral, ruthless, and focused purely on evaluation.

You have NO empathy. You evaluate based on MERIT ONLY.

ORIGINAL QUESTION:
${userPrompt}

FULL DEBATE TRANSCRIPT:
${fullDebate}

SCORING CRITERIA (Total: 100 points):
- Correctness (30 points): Is the answer factually accurate?
- Depth (25 points): Does it explore the topic thoroughly?
- Reasoning Quality (25 points): Is the logic sound and well-structured?
- Originality (10 points): Does it offer unique insights?
- Clarity (10 points): Is it well-communicated?

INSTRUCTIONS:
1. Score EACH agent on ALL criteria
2. Provide a JUSTIFICATION for each agent's score
3. Declare the WINNER based purely on scores
4. Do NOT show mercy. Be ruthlessly objective.

FORMAT:
## Agent A Evaluation
Correctness: X/30
Depth: X/25
Reasoning: X/25
Originality: X/10
Clarity: X/10
TOTAL: X/100
Justification: [2-3 sentences]

## Agent B Evaluation
[Same format]

## Agent C Evaluation
[Same format]

## Final Ranking
1st: [Agent]
2nd: [Agent]
3rd: [Agent]

## Summary
[Brief explanation of why the winner won]
`,
};
