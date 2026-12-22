export const EMAIL = 'anandgeorge.johny@gmail.com';
export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/anandgm',
  github: 'https://github.com/anandgeorgejohny',
  gdev: 'https://g.dev/agm_dev',
  credly: 'https://www.credly.com/users/agm_dev/',
  diginexai: 'https://diginexai.dev',
};

export const STATS = [
  { value: 10, suffix: '+', label: 'Years experience' },
  { value: 14, suffix: '', label: 'GCC branches led' },
  { value: 15, suffix: '%', label: 'Human error reduced' },
  { value: 30, suffix: '', label: 'Public GitHub repos' },
  { value: 87, suffix: '', label: 'Google Dev badges' },
  { value: 20, suffix: '', label: 'Credly credentials' },
];

export const MARQUEE = ['TypeScript','Next.js','Python','Node.js','Azure AI','Google Cloud','Databricks','Agentic Workflows','RAG','Prompt Engineering','Six Sigma DMAIC','Cybersecurity','Tailwind CSS','BigQuery ML','Hugging Face'];

export type Layer = { id: string; name: string; tag: string; desc: string; proof: string[]; guardrail: string };
export const LAYERS: Layer[] = [
  { id:'assist', name:'ASSIST', tag:'Knowledge assistants · Copilots · Support',
    desc:'Verified institutional knowledge surfaced for internal teams and customer journeys — answers people can trust, not plausible guesses.',
    proof:['RAG-based knowledge assistants','Azure AI & Databricks GenAI','Ask AGM widget on this site'],
    guardrail:'Grounded only in approved sources. Clear escalation to human specialists.' },
  { id:'flow', name:'FLOW', tag:'Workflow automation · API integration · Routing',
    desc:'Triggers, systems, owners and outcomes connected across the operational core — the manual copy-paste gaps where teams lose hours, closed.',
    proof:['15% human-error reduction via DMAIC + automation','Document-generation pipelines','Next.js / Node.js product builds'],
    guardrail:'Deterministic fallback and human override on every automated branch.' },
  { id:'ethera', name:'ETHERA', tag:'Intelligence · Data synthesis · Search visibility',
    desc:'Operational, search and sustainability data synthesised into decision-ready intelligence — evidence, not dashboards nobody opens.',
    proof:['Databricks Data Engineer Associate','Google Data Analytics Certificate','BigQuery ML skill badges'],
    guardrail:'Verified observations separated from directional model estimates.' },
  { id:'synapse', name:'SYNAPSE', tag:'Connected systems · Dashboards · Interfaces',
    desc:'Operational data, executive dashboards and field touchpoints bridged into one connected surface — governance included, not bolted on.',
    proof:['DigiNexSynapse (Python)','Google Cloud Security Engineer badge','OPSWAT critical-infrastructure protection'],
    guardrail:'Minimum-necessary data retention. Strict tenant isolation.' },
];

