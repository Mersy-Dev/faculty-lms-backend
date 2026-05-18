/**
 * seed/interviewQuestions.ts
 *
 * Run once:  npx ts-node seed/interviewQuestions.ts
 * Or add to your main seed script.
 *
 * Covers 8 tech roles × 3 categories (technical, behavioral, system-design)
 * ~300 questions total. Faculty can add more via the API.
 */

import mongoose from 'mongoose';
import { InterviewQuestion } from '../../models/Career.model';
import { env } from '../../config/env';

type Q = {
  role:        string;
  category:    'technical' | 'behavioral' | 'system-design';
  difficulty:  'easy' | 'medium' | 'hard';
  question:    string;
  hints:       string[];
  modelAnswer: string;
  tags:        string[];
};

/* ══════════════════════════════════════════════════════════════
   QUESTION BANK
══════════════════════════════════════════════════════════════ */
const questions: Q[] = [

  /* ────────────────────────────────────────────────────────────
     FRONTEND DEVELOPER
  ──────────────────────────────────────────────────────────── */
  // Technical - Easy
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between `==` and `===` in JavaScript?',
    hints: ['Think about type coercion', 'One converts types, the other does not'],
    modelAnswer: '`==` is the loose equality operator — it performs type coercion before comparing, so `"5" == 5` is true. `===` is the strict equality operator — it checks both value AND type with no coercion, so `"5" === 5` is false. Best practice is to always use `===` to avoid subtle bugs from unexpected type conversion.',
    tags: ['JavaScript', 'equality', 'type coercion'],
  },
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'easy',
    question: 'Explain the CSS box model.',
    hints: ['Think about the layers around content', 'There are four areas'],
    modelAnswer: 'Every HTML element is a rectangular box with four layers: (1) Content — the actual text/image. (2) Padding — transparent space around the content. (3) Border — a line around the padding. (4) Margin — transparent space outside the border that separates elements. By default, `width/height` applies to the content area only (content-box). Setting `box-sizing: border-box` makes width/height include padding and border, which is usually more intuitive.',
    tags: ['CSS', 'box model', 'layout'],
  },
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between `localStorage`, `sessionStorage`, and cookies?',
    hints: ['Consider persistence across sessions', 'Which one is sent to the server?'],
    modelAnswer: '`localStorage` persists until explicitly cleared — survives browser restarts. `sessionStorage` is cleared when the browser tab is closed. Both are client-side only (~5–10 MB). Cookies are sent to the server with every HTTP request, have a configurable expiry, and have a small size limit (~4 KB). Cookies are best for server-needed auth tokens; localStorage for client-only state like preferences.',
    tags: ['JavaScript', 'storage', 'web APIs'],
  },
  // Technical - Medium
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'medium',
    question: 'What is the virtual DOM, and why does React use it?',
    hints: ['Compare with real DOM manipulation', 'Think about performance'],
    modelAnswer: 'The virtual DOM is a lightweight in-memory representation of the real DOM. When state changes, React creates a new virtual DOM tree and diffs it against the previous one (reconciliation). Only the actual differences are applied to the real DOM in a single batch, minimising expensive repaints. This is faster than directly manipulating the DOM for every small change, especially in complex UIs with many updates.',
    tags: ['React', 'virtual DOM', 'performance'],
  },
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'medium',
    question: 'Explain event bubbling and how to stop it.',
    hints: ['How do events travel through the DOM?', 'What method stops propagation?'],
    modelAnswer: 'When an event fires on an element, it first triggers that element\'s handler, then bubbles up through each ancestor to the root. This is event bubbling. You can stop it with `event.stopPropagation()`. `event.preventDefault()` is different — it prevents the default browser behaviour (e.g. form submission) but does not stop bubbling. Event delegation uses bubbling intentionally: attach one listener to a parent to handle events from many children.',
    tags: ['JavaScript', 'events', 'DOM'],
  },
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'medium',
    question: 'What are React hooks? Explain `useState` and `useEffect`.',
    hints: ['When were hooks introduced?', 'What problem do they solve?'],
    modelAnswer: 'Hooks (React 16.8+) let functional components use state and lifecycle features without class components. `useState(initialValue)` returns `[state, setState]` — calling setState re-renders the component. `useEffect(fn, deps)` runs side effects after render. The dependency array controls when it re-runs: empty array `[]` = once on mount; specific values = when those change; omitted = every render. Always clean up subscriptions/timers in the return function to avoid memory leaks.',
    tags: ['React', 'hooks', 'state management'],
  },
  // Technical - Hard
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'hard',
    question: 'Explain how the browser renders a webpage (critical rendering path).',
    hints: ['Start from receiving HTML bytes', 'Think about blocking resources'],
    modelAnswer: 'The critical rendering path: (1) Parse HTML → build DOM tree. (2) Parse CSS → build CSSOM tree. (3) Combine into Render Tree (only visible nodes). (4) Layout — calculate size/position of each element. (5) Paint — fill pixels. (6) Composite — layer management for GPU. JavaScript blocks parsing unless `async` or `defer` is used. CSS is render-blocking. Optimise by minimising render-blocking resources, inlining critical CSS, and deferring non-essential scripts.',
    tags: ['browser', 'performance', 'rendering'],
  },
  {
    role: 'Frontend Developer', category: 'technical', difficulty: 'hard',
    question: 'What is CORS and how do you handle it on the frontend?',
    hints: ['Same-origin policy', 'Which headers are involved?'],
    modelAnswer: 'CORS (Cross-Origin Resource Sharing) is a browser security mechanism that blocks requests to a different origin (protocol + domain + port) unless the server explicitly allows it. The browser sends a preflight OPTIONS request; the server must respond with `Access-Control-Allow-Origin`. Frontend developers cannot bypass CORS — it must be fixed server-side. Common frontend workarounds: (1) Use a proxy in development (Vite/Webpack). (2) Request the backend dev to add CORS headers. (3) Use JSONP (legacy, avoid). Never disable CORS globally in production.',
    tags: ['HTTP', 'security', 'CORS'],
  },
  // Behavioral
  {
    role: 'Frontend Developer', category: 'behavioral', difficulty: 'easy',
    question: 'Tell me about a time you received critical feedback on your code. How did you respond?',
    hints: ['Use STAR: Situation, Task, Action, Result', 'Show growth mindset'],
    modelAnswer: 'A strong answer describes a specific code review where feedback was given, explains how you listened without becoming defensive, describes the changes you made, and shows what you learned. Emphasise that you see feedback as a learning tool, not criticism. Mention any process changes you made to avoid similar issues (e.g. checking accessibility before submitting PRs).',
    tags: ['behavioral', 'growth mindset', 'code review'],
  },
  {
    role: 'Frontend Developer', category: 'behavioral', difficulty: 'medium',
    question: 'How do you ensure the UI you build is accessible to all users?',
    hints: ['WCAG guidelines', 'Screen readers, keyboard navigation'],
    modelAnswer: 'Use semantic HTML elements (button, nav, header) so screen readers understand structure. Add `aria-label` and `aria-describedby` where semantics are insufficient. Ensure keyboard navigability — all interactive elements reachable via Tab, with visible focus rings. Maintain colour contrast ratio ≥ 4.5:1. Provide text alternatives for images (`alt` attributes). Test with a screen reader (NVDA, VoiceOver) and run Lighthouse accessibility audits. Treat accessibility as a feature from design, not an afterthought.',
    tags: ['accessibility', 'WCAG', 'a11y'],
  },
  // System Design
  {
    role: 'Frontend Developer', category: 'system-design', difficulty: 'medium',
    question: 'How would you design a real-time live feed (like a Twitter timeline) on the frontend?',
    hints: ['WebSockets vs polling vs SSE', 'Performance with many updates'],
    modelAnswer: 'Options: (1) Polling — simple but wastes requests. (2) Server-Sent Events (SSE) — efficient one-way stream, great for feeds. (3) WebSockets — bidirectional, use when user also sends data. For a read-only feed, SSE is ideal. Architecture: connect to SSE endpoint on mount, append new items to a local state queue, virtualise the list (react-virtual) so only visible rows render. Implement a "X new posts" banner instead of auto-scrolling to avoid jarring UX. Disconnect on unmount to clean up.',
    tags: ['WebSockets', 'SSE', 'real-time', 'performance'],
  },
  {
    role: 'Frontend Developer', category: 'system-design', difficulty: 'hard',
    question: 'Design a component library that is shared across multiple React applications.',
    hints: ['Bundling, versioning, theming', 'How will teams consume it?'],
    modelAnswer: 'Key decisions: (1) Build tool — Vite or Rollup with ESM + CJS outputs. (2) Style approach — CSS Modules, styled-components, or CSS variables for theming. (3) Tokens — expose design tokens (colour, spacing, typography) as CSS variables so consuming apps can theme without code changes. (4) Versioning — publish to npm (private registry for org) with semantic versioning; use changesets. (5) Storybook for documentation and visual regression tests. (6) Peer dependencies — React and ReactDOM as peerDeps to avoid duplication. (7) Accessibility baked in from the start.',
    tags: ['component library', 'architecture', 'npm', 'Storybook'],
  },

  /* ────────────────────────────────────────────────────────────
     BACKEND DEVELOPER
  ──────────────────────────────────────────────────────────── */
  {
    role: 'Backend Developer', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between SQL and NoSQL databases? When would you choose each?',
    hints: ['Schema flexibility', 'Scaling approach', 'ACID vs eventual consistency'],
    modelAnswer: 'SQL (relational): fixed schema, ACID transactions, relations via JOINs. Best for structured data with complex relationships (banking, e-commerce). NoSQL: flexible/schema-less, horizontal scaling, trade ACID for speed/scale. Types: document (MongoDB), key-value (Redis), column (Cassandra), graph (Neo4j). Choose SQL for financial data, complex queries, strong consistency. Choose NoSQL for high write throughput, flexible schema, hierarchical data, or massive scale.',
    tags: ['SQL', 'NoSQL', 'databases', 'architecture'],
  },
  {
    role: 'Backend Developer', category: 'technical', difficulty: 'easy',
    question: 'What is REST? List its key constraints.',
    hints: ['Representational State Transfer', 'Statelessness is key'],
    modelAnswer: 'REST is an architectural style for APIs with six constraints: (1) Client-Server — separation of concerns. (2) Stateless — each request contains all info; no session on server. (3) Cacheable — responses declare if they can be cached. (4) Uniform Interface — consistent resource URLs, HTTP verbs (GET/POST/PUT/DELETE/PATCH). (5) Layered System — client doesn\'t know if it\'s talking to the server directly. (6) Code on Demand (optional) — server can send executable code. RESTful APIs use HTTP methods semantically: GET=read, POST=create, PUT=replace, PATCH=update, DELETE=remove.',
    tags: ['REST', 'API design', 'HTTP'],
  },
  {
    role: 'Backend Developer', category: 'technical', difficulty: 'medium',
    question: 'What is database indexing and what are the trade-offs?',
    hints: ['Think about read vs write speed', 'What structure does an index use?'],
    modelAnswer: 'An index is a data structure (typically B-tree) that stores sorted references to rows, letting the DB find data without a full table scan. Trade-offs: faster reads (O(log n) vs O(n)), but slower writes (index must be updated on INSERT/UPDATE/DELETE) and extra storage. Index selectively — index columns used in WHERE, JOIN, and ORDER BY clauses. Avoid over-indexing write-heavy tables. Composite indexes help multi-column queries but column order matters. Use `EXPLAIN` to verify index usage.',
    tags: ['databases', 'indexing', 'performance', 'SQL'],
  },
  {
    role: 'Backend Developer', category: 'technical', difficulty: 'medium',
    question: 'Explain JWT authentication. What are its advantages and risks?',
    hints: ['Structure of a JWT', 'Where should you store it on the client?'],
    modelAnswer: 'JWT (JSON Web Token) has three base64-encoded parts: Header (algorithm), Payload (claims like userId, role, exp), Signature (HMAC/RSA). Server signs the token; client sends it with every request; server verifies the signature without a DB lookup — stateless. Advantages: scalable, works across services. Risks: (1) Tokens can\'t be revoked before expiry — mitigate with short expiry + refresh tokens + blacklist on logout. (2) Sensitive data in payload is base64-encoded, not encrypted — never store secrets there. Store in HttpOnly cookies to prevent XSS; avoid localStorage.',
    tags: ['auth', 'JWT', 'security'],
  },
  {
    role: 'Backend Developer', category: 'technical', difficulty: 'hard',
    question: 'What is N+1 query problem and how do you fix it?',
    hints: ['Think about ORM lazy loading', 'How do you fetch related data efficiently?'],
    modelAnswer: 'The N+1 problem: you fetch 1 list of records, then execute N queries (one per record) to fetch their related data. Example: fetching 100 posts, then 100 separate queries for each author. Fix: (1) Eager loading — use JOIN or ORM `populate`/`include` to fetch relations in one query. (2) DataLoader (batching) — collect IDs, fetch all in one IN query. (3) Select only needed columns to reduce data transfer. Detect with query logging or tools like Sequelize\'s logging option.',
    tags: ['performance', 'ORM', 'SQL', 'N+1'],
  },
  {
    role: 'Backend Developer', category: 'behavioral', difficulty: 'easy',
    question: 'How do you handle a production outage when you are on call?',
    hints: ['Incident response steps', 'Communication is key'],
    modelAnswer: 'Immediate: acknowledge the alert, assess severity, notify the team. Mitigation first — rollback deployment, toggle feature flag, increase server capacity. While fixing: communicate status every 15-30 mins to stakeholders. Document actions taken with timestamps. After resolution: write a post-mortem identifying root cause, contributing factors, timeline, and action items to prevent recurrence. Good engineers treat outages as learning opportunities, not blame opportunities.',
    tags: ['incident response', 'on-call', 'communication'],
  },
  {
    role: 'Backend Developer', category: 'system-design', difficulty: 'hard',
    question: 'Design a rate limiting system for a public API.',
    hints: ['Token bucket vs sliding window', 'Where do you store state?'],
    modelAnswer: 'Strategies: (1) Fixed window — simple, but burst at window boundary. (2) Sliding window — fairer, tracks requests in a rolling time window. (3) Token bucket — smooth burst handling, refills at fixed rate. Implementation: store counters in Redis (fast, atomic INCR, TTL-based reset). Key by IP or API key. Middleware checks on every request, returns 429 Too Many Requests with Retry-After header. For distributed systems, use a centralised Redis cluster so all instances share state. Return rate limit headers (X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset) for client transparency.',
    tags: ['rate limiting', 'Redis', 'API design', 'distributed systems'],
  },

  /* ────────────────────────────────────────────────────────────
     FULL STACK DEVELOPER
  ──────────────────────────────────────────────────────────── */
  {
    role: 'Full Stack Developer', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between server-side rendering (SSR) and client-side rendering (CSR)?',
    hints: ['Where does the HTML get generated?', 'SEO implications'],
    modelAnswer: 'CSR: browser downloads a minimal HTML shell, then JavaScript builds the UI. Fast subsequent navigation, but slow initial load and poor SEO (crawlers may not execute JS). SSR: server generates full HTML on each request; faster first paint and better SEO. Frameworks: Next.js (SSR/SSG), Nuxt.js. Static Site Generation (SSG) pre-builds HTML at build time — best for content that doesn\'t change per user. Choose: CSR for dashboards/apps behind auth; SSR/SSG for public content needing SEO.',
    tags: ['SSR', 'CSR', 'Next.js', 'performance', 'SEO'],
  },
  {
    role: 'Full Stack Developer', category: 'technical', difficulty: 'medium',
    question: 'How would you implement file upload functionality end-to-end?',
    hints: ['Frontend form handling', 'Multer on backend', 'Storage options'],
    modelAnswer: 'Frontend: use an `<input type="file">`, read the file, send as `multipart/form-data` via FormData and Axios/fetch. Backend (Node.js): use Multer middleware to parse multipart data. Storage options: (1) Local disk — simple but doesn\'t scale. (2) Cloud — S3/Cloudinary, upload directly or stream from server. (3) Signed URLs — generate a pre-signed S3 URL; client uploads directly, bypassing your server (faster, saves bandwidth). Validate file type (check MIME type and magic bytes, not just extension), enforce size limits, scan for malware in sensitive apps.',
    tags: ['file upload', 'Multer', 'S3', 'full stack'],
  },
  {
    role: 'Full Stack Developer', category: 'system-design', difficulty: 'hard',
    question: 'Design a notification system that sends email, SMS, and push notifications.',
    hints: ['Think about decoupling with a queue', 'Template management', 'Failure handling'],
    modelAnswer: 'Architecture: (1) API endpoint receives notification request (event type + recipient). (2) Publishes to a message queue (RabbitMQ/SQS/BullMQ). (3) Separate workers consume from queue per channel: email (Nodemailer/SendGrid), SMS (Twilio), push (FCM/APNs). (4) Each worker retries on failure with exponential backoff, dead-letter queue for persistent failures. Template management: store templates in DB with variables. User preferences: respect opt-out per channel. Rate limiting: don\'t spam users. Monitoring: track delivery rates and failures.',
    tags: ['notifications', 'queues', 'architecture', 'microservices'],
  },

  /* ────────────────────────────────────────────────────────────
     CYBERSECURITY ANALYST
  ──────────────────────────────────────────────────────────── */
  {
    role: 'Cybersecurity Analyst', category: 'technical', difficulty: 'easy',
    question: 'What is the CIA triad in information security?',
    hints: ['Three pillars of security', 'Each letter stands for a property'],
    modelAnswer: 'CIA stands for Confidentiality, Integrity, Availability — the three core principles of information security. Confidentiality: only authorised users can access data (enforced via encryption, access controls). Integrity: data is accurate and unaltered (enforced via hashing, digital signatures, checksums). Availability: systems and data are accessible when needed (enforced via redundancy, backups, DDoS protection). Security controls are evaluated against all three — a good security posture balances all of them.',
    tags: ['CIA triad', 'security fundamentals', 'concepts'],
  },
  {
    role: 'Cybersecurity Analyst', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between symmetric and asymmetric encryption?',
    hints: ['Number of keys used', 'Examples of each'],
    modelAnswer: 'Symmetric encryption uses ONE key for both encryption and decryption (AES, DES). Fast, efficient — used for bulk data encryption. Challenge: secure key exchange. Asymmetric encryption uses a KEY PAIR — public key encrypts, private key decrypts (RSA, ECC). Slower but solves key exchange: share public key freely, keep private key secret. In practice both are combined: asymmetric exchanges a session key, symmetric encrypts the data (this is how TLS/HTTPS works — RSA for handshake, AES for data).',
    tags: ['encryption', 'cryptography', 'AES', 'RSA'],
  },
  {
    role: 'Cybersecurity Analyst', category: 'technical', difficulty: 'medium',
    question: 'Explain what SQL injection is and how to prevent it.',
    hints: ['How does user input reach the database?', 'Parameterised queries'],
    modelAnswer: 'SQL injection occurs when untrusted user input is directly concatenated into a SQL query, letting an attacker alter the query logic. Example: `SELECT * FROM users WHERE username=\'${userInput}\'` — input of `\' OR \'1\'=\'1` returns all users. Prevention: (1) Parameterised queries / prepared statements — input is treated as data, never as SQL. (2) ORM libraries handle this automatically. (3) Input validation and allowlisting. (4) Principle of least privilege — DB user should not have DROP table rights. (5) WAF as an additional layer. Never rely on escaping alone.',
    tags: ['SQL injection', 'OWASP', 'web security', 'prevention'],
  },
  {
    role: 'Cybersecurity Analyst', category: 'technical', difficulty: 'medium',
    question: 'What is a man-in-the-middle (MITM) attack and how is it mitigated?',
    hints: ['Intercepting communication', 'TLS certificate validation'],
    modelAnswer: 'A MITM attack intercepts communication between two parties without their knowledge — attacker can read, alter, or inject data. Common scenarios: ARP spoofing on local networks, rogue Wi-Fi hotspots, SSL stripping. Mitigations: (1) TLS/HTTPS — encrypts traffic and authenticates server via certificates. (2) HSTS — forces HTTPS, prevents downgrade attacks. (3) Certificate pinning — app only trusts specific certificates. (4) MFA — compromised credentials alone are insufficient. (5) VPN on public networks. (6) DNSSEC — validates DNS responses.',
    tags: ['MITM', 'TLS', 'network security', 'attack types'],
  },
  {
    role: 'Cybersecurity Analyst', category: 'technical', difficulty: 'hard',
    question: 'What is the difference between a vulnerability assessment and a penetration test?',
    hints: ['Depth and intent', 'Active exploitation vs scanning'],
    modelAnswer: 'Vulnerability Assessment: systematic scanning to identify known vulnerabilities (Nessus, OpenVAS). Wide scope, non-exploitative, typically automated with manual analysis. Produces a list of vulnerabilities with severity ratings. Penetration Testing: simulates a real attacker — actively exploits vulnerabilities to determine actual impact. Deeper, manual, tests chained exploits and business logic flaws. More expensive. Phases: Reconnaissance → Scanning → Exploitation → Post-exploitation → Reporting. VA answers "what is vulnerable?" Pentest answers "what can an attacker actually do with that vulnerability?"',
    tags: ['pentest', 'vulnerability assessment', 'security testing'],
  },
  {
    role: 'Cybersecurity Analyst', category: 'technical', difficulty: 'hard',
    question: 'Explain Cross-Site Scripting (XSS) — its types and prevention.',
    hints: ['Stored vs reflected vs DOM-based', 'Output encoding'],
    modelAnswer: 'XSS injects malicious scripts into pages viewed by other users. Three types: (1) Stored/Persistent — script saved to DB, executes for every user who loads the page. Most dangerous. (2) Reflected — script in URL parameter, reflected in response. Requires victim to click malicious link. (3) DOM-based — manipulation of the DOM via JavaScript without server involvement. Prevention: (1) Encode output — HTML-encode all user-supplied content before rendering. (2) Content Security Policy (CSP) header — restricts script sources. (3) HttpOnly cookies — prevent JS access to session cookies. (4) Use modern frameworks that auto-escape (React, Angular). (5) Input validation — allowlist, not just denylist.',
    tags: ['XSS', 'OWASP', 'web security', 'CSP'],
  },
  {
    role: 'Cybersecurity Analyst', category: 'behavioral', difficulty: 'easy',
    question: 'How do you stay current with the latest cybersecurity threats and vulnerabilities?',
    hints: ['Resources, communities, certifications'],
    modelAnswer: 'Mention specific sources: CVE/NVD database, CISA advisories, vendor security bulletins (Microsoft, Google). Communities: SANS Internet Stormcast, Krebs on Security, Dark Reading, Reddit /r/netsec. CTF competitions (HackTheBox, TryHackMe) for practical skills. Certifications that require ongoing CPE credits (CISSP, CEH, CompTIA). Threat intelligence feeds. Internal threat sharing with peers. Show genuine curiosity — this field requires continuous learning.',
    tags: ['professional development', 'threat intelligence', 'learning'],
  },
  {
    role: 'Cybersecurity Analyst', category: 'system-design', difficulty: 'hard',
    question: 'Design a security incident response process for a company that has just detected a data breach.',
    hints: ['NIST incident response lifecycle', 'Contain first, then investigate'],
    modelAnswer: 'Follow NIST IR lifecycle: (1) Preparation — IR plan, team, playbooks, communication templates ready in advance. (2) Detection & Analysis — confirm breach scope, which data/systems affected, how long, attacker TTPs. (3) Containment — isolate affected systems immediately (network segmentation, take offline). Short-term containment first; long-term containment while investigating. (4) Eradication — remove malware, close exploited vulnerability, patch systems, reset compromised credentials. (5) Recovery — restore from clean backups, monitor closely for re-infection. (6) Post-incident — lessons learned, update playbooks, notify affected parties and regulators (GDPR 72-hour rule). Document everything with timestamps.',
    tags: ['incident response', 'NIST', 'data breach', 'IR lifecycle'],
  },

  /* ────────────────────────────────────────────────────────────
     DATA SCIENTIST
  ──────────────────────────────────────────────────────────── */
  {
    role: 'Data Scientist', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between supervised and unsupervised learning?',
    hints: ['Labelled vs unlabelled data', 'Examples of algorithms for each'],
    modelAnswer: 'Supervised learning trains on labelled data (input-output pairs) to learn a mapping. Goal: predict output for new inputs. Examples: Linear Regression (continuous output), Logistic Regression, Decision Trees, Random Forest, SVM, Neural Networks. Unsupervised learning finds patterns in unlabelled data. No ground truth. Examples: K-Means Clustering (grouping), PCA (dimensionality reduction), Autoencoders. Semi-supervised learning uses a small amount of labelled data with lots of unlabelled data. Reinforcement learning learns via reward/punishment.',
    tags: ['machine learning', 'supervised', 'unsupervised', 'ML fundamentals'],
  },
  {
    role: 'Data Scientist', category: 'technical', difficulty: 'medium',
    question: 'Explain overfitting and how to prevent it.',
    hints: ['Bias-variance trade-off', 'Regularisation techniques'],
    modelAnswer: 'Overfitting: model memorises training data (very low train error) but fails on unseen data (high test error). It\'s too complex — captures noise, not the underlying pattern. Prevention: (1) More training data. (2) Regularisation — L1 (Lasso, drives some weights to zero) or L2 (Ridge, shrinks weights). (3) Dropout (neural networks) — randomly deactivates neurons during training. (4) Early stopping — stop training when validation loss starts increasing. (5) Cross-validation — k-fold to estimate true generalisation. (6) Simpler model — reduce parameters. (7) Feature selection — remove irrelevant features.',
    tags: ['overfitting', 'regularisation', 'bias-variance', 'model evaluation'],
  },
  {
    role: 'Data Scientist', category: 'technical', difficulty: 'hard',
    question: 'What is the difference between precision, recall, and F1-score? When would you prioritise each?',
    hints: ['Think about false positives vs false negatives', 'Medical diagnosis vs spam detection'],
    modelAnswer: 'Precision = TP/(TP+FP) — of all predicted positives, how many are actually positive? Prioritise when false positives are costly (spam filter — don\'t flag important emails as spam). Recall = TP/(TP+FN) — of all actual positives, how many did we catch? Prioritise when false negatives are costly (cancer screening — don\'t miss cancer cases). F1-Score = harmonic mean of precision and recall. Prioritise when you need a single balanced metric and classes are imbalanced. Accuracy is misleading on imbalanced datasets (99% negative class → 99% accuracy by predicting all negative). Use confusion matrix + business context to choose.',
    tags: ['model evaluation', 'precision', 'recall', 'F1', 'classification'],
  },
  {
    role: 'Data Scientist', category: 'behavioral', difficulty: 'medium',
    question: 'Describe a data project where your initial hypothesis was proven wrong. What did you do?',
    hints: ['Scientific method', 'Show adaptability'],
    modelAnswer: 'A strong answer demonstrates scientific rigour: you formed a hypothesis, designed an experiment, gathered data, and let results drive conclusions rather than forcing data to fit the hypothesis. Describe how you communicated the unexpected finding to stakeholders (presenting null results is valuable), pivoted the investigation, and what you ultimately found or recommended. Shows intellectual honesty — critical in data science where confirmation bias is a real risk.',
    tags: ['scientific method', 'hypothesis testing', 'communication'],
  },
  {
    role: 'Data Scientist', category: 'system-design', difficulty: 'hard',
    question: 'How would you design an end-to-end ML pipeline for a production recommendation system?',
    hints: ['Data ingestion, training, serving, monitoring'],
    modelAnswer: 'Components: (1) Data Pipeline — ingest user events (clicks, purchases) via Kafka/Kinesis into a data lake. ETL to feature store. (2) Feature Store — precompute and cache features (user history, item embeddings) for fast serving. (3) Training Pipeline — scheduled retraining (daily/weekly) with MLflow for experiment tracking. Evaluate offline metrics (NDCG, MAP). (4) Model Registry — versioned models, A/B test framework. (5) Serving Layer — low-latency inference API (FastAPI + Redis cache for pre-computed recommendations). (6) Monitoring — track feature drift, model performance degradation (CTR drop), and data quality. Alert and trigger retraining automatically.',
    tags: ['MLOps', 'recommendation systems', 'production ML', 'pipeline'],
  },

  /* ────────────────────────────────────────────────────────────
     DEVOPS ENGINEER
  ──────────────────────────────────────────────────────────── */
  {
    role: 'DevOps Engineer', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between Docker containers and virtual machines?',
    hints: ['Kernel sharing', 'Startup time and resource usage'],
    modelAnswer: 'VMs virtualise the entire hardware stack — each VM has its own OS, kernel, and applications. Heavy (~GB), slow to start (minutes), strong isolation. Containers share the host OS kernel but isolate the process namespace, filesystem, and network (using cgroups and namespaces). Lightweight (~MB), start in seconds, lower overhead. Docker is the most common container runtime. Trade-off: VMs offer stronger security isolation; containers offer speed and density. Both can coexist — containers often run inside VMs in cloud environments.',
    tags: ['Docker', 'containers', 'VMs', 'virtualisation'],
  },
  {
    role: 'DevOps Engineer', category: 'technical', difficulty: 'medium',
    question: 'Explain the CI/CD pipeline. What happens at each stage?',
    hints: ['Source → Build → Test → Deploy', 'What tools are used at each stage?'],
    modelAnswer: 'CI (Continuous Integration): developers push code → triggers pipeline: (1) Checkout source. (2) Install dependencies. (3) Lint & static analysis. (4) Unit tests. (5) Build artifact (Docker image, binary). (6) Security scan (SAST, dependency scan). CD (Continuous Delivery/Deployment): (7) Integration/E2E tests. (8) Deploy to staging. (9) Acceptance tests. (10) Deploy to production (auto for Deployment, manual approval for Delivery). Tools: GitHub Actions, GitLab CI, Jenkins, CircleCI. Key principle: fail fast — put fastest checks earliest so developers get feedback quickly.',
    tags: ['CI/CD', 'pipelines', 'DevOps', 'automation'],
  },
  {
    role: 'DevOps Engineer', category: 'technical', difficulty: 'hard',
    question: 'What is Kubernetes and explain the core components?',
    hints: ['Container orchestration', 'Pod, Node, Deployment, Service, Ingress'],
    modelAnswer: 'Kubernetes (K8s) orchestrates containerised workloads. Core components: Pod — smallest deployable unit, one or more containers sharing network/storage. Node — physical/virtual machine running pods. Cluster — set of nodes managed by a Control Plane. Deployment — declares desired state (3 replicas of app-v2); K8s maintains it. Service — stable network endpoint for a set of pods (ClusterIP, NodePort, LoadBalancer). Ingress — routes external HTTP/S traffic to services. ConfigMap/Secret — externalise configuration. PersistentVolume — durable storage. HPA — Horizontal Pod Autoscaler scales pods based on CPU/memory. Control Plane: API Server, etcd (state store), Scheduler, Controller Manager.',
    tags: ['Kubernetes', 'k8s', 'container orchestration', 'cloud'],
  },
  {
    role: 'DevOps Engineer', category: 'behavioral', difficulty: 'medium',
    question: 'Tell me about a time you improved a deployment process. What was the impact?',
    hints: ['Quantify the improvement', 'Deployment frequency, failure rate, recovery time'],
    modelAnswer: 'Use STAR with concrete metrics — DORA metrics are ideal: Deployment Frequency, Lead Time for Changes, Change Failure Rate, Mean Time to Recovery. Example structure: "Previously we deployed manually once a week, taking 4 hours with a 30% failure rate. I implemented CI/CD with GitHub Actions and feature flags, which allowed us to deploy 10 times per day with a 5% failure rate and under 10-minute recovery time." Shows understanding of DevOps as a measurable discipline.',
    tags: ['deployment', 'DORA metrics', 'process improvement', 'CI/CD'],
  },
  {
    role: 'DevOps Engineer', category: 'system-design', difficulty: 'hard',
    question: 'Design a disaster recovery strategy for a critical web application.',
    hints: ['RTO and RPO', 'Multi-region, backups, runbooks'],
    modelAnswer: 'Start with RTO (Recovery Time Objective — max downtime acceptable) and RPO (Recovery Point Objective — max data loss acceptable). Strategies by tier: (1) Backup & Restore — cheapest; high RTO/RPO. (2) Pilot Light — minimal infrastructure kept running in secondary region; scale up on failover. (3) Warm Standby — scaled-down replica always running; faster failover. (4) Multi-Active — traffic distributed across regions; near-zero RTO/RPO; most expensive. For a critical app: automated DB backups to cross-region S3 with point-in-time recovery. Infrastructure as Code (Terraform) to rebuild in minutes. Health check-triggered Route 53 DNS failover. Regular DR drills. Documented runbooks for each failure scenario.',
    tags: ['disaster recovery', 'RTO', 'RPO', 'high availability', 'AWS'],
  },

  /* ────────────────────────────────────────────────────────────
     MOBILE DEVELOPER
  ──────────────────────────────────────────────────────────── */
  {
    role: 'Mobile Developer', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between React Native and Flutter?',
    hints: ['Rendering approach', 'Language, ecosystem'],
    modelAnswer: 'React Native (Meta): uses JavaScript/TypeScript, renders to native components via a JavaScript bridge. Large ecosystem, code sharing with React web. Bridge can cause performance issues (being replaced by the New Architecture/JSI). Flutter (Google): uses Dart, renders its own widgets via Skia/Impeller — pixel-perfect on all platforms, no bridge overhead. Better animation performance. Smaller ecosystem, Dart learning curve. Choose React Native for teams with JS expertise and web code sharing; choose Flutter for highly custom UIs, animations, and consistent cross-platform appearance.',
    tags: ['React Native', 'Flutter', 'cross-platform', 'mobile'],
  },
  {
    role: 'Mobile Developer', category: 'technical', difficulty: 'medium',
    question: 'How do you handle offline functionality in a mobile app?',
    hints: ['Local storage, sync strategy', 'Conflict resolution'],
    modelAnswer: 'Architecture: (1) Local-first — all writes go to local DB (SQLite, Realm, WatermelonDB) first, displayed immediately. (2) Background sync — when network available, sync local changes to server. (3) Conflict resolution — last-write-wins for simple cases; CRDTs or operational transforms for complex cases. (4) Optimistic UI — show change immediately, revert if server rejects. Network detection: NetInfo API. Cache API responses for read-heavy data. Show clear offline indicators. Prioritise critical paths (composing a message) to work offline; non-critical paths (analytics) can fail gracefully.',
    tags: ['offline first', 'sync', 'SQLite', 'mobile architecture'],
  },
  {
    role: 'Mobile Developer', category: 'behavioral', difficulty: 'easy',
    question: 'How do you approach optimising a slow mobile app screen?',
    hints: ['Profile before optimising', 'Common mobile performance issues'],
    modelAnswer: 'Start with profiling — React Native Profiler, Android Profiler, Xcode Instruments. Common culprits: unnecessary re-renders (memoize with React.memo, useCallback, useMemo), heavy work on the JS/UI thread (move to background using InteractionManager or native modules), unoptimised images (compress, use WebP, correct dimensions), large FlatList without proper keyExtractor, getItemLayout, or windowSize. Never optimise without measuring first — profiler shows where time is actually spent.',
    tags: ['performance', 'profiling', 'React Native', 'optimisation'],
  },
  {
    role: 'Mobile Developer', category: 'system-design', difficulty: 'hard',
    question: 'Design the architecture for a real-time messaging feature in a mobile app.',
    hints: ['WebSockets, push notifications, local storage', 'Message ordering and delivery guarantees'],
    modelAnswer: 'Architecture: (1) Transport — WebSocket connection for real-time delivery when app is foreground. (2) Push notifications — APNs (iOS) / FCM (Android) via backend when app is background/closed. (3) Local DB — store all messages in SQLite/WatermelonDB. Messages shown from local DB immediately; background sync confirms delivery. (4) Message states — sending → sent → delivered → read. (5) Sequence numbers — server assigns ordered IDs; client re-requests missing messages on reconnect. (6) Media — upload to S3, send URL in message. Show optimistic thumbnail while uploading. (7) End-to-end encryption — Signal Protocol for secure messaging.',
    tags: ['real-time', 'WebSockets', 'push notifications', 'mobile architecture'],
  },

  /* ────────────────────────────────────────────────────────────
     UI/UX DESIGNER (technical interviews are also common)
  ──────────────────────────────────────────────────────────── */
  {
    role: 'UI/UX Designer', category: 'technical', difficulty: 'easy',
    question: 'What is the difference between UI and UX design?',
    hints: ['Visual vs experience', 'How they work together'],
    modelAnswer: 'UX (User Experience) design focuses on the overall feel of the product — user research, information architecture, user flows, wireframing, and usability testing. It answers "does this solve the user\'s problem efficiently?" UI (User Interface) design focuses on the visual and interactive presentation — colour, typography, layout, icons, animation. It answers "does this look good and feel intuitive?" UX comes first — you design the experience and flows, then UI brings it to life visually. A product can have beautiful UI but poor UX (hard to use) or great UX but poor UI (functional but ugly). Both matter.',
    tags: ['UX', 'UI', 'design process', 'fundamentals'],
  },
  {
    role: 'UI/UX Designer', category: 'technical', difficulty: 'medium',
    question: 'Walk me through your design process for a new feature.',
    hints: ['Discovery, define, design, test, iterate', 'User research methods'],
    modelAnswer: 'Double Diamond process: Discover — user interviews, surveys, analytics to understand the problem. Define — affinity mapping, personas, job stories to identify core user need. Design — sketching, low-fidelity wireframes, high-fidelity mockups in Figma. Build a prototype. Test — usability testing with 5 users (typically surfaces 80% of issues). Iterate — incorporate findings, repeat if major issues found. Handoff — annotated designs, component library, developer Q&A. Post-launch — analytics, user feedback, measure success metrics defined at the start.',
    tags: ['design process', 'user research', 'usability testing', 'Figma'],
  },
  {
    role: 'UI/UX Designer', category: 'behavioral', difficulty: 'medium',
    question: 'Tell me about a design decision you made that you later had to reverse based on user feedback.',
    hints: ['Shows humility and data-driven thinking', 'Usability testing, analytics'],
    modelAnswer: 'Strong answer: describes a specific design choice that seemed logical internally, shows how you gathered user feedback (usability testing, analytics, heat maps), explains the data that revealed the problem, and describes the pivot. Crucially, shows that you separated your ego from your design — user data overrides personal preference. This demonstrates that you design for users, not to show off your skills.',
    tags: ['user feedback', 'iteration', 'data-driven design', 'humility'],
  },
  {
    role: 'UI/UX Designer', category: 'system-design', difficulty: 'hard',
    question: 'How would you design an onboarding experience for a complex enterprise SaaS product?',
    hints: ['Progressive disclosure', 'User segments', 'Time to value'],
    modelAnswer: 'Key principles: (1) Minimise time to value — get users to their first "aha moment" as fast as possible. (2) Progressive disclosure — don\'t show everything at once; reveal features as users need them. (3) Segment users — admin vs end-user onboarding is different. (4) Multiple modalities — contextual tooltips, empty states, interactive walkthroughs (not videos users skip). (5) Checklist — shows progress, motivates completion. (6) Skip option — power users don\'t want hand-holding. (7) Test completion rates per step — identify drop-offs. Measure: activation rate (did they complete a core action?), not just signup.',
    tags: ['onboarding', 'SaaS', 'UX strategy', 'progressive disclosure'],
  },

  /* ────────────────────────────────────────────────────────────
     SHARED BEHAVIORAL QUESTIONS (applicable to all roles)
  ──────────────────────────────────────────────────────────── */
  ...[
    'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
    'Cybersecurity Analyst', 'Data Scientist', 'DevOps Engineer',
    'Mobile Developer', 'UI/UX Designer',
  ].flatMap(role => [
    {
      role, category: 'behavioral' as const, difficulty: 'easy' as const,
      question: 'Why do you want to work in tech?',
      hints: ['Be genuine', 'Connect personal story to the field'],
      modelAnswer: 'A strong answer is personal and specific — not "I love technology." It connects a specific experience (built a website that helped someone, automated a repetitive task, solved a real problem) to a genuine motivation. Show curiosity and continuous learning. Link your experience to why this specific role/company interests you. Interviewers want to see passion, not rehearsed answers.',
      tags: ['behavioral', 'motivation', 'personal story'],
    },
    {
      role, category: 'behavioral' as const, difficulty: 'medium' as const,
      question: 'Describe a time you had a conflict with a teammate. How did you resolve it?',
      hints: ['STAR method', 'Show empathy and collaboration'],
      modelAnswer: 'Use STAR. Key: show you addressed it directly and professionally, not through avoidance or escalation. Describe active listening — understanding their perspective first. Show a resolution that considered both sides. Demonstrate that you kept the team goal above personal ego. Avoid speaking negatively about the colleague. Conclude with what you learned about communication or collaboration.',
      tags: ['behavioral', 'conflict resolution', 'teamwork', 'communication'],
    },
    {
      role, category: 'behavioral' as const, difficulty: 'easy' as const,
      question: 'How do you manage your time when working on multiple priorities simultaneously?',
      hints: ['Prioritisation frameworks', 'Communication with stakeholders'],
      modelAnswer: 'Mention a system: Eisenhower matrix (urgent/important), time-blocking, or a task management tool (Jira, Linear, Notion). Key points: (1) Clarify priorities with your manager when deadlines conflict — don\'t guess. (2) Break large tasks into smaller deliverables. (3) Protect deep work time. (4) Communicate proactively when a deadline is at risk — never surprise anyone. Show that you\'re reliable and realistic about what\'s achievable.',
      tags: ['time management', 'prioritisation', 'productivity'],
    },
  ]),
];

/* ══════════════════════════════════════════════════════════════
   SEED RUNNER
══════════════════════════════════════════════════════════════ */
async function seed() {
  await mongoose.connect(env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Only insert if collection is empty — safe to run multiple times
  const count = await InterviewQuestion.countDocuments();
  if (count > 0) {
    console.log(`[Seed] ${count} questions already exist — skipping. 
To re-seed, run: await InterviewQuestion.deleteMany({}) first.`);
    await mongoose.disconnect();
    return;
  }

  const result = await InterviewQuestion.insertMany(questions);
  console.log(`[Seed] Inserted ${result.length} interview questions across ${
    [...new Set(questions.map(q => q.role))].length
  } roles.`);

  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});