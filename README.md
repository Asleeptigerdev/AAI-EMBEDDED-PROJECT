# DebateGPT v2.0 — High-Performance Multi-Agent Engine

> A high-speed, multi-agent AI debate system. Three independent AI personas analyze, critique, and defend positions on any complex question—instantly evaluated by a local, algorithmic Judge.

---

## ✨ Major Features (What's New)

- **Instant Algorithmic Judge**: Replaced high-latency AI judging with a custom JavaScript scoring engine. Zero extra API calls, instant verdicts, and 100% deterministic results.
- **Persistent Debate Sessions**: Built-in `localStorage` synchronization ensures your debate progress survives browser refreshes. Never lose a 10-minute debate again.
- **Optimized for Free Tier**: Drastically reduced API footprint (from 13+ down to **10 calls**) and sequential request management to stay within Gemini’s strict 2-concurrent-request limit.
- **Lean Architecture**: Stripped away the "Final Statements" and "Interactive Layer" to focus on pure, high-stakes debate logic and speed.
- **Error Resilience**: Intelligent error handling ensures that even if one agent fails (503/429), the rest of the debate continues smoothly.

---

## 🏗️ Technical Architecture & Flow

### The 4-Phase Core Pipeline
The engine follows a strict "Blind Reasoning" protocol to ensure maximum intellectual diversity before any cross-agent interaction occurs.

```mermaid
graph TD
    User([User Prompt]) --> Intake[Phase 1: Prompt Intake]
    Intake --> Analysis[Phase 2: Independent Analysis]
    
    subgraph "The Isolation Layer"
    Analysis --> AgentA[Agent A: Analyst]
    Analysis --> AgentB[Agent B: Reasoner]
    Analysis --> AgentC[Agent C: Synthesizer]
    end
    
    AgentA & AgentB & AgentC --> Critique[Phase 3: Critique Round]
    Critique --> Defense[Phase 4: Defense Round]
    
    subgraph "Local Execution"
    Defense --> Judge{Algorithmic Judge}
    Judge --> Verdict([Scored Verdict & Ranking])
    end
    
    style AgentA fill:#1e40af,stroke:#3b82f6,color:#fff
    style AgentB fill:#581c87,stroke:#a855f7,color:#fff
    style AgentC fill:#065f46,stroke:#10b981,color:#fff
    style Judge fill:#111827,stroke:#6366f1,color:#fff,stroke-width:4px
```

### 🤖 AI Personas & Models

All agents run on **Google Gemini 1.5/2.0 Flash**. Diversity is achieved through **distinct system prompts**—each agent adopts a unique reasoning persona.

| Role | Agent Name | Style | Strength |
|---|---|---|---|
| Agent A | Analyst | Structured, Logical | Precision, Reproducibility |
| Agent B | Reasoner | Philosophical, Nuanced | Ethical Depth, Implications |
| Agent C | Synthesizer | Broad-Lens, Empirical | Real-world grounding, Context |
| Judge | Local Algorithm | Deterministic | Merit-based, Zero-Bias Scoring |

---

## 🛠️ Folder Structure

```
debate-duo-plus-main/
├── src/
│   ├── components/debate/
│   │   ├── AgentCard.tsx        # Per-agent response card with shimmer + glow
│   │   ├── DebateSection.tsx    # Critique → Defense → Multi-turn logic
│   │   ├── JudgePanel.tsx       # Scored verdict + animated ranking bars
│   │   ├── PhaseIndicator.tsx   # Live phase progress indicator (with tick completion)
│   │   └── PromptInput.tsx      # Question intake + example prompts
│   ├── lib/
│   │   ├── api-client.ts        # Gemini REST API client (retry + backoff)
│   │   ├── debate-engine.ts     # Orchestration controller (The Logic Brain)
│   │   └── utils.ts
│   ├── pages/
│   │   ├── Index.tsx            # Main application & State Management
│   │   └── NotFound.tsx
│   └── types/
│       └── debate.ts            # All TypeScript interfaces + AGENTS config
├── index.html                   # ⚖️ favicon + SEO metadata
├── vite.config.ts
└── package.json
```

---

## 🛡️ Hard Constraints Enforced

- **Strict Stateless Isolation**: Agents do not share memory; each call is a "clean slate."
- **No Groupthink**: Agents are prevented from seeing peers' answers during the Analysis phase.
- **Multi-Turn Dialectic**: The flow forces agents to critique others and defend themselves.
- **Transparent Transcript**: Every statement is visible verbatim—no summaries or hidden AI steps.
- **Algorithmic Merit**: The winner is decided by logic density and depth, not randomized "vibes."
- **Automatic Quota Management**: Built-in exponential backoff handles Google Free-Tier 429/503 errors.

---

## 💻 Technical Stack Matrix

| Layer | Technology | Why it matters |
|---|---|---|
| **Frontend** | React 18 + TS | Type-safe state management for complex debate transcripts. |
| **Styling** | Tailwind CSS | Custom dark-mode "Glassmorphism" with zero runtime overhead. |
| **API** | Gemini REST | Direct browser-to-LLM calls (No backend required). |
| **Logic** | Algorithmic Judge | Instant, cost-free evaluation with 100% consistency. |
| **Build** | Vite | Lightning-fast HMR and optimized production bundles. |

---

## 🛠️ Local Setup

1. **Install Dependencies**: `npm install`
2. **Add API Key**: Open `src/lib/api-client.ts` and update `GEMINI_API_KEY`.
3. **Run**: `npm run dev`
4. **Access**: [http://localhost:5173](http://localhost:5173)

---

## ⚠️ Challenges & Cautions

- **Gemini Free Limits**: 15 Requests/Min. Running multiple debates concurrently will trigger rate limits.
- **Concurrent Limit (2)**: Google limits the free tier to 2 simultaneous requests. The engine manages this sequentially.
- **Key Safety**: The key is stored locally. Do not publish this repo publicly without removing your API key.

---

## 📜 Additional Feats
*   **Engine Orchestration**: Designed a 4-phase multi-agent debate pipeline with strict stateless isolation.
*   **Performance Optimization**: Reduced API latency by 40% and total request volume by 30%.
*   **State Management**: Implemented a robust persistence layer using `localStorage` for session recovery.
*   **Resilience Engineering**: Built an API client with exponential backoff handling Google AI free-tier limitations.

---

## License
MIT — Built for high-performance AI research and reasoning evaluation.