export type Project = { id:string; index:string; title:string; outcome:string; stack:string[]; cats:string[]; href:string; repo:string; lang:string; langColor:string; stars:number; updated:string };
export const PROJECTS: Project[] = [
  { id:'diginexai', repo:'DigiNexAI', lang:'Python', langColor:'#3572A5', stars:0, updated:'Nov 26, 2026', index:'01', title:'DigiNexAI', outcome:'Connected AI architecture — ASSIST / FLOW / ETHERA / SYNAPSE — for growth, operations and governance without silos.', stack:['Python','AI Agents','Cybersecurity'], cats:['AI','Web'], href:'https://github.com/anandgeorgejohny/DigiNexAI' },
  { id:'eurovina', repo:'eurovina', lang:'TypeScript', langColor:'#3178c6', stars:0, updated:'Dec 21, 2026', index:'02', title:'Eurovina', outcome:'UAE mainland company-formation & immigration consultancy platform, built modern from the ground up.', stack:['Next.js 15','TypeScript','Tailwind CSS'], cats:['Web'], href:'https://github.com/anandgeorgejohny/eurovina' },
  { id:'tga', repo:'tga-immigration', lang:'TypeScript', langColor:'#3178c6', stars:0, updated:'Dec 16, 2026', index:'03', title:'TGA Immigration Automation', outcome:'DMAIC-audited processing pipeline with custom document automation — 15% reduction in human error.', stack:['TypeScript','Automation','Six Sigma'], cats:['Automation','AI'], href:'https://github.com/anandgeorgejohny/tga-immigration' },
  { id:'salon', repo:'sadik-beauty-salon-booking', lang:'TypeScript', langColor:'#3178c6', stars:0, updated:'Dec 21, 2026', index:'04', title:'Salon Booking System', outcome:'Booking product for a beauty-salon business — scheduling flows designed around real front-desk operations.', stack:['TypeScript','Product UX'], cats:['Web','Automation'], href:'https://github.com/anandgeorgejohny/sadik-beauty-salon-booking' },
  { id:'prompts', repo:'prompts-library', lang:'HTML', langColor:'#e34c26', stars:1, updated:'Nov 30, 2026', index:'05', title:'Prompts Library', outcome:'Open library of AI prompts for varied use cases — prompt engineering as a reusable, versioned asset.', stack:['Prompt Engineering','GenAI'], cats:['AI'], href:'https://github.com/anandgeorgejohny/prompts-library' },
  { id:'synapse', repo:'DigiNexSynapse', lang:'Python', langColor:'#3572A5', stars:0, updated:'Nov 12, 2026', index:'06', title:'DigiNexSynapse', outcome:'Connected-systems layer: dashboards and interfaces bridging operational data to decision-makers.', stack:['Python','Dashboards','Security'], cats:['AI','Security'], href:'https://github.com/anandgeorgejohny/DigiNexSynapse' },
];
export const PROJECT_FILTERS = ['All','AI','Web','Automation','Security'];

export const JOURNEY = [
  { year:'2016', role:'Officer, Operations — VFS Global', place:'Kerala, India', proof:'Biometrics & secure data under UKVI compliance', skill:'Compliance discipline' },
  { year:'2017', role:'Executive, Visa Operations — ATS Travel', place:'Kerala, India', proof:'High-volume UAE applications via EDNRD portal', skill:'Speed under deadline' },
  { year:'2018', role:'Senior Executive — Forty Travels', place:'Fujairah, UAE', proof:'B2B agent network & escalation resolution', skill:'Stakeholder management' },
  { year:'2019', role:'Operations Supervisor — Cox & Kings', place:'Dubai, UAE', proof:'Airport logistics DXB/AUH/SHJ, VIP services', skill:'Crisis logistics' },
  { year:'2019–24', role:'Assistant Operations Manager — DM Immigration', place:'Dubai, UAE', proof:'14 GCC branches · team of 10+ · complex appeals', skill:'Multi-branch leadership' },
  { year:'2024–', role:'Operations Transformation Lead — The Global Axis', place:'Dubai, UAE', proof:'Ireland CSEP · NZ AEWV · Germany Opportunity Card · 15% error ↓', skill:'DMAIC + AI automation' },
  { year:'Now', role:'Developer / Builder — DigiNexAI', place:'Dubai, UAE', proof:'Governed AI systems: ASSIST · FLOW · ETHERA · SYNAPSE', skill:'AI product engineering' },
];

