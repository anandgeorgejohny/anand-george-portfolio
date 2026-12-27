# AGM_DEV — Live Ops × Cinematic Story × Explore My World (Portfolio v4)

**Concept:** Three experiences behind a cinematic mode selector — *"I ran the operations. Now I build the intelligence."*
- **▶ Live Ops Simulation** (`?mode=live`): kinetic ANAND GEORGE hero + a real-time operations floor —
  cases stream from 14 GCC branches through ASSIST → FLOW → ETHERA → HUMAN GATE (visitor approves/escalates) →
  SYNAPSE, with inject-chaos surge, live metrics and ops log — inside the Neural Operations Console modules below.
- **🎬 Cinematic Story** (`?mode=cinematic`): full-screen scroll chapters 2016 → 14-branch network map →
  the chaos → DMAIC turn (−15% error) → ASSIST/FLOW/ETHERA/SYNAPSE → demo proof → finale.
- **🌆 Explore My World** (`?mode=world`): scroll-driven night-city journey — a stylised operator character
  walks the rooftops (walk cycle, parallax skyline, lit windows) and opens each building's card in turn:
  Identity Tower → Credentials Vault (value-ranked badges) → System HQ → Projects District (demo videos) →
  Journey Line → Contact Gate, with a journey timeline to jump between stops.
Choice is remembered (localStorage), deep-linkable, switchable anytime; reduced-motion fallbacks included.
- **🤖 Animated NEXUS character**: realistic excited-loop video of the exact DigiNexAI robot design
  (edge-masked into the scene, no frame) on the selector (tap him), travelling the World rooftops
  (cut-walk sprite between buildings, pose hologram at each stop), and as the persistent companion in
  every mode — idle/excited on video, scroll run/jump/skid and tap reactions as cutout sprites.
  Poster still for reduced-motion / Data Saver; pauses offscreen or when the tab is hidden.
  (The earlier procedural Three.js model remains in `app/components/NexusCharacter3D.tsx`, unused —
  three.js no longer loads.)

## Modules (keys 1–7, ⌘K palette, hash-routed)
| File | Module | Interaction |
|---|---|---|
| `whoami.ts` | Identity | Terminal typing `whoami` → syntax-highlighted JSON profile, portrait in identity-verified camera feed (scanline + corner brackets), counters as system metrics |
| `system.architecture` | System | Animated ASSIST/FLOW/ETHERA/SYNAPSE node diagram, flowing data packets, click node → inspector with guardrail policy |
| `work/repos` | Work | GitHub repo explorer (language dots, stars, updated) + README detail pane, stack filters |
| `journey.git` | Journey | Git commit graph 2016→2026, click commit → diff view (+skills / −silos) |
| `security.soc` | Security | Radar sweep, credential shields (filterable, Credly-verifiable), log-stream ticker, compliance checklist |
| `lab.ai` | AI Lab | Ask AGM agent console with streaming responses + prompts-library showcase |
| `contact.api` | Connect | `POST /api/connect` request/response card, copy-as-cURL, CV artifacts |

## Effects
Neural particle canvas (cursor-reactive), text scramble/decode headings, terminal typing,
portrait scanline, logo glitch on hover, packet-flow animation, log ticker, radar sweep.
`prefers-reduced-motion` respected throughout. Mobile: explorer rail becomes bottom tab bar.

## Stack
- Next.js 16.5.3 (App Router) + React 19.3.1 + TypeScript
- `motion` (AnimatePresence module transitions) + `lucide-react` icons
- Hand-crafted console CSS — charcoal `#171717`, aurora green `#39C95A`, crimson `#A31C1B` signal
- Fonts via `next/font/google`: Space Grotesk + Inter + JetBrains Mono
- SEO metadata + OG image + JSON-LD Person

## Run / deploy
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```
Deploy: push to GitHub → import at vercel.com/new (Next.js auto-detected, no env vars).
Add custom domain in Project → Settings → Domains, then update `metadataBase` in `app/layout.tsx`.

> **Binary assets note:** images in `public/images/` and CV PDFs in `public/cv/` are binary.
> If the repo was created via a text/snapshot push, upload those folders via GitHub web UI
> or a normal `git push` so binaries land correctly.

## Structure
```
app/layout.tsx     SEO, fonts, JSON-LD
app/page.tsx       Mode routing + console shell + all 7 modules
app/components/    ModeSelector · OpsSimulation · CinematicStory · WorldJourney · CredentialShowcase
app/globals.css    Console design system
content/data.ts    ← Edit content here: projects, journey, credentials, layers, stats
public/images/     hero / suit / halfbody / fullbody / avatar / og
public/cv/         Brief resume + detailed CV PDFs
```

## Placeholders to confirm
- DigiNexAI exact title/start date · Global Axis Jul 2024–Present
- GCP Professional Cloud Security Engineer badge dates/ID
- LinkedIn canonical slug (`/in/anandgm` used)