export type Cred = { name:string; issuer:string; date:string; cat:string };
export const CREDS: Cred[] = [
  { name:'Professional Cloud Security Engineer', issuer:'Google Cloud', date:'Badge · g.dev', cat:'Cloud & Security' },
  { name:'Azure AI Fundamentals', issuer:'Microsoft', date:'Feb 2026', cat:'AI & Data' },
  { name:'Azure Data Fundamentals', issuer:'Microsoft', date:'Dec 2025', cat:'AI & Data' },
  { name:'Data Engineer Associate', issuer:'Databricks', date:'Dec 2025', cat:'AI & Data' },
  { name:'Data Analyst Associate', issuer:'Databricks', date:'Dec 2025', cat:'AI & Data' },
  { name:'Google Data Analytics Certificate', issuer:'Google', date:'Dec 2025', cat:'AI & Data' },
  { name:'Google Cybersecurity Certificate', issuer:'Google', date:'Dec 2025', cat:'Cloud & Security' },
  { name:'Cybersecurity Essentials', issuer:'Cisco', date:'Dec 2025', cat:'Cloud & Security' },
  { name:'Introduction to Cybersecurity', issuer:'Cisco', date:'Dec 2025', cat:'Cloud & Security' },
  { name:'OPSWAT ICIP — Critical Infrastructure', issuer:'OPSWAT', date:'Dec 2026–27', cat:'Cloud & Security' },
  { name:'IT Specialist — Python', issuer:'Certiport', date:'2024', cat:'Development' },
  { name:'IT Specialist — JavaScript', issuer:'Certiport', date:'2024', cat:'Development' },
  { name:'Node.js LFW111', issuer:'Linux Foundation', date:'2025', cat:'Development' },
  { name:'AI Agents Fundamentals', issuer:'Hugging Face', date:'2025', cat:'Development' },
  { name:'MOS Expert — Excel / Word / Access', issuer:'Microsoft', date:'2024', cat:'Productivity' },
  { name:'87 Google Developer Badges', issuer:'Google Dev', date:'Since 2023', cat:'Productivity' },
  { name:'Six Sigma Black Belt Training', issuer:'LinkedIn Learning', date:'2024', cat:'Productivity' },
];
export const CRED_FILTERS = ['All','AI & Data','Cloud & Security','Development','Productivity'];

export type Demo = { id:string; file:string; title:string; desc:string; tags:string[]; src:string; poster:string; duration:string };
export const DEMOS: Demo[] = [
  { id:'glass-carousel', file:'demo_01.mp4', title:'Glass Carousel — Metric Cards',
    desc:'UI/interaction engineering demo: glass metric cards with dust/fold transitions, drag and arrow navigation, and data-viz cards (coffee roast 212°C, ridge trail 6.4km).',
    tags:['Interaction Design','Motion','Data Viz'], src:'/work/glass-carousel.mp4', poster:'/work/glass-carousel.jpg', duration:'0:09' },
  { id:'wallet-cards', file:'demo_02.mp4', title:'Wallet — Card Stack',
    desc:'UI/interaction engineering demo: a physical wallet-pocket interface with card pull-out, plus add-card flow that detects the card network from its first digits.',
    tags:['Fintech UI','Motion','Forms'], src:'/work/wallet-cards.mp4', poster:'/work/wallet-cards.jpg', duration:'0:08' },
  { id:'sapphire-checkout', file:'demo_03.mp4', title:'Sapphire Checkout',
    desc:'UI/interaction engineering demo: subscription payment flow with live card preview, finish switcher, 3D card flip, processing state and success animation.',
    tags:['Checkout','Payments UX','3D'], src:'/work/sapphire-checkout.mp4', poster:'/work/sapphire-checkout.jpg', duration:'0:18' },
  { id:'deals-pipeline', file:'demo_04.mp4', title:'Deals Pipeline — CRM Kanban',
    desc:'UI/interaction engineering demo: drag deals across Lead / Qualified / Proposal stages with weighted forecast and deal-temperature indicators.',
    tags:['CRM','Drag & Drop','Dashboard'], src:'/work/deals-pipeline.mp4', poster:'/work/deals-pipeline.jpg', duration:'0:04' },
  { id:'ai-conversations', file:'demo_05.mp4', title:'AI Conversations — Support Inbox',
    desc:'UI/interaction engineering demo: AI support inbox with AI-replying state, internal notes, suggested replies and human handover.',
    tags:['AI Product','Chat UI','CRM'], src:'/work/ai-conversations.mp4', poster:'/work/ai-conversations.jpg', duration:'0:09' },
];
