/**
 * src/seeds/runners/course.runner.ts
 *
 * Creates Courses with embedded modules, topics, sessions, and assessments.
 * Auto-enrols students who already belong to the matching programme + track.
 *
 * Dependencies: programme.runner + user.runner must have run first.
 */

import { Types } from "mongoose";
import { Course } from "../../models/Course.model";
import { Programme } from "../../models/Programme.model";
import { Track } from "../../models/Track.model";
import { User } from "../../models/User.model";

// ─────────────────────────────────────────────────────────────────
// LOGGER
// ─────────────────────────────────────────────────────────────────
const log = {
  success: (msg: string) => console.log(`\x1b[32m    ✔  ${msg}\x1b[0m`),
  warn: (msg: string) => console.log(`\x1b[33m    ⚠  ${msg}\x1b[0m`),
  error: (msg: string) => console.log(`\x1b[31m    ✖  ${msg}\x1b[0m`),
  title: (msg: string) => console.log(`\n\x1b[1m\x1b[36m  ▸ ${msg}\x1b[0m`),
  divider: () => console.log(`\x1b[90m    ${"─".repeat(50)}\x1b[0m`),
};

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────
function daysFromNow(n: number, hour = 9): Date {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(hour, 0, 0, 0);
  return d;
}

// ─────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────
interface TopicDef {
  title: string;
  description?: string;
  orderIndex: number;
  resourceUrls?: string[];
}

interface ModuleDef {
  title: string;
  description?: string;
  orderIndex: number;
  weekNumber?: number;
  topics: TopicDef[];
}

interface AssessmentDef {
  title: string;
  type: "QUIZ" | "ASSIGNMENT" | "PROJECT" | "EXAM";
  description?: string;
  dueDaysFromNow?: number;
  totalMarks: number;
  weightPercent: number;
}

interface SessionDef {
  title: string;
  dayOffset: number;
  hour: number;
  durationMins: number;
  mode: "IN_PERSON" | "ONLINE" | "HYBRID";
  location?: string;
  meetingLink?: string;
}

interface CourseDef {
  programmeCode: string;
  trackCode: string;
  facultyEmail: string;
  code: string;
  title: string;
  description: string;
  semester: string;
  tags: string[];
  startDayOffset: number;
  endDayOffset: number;
  maxEnrollment?: number;
  modules: ModuleDef[];
  assessments: AssessmentDef[];
  sessions: SessionDef[];
}

// ─────────────────────────────────────────────────────────────────
// COURSE DATA
// Structure: Programme → Track → Course → Modules → Topics
// ─────────────────────────────────────────────────────────────────
const COURSES: CourseDef[] = [
  /**
   * BATCH 1 — SOFTWARE ENGINEERING (SE)
   * Tracks: FE (enriched + 2 new), BE (enriched + 2 new), FS (2 new from scratch)
   *
   * Rules applied:
   *  - Every topic has 3 resourceUrls: [YouTube #1, YouTube #2, Official Docs/Tutorial]
   *  - Min 3 modules per course, 3–4 topics per module
   *  - Min 3 assessments, min 4 sessions per course
   *
   * Drop this COURSES array into course.runner.ts
   * replacing the existing COURSES constant.
   */

  // ══════════════════════════════════════════════════════════════
  // SE / FRONTEND (FE)
  // ══════════════════════════════════════════════════════════════

  // ─── SE-FE-101: JavaScript Fundamentals (ENRICHED) ───────────
  {
    programmeCode: "SE",
    trackCode: "FE",
    facultyEmail: "james.okafor@faculty.com",
    code: "SE-FE-101",
    title: "JavaScript Fundamentals",
    description:
      "Core JavaScript: syntax, DOM manipulation, and async programming. The essential starting point for every frontend developer.",
    semester: "2025-Spring",
    tags: ["javascript", "beginner", "web"],
    startDayOffset: 1,
    endDayOffset: 56,
    maxEnrollment: 30,
    modules: [
      {
        title: "Module 1: Core Syntax & Basics",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Variables, types, functions, and control flow — the building blocks of JavaScript.",
        topics: [
          {
            title: "Variables & Data Types",
            orderIndex: 0,
            description:
              "Understanding var, let, const and JavaScript primitive types.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=hdI2bqOjy3c",
              "https://www.youtube.com/watch?v=PkZNo7MFNFg",
              "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Data_structures",
            ],
          },
          {
            title: "Functions & Scope",
            orderIndex: 1,
            description:
              "Declaring functions, arrow functions, closures, and understanding scope.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=N8ap4k_1QEQ",
              "https://www.youtube.com/watch?v=xUI5Tsl2JpY",
              "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions",
            ],
          },
          {
            title: "Control Flow",
            orderIndex: 2,
            description: "if/else, switch, loops, and error handling.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=IsG4Xd6LlsM",
              "https://www.youtube.com/watch?v=JloLGV9DmtQ",
              "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling",
            ],
          },
          {
            title: "Arrays & Objects",
            orderIndex: 3,
            description:
              "Working with arrays, objects, destructuring, and the spread operator.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=oigfaZ5ApsM",
              "https://www.youtube.com/watch?v=7e-5P8wivuM",
              "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array",
            ],
          },
        ],
      },
      {
        title: "Module 2: DOM & Events",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Interacting with the browser document and responding to user events.",
        topics: [
          {
            title: "DOM Selection & Manipulation",
            orderIndex: 0,
            description:
              "Querying elements, changing content, and modifying styles dynamically.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=0ik6X4DJKCc",
              "https://www.youtube.com/watch?v=wiozYyXQEVk",
              "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction",
            ],
          },
          {
            title: "Event Listeners",
            orderIndex: 1,
            description:
              "Attaching events to elements, event bubbling, and delegation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=XF1_MlZ5l6M",
              "https://www.youtube.com/watch?v=jqU3uaRgQyQ",
              "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener",
            ],
          },
          {
            title: "Form Handling & Validation",
            orderIndex: 2,
            description:
              "Capturing form input, preventing default behaviour, and client-side validation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=SBmSRK3feww",
              "https://www.youtube.com/watch?v=In0nB0ABaUk",
              "https://developer.mozilla.org/en-US/docs/Learn/Forms/Sending_and_retrieving_form_data",
            ],
          },
        ],
      },
      {
        title: "Module 3: Async JavaScript",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Handling asynchronous operations — callbacks, promises, async/await, and fetching data.",
        topics: [
          {
            title: "Callbacks & Promises",
            orderIndex: 0,
            description:
              "Understanding the callback pattern and upgrading to Promises.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=PoRJizFvM7s",
              "https://www.youtube.com/watch?v=DHvZLI7Db8E",
              "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises",
            ],
          },
          {
            title: "Async / Await",
            orderIndex: 1,
            description:
              "Writing clean async code with async/await and handling errors with try/catch.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=V_Kr9OSfDeU",
              "https://www.youtube.com/watch?v=vn3tm0quoqE",
              "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous/Promises",
            ],
          },
          {
            title: "Fetch API & REST",
            orderIndex: 2,
            description:
              "Making HTTP requests with the Fetch API and consuming REST endpoints.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=cuEtnrL9-H0",
              "https://www.youtube.com/watch?v=Oive66jrwBs",
              "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
            ],
          },
          {
            title: "ES6+ Modern Features",
            orderIndex: 3,
            description:
              "Template literals, modules, optional chaining, and other modern JS syntax.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=NCwa_xi0Uuc",
              "https://www.youtube.com/watch?v=WZQc7RUAg18",
              "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz 1 — JS Basics",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — DOM App",
        type: "ASSIGNMENT",
        dueDaysFromNow: 28,
        totalMarks: 50,
        weightPercent: 20,
      },
      {
        title: "Midterm Exam",
        type: "EXAM",
        dueDaysFromNow: 35,
        totalMarks: 100,
        weightPercent: 30,
      },
      {
        title: "Final Project — JS Web App",
        type: "PROJECT",
        dueDaysFromNow: 56,
        totalMarks: 100,
        weightPercent: 40,
      },
    ],
    sessions: [
      {
        title: "Week 1 — JS Basics",
        dayOffset: 1,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 2 — Functions & Scope",
        dayOffset: 8,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 3 — DOM",
        dayOffset: 15,
        hour: 9,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-fe-101-w3",
      },
      {
        title: "Week 4 — Events & Forms",
        dayOffset: 22,
        hour: 9,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-fe-101-w4",
      },
      {
        title: "Week 5 — Async JS",
        dayOffset: 29,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 6 — Fetch & APIs",
        dayOffset: 36,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
    ],
  },

  // ─── SE-FE-201: React & Modern Frontend (ENRICHED) ───────────
  {
    programmeCode: "SE",
    trackCode: "FE",
    facultyEmail: "james.okafor@faculty.com",
    code: "SE-FE-201",
    title: "React & Modern Frontend",
    description:
      "Component-based UI development with React, hooks, routing, and state management.",
    semester: "2025-Spring",
    tags: ["react", "javascript", "intermediate"],
    startDayOffset: 7,
    endDayOffset: 63,
    modules: [
      {
        title: "Module 1: React Fundamentals",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Setting up React and understanding the core concepts of components, props, and state.",
        topics: [
          {
            title: "Components & JSX",
            orderIndex: 0,
            description:
              "Creating functional components, JSX syntax, and rendering elements.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Ke90Tje7VS0",
              "https://www.youtube.com/watch?v=w7ejDZ8SWv8",
              "https://react.dev/learn/your-first-component",
            ],
          },
          {
            title: "Props & State",
            orderIndex: 1,
            description:
              "Passing data with props, managing local state with useState.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=4UZrsTqkcW4",
              "https://www.youtube.com/watch?v=O6P86uwfdR0",
              "https://react.dev/learn/passing-props-to-a-component",
            ],
          },
          {
            title: "Event Handling in React",
            orderIndex: 2,
            description:
              "Handling user events, synthetic events, and updating state on interaction.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=8pDqJVdNa44",
              "https://www.youtube.com/watch?v=ZNMJ7bmoT0E",
              "https://react.dev/learn/responding-to-events",
            ],
          },
          {
            title: "Lists, Keys & Conditional Rendering",
            orderIndex: 3,
            description:
              "Rendering dynamic lists, using keys correctly, and conditional UI patterns.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=jA4i4RIVpBY",
              "https://www.youtube.com/watch?v=Y2fuGRfJnco",
              "https://react.dev/learn/rendering-lists",
            ],
          },
        ],
      },
      {
        title: "Module 2: Hooks & Side Effects",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Using React hooks for state, side effects, context, and building reusable logic.",
        topics: [
          {
            title: "useState & useEffect",
            orderIndex: 0,
            description:
              "Managing state and performing side effects like data fetching and subscriptions.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=O6P86uwfdR0",
              "https://www.youtube.com/watch?v=-4XpG5_Lj_o",
              "https://react.dev/reference/react/useState",
            ],
          },
          {
            title: "useContext & Global State",
            orderIndex: 1,
            description:
              "Sharing state across the component tree without prop drilling.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=5LrDIWkK_Bc",
              "https://www.youtube.com/watch?v=t9WmZFnE6Hg",
              "https://react.dev/reference/react/useContext",
            ],
          },
          {
            title: "Custom Hooks",
            orderIndex: 2,
            description:
              "Extracting and reusing stateful logic with custom hooks.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=6ThXsUwLWvc",
              "https://www.youtube.com/watch?v=J-g9ZJha8FE",
              "https://react.dev/learn/reusing-logic-with-custom-hooks",
            ],
          },
        ],
      },
      {
        title: "Module 3: Routing & State Management",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Building multi-page apps with React Router and managing complex state at scale.",
        topics: [
          {
            title: "React Router v6",
            orderIndex: 0,
            description:
              "Setting up client-side routing, nested routes, and navigation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Ul3y1LXxzdU",
              "https://www.youtube.com/watch?v=oTIJunBa6MA",
              "https://reactrouter.com/en/main/start/tutorial",
            ],
          },
          {
            title: "Redux Toolkit",
            orderIndex: 1,
            description:
              "Centralised state management with Redux Toolkit slices and selectors.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=bbkBuqC1rU4",
              "https://www.youtube.com/watch?v=iBUJVy8phqw",
              "https://redux-toolkit.js.org/introduction/getting-started",
            ],
          },
          {
            title: "React Query for Data Fetching",
            orderIndex: 2,
            description:
              "Server-state management, caching, background sync with TanStack Query.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=r8Dg0KVnfMA",
              "https://www.youtube.com/watch?v=novnyCaa7To",
              "https://tanstack.com/query/latest/docs/framework/react/overview",
            ],
          },
          {
            title: "React Hook Form",
            orderIndex: 3,
            description:
              "Performant, flexible form management with validation in React.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=RkXv4AXXC_4",
              "https://www.youtube.com/watch?v=bU_eq8qyjic",
              "https://react-hook-form.com/get-started",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — React Basics",
        type: "QUIZ",
        dueDaysFromNow: 21,
        totalMarks: 30,
        weightPercent: 15,
      },
      {
        title: "Assignment — Hook-Driven App",
        type: "ASSIGNMENT",
        dueDaysFromNow: 42,
        totalMarks: 50,
        weightPercent: 25,
      },
      {
        title: "Final Project — Full React UI",
        type: "PROJECT",
        dueDaysFromNow: 63,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Components & JSX",
        dayOffset: 7,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 2 — Props & State",
        dayOffset: 14,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 3 — Hooks",
        dayOffset: 21,
        hour: 10,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-fe-201-w3",
      },
      {
        title: "Week 4 — Routing",
        dayOffset: 28,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 5 — State Management",
        dayOffset: 35,
        hour: 10,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-fe-201-w5",
      },
      {
        title: "Week 6 — Forms & Project",
        dayOffset: 42,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
    ],
  },

  // ─── SE-FE-301: Vue.js Development (NEW) ─────────────────────
  {
    programmeCode: "SE",
    trackCode: "FE",
    facultyEmail: "james.okafor@faculty.com",
    code: "SE-FE-301",
    title: "Vue.js Development",
    description:
      "Progressive JavaScript framework — building reactive UIs with Vue 3, Composition API, Pinia, and Vue Router.",
    semester: "2025-Spring",
    tags: ["vuejs", "javascript", "intermediate"],
    startDayOffset: 10,
    endDayOffset: 66,
    modules: [
      {
        title: "Module 1: Vue 3 Fundamentals",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Vue instance, template syntax, directives, and reactive data binding.",
        topics: [
          {
            title: "Vue Instance & Template Syntax",
            orderIndex: 0,
            description:
              "Creating a Vue app, interpolation, expressions, and the v-bind directive.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=YrxBCBibVo0",
              "https://www.youtube.com/watch?v=qZXt1Aom3Cs",
              "https://vuejs.org/guide/essentials/template-syntax.html",
            ],
          },
          {
            title: "Directives — v-if, v-for, v-model",
            orderIndex: 1,
            description:
              "Conditional rendering, list rendering, and two-way data binding.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=1GNsWa_EZdw",
              "https://www.youtube.com/watch?v=e-E6UlyCiME",
              "https://vuejs.org/guide/essentials/list.html",
            ],
          },
          {
            title: "Computed Properties & Watchers",
            orderIndex: 2,
            description:
              "Deriving state with computed properties and reacting to changes with watchers.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=aPDEtNsGMO0",
              "https://www.youtube.com/watch?v=T73d4pCqXFU",
              "https://vuejs.org/guide/essentials/computed.html",
            ],
          },
          {
            title: "Components & Props",
            orderIndex: 3,
            description:
              "Defining reusable components, passing props, and emitting events.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=iDVBjOCBWAk",
              "https://www.youtube.com/watch?v=Ar8OLojKTeU",
              "https://vuejs.org/guide/components/props.html",
            ],
          },
        ],
      },
      {
        title: "Module 2: Composition API",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Modern Vue 3 development with the Composition API and the setup() pattern.",
        topics: [
          {
            title: "setup() & ref / reactive",
            orderIndex: 0,
            description:
              "Using the Composition API entry point, ref and reactive for state.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=V-kxBWcMJHY",
              "https://www.youtube.com/watch?v=bwItFdPt-6M",
              "https://vuejs.org/guide/extras/composition-api-faq.html",
            ],
          },
          {
            title: "Lifecycle Hooks in Composition API",
            orderIndex: 1,
            description:
              "onMounted, onUpdated, onUnmounted and their use cases.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=UmAFYkSSmFM",
              "https://www.youtube.com/watch?v=1GNsWa_EZdw",
              "https://vuejs.org/guide/essentials/lifecycle.html",
            ],
          },
          {
            title: "Composables — Reusable Logic",
            orderIndex: 2,
            description:
              "Extracting and sharing logic across components with composable functions.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=lOxxBlFHqww",
              "https://www.youtube.com/watch?v=MRfntsMCyYY",
              "https://vuejs.org/guide/reusability/composables.html",
            ],
          },
        ],
      },
      {
        title: "Module 3: Vue Router & Pinia",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Client-side routing with Vue Router and state management with Pinia.",
        topics: [
          {
            title: "Vue Router — Setup & Navigation",
            orderIndex: 0,
            description:
              "Defining routes, dynamic routes, route params, and programmatic navigation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=juocv4AtrHo",
              "https://www.youtube.com/watch?v=e-E6UlyCiME",
              "https://router.vuejs.org/guide/",
            ],
          },
          {
            title: "Pinia State Management",
            orderIndex: 1,
            description:
              "Stores, state, getters, and actions — the modern Vuex replacement.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Ok6G_bWNKaA",
              "https://www.youtube.com/watch?v=JGC7aAC-3y8",
              "https://pinia.vuejs.org/introduction.html",
            ],
          },
          {
            title: "API Integration & Axios",
            orderIndex: 2,
            description:
              "Fetching external data with Axios and integrating with Vue components.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=6LyagkoRWYA",
              "https://www.youtube.com/watch?v=mWPIFkuCjJk",
              "https://axios-http.com/docs/intro",
            ],
          },
          {
            title: "Building & Deploying Vue Apps",
            orderIndex: 3,
            description:
              "Vite build pipeline, environment variables, and deploying to Netlify/Vercel.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=LQQ3CR2JTX8",
              "https://www.youtube.com/watch?v=1GnbYIr4sRc",
              "https://vitejs.dev/guide/",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Vue Fundamentals",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — Vue Component Library",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Midterm — Composition API App",
        type: "EXAM",
        dueDaysFromNow: 42,
        totalMarks: 80,
        weightPercent: 25,
      },
      {
        title: "Final Project — Full Vue SPA",
        type: "PROJECT",
        dueDaysFromNow: 66,
        totalMarks: 100,
        weightPercent: 35,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Vue Basics",
        dayOffset: 10,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 2 — Directives",
        dayOffset: 17,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 3 — Components & Props",
        dayOffset: 24,
        hour: 10,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-fe-301-w3",
      },
      {
        title: "Week 4 — Composition API",
        dayOffset: 31,
        hour: 10,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-fe-301-w4",
      },
      {
        title: "Week 5 — Vue Router & Pinia",
        dayOffset: 38,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 6 — Project Workshop",
        dayOffset: 45,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
    ],
  },

  // ─── SE-FE-302: TypeScript for Frontend (NEW) ────────────────
  {
    programmeCode: "SE",
    trackCode: "FE",
    facultyEmail: "james.okafor@faculty.com",
    code: "SE-FE-302",
    title: "TypeScript for Frontend Development",
    description:
      "Adding strong typing to JavaScript — TypeScript fundamentals, generics, and integration with React.",
    semester: "2025-Summer",
    tags: ["typescript", "javascript", "react", "intermediate"],
    startDayOffset: 14,
    endDayOffset: 70,
    modules: [
      {
        title: "Module 1: TypeScript Fundamentals",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Types, interfaces, enums, and why TypeScript improves large codebases.",
        topics: [
          {
            title: "Types, Interfaces & Type Aliases",
            orderIndex: 0,
            description:
              "Primitive types, union types, intersection types, interfaces vs type aliases.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=BwuLxPH8IDs",
              "https://www.youtube.com/watch?v=d56mG7DezGs",
              "https://www.typescriptlang.org/docs/handbook/2/types-from-types.html",
            ],
          },
          {
            title: "Functions & Type Annotations",
            orderIndex: 1,
            description:
              "Typing function parameters, return types, optional and default params.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ahCwqrYpIuM",
              "https://www.youtube.com/watch?v=ydkQlJhodio",
              "https://www.typescriptlang.org/docs/handbook/2/functions.html",
            ],
          },
          {
            title: "Classes & Access Modifiers",
            orderIndex: 2,
            description:
              "OOP in TypeScript — classes, inheritance, public/private/protected.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=OsFwOzr3_sE",
              "https://www.youtube.com/watch?v=Ma57kW5a_4M",
              "https://www.typescriptlang.org/docs/handbook/2/classes.html",
            ],
          },
          {
            title: "Enums & Utility Types",
            orderIndex: 3,
            description:
              "Using enums for named constants and built-in utility types like Partial, Pick, Omit.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=jjMbPt_H3RQ",
              "https://www.youtube.com/watch?v=nVofz37uORI",
              "https://www.typescriptlang.org/docs/handbook/utility-types.html",
            ],
          },
        ],
      },
      {
        title: "Module 2: Advanced TypeScript",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Generics, type guards, mapped types, and conditional types.",
        topics: [
          {
            title: "Generics",
            orderIndex: 0,
            description:
              "Writing reusable, type-safe functions and data structures with generics.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=nViEqpgwxHE",
              "https://www.youtube.com/watch?v=EcCTIExsqmI",
              "https://www.typescriptlang.org/docs/handbook/2/generics.html",
            ],
          },
          {
            title: "Type Guards & Narrowing",
            orderIndex: 1,
            description:
              "Narrowing union types at runtime with typeof, instanceof, and custom guards.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=BYBHZqFHqxQ",
              "https://www.youtube.com/watch?v=iBUJVy8phqw",
              "https://www.typescriptlang.org/docs/handbook/2/narrowing.html",
            ],
          },
          {
            title: "Mapped & Conditional Types",
            orderIndex: 2,
            description:
              "Building new types from existing ones programmatically.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Vx5AZbZpX8o",
              "https://www.youtube.com/watch?v=DqAFSPIFhJs",
              "https://www.typescriptlang.org/docs/handbook/2/mapped-types.html",
            ],
          },
        ],
      },
      {
        title: "Module 3: TypeScript with React",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Applying TypeScript in real React projects — typed components, hooks, and APIs.",
        topics: [
          {
            title: "Typing React Components & Props",
            orderIndex: 0,
            description:
              "Typing functional components, prop interfaces, and children.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=TPACABQTHvM",
              "https://www.youtube.com/watch?v=1jMJDbq7ZX4",
              "https://react.dev/learn/typescript",
            ],
          },
          {
            title: "Typing Hooks & Events",
            orderIndex: 1,
            description:
              "Correctly typing useState, useRef, useReducer, and DOM event handlers.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=F-46sKPhVoA",
              "https://www.youtube.com/watch?v=fOOKMKCjVZk",
              "https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/hooks",
            ],
          },
          {
            title: "API Calls & Typed Responses",
            orderIndex: 2,
            description:
              "Typing Axios/Fetch responses and building type-safe data layers.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=r6mSMEMCMOg",
              "https://www.youtube.com/watch?v=Nwf6wr46pFA",
              "https://axios-http.com/docs/req_config",
            ],
          },
          {
            title: "TypeScript Config & Tooling",
            orderIndex: 3,
            description:
              "tsconfig.json, strict mode, path aliases, and integrating with Vite/Webpack.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=lLDt9JBdEXs",
              "https://www.youtube.com/watch?v=WUboy4oNDv8",
              "https://www.typescriptlang.org/tsconfig",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — TS Types & Interfaces",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — Refactor JS to TS",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Final Project — Typed React App",
        type: "PROJECT",
        dueDaysFromNow: 70,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — TS Fundamentals",
        dayOffset: 14,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 2 — Interfaces & Enums",
        dayOffset: 21,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 3 — Generics",
        dayOffset: 28,
        hour: 11,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-fe-302-w3",
      },
      {
        title: "Week 4 — React + TypeScript",
        dayOffset: 35,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 5 — Typed APIs",
        dayOffset: 42,
        hour: 11,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-fe-302-w5",
      },
      {
        title: "Week 6 — Project Review",
        dayOffset: 49,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // SE / BACKEND (BE)
  // ══════════════════════════════════════════════════════════════

  // ─── SE-BE-101: Node.js & REST APIs (ENRICHED) ───────────────
  {
    programmeCode: "SE",
    trackCode: "BE",
    facultyEmail: "kelechi.eze@faculty.com",
    code: "SE-BE-101",
    title: "Node.js & REST APIs",
    description:
      "Server-side JavaScript with Node.js, Express, MongoDB, and RESTful API design principles.",
    semester: "2025-Spring",
    tags: ["nodejs", "express", "backend", "api", "beginner"],
    startDayOffset: 2,
    endDayOffset: 58,
    modules: [
      {
        title: "Module 1: Node.js Basics",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Understanding the Node.js runtime, modules, the npm ecosystem, and the file system.",
        topics: [
          {
            title: "Node.js Runtime & Event Loop",
            orderIndex: 0,
            description:
              "How Node.js works under the hood — the event loop, non-blocking I/O, and V8.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ENrzD9HAZK4",
              "https://www.youtube.com/watch?v=8aGhZQkoFbQ",
              "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs",
            ],
          },
          {
            title: "CommonJS Modules & npm",
            orderIndex: 1,
            description:
              "require/module.exports, package.json, and managing project dependencies.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=xHLd36QoS4k",
              "https://www.youtube.com/watch?v=jnnpLgtDHGk",
              "https://nodejs.org/en/learn/getting-started/an-introduction-to-the-npm-package-manager",
            ],
          },
          {
            title: "File System & Streams",
            orderIndex: 2,
            description:
              "Reading and writing files, working with streams and buffers.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=U57kU311-nE",
              "https://www.youtube.com/watch?v=GlybFFMXXmQ",
              "https://nodejs.org/en/learn/manipulating-files/nodejs-file-stats",
            ],
          },
        ],
      },
      {
        title: "Module 2: Express & Routing",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Building HTTP servers with Express — routing, middleware, validation, and error handling.",
        topics: [
          {
            title: "Express Setup & Basic Routing",
            orderIndex: 0,
            description:
              "Creating an Express server, defining routes, and handling HTTP methods.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=L72fhGm1tfE",
              "https://www.youtube.com/watch?v=SccSCuHhOw0",
              "https://expressjs.com/en/starter/installing.html",
            ],
          },
          {
            title: "Middleware & Request Pipeline",
            orderIndex: 1,
            description:
              "Built-in, third-party, and custom middleware — cors, helmet, morgan.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=lY6icfhap2o",
              "https://www.youtube.com/watch?v=-lRgL9kj_h0",
              "https://expressjs.com/en/guide/using-middleware.html",
            ],
          },
          {
            title: "Request Validation with Joi/Zod",
            orderIndex: 2,
            description:
              "Validating request bodies, params, and query strings before processing.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=u9kxYilQ9l8",
              "https://www.youtube.com/watch?v=AeB62ClrVMI",
              "https://zod.dev/?id=introduction",
            ],
          },
          {
            title: "Error Handling Patterns",
            orderIndex: 3,
            description:
              "Centralised error handling, custom error classes, and async error propagation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=DyqVqaf1KnA",
              "https://www.youtube.com/watch?v=w1V2SdzdQBs",
              "https://expressjs.com/en/guide/error-handling.html",
            ],
          },
        ],
      },
      {
        title: "Module 3: Database & Authentication",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Persisting data with MongoDB/Mongoose, full CRUD operations, and JWT authentication.",
        topics: [
          {
            title: "MongoDB & Mongoose ODM",
            orderIndex: 0,
            description:
              "Connecting to MongoDB, defining schemas, models, and relationships.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=DZBGEVgL2eE",
              "https://www.youtube.com/watch?v=fnpmR6Q5lEc",
              "https://mongoosejs.com/docs/index.html",
            ],
          },
          {
            title: "CRUD Operations & Querying",
            orderIndex: 1,
            description:
              "Create, read, update, delete operations with Mongoose, filtering, and pagination.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=-56x56UppqQ",
              "https://www.youtube.com/watch?v=1sSRl3yGmUs",
              "https://mongoosejs.com/docs/queries.html",
            ],
          },
          {
            title: "JWT Authentication & Authorisation",
            orderIndex: 2,
            description:
              "Implementing signup, login, JWT access tokens, and route protection middleware.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=mbsmsi7l3r4",
              "https://www.youtube.com/watch?v=7Q17ubqLfaM",
              "https://jwt.io/introduction",
            ],
          },
          {
            title: "API Testing with Postman",
            orderIndex: 3,
            description:
              "Testing REST endpoints, writing collections, and automating tests in Postman.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=VywxIQ2ZXw4",
              "https://www.youtube.com/watch?v=cGn_LTFCif0",
              "https://learning.postman.com/docs/getting-started/first-steps/sending-the-first-request/",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Node & Express Basics",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — Build a REST API",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Final Project — Full API with Auth",
        type: "PROJECT",
        dueDaysFromNow: 58,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Node.js Intro",
        dayOffset: 2,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — Express Routing",
        dayOffset: 9,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Middleware",
        dayOffset: 16,
        hour: 11,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-be-101-w3",
      },
      {
        title: "Week 4 — MongoDB",
        dayOffset: 23,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 5 — Auth & JWT",
        dayOffset: 30,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 6 — API Testing",
        dayOffset: 37,
        hour: 11,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-be-101-w6",
      },
    ],
  },

  // ─── SE-BE-201: PHP & Laravel (NEW) ──────────────────────────
  {
    programmeCode: "SE",
    trackCode: "BE",
    facultyEmail: "kelechi.eze@faculty.com",
    code: "SE-BE-201",
    title: "PHP & Laravel",
    description:
      "Server-side web development with PHP and the Laravel framework — MVC, Eloquent ORM, Blade, and REST APIs.",
    semester: "2025-Summer",
    tags: ["php", "laravel", "backend", "intermediate"],
    startDayOffset: 5,
    endDayOffset: 61,
    modules: [
      {
        title: "Module 1: PHP Fundamentals",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Core PHP syntax, OOP principles, and working with forms and sessions.",
        topics: [
          {
            title: "PHP Syntax & Data Types",
            orderIndex: 0,
            description:
              "Variables, arrays, strings, control flow, and functions in PHP.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=OK_JCtrrv-c",
              "https://www.youtube.com/watch?v=2eebptXfEvw",
              "https://www.w3schools.com/php/",
            ],
          },
          {
            title: "OOP in PHP",
            orderIndex: 1,
            description:
              "Classes, objects, inheritance, interfaces, traits, and namespaces.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Anz0ArcQ5kI",
              "https://www.youtube.com/watch?v=GlN9Aqe3M0k",
              "https://www.php.net/manual/en/language.oop5.php",
            ],
          },
          {
            title: "Forms, Sessions & Cookies",
            orderIndex: 2,
            description:
              "Handling POST/GET forms, managing sessions, and working with cookies.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=oECvFPNRetw",
              "https://www.youtube.com/watch?v=P6LPltiDsp8",
              "https://www.php.net/manual/en/reserved.variables.session.php",
            ],
          },
          {
            title: "PHP & MySQL (PDO)",
            orderIndex: 3,
            description:
              "Connecting to MySQL using PDO, prepared statements, and preventing SQL injection.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=DEZGW35TIZQ",
              "https://www.youtube.com/watch?v=4MQSiDGmEwU",
              "https://www.php.net/manual/en/book.pdo.php",
            ],
          },
        ],
      },
      {
        title: "Module 2: Laravel MVC",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Getting started with Laravel — routing, controllers, views with Blade, and Eloquent ORM.",
        topics: [
          {
            title: "Laravel Setup & Routing",
            orderIndex: 0,
            description:
              "Installing Laravel via Composer, artisan CLI, and defining web/API routes.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=MFh0Fd7BsjE",
              "https://www.youtube.com/watch?v=376vZ1wNYPA",
              "https://laravel.com/docs/routing",
            ],
          },
          {
            title: "Controllers & Blade Templates",
            orderIndex: 1,
            description:
              "Resource controllers, passing data to Blade views, layouts, and partials.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ImtZ5yENzgE",
              "https://www.youtube.com/watch?v=qJhBHm9MQIs",
              "https://laravel.com/docs/blade",
            ],
          },
          {
            title: "Eloquent ORM & Migrations",
            orderIndex: 2,
            description:
              "Defining Eloquent models, running migrations, and CRUD with the ORM.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=gtDFS6cZAm4",
              "https://www.youtube.com/watch?v=4VFp0faqdHg",
              "https://laravel.com/docs/eloquent",
            ],
          },
          {
            title: "Relationships & Seeders",
            orderIndex: 3,
            description:
              "hasOne, hasMany, belongsTo relationships and seeding the database with Factories.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=mJHtkDQl4bI",
              "https://www.youtube.com/watch?v=LXRGn12aXMM",
              "https://laravel.com/docs/eloquent-relationships",
            ],
          },
        ],
      },
      {
        title: "Module 3: Laravel APIs & Auth",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Building RESTful APIs with Laravel, authentication with Sanctum, and testing.",
        topics: [
          {
            title: "Building REST APIs in Laravel",
            orderIndex: 0,
            description:
              "API resource controllers, JSON responses, API resources and collections.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=YGqCZjdgJJk",
              "https://www.youtube.com/watch?v=xvqPEEpRBJ4",
              "https://laravel.com/docs/eloquent-resources",
            ],
          },
          {
            title: "Laravel Sanctum Authentication",
            orderIndex: 1,
            description:
              "Token-based API authentication and SPA auth with Sanctum.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=MT-GJISB7Ng",
              "https://www.youtube.com/watch?v=aIkpFPhbqRo",
              "https://laravel.com/docs/sanctum",
            ],
          },
          {
            title: "Validation & Form Requests",
            orderIndex: 2,
            description:
              "Laravel validation rules, custom Form Request classes, and error messages.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Cak6E0VRNBM",
              "https://www.youtube.com/watch?v=9Kn9xIE5dXM",
              "https://laravel.com/docs/validation",
            ],
          },
          {
            title: "Testing with PHPUnit & Pest",
            orderIndex: 3,
            description:
              "Writing feature and unit tests for Laravel applications.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=DRhhfy2sG1c",
              "https://www.youtube.com/watch?v=BdGiW73g8Co",
              "https://laravel.com/docs/testing",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — PHP & OOP",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — Laravel CRUD App",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Midterm — Eloquent & Blade",
        type: "EXAM",
        dueDaysFromNow: 42,
        totalMarks: 80,
        weightPercent: 25,
      },
      {
        title: "Final Project — Laravel API",
        type: "PROJECT",
        dueDaysFromNow: 61,
        totalMarks: 100,
        weightPercent: 35,
      },
    ],
    sessions: [
      {
        title: "Week 1 — PHP Basics",
        dayOffset: 5,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — PHP OOP & MySQL",
        dayOffset: 12,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Laravel Setup",
        dayOffset: 19,
        hour: 11,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-be-201-w3",
      },
      {
        title: "Week 4 — Eloquent & Blade",
        dayOffset: 26,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 5 — APIs & Sanctum",
        dayOffset: 33,
        hour: 11,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 6 — Testing & Deploy",
        dayOffset: 40,
        hour: 11,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-be-201-w6",
      },
    ],
  },

  // ─── SE-BE-202: PostgreSQL & Database Design (NEW) ───────────
  {
    programmeCode: "SE",
    trackCode: "BE",
    facultyEmail: "kelechi.eze@faculty.com",
    code: "SE-BE-202",
    title: "PostgreSQL & Database Design",
    description:
      "Relational database fundamentals — schema design, advanced SQL, indexing, and using PostgreSQL in backend apps.",
    semester: "2025-Summer",
    tags: ["postgresql", "sql", "database", "backend", "intermediate"],
    startDayOffset: 8,
    endDayOffset: 64,
    modules: [
      {
        title: "Module 1: Relational Database Fundamentals",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Database design principles — tables, relationships, normalisation, and ER diagrams.",
        topics: [
          {
            title: "Relational Concepts & ER Diagrams",
            orderIndex: 0,
            description:
              "Tables, primary keys, foreign keys, and designing entity-relationship diagrams.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ztHopE5Wnpc",
              "https://www.youtube.com/watch?v=QpdhBUYk7Kk",
              "https://www.postgresql.org/docs/current/tutorial-concepts.html",
            ],
          },
          {
            title: "Normalisation (1NF, 2NF, 3NF)",
            orderIndex: 1,
            description: "Eliminating redundancy through normalisation forms.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=GFQaEYEc8_8",
              "https://www.youtube.com/watch?v=J-drts3N9Yc",
              "https://www.postgresql.org/docs/current/ddl.html",
            ],
          },
          {
            title: "PostgreSQL Setup & psql CLI",
            orderIndex: 2,
            description:
              "Installing PostgreSQL, using psql, creating databases, users, and roles.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=qw--VYLpxG4",
              "https://www.youtube.com/watch?v=SpfIwlAYaKk",
              "https://www.postgresql.org/docs/current/tutorial-start.html",
            ],
          },
        ],
      },
      {
        title: "Module 2: SQL Deep Dive",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Advanced SQL — complex joins, subqueries, window functions, and transactions.",
        topics: [
          {
            title: "CRUD & Filtering with SQL",
            orderIndex: 0,
            description:
              "SELECT, INSERT, UPDATE, DELETE with WHERE, ORDER BY, LIMIT, and OFFSET.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=HXV3zeQKqGY",
              "https://www.youtube.com/watch?v=7S_tz1z_5bA",
              "https://www.w3schools.com/sql/",
            ],
          },
          {
            title: "Joins — INNER, LEFT, RIGHT, FULL",
            orderIndex: 1,
            description:
              "Combining data from multiple tables using different join strategies.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=9yeOJ0ZMUYw",
              "https://www.youtube.com/watch?v=Jh_pvk48jHA",
              "https://www.postgresql.org/docs/current/queries-table-expressions.html",
            ],
          },
          {
            title: "Aggregations & Window Functions",
            orderIndex: 2,
            description:
              "GROUP BY, HAVING, COUNT/SUM/AVG, and powerful window functions.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=D6XNlTfglW4",
              "https://www.youtube.com/watch?v=H6OTMoXjNiY",
              "https://www.postgresql.org/docs/current/tutorial-window.html",
            ],
          },
          {
            title: "Transactions & ACID Properties",
            orderIndex: 3,
            description:
              "BEGIN, COMMIT, ROLLBACK, and understanding ACID guarantees.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=AcqtAEzuoj0",
              "https://www.youtube.com/watch?v=pomxJOFVcQs",
              "https://www.postgresql.org/docs/current/tutorial-transactions.html",
            ],
          },
        ],
      },
      {
        title: "Module 3: Performance & Integration",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Indexing, query optimisation, and connecting PostgreSQL to Node.js and ORMs.",
        topics: [
          {
            title: "Indexes & Query Optimisation",
            orderIndex: 0,
            description:
              "B-tree indexes, EXPLAIN ANALYZE, and rewriting slow queries.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=-qNSXK7s7_w",
              "https://www.youtube.com/watch?v=clrtT_4WBAw",
              "https://www.postgresql.org/docs/current/indexes.html",
            ],
          },
          {
            title: "PostgreSQL with Node.js (pg / Prisma)",
            orderIndex: 1,
            description:
              "Using the node-postgres driver and Prisma ORM to query PostgreSQL from Node.js.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=GsML75MtNXw",
              "https://www.youtube.com/watch?v=RebA5J-rlwg",
              "https://www.prisma.io/docs/getting-started",
            ],
          },
          {
            title: "Stored Procedures & Triggers",
            orderIndex: 2,
            description:
              "Writing PL/pgSQL functions, stored procedures, and event-driven triggers.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Sc5G_IfEFdI",
              "https://www.youtube.com/watch?v=mGp8E1WGHbA",
              "https://www.postgresql.org/docs/current/plpgsql.html",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — SQL & Normalisation",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — Schema Design & Queries",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Final Project — Database-Backed API",
        type: "PROJECT",
        dueDaysFromNow: 64,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — DB Concepts & ER Design",
        dayOffset: 8,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — PostgreSQL Setup & CRUD",
        dayOffset: 15,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Joins & Aggregations",
        dayOffset: 22,
        hour: 14,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-be-202-w3",
      },
      {
        title: "Week 4 — Window Functions",
        dayOffset: 29,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 5 — Indexes & Optimisation",
        dayOffset: 36,
        hour: 14,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-be-202-w5",
      },
      {
        title: "Week 6 — Node.js Integration",
        dayOffset: 43,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // SE / FULL STACK (FS)
  // ══════════════════════════════════════════════════════════════

  // ─── SE-FS-101: Full Stack Foundations (NEW) ─────────────────
  {
    programmeCode: "SE",
    trackCode: "FS",
    facultyEmail: "james.okafor@faculty.com",
    code: "SE-FS-101",
    title: "Full Stack Foundations",
    description:
      "Bridging frontend and backend — HTML/CSS/JS on the client, Node.js on the server, connecting them with APIs.",
    semester: "2025-Spring",
    tags: ["fullstack", "html", "css", "javascript", "nodejs", "beginner"],
    startDayOffset: 3,
    endDayOffset: 59,
    modules: [
      {
        title: "Module 1: HTML & CSS Fundamentals",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Structuring web pages with HTML and styling them with modern CSS.",
        topics: [
          {
            title: "HTML5 Structure & Semantics",
            orderIndex: 0,
            description:
              "Document structure, semantic elements, forms, tables, and accessibility.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=UB1O30fR-EE",
              "https://www.youtube.com/watch?v=qz0aGYrrlhU",
              "https://www.w3schools.com/html/",
            ],
          },
          {
            title: "CSS — Selectors, Box Model & Layouts",
            orderIndex: 1,
            description:
              "Specificity, the box model, Flexbox, and CSS Grid for modern layouts.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=yfoY53QXEnI",
              "https://www.youtube.com/watch?v=1Rs2ND1ryYc",
              "https://developer.mozilla.org/en-US/docs/Learn/CSS",
            ],
          },
          {
            title: "Responsive Design & Media Queries",
            orderIndex: 2,
            description:
              "Building layouts that adapt to any screen size using breakpoints.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=srvUrASNj0s",
              "https://www.youtube.com/watch?v=ZYV6dYtz4HA",
              "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design",
            ],
          },
          {
            title: "CSS Frameworks — Tailwind CSS",
            orderIndex: 3,
            description:
              "Utility-first CSS with Tailwind — setup, classes, responsive utilities.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=pfaSUYaSgRo",
              "https://www.youtube.com/watch?v=lCxcTsOHrjo",
              "https://tailwindcss.com/docs/installation",
            ],
          },
        ],
      },
      {
        title: "Module 2: JavaScript to Full Stack",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Using JavaScript on both ends — DOM on the client, Node/Express on the server.",
        topics: [
          {
            title: "DOM & Fetch — Client-Side JS",
            orderIndex: 0,
            description:
              "Manipulating the DOM and calling backend APIs from the browser.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=0ik6X4DJKCc",
              "https://www.youtube.com/watch?v=cuEtnrL9-H0",
              "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API",
            ],
          },
          {
            title: "Node.js & Express Server",
            orderIndex: 1,
            description:
              "Creating an Express REST API that the frontend will consume.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=L72fhGm1tfE",
              "https://www.youtube.com/watch?v=ENrzD9HAZK4",
              "https://expressjs.com/en/starter/hello-world.html",
            ],
          },
          {
            title: "Connecting Frontend to Backend",
            orderIndex: 2,
            description:
              "CORS, environment variables, proxy setup, and end-to-end data flow.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Yl7QwMtbpbU",
              "https://www.youtube.com/watch?v=rLl9XBg7we",
              "https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS",
            ],
          },
          {
            title: "Environment Config & .env",
            orderIndex: 3,
            description:
              "Managing secrets and config with dotenv for local and production environments.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=17UVejOw3zA",
              "https://www.youtube.com/watch?v=ZDa-Z5JzLYM",
              "https://www.npmjs.com/package/dotenv",
            ],
          },
        ],
      },
      {
        title: "Module 3: Data, Auth & Deployment",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Persisting data with MongoDB, adding authentication, and deploying to the cloud.",
        topics: [
          {
            title: "MongoDB Integration & Mongoose",
            orderIndex: 0,
            description:
              "Storing and retrieving data from MongoDB using Mongoose models.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=DZBGEVgL2eE",
              "https://www.youtube.com/watch?v=fnpmR6Q5lEc",
              "https://mongoosejs.com/docs/index.html",
            ],
          },
          {
            title: "User Auth — Register, Login & Sessions",
            orderIndex: 1,
            description:
              "Building full authentication flow — hashing passwords, JWT tokens, protected routes.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=mbsmsi7l3r4",
              "https://www.youtube.com/watch?v=Ud5xKCYQTjM",
              "https://jwt.io/introduction",
            ],
          },
          {
            title: "Deployment — Render, Railway & Vercel",
            orderIndex: 2,
            description:
              "Deploying full stack apps to cloud platforms, environment variables, and CI/CD basics.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=MusIvEKjqsc",
              "https://www.youtube.com/watch?v=l134cBAJCuc",
              "https://render.com/docs/deploy-node-express-app",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — HTML, CSS & JS",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — Static Responsive Site",
        type: "ASSIGNMENT",
        dueDaysFromNow: 28,
        totalMarks: 50,
        weightPercent: 20,
      },
      {
        title: "Midterm — Frontend + API Integration",
        type: "EXAM",
        dueDaysFromNow: 35,
        totalMarks: 80,
        weightPercent: 30,
      },
      {
        title: "Final Project — Deployed Full Stack App",
        type: "PROJECT",
        dueDaysFromNow: 59,
        totalMarks: 100,
        weightPercent: 40,
      },
    ],
    sessions: [
      {
        title: "Week 1 — HTML & CSS",
        dayOffset: 3,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 2 — CSS Layouts",
        dayOffset: 10,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 3 — DOM & JS",
        dayOffset: 17,
        hour: 9,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-fs-101-w3",
      },
      {
        title: "Week 4 — Node & Express",
        dayOffset: 24,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 5 — MongoDB & Auth",
        dayOffset: 31,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 6 — Deploy & Project",
        dayOffset: 38,
        hour: 9,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-fs-101-w6",
      },
    ],
  },

  // ─── SE-FS-201: MERN Stack Development (NEW) ─────────────────
  {
    programmeCode: "SE",
    trackCode: "FS",
    facultyEmail: "james.okafor@faculty.com",
    code: "SE-FS-201",
    title: "MERN Stack Development",
    description:
      "End-to-end web development with MongoDB, Express, React, and Node.js — building complete production-ready applications.",
    semester: "2025-Summer",
    tags: ["mern", "react", "nodejs", "mongodb", "fullstack", "intermediate"],
    startDayOffset: 7,
    endDayOffset: 70,
    modules: [
      {
        title: "Module 1: MERN Architecture",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Understanding how the MERN stack fits together and structuring a monorepo project.",
        topics: [
          {
            title: "MERN Overview & Project Setup",
            orderIndex: 0,
            description:
              "Folder structure, running frontend and backend concurrently, and planning the stack.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=7CqJlxBYj-M",
              "https://www.youtube.com/watch?v=mrHNSanmqQ4",
              "https://www.mongodb.com/mern-stack",
            ],
          },
          {
            title: "Express REST API with MongoDB",
            orderIndex: 1,
            description:
              "Building a robust backend with Express routes, Mongoose models, and controllers.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=5ms2qDCy9cI",
              "https://www.youtube.com/watch?v=-0exw-9YJBo",
              "https://mongoosejs.com/docs/guide.html",
            ],
          },
          {
            title: "React Frontend with API Calls",
            orderIndex: 2,
            description:
              "Building the React client, using Axios to connect to the Express backend.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ktjafK4SgWM",
              "https://www.youtube.com/watch?v=4UZrsTqkcW4",
              "https://axios-http.com/docs/intro",
            ],
          },
          {
            title: "State Management with Redux Toolkit",
            orderIndex: 3,
            description:
              "Managing global app state — auth state, data slices, and async thunks.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=bbkBuqC1rU4",
              "https://www.youtube.com/watch?v=iBUJVy8phqw",
              "https://redux-toolkit.js.org/tutorials/overview",
            ],
          },
        ],
      },
      {
        title: "Module 2: Authentication & Security",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Full authentication system — register, login, JWT, refresh tokens, and protected routes.",
        topics: [
          {
            title: "JWT Auth — Backend",
            orderIndex: 0,
            description:
              "Generating access and refresh tokens, middleware protection, and token blacklisting.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=mbsmsi7l3r4",
              "https://www.youtube.com/watch?v=favjC6EKFgw",
              "https://jwt.io/introduction",
            ],
          },
          {
            title: "Auth in React — Protected Routes",
            orderIndex: 1,
            description:
              "Storing tokens, building protected route wrappers, and redirecting unauthorised users.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=oUZjO00NkhY",
              "https://www.youtube.com/watch?v=X8eAbu1RWZ4",
              "https://reactrouter.com/en/main/start/concepts",
            ],
          },
          {
            title: "Security Best Practices",
            orderIndex: 2,
            description:
              "Rate limiting, helmet.js, input sanitisation, and OWASP Top 10 basics.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=F5n4n2YBZSY",
              "https://www.youtube.com/watch?v=iJ2muJniikY",
              "https://owasp.org/www-project-top-ten/",
            ],
          },
        ],
      },
      {
        title: "Module 3: File Uploads, Testing & Deployment",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Advanced features — image uploads, API testing, CI/CD, and production deployment.",
        topics: [
          {
            title: "File Uploads with Multer & Cloudinary",
            orderIndex: 0,
            description:
              "Handling multipart form data, uploading images to Cloudinary.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=EVOFt8Its6I",
              "https://www.youtube.com/watch?v=Rw_QeJLnCK4",
              "https://cloudinary.com/documentation/node_integration",
            ],
          },
          {
            title: "API Testing with Jest & Supertest",
            orderIndex: 1,
            description:
              "Writing integration tests for Express endpoints using Jest and Supertest.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=r9HdJ8P6GQI",
              "https://www.youtube.com/watch?v=FKnzS_icp20",
              "https://jestjs.io/docs/getting-started",
            ],
          },
          {
            title: "CI/CD & Production Deployment",
            orderIndex: 2,
            description:
              "GitHub Actions pipeline, Docker basics, and deploying MERN to Render/Railway.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=R8_veQiYBjI",
              "https://www.youtube.com/watch?v=eB0nUzAI7M8",
              "https://render.com/docs/deploy-node-express-app",
            ],
          },
          {
            title: "Real-time Features with Socket.io",
            orderIndex: 3,
            description:
              "Adding real-time chat, notifications, or live updates to a MERN application.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ZKEqqIO7n-k",
              "https://www.youtube.com/watch?v=djMy4QsPWiI",
              "https://socket.io/docs/v4/",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — MERN Architecture",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — CRUD MERN App",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 25,
      },
      {
        title: "Midterm — Auth System Implementation",
        type: "EXAM",
        dueDaysFromNow: 42,
        totalMarks: 80,
        weightPercent: 25,
      },
      {
        title: "Final Project — Production MERN App",
        type: "PROJECT",
        dueDaysFromNow: 70,
        totalMarks: 100,
        weightPercent: 40,
      },
    ],
    sessions: [
      {
        title: "Week 1 — MERN Setup & Architecture",
        dayOffset: 7,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 2 — Express API & MongoDB",
        dayOffset: 14,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 3 — React + API Integration",
        dayOffset: 21,
        hour: 9,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/se-fs-201-w3",
      },
      {
        title: "Week 4 — Auth System",
        dayOffset: 28,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
      {
        title: "Week 5 — File Uploads & Testing",
        dayOffset: 35,
        hour: 9,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/se-fs-201-w5",
      },
      {
        title: "Week 6 — Deployment & Real-time",
        dayOffset: 42,
        hour: 9,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Room 101",
      },
    ],
  },

  /**
   * BATCH 2 — DATA SCIENCE (DS) + CYBERSECURITY (CY)
   * Tracks: DA (enriched + 1 new), ML (enriched + 1 new), EH (enriched + 1 new), NS (2 new from scratch)
   *
   * Rules applied:
   *  - Every topic has 3 resourceUrls: [YouTube #1, YouTube #2, Official Docs/Tutorial]
   *  - Min 3 modules per course, 3–4 topics per module
   *  - Min 3 assessments, min 4 sessions per course
   */

  // ══════════════════════════════════════════════════════════════
  // DATA SCIENCE / DATA ANALYSIS (DA)
  // ══════════════════════════════════════════════════════════════

  // ─── DS-DA-101: Python for Data Science (ENRICHED) ───────────
  {
    programmeCode: "DS",
    trackCode: "DA",
    facultyEmail: "amaka.eze@faculty.com",
    code: "DS-DA-101",
    title: "Python for Data Science",
    description:
      "Python fundamentals applied to data analysis — pandas, NumPy, data cleaning, and exploratory analysis.",
    semester: "2025-Spring",
    tags: ["python", "pandas", "numpy", "data", "beginner"],
    startDayOffset: 3,
    endDayOffset: 59,
    modules: [
      {
        title: "Module 1: Python Fundamentals",
        orderIndex: 0,
        weekNumber: 1,
        description: "Core Python syntax and structures needed for data work.",
        topics: [
          {
            title: "Variables & Data Types",
            orderIndex: 0,
            description:
              "Numbers, strings, booleans, and type conversion in Python.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=kqtD5dpn9C8",
              "https://www.youtube.com/watch?v=rfscVS0vtbw",
              "https://docs.python.org/3/tutorial/introduction.html",
            ],
          },
          {
            title: "Loops & Conditionals",
            orderIndex: 1,
            description:
              "for/while loops, if/elif/else, and range-based iteration.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=6iF8Xb7Z3wQ",
              "https://www.youtube.com/watch?v=m_MQYyJpIjg",
              "https://docs.python.org/3/tutorial/controlflow.html",
            ],
          },
          {
            title: "Functions & Scope",
            orderIndex: 2,
            description:
              "Defining functions, default arguments, *args/**kwargs, and lambda.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=9Os0o3wzS_I",
              "https://www.youtube.com/watch?v=BVfCWuca9nw",
              "https://docs.python.org/3/tutorial/controlflow.html#defining-functions",
            ],
          },
          {
            title: "List Comprehensions & Iterables",
            orderIndex: 3,
            description:
              "Concise list/dict/set comprehensions and working with Python iterables.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=3dt4OGnU5sM",
              "https://www.youtube.com/watch?v=AhSvKGTh28Q",
              "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions",
            ],
          },
        ],
      },
      {
        title: "Module 2: Data Analysis with NumPy & Pandas",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "The two essential libraries for numerical computing and tabular data manipulation.",
        topics: [
          {
            title: "NumPy Arrays & Operations",
            orderIndex: 0,
            description:
              "Creating arrays, vectorised operations, indexing, slicing, and broadcasting.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=QUT1VHiLmmI",
              "https://www.youtube.com/watch?v=GB9ByFAIAH4",
              "https://numpy.org/doc/stable/user/absolute_beginners.html",
            ],
          },
          {
            title: "Pandas DataFrames & Series",
            orderIndex: 1,
            description:
              "Creating DataFrames, selecting columns/rows, and filtering with conditions.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=vmEHCJofslg",
              "https://www.youtube.com/watch?v=ZyhVh-qRZPA",
              "https://pandas.pydata.org/docs/user_guide/10min.html",
            ],
          },
          {
            title: "Data Cleaning & Handling Missing Data",
            orderIndex: 2,
            description:
              "Detecting nulls, filling, dropping, type casting, and deduplication.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=bDhvCp3_lYw",
              "https://www.youtube.com/watch?v=Xi52tx6phRU",
              "https://pandas.pydata.org/docs/user_guide/missing_data.html",
            ],
          },
          {
            title: "Exploratory Data Analysis (EDA)",
            orderIndex: 3,
            description:
              "Describing data, groupby, pivot tables, and correlation analysis.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=xi0vhXFPegw",
              "https://www.youtube.com/watch?v=OY4eQrekQvs",
              "https://pandas.pydata.org/docs/user_guide/groupby.html",
            ],
          },
        ],
      },
      {
        title: "Module 3: Data Visualisation",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Turning raw data into charts and dashboards that communicate insights clearly.",
        topics: [
          {
            title: "Matplotlib — Charts & Subplots",
            orderIndex: 0,
            description:
              "Line, bar, scatter, histogram plots and multi-panel figure layout.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=3Xc3CA655Y4",
              "https://www.youtube.com/watch?v=DAQNHzOcO5A",
              "https://matplotlib.org/stable/tutorials/introductory/quick_start.html",
            ],
          },
          {
            title: "Seaborn — Statistical Visualisations",
            orderIndex: 1,
            description:
              "Distribution plots, heatmaps, pair plots, and categorical charts with Seaborn.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ooqXQ37XHMM",
              "https://www.youtube.com/watch?v=6GUZXDef2U0",
              "https://seaborn.pydata.org/tutorial/introduction.html",
            ],
          },
          {
            title: "Interactive Dashboards with Plotly",
            orderIndex: 2,
            description:
              "Building interactive charts and dashboards with Plotly and Dash.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=hSPmj7mK6ng",
              "https://www.youtube.com/watch?v=GED66L6wA2s",
              "https://plotly.com/python/getting-started/",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Python Basics",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — EDA Report",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Final Project — Data Analysis",
        type: "PROJECT",
        dueDaysFromNow: 59,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Python Intro",
        dayOffset: 3,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 2 — NumPy",
        dayOffset: 10,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 3 — Pandas",
        dayOffset: 17,
        hour: 14,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/ds-da-101-w3",
      },
      {
        title: "Week 4 — EDA",
        dayOffset: 24,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 5 — Matplotlib",
        dayOffset: 31,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 6 — Plotly & Dashboards",
        dayOffset: 38,
        hour: 14,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/ds-da-101-w6",
      },
    ],
  },

  // ─── DS-DA-201: Data Visualisation & Storytelling (NEW) ──────
  {
    programmeCode: "DS",
    trackCode: "DA",
    facultyEmail: "amaka.eze@faculty.com",
    code: "DS-DA-201",
    title: "Data Visualisation & Storytelling",
    description:
      "Advanced visualisation techniques and communicating data insights through compelling narratives with Power BI, Tableau, and Python.",
    semester: "2025-Summer",
    tags: [
      "visualisation",
      "powerbi",
      "tableau",
      "storytelling",
      "intermediate",
    ],
    startDayOffset: 5,
    endDayOffset: 61,
    modules: [
      {
        title: "Module 1: Visualisation Design Principles",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Choosing the right chart, colour theory, and the principles of good data visualisation.",
        topics: [
          {
            title: "Chart Selection & Visual Encoding",
            orderIndex: 0,
            description:
              "When to use bar, line, pie, scatter, map — and when NOT to.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=hVimVzgtD6w",
              "https://www.youtube.com/watch?v=fP_ckZ30T0A",
              "https://www.data-to-viz.com/",
            ],
          },
          {
            title: "Colour Theory & Accessibility",
            orderIndex: 1,
            description:
              "Sequential vs diverging palettes, colourblind-safe choices, and contrast ratios.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Qj1FK8n7WgY",
              "https://www.youtube.com/watch?v=AiD6etOB6qI",
              "https://colorbrewer2.org/",
            ],
          },
          {
            title: "Data Storytelling Frameworks",
            orderIndex: 2,
            description:
              "Structuring a data narrative — context, insight, recommendation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=r5_34YnCmMY",
              "https://www.youtube.com/watch?v=8EMW7io4rSI",
              "https://www.storytellingwithdata.com/blog",
            ],
          },
        ],
      },
      {
        title: "Module 2: Power BI & Tableau",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Building interactive dashboards in the two leading BI tools.",
        topics: [
          {
            title: "Power BI — Data Modelling & DAX",
            orderIndex: 0,
            description:
              "Importing data, building relationships, and writing DAX measures.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=TmhQCQr_DCA",
              "https://www.youtube.com/watch?v=AGrl-H87pRU",
              "https://learn.microsoft.com/en-us/power-bi/fundamentals/power-bi-overview",
            ],
          },
          {
            title: "Power BI — Interactive Reports & Publishing",
            orderIndex: 1,
            description:
              "Building report pages, slicers, drill-throughs, and publishing to Power BI Service.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=yKTSLffVGbk",
              "https://www.youtube.com/watch?v=HkRGFqhpyYE",
              "https://learn.microsoft.com/en-us/power-bi/create-reports/",
            ],
          },
          {
            title: "Tableau — Charts & Calculated Fields",
            orderIndex: 2,
            description:
              "Connecting to data sources, building worksheets, and writing calculated fields.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=jEgVto5QME8",
              "https://www.youtube.com/watch?v=aHaOIvR00So",
              "https://help.tableau.com/current/pro/desktop/en-us/getstarted_buildmanual_ex1basic.htm",
            ],
          },
          {
            title: "Tableau — Dashboards & Tableau Public",
            orderIndex: 3,
            description:
              "Combining worksheets into dashboards and sharing work on Tableau Public.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=MpBdS7KLAP0",
              "https://www.youtube.com/watch?v=9FqrE-SMLNk",
              "https://help.tableau.com/current/pro/desktop/en-us/dashboards_create.htm",
            ],
          },
        ],
      },
      {
        title: "Module 3: Advanced Python Visualisation",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Building publication-quality and interactive visuals with advanced Python libraries.",
        topics: [
          {
            title: "Plotly Express & Dash Layouts",
            orderIndex: 0,
            description:
              "Building fully interactive multi-chart Dash apps with callbacks.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=hSPmj7mK6ng",
              "https://www.youtube.com/watch?v=VIQQQkfYNBI",
              "https://dash.plotly.com/layout",
            ],
          },
          {
            title: "Geospatial Visualisation with Folium",
            orderIndex: 1,
            description:
              "Plotting data on interactive maps, choropleth maps, and marker clusters.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=4RnU5qKTfYY",
              "https://www.youtube.com/watch?v=t9Ed5QyO9-I",
              "https://python-visualization.github.io/folium/latest/",
            ],
          },
          {
            title: "Capstone — End-to-End Dashboard Project",
            orderIndex: 2,
            description:
              "Acquiring a dataset, analysing it, and building a complete published dashboard.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=o3FfHNFHEOk",
              "https://www.youtube.com/watch?v=GED66L6wA2s",
              "https://www.kaggle.com/datasets",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Chart Design Principles",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — Power BI Dashboard",
        type: "ASSIGNMENT",
        dueDaysFromNow: 28,
        totalMarks: 50,
        weightPercent: 20,
      },
      {
        title: "Assignment — Tableau Story",
        type: "ASSIGNMENT",
        dueDaysFromNow: 42,
        totalMarks: 50,
        weightPercent: 25,
      },
      {
        title: "Final Project — Full Insight Dashboard",
        type: "PROJECT",
        dueDaysFromNow: 61,
        totalMarks: 100,
        weightPercent: 45,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Visualisation Principles",
        dayOffset: 5,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 2 — Power BI Basics",
        dayOffset: 12,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 3 — Power BI Advanced",
        dayOffset: 19,
        hour: 14,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/ds-da-201-w3",
      },
      {
        title: "Week 4 — Tableau Fundamentals",
        dayOffset: 26,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 5 — Plotly & Dash",
        dayOffset: 33,
        hour: 14,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/ds-da-201-w5",
      },
      {
        title: "Week 6 — Capstone Workshop",
        dayOffset: 40,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // DATA SCIENCE / MACHINE LEARNING (ML)
  // ══════════════════════════════════════════════════════════════

  // ─── DS-ML-101: Machine Learning with Python (ENRICHED) ──────
  {
    programmeCode: "DS",
    trackCode: "ML",
    facultyEmail: "bashir.yusuf@faculty.com",
    code: "DS-ML-101",
    title: "Machine Learning with Python",
    description:
      "Supervised and unsupervised ML algorithms using scikit-learn — from raw data to deployed models.",
    semester: "2025-Spring",
    tags: ["python", "scikit-learn", "ml", "intermediate"],
    startDayOffset: 5,
    endDayOffset: 61,
    modules: [
      {
        title: "Module 1: Introduction to Machine Learning",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "The ML landscape, types of learning, and the end-to-end ML workflow.",
        topics: [
          {
            title: "What is Machine Learning?",
            orderIndex: 0,
            description:
              "ML vs traditional programming, key terminology, and real-world applications.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ukzFI9rgwfU",
              "https://www.youtube.com/watch?v=Gv9_4yMHFhI",
              "https://scikit-learn.org/stable/getting_started.html",
            ],
          },
          {
            title: "Types of ML — Supervised, Unsupervised, RL",
            orderIndex: 1,
            description:
              "Distinguishing between learning paradigms with concrete examples.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=1FZ0A1QCMWc",
              "https://www.youtube.com/watch?v=uOgkFGFM-3E",
              "https://scikit-learn.org/stable/supervised_learning.html",
            ],
          },
          {
            title: "The ML Pipeline & scikit-learn API",
            orderIndex: 2,
            description:
              "Data splitting, preprocessing, fitting, predicting, and evaluating.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=pqNCD_5r0IU",
              "https://www.youtube.com/watch?v=0Lt9w-BxKFQ",
              "https://scikit-learn.org/stable/user_guide.html",
            ],
          },
          {
            title: "Feature Engineering & Preprocessing",
            orderIndex: 3,
            description:
              "Scaling, encoding categorical variables, imputation, and feature selection.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=kHkQnuYzwoo",
              "https://www.youtube.com/watch?v=xa3n2E5OPIY",
              "https://scikit-learn.org/stable/modules/preprocessing.html",
            ],
          },
        ],
      },
      {
        title: "Module 2: Supervised Learning Algorithms",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Core supervised algorithms — regression, classification, and ensemble methods.",
        topics: [
          {
            title: "Linear & Ridge Regression",
            orderIndex: 0,
            description:
              "OLS regression, regularisation with Ridge/Lasso, and polynomial features.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=NUXdtN1W1FE",
              "https://www.youtube.com/watch?v=zITIFTsivN8",
              "https://scikit-learn.org/stable/modules/linear_model.html",
            ],
          },
          {
            title: "Logistic Regression & SVM",
            orderIndex: 1,
            description:
              "Binary and multiclass classification with logistic regression and SVMs.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=yIYKR4sgzI8",
              "https://www.youtube.com/watch?v=efR1C6CvhmE",
              "https://scikit-learn.org/stable/modules/svm.html",
            ],
          },
          {
            title: "Decision Trees & Random Forests",
            orderIndex: 2,
            description:
              "Tree-based models, feature importance, and ensemble methods.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=RmajweUFKvM",
              "https://www.youtube.com/watch?v=J4Wdy0Wc_xQ",
              "https://scikit-learn.org/stable/modules/tree.html",
            ],
          },
          {
            title: "Model Evaluation & Cross-Validation",
            orderIndex: 3,
            description:
              "Accuracy, precision, recall, F1, ROC-AUC, and k-fold cross-validation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Kdsp6soqA7o",
              "https://www.youtube.com/watch?v=fSytzGwwBVw",
              "https://scikit-learn.org/stable/modules/model_evaluation.html",
            ],
          },
        ],
      },
      {
        title: "Module 3: Unsupervised Learning & Model Deployment",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Clustering, dimensionality reduction, and shipping models to production.",
        topics: [
          {
            title: "K-Means & Hierarchical Clustering",
            orderIndex: 0,
            description:
              "Finding natural groupings in data, elbow method, and dendrogram analysis.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=4b5d3muPQmA",
              "https://www.youtube.com/watch?v=EItlUEPCIzM",
              "https://scikit-learn.org/stable/modules/clustering.html",
            ],
          },
          {
            title: "PCA & Dimensionality Reduction",
            orderIndex: 1,
            description:
              "Reducing feature space with PCA, t-SNE, and UMAP for visualisation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=FgakZw6K1QQ",
              "https://www.youtube.com/watch?v=g-Hb26agBFg",
              "https://scikit-learn.org/stable/modules/decomposition.html",
            ],
          },
          {
            title: "Model Serialisation & Deployment with FastAPI",
            orderIndex: 2,
            description:
              "Saving models with joblib/pickle and serving predictions via a REST API.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=h5wLuVDr0oc",
              "https://www.youtube.com/watch?v=7t2alSnE2-I",
              "https://fastapi.tiangolo.com/tutorial/",
            ],
          },
          {
            title: "Hyperparameter Tuning — GridSearch & Optuna",
            orderIndex: 3,
            description:
              "Systematically finding the best model parameters using search strategies.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=HdlDYng8g9s",
              "https://www.youtube.com/watch?v=5nYqK-HaoKY",
              "https://optuna.readthedocs.io/en/stable/tutorial/10_key_features/003_efficient_optimization_algorithms.html",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — ML Concepts & Algorithms",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — Train & Evaluate Model",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 35,
      },
      {
        title: "Final Project — End-to-End ML Pipeline",
        type: "PROJECT",
        dueDaysFromNow: 61,
        totalMarks: 100,
        weightPercent: 55,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Intro to ML",
        dayOffset: 5,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 2 — Linear Models",
        dayOffset: 12,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 3 — Decision Trees",
        dayOffset: 19,
        hour: 14,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/ds-ml-101-w3",
      },
      {
        title: "Week 4 — Evaluation & Tuning",
        dayOffset: 26,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 5 — Unsupervised Learning",
        dayOffset: 33,
        hour: 14,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/ds-ml-101-w5",
      },
      {
        title: "Week 6 — Deployment Workshop",
        dayOffset: 40,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
    ],
  },

  // ─── DS-ML-201: Deep Learning & Neural Networks (NEW) ────────
  {
    programmeCode: "DS",
    trackCode: "ML",
    facultyEmail: "bashir.yusuf@faculty.com",
    code: "DS-ML-201",
    title: "Deep Learning & Neural Networks",
    description:
      "Neural network fundamentals through to CNNs, RNNs, and transfer learning using TensorFlow and Keras.",
    semester: "2025-Summer",
    tags: [
      "deep-learning",
      "tensorflow",
      "keras",
      "neural-networks",
      "advanced",
    ],
    startDayOffset: 7,
    endDayOffset: 70,
    modules: [
      {
        title: "Module 1: Neural Network Foundations",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "How artificial neural networks work — perceptrons, backpropagation, and activation functions.",
        topics: [
          {
            title: "Perceptrons & Multilayer Networks",
            orderIndex: 0,
            description:
              "The biological inspiration, perceptron model, and stacking layers.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=aircAruvnKk",
              "https://www.youtube.com/watch?v=IHZwWFHWa-w",
              "https://www.tensorflow.org/guide/keras/sequential_model",
            ],
          },
          {
            title: "Activation Functions & Loss Functions",
            orderIndex: 1,
            description:
              "ReLU, sigmoid, softmax, cross-entropy loss, and MSE — when to use each.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=-7scQpJT7uo",
              "https://www.youtube.com/watch?v=m0pIlLfpXWE",
              "https://keras.io/api/losses/",
            ],
          },
          {
            title: "Backpropagation & Optimisers",
            orderIndex: 2,
            description:
              "Gradient descent, Adam, SGD, learning rates, and the chain rule.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Ilg3gGewQ5U",
              "https://www.youtube.com/watch?v=tIeHLnjs5U8",
              "https://keras.io/api/optimizers/",
            ],
          },
          {
            title: "Building Networks with Keras",
            orderIndex: 3,
            description:
              "Sequential and Functional API, compiling models, and training on real data.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=qFJeN9V1ZsI",
              "https://www.youtube.com/watch?v=wQ8BIBpya2k",
              "https://www.tensorflow.org/tutorials/quickstart/beginner",
            ],
          },
        ],
      },
      {
        title: "Module 2: Convolutional Neural Networks (CNNs)",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Image recognition and computer vision with CNNs, pooling, and data augmentation.",
        topics: [
          {
            title: "Convolution Layers & Feature Maps",
            orderIndex: 0,
            description:
              "How filters extract spatial features — kernels, strides, and padding.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=YRhxdVk_sIs",
              "https://www.youtube.com/watch?v=HGwBXDKFk9I",
              "https://keras.io/api/layers/convolution_layers/",
            ],
          },
          {
            title: "Pooling, Dropout & Batch Normalisation",
            orderIndex: 1,
            description:
              "Reducing spatial dimensions, preventing overfitting, and stabilising training.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=GFu2DiXvnS4",
              "https://www.youtube.com/watch?v=OiBhnYQCOiM",
              "https://keras.io/api/layers/regularization_layers/dropout/",
            ],
          },
          {
            title: "Transfer Learning with Pretrained Models",
            orderIndex: 2,
            description:
              "Fine-tuning VGG16, ResNet, and MobileNet for custom classification tasks.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=LsdxvjLWkIY",
              "https://www.youtube.com/watch?v=oDHpqu52soI",
              "https://www.tensorflow.org/tutorials/images/transfer_learning",
            ],
          },
          {
            title: "Data Augmentation & Image Pipelines",
            orderIndex: 3,
            description:
              "Augmenting training data with flipping, rotation, zoom, and tf.data pipelines.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=mTVf7BN7S8w",
              "https://www.youtube.com/watch?v=8AT7OHYB9Eg",
              "https://www.tensorflow.org/tutorials/images/data_augmentation",
            ],
          },
        ],
      },
      {
        title: "Module 3: Sequence Models & NLP Basics",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Handling sequential data — RNNs, LSTMs, and introduction to text classification.",
        topics: [
          {
            title: "Recurrent Neural Networks (RNNs)",
            orderIndex: 0,
            description:
              "The RNN cell, vanishing gradients, and sequence-to-sequence tasks.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=LHXXI4-IEns",
              "https://www.youtube.com/watch?v=AsNTP8Kwu80",
              "https://keras.io/api/layers/recurrent_layers/rnn/",
            ],
          },
          {
            title: "LSTMs & GRUs",
            orderIndex: 1,
            description:
              "Long Short-Term Memory networks, gating mechanisms, and time series prediction.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=8HyCNIVRbSU",
              "https://www.youtube.com/watch?v=YCzL96nL7j0",
              "https://keras.io/api/layers/recurrent_layers/lstm/",
            ],
          },
          {
            title: "Text Classification & Embeddings",
            orderIndex: 2,
            description:
              "Tokenisation, word embeddings, and building a sentiment analysis model.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=6_2_2CPB97s",
              "https://www.youtube.com/watch?v=FufRfxtnTcs",
              "https://www.tensorflow.org/tutorials/text/word_embeddings",
            ],
          },
          {
            title: "Model Monitoring & MLflow Tracking",
            orderIndex: 3,
            description:
              "Logging experiments, comparing runs, and tracking model versions with MLflow.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=859OxXrt_TI",
              "https://www.youtube.com/watch?v=1pHqRK7yMbY",
              "https://mlflow.org/docs/latest/tracking.html",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Neural Network Concepts",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — Image Classifier (CNN)",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Midterm — Transfer Learning Task",
        type: "EXAM",
        dueDaysFromNow: 49,
        totalMarks: 80,
        weightPercent: 25,
      },
      {
        title: "Final Project — End-to-End DL System",
        type: "PROJECT",
        dueDaysFromNow: 70,
        totalMarks: 100,
        weightPercent: 35,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Neural Net Foundations",
        dayOffset: 7,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 2 — Keras & Training",
        dayOffset: 14,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 3 — CNNs",
        dayOffset: 21,
        hour: 14,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/ds-ml-201-w3",
      },
      {
        title: "Week 4 — Transfer Learning",
        dayOffset: 28,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
      {
        title: "Week 5 — RNNs & LSTMs",
        dayOffset: 35,
        hour: 14,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/ds-ml-201-w5",
      },
      {
        title: "Week 6 — NLP & Deployment",
        dayOffset: 42,
        hour: 14,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 1",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // CYBERSECURITY / ETHICAL HACKING (EH)
  // ══════════════════════════════════════════════════════════════

  // ─── CY-EH-101: Introduction to Cybersecurity (ENRICHED) ─────
  {
    programmeCode: "CY",
    trackCode: "EH",
    facultyEmail: "chidi.nwosu@faculty.com",
    code: "CY-EH-101",
    title: "Introduction to Cybersecurity",
    description:
      "Core security concepts, the threat landscape, cryptography, network security, and an ethical hacking primer.",
    semester: "2025-Spring",
    tags: ["security", "cryptography", "networking", "beginner"],
    startDayOffset: 1,
    endDayOffset: 57,
    modules: [
      {
        title: "Module 1: Security Foundations",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "The CIA triad, threat actors, attack surfaces, and foundational security concepts.",
        topics: [
          {
            title: "CIA Triad & Security Principles",
            orderIndex: 0,
            description:
              "Confidentiality, Integrity, Availability — and the AAA security model.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=AJTJN4wDBM8",
              "https://www.youtube.com/watch?v=SBcDGb9l6yo",
              "https://www.nist.gov/publications/introduction-information-security",
            ],
          },
          {
            title: "Threat Actors & Attack Taxonomy",
            orderIndex: 1,
            description:
              "Nation states, hacktivists, insiders, APTs, and the MITRE ATT&CK framework.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=0LjNRJdRdvs",
              "https://www.youtube.com/watch?v=kwOTScJKF2A",
              "https://attack.mitre.org/",
            ],
          },
          {
            title: "Cryptography Fundamentals",
            orderIndex: 2,
            description:
              "Symmetric/asymmetric encryption, hashing, PKI, TLS handshake, and certificates.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=AQDCe585Lnc",
              "https://www.youtube.com/watch?v=Z3FwixsBE94",
              "https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Cryptography",
            ],
          },
          {
            title: "Threat Modelling with STRIDE",
            orderIndex: 3,
            description:
              "Identifying and categorising threats using the STRIDE methodology and DFDs.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=obGP3RYnQE0",
              "https://www.youtube.com/watch?v=GqmQg-cszw4",
              "https://owasp.org/www-community/Threat_Modeling",
            ],
          },
        ],
      },
      {
        title: "Module 2: Network & Web Security",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Networking protocols, firewalls, VPNs, and the OWASP Top 10 web vulnerabilities.",
        topics: [
          {
            title: "TCP/IP, DNS & Network Protocols",
            orderIndex: 0,
            description:
              "OSI model, TCP/UDP, DNS resolution, DHCP, and packet analysis with Wireshark.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=qiQR5rTSshw",
              "https://www.youtube.com/watch?v=3b_TAYtzuho",
              "https://www.cloudflare.com/learning/ddos/glossary/tcp-ip/",
            ],
          },
          {
            title: "Firewalls, IDS & VPNs",
            orderIndex: 1,
            description:
              "Stateful vs stateless firewalls, IDS vs IPS, and VPN protocols.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=kDEX1HXybrU",
              "https://www.youtube.com/watch?v=WjDrMKZWCt0",
              "https://www.cloudflare.com/learning/security/what-is-a-firewall/",
            ],
          },
          {
            title: "OWASP Top 10 Web Vulnerabilities",
            orderIndex: 2,
            description:
              "SQL injection, XSS, IDOR, broken auth, SSRF — with live demo examples.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=ravAM5r0lkk",
              "https://www.youtube.com/watch?v=sRkPFmI2cnc",
              "https://owasp.org/www-project-top-ten/",
            ],
          },
        ],
      },
      {
        title: "Module 3: Ethical Hacking Methodology",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "The penetration testing lifecycle — reconnaissance, scanning, exploitation, and reporting.",
        topics: [
          {
            title: "Penetration Testing Phases & Legal Framework",
            orderIndex: 0,
            description:
              "Rules of engagement, scope, scope creep, legal boundaries (CFAA, GDPR).",
            resourceUrls: [
              "https://www.youtube.com/watch?v=2_lswM1S264",
              "https://www.youtube.com/watch?v=3Kq1MIfTWCE",
              "https://owasp.org/www-project-web-security-testing-guide/latest/3-The_OWASP_Testing_Framework/1-Penetration_Testing_Methodologies",
            ],
          },
          {
            title: "Reconnaissance & OSINT",
            orderIndex: 1,
            description:
              "Passive and active recon with Shodan, Maltego, theHarvester, and Google dorks.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=qwA6MmbeGNo",
              "https://www.youtube.com/watch?v=lMkJ0SHgB_g",
              "https://www.sans.org/blog/osint-for-penetration-testers/",
            ],
          },
          {
            title: "Vulnerability Scanning with Nmap & Nessus",
            orderIndex: 2,
            description:
              "Port scanning, service enumeration, and automated vulnerability assessment.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=4t4kBkMsDbQ",
              "https://www.youtube.com/watch?v=5MTZdN9TEO4",
              "https://owasp.org/www-community/controls/Vulnerability_Scanning_Tools",
            ],
          },
          {
            title: "Penetration Testing Reports",
            orderIndex: 3,
            description:
              "Writing executive summaries and technical findings — CVSS scoring and remediation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Oza4f1hq4JA",
              "https://www.youtube.com/watch?v=EOoBAOHHNqs",
              "https://owasp.org/www-project-web-security-testing-guide/latest/5-Reporting/",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Security Concepts & Crypto",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — Threat Model Report",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Final Exam — Comprehensive",
        type: "EXAM",
        dueDaysFromNow: 57,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Security Foundations",
        dayOffset: 1,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — Cryptography",
        dayOffset: 8,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Network Security",
        dayOffset: 15,
        hour: 10,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/cy-eh-101-w3",
      },
      {
        title: "Week 4 — OWASP Top 10",
        dayOffset: 22,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 5 — Recon & Scanning",
        dayOffset: 29,
        hour: 10,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/cy-eh-101-w5",
      },
      {
        title: "Week 6 — Reporting & Ethics",
        dayOffset: 36,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
    ],
  },

  // ─── CY-EH-201: Ethical Hacking & Penetration Testing (NEW) ──
  {
    programmeCode: "CY",
    trackCode: "EH",
    facultyEmail: "chidi.nwosu@faculty.com",
    code: "CY-EH-201",
    title: "Ethical Hacking & Penetration Testing",
    description:
      "Hands-on offensive security — exploiting real vulnerabilities in controlled lab environments using industry tools like Metasploit, Burp Suite, and Kali Linux.",
    semester: "2025-Summer",
    tags: ["kali", "metasploit", "burpsuite", "pentest", "advanced"],
    startDayOffset: 5,
    endDayOffset: 68,
    modules: [
      {
        title: "Module 1: Kali Linux & Hacking Lab Setup",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Setting up the penetration testing environment and mastering essential tools.",
        topics: [
          {
            title: "Kali Linux Setup & Essential Commands",
            orderIndex: 0,
            description:
              "Installing Kali, navigating the terminal, bash scripting basics for hacking.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=lZAoFs75_cs",
              "https://www.youtube.com/watch?v=U1w4T03B30I",
              "https://www.kali.org/docs/introduction/",
            ],
          },
          {
            title: "Networking Tools — Wireshark & Nmap",
            orderIndex: 1,
            description:
              "Packet capture with Wireshark, advanced Nmap scanning and scripting engine (NSE).",
            resourceUrls: [
              "https://www.youtube.com/watch?v=lb1Dw0elw0Q",
              "https://www.youtube.com/watch?v=4t4kBkMsDbQ",
              "https://nmap.org/book/man.html",
            ],
          },
          {
            title: "Password Attacks — Hashcat & John the Ripper",
            orderIndex: 2,
            description:
              "Dictionary attacks, brute forcing, rainbow tables, and cracking hashed passwords.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=z4_oqTZJqCo",
              "https://www.youtube.com/watch?v=XjVYl1Ts6XI",
              "https://hashcat.net/wiki/",
            ],
          },
          {
            title: "Setting Up Vulnerable Labs — DVWA & HackTheBox",
            orderIndex: 3,
            description:
              "Spinning up DVWA, TryHackMe, and HackTheBox for safe practice.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=rWHvp7rUka8",
              "https://www.youtube.com/watch?v=yMHV5kUKHPc",
              "https://tryhackme.com/room/dvwa",
            ],
          },
        ],
      },
      {
        title: "Module 2: Exploitation Techniques",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Exploiting vulnerabilities in systems and web apps using Metasploit and Burp Suite.",
        topics: [
          {
            title: "Metasploit Framework",
            orderIndex: 0,
            description:
              "msfconsole, exploits, payloads, sessions, and post-exploitation modules.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=8lR27r8Y_ik",
              "https://www.youtube.com/watch?v=TCPyoWHy4eA",
              "https://docs.metasploit.com/",
            ],
          },
          {
            title: "Web App Attacks with Burp Suite",
            orderIndex: 1,
            description:
              "Intercepting traffic, SQLi, XSS, IDOR, and fuzzing with Burp Suite Intruder.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=G3hpAeoZ4ek",
              "https://www.youtube.com/watch?v=h2duGBZLEek",
              "https://portswigger.net/burp/documentation/desktop/getting-started",
            ],
          },
          {
            title: "Privilege Escalation — Linux & Windows",
            orderIndex: 2,
            description:
              "Post-exploitation privilege escalation paths, SUID abuse, and misconfiguration exploitation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=DkHtPSCgNpk",
              "https://www.youtube.com/watch?v=Hqnp0HKQegM",
              "https://book.hacktricks.xyz/linux-hardening/privilege-escalation",
            ],
          },
          {
            title: "Social Engineering & Phishing",
            orderIndex: 3,
            description:
              "Phishing email campaigns, pretexting, and using the Social Engineering Toolkit (SET).",
            resourceUrls: [
              "https://www.youtube.com/watch?v=PWVN3Rq4gzw",
              "https://www.youtube.com/watch?v=2e1oYI3_lQE",
              "https://www.social-engineer.org/framework/general-discussion/",
            ],
          },
        ],
      },
      {
        title: "Module 3: Advanced Attacks & CTF Methodology",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Wireless attacks, CTF solving methodology, and compiling a professional pentest report.",
        topics: [
          {
            title: "Wireless Attacks — WPA2 Cracking",
            orderIndex: 0,
            description:
              "Aircrack-ng suite, WPA2 handshake capture, deauth attacks, and Evil Twin.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=WfYxrLaqlN8",
              "https://www.youtube.com/watch?v=njzjWBnHGDQ",
              "https://www.aircrack-ng.org/documentation.html",
            ],
          },
          {
            title: "CTF Methodology & Forensics",
            orderIndex: 1,
            description:
              "Approach to Capture The Flag challenges — steganography, reverse engineering basics.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Lus7aNf2xDg",
              "https://www.youtube.com/watch?v=8ev9ZX9J45A",
              "https://ctf101.org/",
            ],
          },
          {
            title: "Writing Professional Pentest Reports",
            orderIndex: 2,
            description:
              "Executive summary, findings, CVSS scores, risk ratings, and remediation steps.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Oza4f1hq4JA",
              "https://www.youtube.com/watch?v=EOoBAOHHNqs",
              "https://pentestreports.com/reports/",
            ],
          },
          {
            title: "Bug Bounty Programs & Responsible Disclosure",
            orderIndex: 3,
            description:
              "HackerOne, Bugcrowd, scope rules, submitting valid reports, and ethical guidelines.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=Z_AgNJe5aJY",
              "https://www.youtube.com/watch?v=OvmjWCZtCRk",
              "https://www.hackerone.com/resources/hackerone/the-hacker-handbook",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Tools & Attack Techniques",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — CTF Lab Challenge",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 25,
      },
      {
        title: "Midterm — Live Exploitation Exercise",
        type: "EXAM",
        dueDaysFromNow: 49,
        totalMarks: 80,
        weightPercent: 30,
      },
      {
        title: "Final Project — Full Pentest Report",
        type: "PROJECT",
        dueDaysFromNow: 68,
        totalMarks: 100,
        weightPercent: 35,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Kali & Lab Setup",
        dayOffset: 5,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — Nmap & Wireshark",
        dayOffset: 12,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Metasploit",
        dayOffset: 19,
        hour: 10,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/cy-eh-201-w3",
      },
      {
        title: "Week 4 — Burp Suite",
        dayOffset: 26,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 5 — Privesc & Wireless",
        dayOffset: 33,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 6 — CTF + Report Writing",
        dayOffset: 40,
        hour: 10,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/cy-eh-201-w6",
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // CYBERSECURITY / NETWORK SECURITY (NS) — BUILT FROM SCRATCH
  // ══════════════════════════════════════════════════════════════

  // ─── CY-NS-101: Network Security Fundamentals (NEW) ──────────
  {
    programmeCode: "CY",
    trackCode: "NS",
    facultyEmail: "chidi.nwosu@faculty.com",
    code: "CY-NS-101",
    title: "Network Security Fundamentals",
    description:
      "Securing enterprise networks — firewalls, IDS/IPS, VPNs, network monitoring, and hardening strategies.",
    semester: "2025-Spring",
    tags: ["networking", "firewall", "vpn", "ids", "security", "beginner"],
    startDayOffset: 3,
    endDayOffset: 60,
    modules: [
      {
        title: "Module 1: Networking Foundations for Security",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Deep-dive into networking concepts through the lens of security.",
        topics: [
          {
            title: "OSI Model & Security at Each Layer",
            orderIndex: 0,
            description:
              "How attacks and defences map to the 7 OSI layers — from Physical to Application.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=vv4y_uOneC0",
              "https://www.youtube.com/watch?v=3b_TAYtzuho",
              "https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/",
            ],
          },
          {
            title: "IP Addressing, Subnetting & VLANs",
            orderIndex: 1,
            description:
              "IPv4/IPv6 addressing, CIDR subnetting, and network segmentation with VLANs.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=s_gy4C3JXQw",
              "https://www.youtube.com/watch?v=EkNq4TrHP_U",
              "https://www.cisco.com/c/en/us/support/docs/ip/routing-information-protocol-rip/13788-3.html",
            ],
          },
          {
            title: "DNS Security & DNSSEC",
            orderIndex: 2,
            description:
              "DNS hijacking, cache poisoning, DNSSEC implementation, and DoH/DoT.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=72snZctFFtA",
              "https://www.youtube.com/watch?v=FJbAqV2ZQKI",
              "https://www.cloudflare.com/dns/dnssec/how-dnssec-works/",
            ],
          },
          {
            title: "Packet Analysis with Wireshark",
            orderIndex: 3,
            description:
              "Capturing live traffic, applying display filters, and identifying anomalies.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=lb1Dw0elw0Q",
              "https://www.youtube.com/watch?v=TkCSr30UojM",
              "https://www.wireshark.org/docs/wsug_html_chunked/",
            ],
          },
        ],
      },
      {
        title: "Module 2: Perimeter & Defence Technologies",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "The tools organisations use to defend their perimeters — firewalls, IDS, VPNs.",
        topics: [
          {
            title: "Next-Generation Firewalls (NGFWs)",
            orderIndex: 0,
            description:
              "Stateful inspection, application-layer filtering, and configuring pfSense.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=kDEX1HXybrU",
              "https://www.youtube.com/watch?v=9Emg3gRomyU",
              "https://docs.netgate.com/pfsense/en/latest/",
            ],
          },
          {
            title: "Intrusion Detection & Prevention (IDS/IPS)",
            orderIndex: 1,
            description:
              "Signature vs anomaly-based detection, Snort/Suricata configuration and rules.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=o01QEb6IQWY",
              "https://www.youtube.com/watch?v=4HECNbZnfp0",
              "https://docs.suricata.io/en/latest/",
            ],
          },
          {
            title: "VPN Technologies — IPSec & OpenVPN",
            orderIndex: 2,
            description:
              "Site-to-site and remote access VPNs, IPSec tunnels, and OpenVPN configuration.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=R-mAOAMbEq0",
              "https://www.youtube.com/watch?v=WVDQEoe6ZWY",
              "https://openvpn.net/community-resources/how-to/",
            ],
          },
          {
            title: "Zero Trust Network Architecture",
            orderIndex: 3,
            description:
              "Never-trust, always-verify model — microsegmentation, MFA, and ZTNA tools.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=yn3QSMFGEoE",
              "https://www.youtube.com/watch?v=I55RjLiaMEE",
              "https://www.nist.gov/publications/zero-trust-architecture",
            ],
          },
        ],
      },
      {
        title: "Module 3: Monitoring, SIEM & Incident Response",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Detecting attacks in real-time, collecting logs, and responding to security incidents.",
        topics: [
          {
            title: "Security Information & Event Management (SIEM)",
            orderIndex: 0,
            description:
              "Log collection, correlation rules, dashboards, and alerts with Splunk/ELK stack.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=5ofsNyHZwWE",
              "https://www.youtube.com/watch?v=9HP7HRBelTg",
              "https://www.splunk.com/en_us/training/free-courses/splunk-fundamentals-1.html",
            ],
          },
          {
            title: "Network Traffic Analysis & Anomaly Detection",
            orderIndex: 1,
            description:
              "Identifying port scans, DDoS, lateral movement, and C2 traffic patterns.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=cKqZPHQIaQ8",
              "https://www.youtube.com/watch?v=_Vb0M_Jkshc",
              "https://www.zeek.org/documentation.html",
            ],
          },
          {
            title: "Incident Response Lifecycle",
            orderIndex: 2,
            description:
              "NIST IR framework — Preparation, Detection, Containment, Eradication, Recovery.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=pkwPNNO5OsQ",
              "https://www.youtube.com/watch?v=LPesHL5VqUo",
              "https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r2.pdf",
            ],
          },
          {
            title: "Digital Forensics Basics",
            orderIndex: 3,
            description:
              "Evidence preservation, disk imaging with dd, memory forensics with Volatility.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=kYLcTRjLK0s",
              "https://www.youtube.com/watch?v=fKAP0lA9YSY",
              "https://www.volatilityfoundation.org/documentation",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Networking & Security Concepts",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — Firewall & IDS Lab",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Final Project — Network Security Audit",
        type: "PROJECT",
        dueDaysFromNow: 60,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — OSI & Networking",
        dayOffset: 3,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — Wireshark & DNS Sec",
        dayOffset: 10,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Firewalls & IDS",
        dayOffset: 17,
        hour: 10,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/cy-ns-101-w3",
      },
      {
        title: "Week 4 — VPNs & Zero Trust",
        dayOffset: 24,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 5 — SIEM & Monitoring",
        dayOffset: 31,
        hour: 10,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/cy-ns-101-w5",
      },
      {
        title: "Week 6 — IR & Forensics",
        dayOffset: 38,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
    ],
  },

  // ─── CY-NS-201: Advanced Network Defence & Hardening (NEW) ───
  {
    programmeCode: "CY",
    trackCode: "NS",
    facultyEmail: "chidi.nwosu@faculty.com",
    code: "CY-NS-201",
    title: "Advanced Network Defence & Hardening",
    description:
      "Enterprise-grade security hardening — securing cloud networks, Active Directory, encrypted comms, and purple team exercises.",
    semester: "2025-Summer",
    tags: [
      "hardening",
      "activedirectory",
      "cloudnetwork",
      "purpleteam",
      "advanced",
    ],
    startDayOffset: 8,
    endDayOffset: 71,
    modules: [
      {
        title: "Module 1: System & Network Hardening",
        orderIndex: 0,
        weekNumber: 1,
        description:
          "Locking down Linux/Windows systems and network devices against attack.",
        topics: [
          {
            title: "Linux Hardening — CIS Benchmarks",
            orderIndex: 0,
            description:
              "Disabling services, SSH hardening, firewall rules with iptables/ufw, and auditd.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=OqZlRQaGqMo",
              "https://www.youtube.com/watch?v=J9H6uQbAUEo",
              "https://www.cisecurity.org/cis-benchmarks/",
            ],
          },
          {
            title: "Windows Hardening & Group Policy",
            orderIndex: 1,
            description:
              "GPO security settings, Windows Defender, Audit Policies, and PowerShell logging.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=kLlzRR6H5jg",
              "https://www.youtube.com/watch?v=yEPkO8MWXSM",
              "https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/plan/security-best-practices/best-practices-for-securing-active-directory",
            ],
          },
          {
            title: "Active Directory Security & Common Attacks",
            orderIndex: 2,
            description:
              "Kerberoasting, Pass-the-Hash, DCSync, and defending AD environments.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=pKtDQtsubio",
              "https://www.youtube.com/watch?v=eLg3CCJXZJU",
              "https://attack.mitre.org/tactics/TA0006/",
            ],
          },
          {
            title: "Network Device Hardening — Routers & Switches",
            orderIndex: 3,
            description:
              "Securing Cisco/network devices — disabling unused ports, SNMP hardening, AAA.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=8e2N9EkXLfc",
              "https://www.youtube.com/watch?v=HPSjnNLMmoo",
              "https://www.cisco.com/c/en/us/support/docs/ip/access-lists/13608-21.html",
            ],
          },
        ],
      },
      {
        title: "Module 2: Cloud Network Security",
        orderIndex: 1,
        weekNumber: 3,
        description:
          "Securing AWS and Azure network infrastructure — security groups, WAF, and GuardDuty.",
        topics: [
          {
            title: "AWS Security Groups & NACLs",
            orderIndex: 0,
            description:
              "Stateful vs stateless filtering, least-privilege rules, and VPC flow logs.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=tt8bGY54KtQ",
              "https://www.youtube.com/watch?v=N0yhNSoE2mY",
              "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html",
            ],
          },
          {
            title: "AWS WAF & Shield — DDoS Protection",
            orderIndex: 1,
            description:
              "Setting up WAF rules, rate limiting, and Shield Advanced for DDoS mitigation.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=xDNHfxbnBCQ",
              "https://www.youtube.com/watch?v=iKMKg8Zxn9Q",
              "https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html",
            ],
          },
          {
            title: "AWS GuardDuty & Security Hub",
            orderIndex: 2,
            description:
              "Continuous threat detection, findings, and centralised security posture management.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=czsuZXQvD8E",
              "https://www.youtube.com/watch?v=xpb0S7H1b-I",
              "https://docs.aws.amazon.com/guardduty/latest/ug/what-is-guardduty.html",
            ],
          },
        ],
      },
      {
        title: "Module 3: Purple Team & Security Automation",
        orderIndex: 2,
        weekNumber: 5,
        description:
          "Combining offensive and defensive skills — red team simulations, blue team detection, and automation.",
        topics: [
          {
            title: "Purple Team Exercises & MITRE ATT&CK",
            orderIndex: 0,
            description:
              "Simulating attacks mapped to ATT&CK and validating defensive controls.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=r0qSBjXjE-o",
              "https://www.youtube.com/watch?v=TLlkVHU58rk",
              "https://attack.mitre.org/resources/training/",
            ],
          },
          {
            title: "Security Automation with Python",
            orderIndex: 1,
            description:
              "Automating log parsing, alerting, and threat hunting with Python scripts.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=B2AaUGTUBoo",
              "https://www.youtube.com/watch?v=n65mivPHasI",
              "https://docs.python.org/3/library/socket.html",
            ],
          },
          {
            title: "SOC Analyst Workflow & Triage",
            orderIndex: 2,
            description:
              "Alert triage, escalation paths, ticketing, and a day in the life of a SOC analyst.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=rQnmB6MjLNQ",
              "https://www.youtube.com/watch?v=2LNyAbroZUk",
              "https://www.sans.org/blog/top-5-soc-analyst-skills/",
            ],
          },
          {
            title: "Compliance Frameworks — ISO 27001, SOC2, GDPR",
            orderIndex: 3,
            description:
              "Mapping security controls to regulatory requirements and audit readiness.",
            resourceUrls: [
              "https://www.youtube.com/watch?v=86ZeiS4bMFo",
              "https://www.youtube.com/watch?v=yy7Z6SIRrZs",
              "https://www.iso.org/isoiec-27001-information-security.html",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Hardening & Cloud Security",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 25,
        weightPercent: 10,
      },
      {
        title: "Assignment — Linux & AD Hardening Lab",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 25,
      },
      {
        title: "Midterm — Cloud Security Architecture",
        type: "EXAM",
        dueDaysFromNow: 49,
        totalMarks: 80,
        weightPercent: 30,
      },
      {
        title: "Final Project — Purple Team Exercise Report",
        type: "PROJECT",
        dueDaysFromNow: 71,
        totalMarks: 100,
        weightPercent: 35,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Linux Hardening",
        dayOffset: 8,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — Windows & AD Security",
        dayOffset: 15,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Network Device Hardening",
        dayOffset: 22,
        hour: 10,
        durationMins: 90,
        mode: "HYBRID",
        meetingLink: "https://meet.example.com/cy-ns-201-w3",
      },
      {
        title: "Week 4 — AWS Cloud Security",
        dayOffset: 29,
        hour: 10,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/cy-ns-201-w4",
      },
      {
        title: "Week 5 — Purple Team Exercises",
        dayOffset: 36,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 6 — SOC & Compliance",
        dayOffset: 43,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
    ],
  },    
  // ══════════════════════════════════════════════════════════════
  // CYBERSECURITY / ETHICAL HACKING (EH)
  // ══════════════════════════════════════════════════════════════
  {
    programmeCode: "CY",
    trackCode: "EH",
    facultyEmail: "chidi.nwosu@faculty.com",
    code: "CY-EH-101",
    title: "Introduction to Cybersecurity",
    description:
      "Core security concepts, threat landscape, and defensive fundamentals.",
    semester: "2025-Spring",
    tags: ["security", "beginner"],
    startDayOffset: 1,
    endDayOffset: 57,
    modules: [
      {
        title: "Module 1: Foundations",
        orderIndex: 0,
        weekNumber: 1,
        topics: [
          {
            title: "Security Principles (CIA Triad)",
            orderIndex: 0,
            resourceUrls: [
              "https://www.nist.gov/publications/introduction-information-security",
            ],
          },
          {
            title: "Threat Modelling",
            orderIndex: 1,
            resourceUrls: ["https://owasp.org/www-community/Threat_Modeling"],
          },
          {
            title: "Cryptography Basics",
            orderIndex: 2,
            resourceUrls: [
              "https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Cryptography",
            ],
          },
        ],
      },
      {
        title: "Module 2: Network Security",
        orderIndex: 1,
        weekNumber: 3,
        topics: [
          {
            title: "TCP/IP & Protocols",
            orderIndex: 0,
            resourceUrls: [
              "https://www.cloudflare.com/learning/ddos/glossary/tcp-ip/",
            ],
          },
          {
            title: "Firewalls & IDS",
            orderIndex: 1,
            resourceUrls: [
              "https://www.cloudflare.com/learning/security/what-is-a-firewall/",
            ],
          },
          {
            title: "VPNs & TLS",
            orderIndex: 2,
            resourceUrls: [
              "https://www.cloudflare.com/learning/ssl/transport-layer-security-tls/",
            ],
          },
        ],
      },
      {
        title: "Module 3: Ethical Hacking Intro",
        orderIndex: 2,
        weekNumber: 5,
        topics: [
          {
            title: "Reconnaissance",
            orderIndex: 0,
            resourceUrls: [
              "https://owasp.org/www-project-web-security-testing-guide/latest/3-The_OWASP_Testing_Framework/1-Penetration_Testing_Methodologies",
            ],
          },
          {
            title: "Vulnerability Scanning",
            orderIndex: 1,
            resourceUrls: [
              "https://owasp.org/www-community/controls/Vulnerability_Scanning_Tools",
            ],
          },
          {
            title: "Reporting",
            orderIndex: 2,
            resourceUrls: [
              "https://owasp.org/www-project-web-security-testing-guide/latest/5-Reporting/",
            ],
          },
        ],
      },
    ],
    assessments: [
      {
        title: "Quiz — Security Concepts",
        type: "QUIZ",
        dueDaysFromNow: 14,
        totalMarks: 20,
        weightPercent: 10,
      },
      {
        title: "Assignment — Threat Report",
        type: "ASSIGNMENT",
        dueDaysFromNow: 35,
        totalMarks: 60,
        weightPercent: 30,
      },
      {
        title: "Final Exam",
        type: "EXAM",
        dueDaysFromNow: 57,
        totalMarks: 100,
        weightPercent: 60,
      },
    ],
    sessions: [
      {
        title: "Week 1 — Security Foundations",
        dayOffset: 1,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 2 — Cryptography",
        dayOffset: 8,
        hour: 10,
        durationMins: 90,
        mode: "IN_PERSON",
        location: "Lab 2",
      },
      {
        title: "Week 3 — Network Security",
        dayOffset: 15,
        hour: 10,
        durationMins: 90,
        mode: "ONLINE",
        meetingLink: "https://meet.example.com/cy-eh-101-w3",
      },
    ],
  },


/**
 * BATCH 3 — CLOUD & DEVOPS (CD) + PRODUCT DESIGN (PD) + MOBILE DEVELOPMENT (MD)
 * Tracks:
 *   CD → CE (enriched + 1 new), DE (2 new from scratch)
 *   PD → UID (enriched + 1 new), UXR (2 new from scratch)
 *   MD → AND (enriched + 1 new), IOS (2 new from scratch)
 *
 * Rules applied:
 *  - Every topic has 3 resourceUrls: [YouTube #1, YouTube #2, Official Docs/Tutorial]
 *  - Min 3 modules per course, 3–4 topics per module
 *  - Min 3 assessments, min 4 sessions per course
 */

  // ══════════════════════════════════════════════════════════════
  // CLOUD & DEVOPS / CLOUD ENGINEERING (CE)
  // ══════════════════════════════════════════════════════════════

  // ─── CD-CE-101: AWS Fundamentals (ENRICHED) ──────────────────
  {
    programmeCode: 'CD', trackCode: 'CE', facultyEmail: 'ngozi.adaeze@faculty.com',
    code: 'CD-CE-101', title: 'AWS Fundamentals',
    description: 'Core AWS services — compute, storage, networking, IAM, and deploying production-ready applications on the cloud.',
    semester: '2025-Spring', tags: ['aws', 'cloud', 'ec2', 's3', 'iam', 'beginner'],
    startDayOffset: 6, endDayOffset: 62,
    modules: [
      {
        title: 'Module 1: Cloud Concepts & AWS Basics', orderIndex: 0, weekNumber: 1,
        description: 'What cloud computing is, how AWS is structured, and navigating the console.',
        topics: [
          {
            title: 'Introduction to Cloud Computing', orderIndex: 0,
            description: 'IaaS, PaaS, SaaS models, cloud benefits, and why businesses move to cloud.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=M988_fsOSWo',
              'https://www.youtube.com/watch?v=mxT233EdY5c',
              'https://aws.amazon.com/what-is-cloud-computing/',
            ],
          },
          {
            title: 'AWS Global Infrastructure', orderIndex: 1,
            description: 'Regions, Availability Zones, Edge Locations, and choosing the right region.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=RPis5mbM8c8',
              'https://www.youtube.com/watch?v=a9__D53WsUs',
              'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html',
            ],
          },
          {
            title: 'AWS Console, CLI & SDKs', orderIndex: 2,
            description: 'Navigating the console, installing and configuring the AWS CLI, and SDK basics.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Jfgo-MY4Ehk',
              'https://www.youtube.com/watch?v=IaCn4X5eeQo',
              'https://docs.aws.amazon.com/cli/latest/userguide/cli-chap-getting-started.html',
            ],
          },
          {
            title: 'AWS Services Overview', orderIndex: 3,
            description: 'A guided tour of the most important AWS service categories and use cases.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Z3SYDTMP3ME',
              'https://www.youtube.com/watch?v=SOTamWNgDKc',
              'https://docs.aws.amazon.com/whitepapers/latest/aws-overview/introduction.html',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Core Services — Compute, Storage & Networking', orderIndex: 1, weekNumber: 3,
        description: 'Working hands-on with EC2, S3, IAM, and VPC — the backbone of most AWS architectures.',
        topics: [
          {
            title: 'EC2 — Instances, AMIs & Auto Scaling', orderIndex: 0,
            description: 'Launching instances, choosing instance types, AMIs, key pairs, and Auto Scaling Groups.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=iHX-jtKIVNA',
              'https://www.youtube.com/watch?v=8TlukLu11Yo',
              'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html',
            ],
          },
          {
            title: 'S3 — Buckets, Policies & Lifecycle Rules', orderIndex: 1,
            description: 'Creating buckets, IAM policies, versioning, static hosting, and lifecycle rules.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=tfU0JEZjcsg',
              'https://www.youtube.com/watch?v=e6w9LwZJFIA',
              'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html',
            ],
          },
          {
            title: 'IAM — Users, Roles & Policies', orderIndex: 2,
            description: 'Least-privilege IAM policies, roles, MFA, and the IAM policy simulator.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=3y596T1eH3E',
              'https://www.youtube.com/watch?v=y8cbKJAo3B4',
              'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html',
            ],
          },
          {
            title: 'VPC — Subnets, Route Tables & Security Groups', orderIndex: 3,
            description: 'Designing a custom VPC with public/private subnets, IGW, NAT, and SGs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=fpxDGU2KdkA',
              'https://www.youtube.com/watch?v=g2JOHLHh4rI',
              'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Managed Services, Databases & Deployment', orderIndex: 2, weekNumber: 5,
        description: 'RDS, DynamoDB, Lambda, Elastic Beanstalk, and CodePipeline for full deployment workflows.',
        topics: [
          {
            title: 'RDS & DynamoDB', orderIndex: 0,
            description: 'Relational databases with RDS (MySQL/PostgreSQL) and NoSQL with DynamoDB.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=eMzCI7S1P9M',
              'https://www.youtube.com/watch?v=2k2GINpO308',
              'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html',
            ],
          },
          {
            title: 'AWS Lambda & Serverless', orderIndex: 1,
            description: 'Writing Lambda functions, triggers, event sources, and the serverless paradigm.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=eOBq__h4OJ4',
              'https://www.youtube.com/watch?v=97q30JjEq9Y',
              'https://docs.aws.amazon.com/lambda/latest/dg/welcome.html',
            ],
          },
          {
            title: 'CloudWatch — Monitoring & Alarms', orderIndex: 2,
            description: 'Metrics, logs, dashboards, alarms, and CloudTrail for auditing.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=a4dhoTQCyRA',
              'https://www.youtube.com/watch?v=k7wuIrh7T5M',
              'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html',
            ],
          },
          {
            title: 'CI/CD with CodePipeline & Elastic Beanstalk', orderIndex: 3,
            description: 'Automating deployments from GitHub through CodeBuild to Elastic Beanstalk.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=V4qCetABhHk',
              'https://www.youtube.com/watch?v=L1_fW8iSFGc',
              'https://docs.aws.amazon.com/codepipeline/latest/userguide/welcome.html',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Cloud Concepts & AWS',          type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 20,  weightPercent: 10 },
      { title: 'Assignment — Deploy an App on AWS',    type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 30 },
      { title: 'Final Project — AWS Architecture',     type: 'PROJECT',    dueDaysFromNow: 62, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — Cloud Intro & Console',    dayOffset: 6,  hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 2 — EC2 & S3',                 dayOffset: 13, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 3 — IAM & VPC',                dayOffset: 20, hour: 9, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/cd-ce-101-w3' },
      { title: 'Week 4 — RDS & DynamoDB',           dayOffset: 27, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 5 — Lambda & Serverless',      dayOffset: 34, hour: 9, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/cd-ce-101-w5' },
      { title: 'Week 6 — CI/CD & Deployment',       dayOffset: 41, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
    ],
  },

  // ─── CD-CE-201: Multi-Cloud & Cloud Architecture (NEW) ───────
  {
    programmeCode: 'CD', trackCode: 'CE', facultyEmail: 'ngozi.adaeze@faculty.com',
    code: 'CD-CE-201', title: 'Multi-Cloud & Cloud Architecture',
    description: 'Architecting cloud solutions across AWS, GCP, and Azure — Infrastructure as Code with Terraform, cost optimisation, and Well-Architected principles.',
    semester: '2025-Summer', tags: ['terraform', 'gcp', 'azure', 'multicloud', 'iac', 'intermediate'],
    startDayOffset: 8, endDayOffset: 71,
    modules: [
      {
        title: 'Module 1: Infrastructure as Code with Terraform', orderIndex: 0, weekNumber: 1,
        description: 'Defining, provisioning, and managing cloud infrastructure declaratively.',
        topics: [
          {
            title: 'Terraform Fundamentals — HCL & Providers', orderIndex: 0,
            description: 'Writing HCL, configuring providers, resources, variables, and outputs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=tomUWcQ0P3k',
              'https://www.youtube.com/watch?v=SLB_c_ayRMo',
              'https://developer.hashicorp.com/terraform/tutorials/aws-get-started',
            ],
          },
          {
            title: 'Terraform State & Remote Backends', orderIndex: 1,
            description: 'State files, remote state with S3, state locking, and workspaces.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=fnTXF6TQH3g',
              'https://www.youtube.com/watch?v=HdHLEtMz6jU',
              'https://developer.hashicorp.com/terraform/language/state',
            ],
          },
          {
            title: 'Terraform Modules & Best Practices', orderIndex: 2,
            description: 'Building reusable modules, module registry, and structuring large Terraform projects.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=MywdzHQMQQI',
              'https://www.youtube.com/watch?v=RplHBNJ4-f8',
              'https://developer.hashicorp.com/terraform/language/modules',
            ],
          },
          {
            title: 'Terraform with CI/CD Pipelines', orderIndex: 3,
            description: 'Automating plan/apply in GitHub Actions, Atlantis, and Terraform Cloud.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=9GiHTdaU86A',
              'https://www.youtube.com/watch?v=JBmDpJOBVTE',
              'https://developer.hashicorp.com/terraform/tutorials/automation/github-actions',
            ],
          },
        ],
      },
      {
        title: 'Module 2: GCP & Azure Core Services', orderIndex: 1, weekNumber: 3,
        description: 'Getting productive on Google Cloud Platform and Microsoft Azure.',
        topics: [
          {
            title: 'GCP — Compute Engine, GCS & BigQuery', orderIndex: 0,
            description: 'VMs on GCP, Cloud Storage buckets, BigQuery for analytics, and gcloud CLI.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=IeMgtWbefore',
              'https://www.youtube.com/watch?v=4D3X6Xl5c_Y',
              'https://cloud.google.com/docs/overview',
            ],
          },
          {
            title: 'GCP — GKE & Cloud Run', orderIndex: 1,
            description: 'Managed Kubernetes on GKE and serverless containers with Cloud Run.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=cC7-4Tkkcd4',
              'https://www.youtube.com/watch?v=WS7JEBQmJdY',
              'https://cloud.google.com/kubernetes-engine/docs/concepts/kubernetes-engine-overview',
            ],
          },
          {
            title: 'Azure — VMs, Blob Storage & Azure AD', orderIndex: 2,
            description: 'Provisioning VMs, Blob Storage, and identity management with Azure Active Directory.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=NKEFWyqJ5XA',
              'https://www.youtube.com/watch?v=3gnLwSI4d9E',
              'https://learn.microsoft.com/en-us/azure/architecture/browse/',
            ],
          },
          {
            title: 'Azure DevOps & Pipelines', orderIndex: 3,
            description: 'Repos, boards, pipelines, and artifact management in Azure DevOps.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=DoWhZO7nbCY',
              'https://www.youtube.com/watch?v=4BibQ69MD8c',
              'https://learn.microsoft.com/en-us/azure/devops/pipelines/get-started/what-is-azure-pipelines',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Architecture Patterns & Cost Optimisation', orderIndex: 2, weekNumber: 5,
        description: 'Well-Architected Framework, serverless patterns, and reducing cloud spend.',
        topics: [
          {
            title: 'AWS Well-Architected Framework', orderIndex: 0,
            description: 'Six pillars — operational excellence, security, reliability, performance, cost, sustainability.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=x6DIk0_2Goo',
              'https://www.youtube.com/watch?v=i-HOfyvd2vo',
              'https://aws.amazon.com/architecture/well-architected/',
            ],
          },
          {
            title: 'Microservices & Event-Driven Architecture', orderIndex: 1,
            description: 'Service decomposition, API gateways, SQS/SNS event buses, and sagas.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=lTAcCNbJ7KE',
              'https://www.youtube.com/watch?v=sFCgXH7DwxM',
              'https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-decomposing-monoliths/welcome.html',
            ],
          },
          {
            title: 'Cloud Cost Optimisation Strategies', orderIndex: 2,
            description: 'Reserved instances, Spot instances, right-sizing, and FinOps practices.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=9DEzrJKh3oo',
              'https://www.youtube.com/watch?v=AZ7mGsLNGsc',
              'https://aws.amazon.com/aws-cost-management/aws-cost-optimization/',
            ],
          },
          {
            title: 'Disaster Recovery & High Availability', orderIndex: 3,
            description: 'RTO/RPO targets, multi-region deployments, Route 53 failover, and backup strategies.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=a7EMou07hRc',
              'https://www.youtube.com/watch?v=pQLSi7EL8-E',
              'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-workloads-on-aws.html',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Terraform & IaC Concepts',         type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Provision Infra with Terraform', type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60, weightPercent: 25 },
      { title: 'Midterm — GCP/Azure Deployment',          type: 'EXAM',       dueDaysFromNow: 49, totalMarks: 80,  weightPercent: 30 },
      { title: 'Final Project — Multi-Cloud Architecture', type: 'PROJECT',   dueDaysFromNow: 71, totalMarks: 100, weightPercent: 35 },
    ],
    sessions: [
      { title: 'Week 1 — Terraform Basics',          dayOffset: 8,  hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 2 — Terraform Modules',         dayOffset: 15, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 3 — GCP Core Services',         dayOffset: 22, hour: 9, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/cd-ce-201-w3' },
      { title: 'Week 4 — Azure Core Services',       dayOffset: 29, hour: 9, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/cd-ce-201-w4' },
      { title: 'Week 5 — Architecture Patterns',     dayOffset: 36, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 6 — Cost & HA Workshop',        dayOffset: 43, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // CLOUD & DEVOPS / DEVOPS ENGINEERING (DE) — FROM SCRATCH
  // ══════════════════════════════════════════════════════════════

  // ─── CD-DE-101: DevOps Fundamentals & CI/CD (NEW) ────────────
  {
    programmeCode: 'CD', trackCode: 'DE', facultyEmail: 'ngozi.adaeze@faculty.com',
    code: 'CD-DE-101', title: 'DevOps Fundamentals & CI/CD',
    description: 'DevOps culture, Git workflows, Docker, GitHub Actions CI/CD pipelines, and automating the software delivery process.',
    semester: '2025-Spring', tags: ['devops', 'docker', 'github-actions', 'cicd', 'beginner'],
    startDayOffset: 4, endDayOffset: 60,
    modules: [
      {
        title: 'Module 1: DevOps Culture & Version Control', orderIndex: 0, weekNumber: 1,
        description: 'The DevOps philosophy, Agile practices, and mastering Git for team collaboration.',
        topics: [
          {
            title: 'DevOps Culture & Principles', orderIndex: 0,
            description: 'CALMS framework, breaking silos, DORA metrics, and the DevOps lifecycle.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Xrgk023l4lI',
              'https://www.youtube.com/watch?v=0yWAtQ6wYNM',
              'https://cloud.google.com/devops/state-of-devops/',
            ],
          },
          {
            title: 'Git — Branching, Merging & Workflows', orderIndex: 1,
            description: 'Feature branching, GitFlow, trunk-based development, rebase, and conflict resolution.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=RGOj5yH7evk',
              'https://www.youtube.com/watch?v=Uszj_k0DGsg',
              'https://www.atlassian.com/git/tutorials/comparing-workflows/gitflow-workflow',
            ],
          },
          {
            title: 'Linux for DevOps — Shell Scripting', orderIndex: 2,
            description: 'Bash scripting, cron jobs, process management, and automating repetitive tasks.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=oxuRxtrO2Ag',
              'https://www.youtube.com/watch?v=v-F3YLd6oMw',
              'https://www.gnu.org/software/bash/manual/bash.html',
            ],
          },
          {
            title: 'Agile & Scrum for DevOps Teams', orderIndex: 3,
            description: 'Sprints, user stories, retrospectives, Jira, and integrating Agile with CI/CD.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=2Vt7Ik8Ublw',
              'https://www.youtube.com/watch?v=9TycLR0TqFA',
              'https://www.atlassian.com/agile/scrum',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Docker & Containerisation', orderIndex: 1, weekNumber: 3,
        description: 'Packaging applications into containers, Docker networking, volumes, and Compose.',
        topics: [
          {
            title: 'Docker Fundamentals — Images & Containers', orderIndex: 0,
            description: 'Docker architecture, pulling images, running containers, and the Docker lifecycle.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=pg19Z8LL06w',
              'https://www.youtube.com/watch?v=fqMOX6JJhGo',
              'https://docs.docker.com/get-started/overview/',
            ],
          },
          {
            title: 'Writing Dockerfiles & Image Optimisation', orderIndex: 1,
            description: 'Multi-stage builds, layer caching, .dockerignore, and minimising image size.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=WmcdMiyqfZs',
              'https://www.youtube.com/watch?v=SnSH8Ht3MIc',
              'https://docs.docker.com/develop/develop-images/dockerfile_best-practices/',
            ],
          },
          {
            title: 'Docker Compose — Multi-Container Apps', orderIndex: 2,
            description: 'Defining multi-service stacks, networking, volumes, and environment variables.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=HG6yIjZapSA',
              'https://www.youtube.com/watch?v=SXwC9fSwct8',
              'https://docs.docker.com/compose/gettingstarted/',
            ],
          },
          {
            title: 'Docker Networking & Security', orderIndex: 3,
            description: 'Bridge, host, overlay networks, container security scanning, and secrets management.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=bKFMS5C4CG0',
              'https://www.youtube.com/watch?v=IRGV6QLNMJI',
              'https://docs.docker.com/network/',
            ],
          },
        ],
      },
      {
        title: 'Module 3: CI/CD Pipelines with GitHub Actions', orderIndex: 2, weekNumber: 5,
        description: 'Building automated pipelines that test, build, and deploy code on every push.',
        topics: [
          {
            title: 'GitHub Actions — Workflows & Triggers', orderIndex: 0,
            description: 'YAML syntax, events, jobs, steps, runners, and marketplace actions.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=R8_veQiYBjI',
              'https://www.youtube.com/watch?v=mFFXuXjVgkU',
              'https://docs.github.com/en/actions/learn-github-actions/understanding-github-actions',
            ],
          },
          {
            title: 'Testing & Code Quality in CI', orderIndex: 1,
            description: 'Running unit tests, linting, code coverage, and security scanning in pipelines.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=FKnzS_icp20',
              'https://www.youtube.com/watch?v=Nd3mFkDqNCo',
              'https://docs.github.com/en/actions/automating-builds-and-tests/about-continuous-integration',
            ],
          },
          {
            title: 'CD — Deploying to AWS & Docker Hub', orderIndex: 2,
            description: 'Pushing Docker images, deploying to EC2/ECS/Elastic Beanstalk via GitHub Actions.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=X6RkXHIlM7s',
              'https://www.youtube.com/watch?v=0B2raYYH2fE',
              'https://docs.github.com/en/actions/deployment/about-deployments/deploying-with-github-actions',
            ],
          },
          {
            title: 'Secrets Management & Environment Variables', orderIndex: 3,
            description: 'GitHub Secrets, OIDC for AWS, Vault integration, and rotating credentials safely.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=BSsi_5PgBVg',
              'https://www.youtube.com/watch?v=pO0MNn1_7qI',
              'https://docs.github.com/en/actions/security-guides/encrypted-secrets',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — DevOps & Docker Concepts',        type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 20,  weightPercent: 10 },
      { title: 'Assignment — Dockerise an Application',  type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 30 },
      { title: 'Final Project — Full CI/CD Pipeline',    type: 'PROJECT',    dueDaysFromNow: 60, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — DevOps Culture & Git',      dayOffset: 4,  hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 2 — Linux & Shell Scripting',   dayOffset: 11, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 3 — Docker Basics',             dayOffset: 18, hour: 9, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/cd-de-101-w3' },
      { title: 'Week 4 — Docker Compose',            dayOffset: 25, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 5 — GitHub Actions CI',         dayOffset: 32, hour: 9, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/cd-de-101-w5' },
      { title: 'Week 6 — CD & Deployment',           dayOffset: 39, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
    ],
  },

  // ─── CD-DE-201: Kubernetes & Advanced DevOps (NEW) ───────────
  {
    programmeCode: 'CD', trackCode: 'DE', facultyEmail: 'ngozi.adaeze@faculty.com',
    code: 'CD-DE-201', title: 'Kubernetes & Advanced DevOps',
    description: 'Container orchestration with Kubernetes, Helm charts, monitoring with Prometheus/Grafana, and GitOps with ArgoCD.',
    semester: '2025-Summer', tags: ['kubernetes', 'helm', 'prometheus', 'grafana', 'gitops', 'advanced'],
    startDayOffset: 7, endDayOffset: 70,
    modules: [
      {
        title: 'Module 1: Kubernetes Fundamentals', orderIndex: 0, weekNumber: 1,
        description: 'The Kubernetes architecture, core objects, and running workloads in a cluster.',
        topics: [
          {
            title: 'Kubernetes Architecture & Core Concepts', orderIndex: 0,
            description: 'Control plane, worker nodes, etcd, kubelet, kube-proxy, and cluster networking.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=X48VuDVv0do',
              'https://www.youtube.com/watch?v=PH-2FfFD2PU',
              'https://kubernetes.io/docs/concepts/overview/',
            ],
          },
          {
            title: 'Pods, Deployments & ReplicaSets', orderIndex: 1,
            description: 'The pod lifecycle, deployments for rolling updates, and managing replicas.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=5cNrTU6o3Fw',
              'https://www.youtube.com/watch?v=qmDzcu5uY1I',
              'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
            ],
          },
          {
            title: 'Services, Ingress & Networking', orderIndex: 2,
            description: 'ClusterIP, NodePort, LoadBalancer services, Ingress controllers, and DNS.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=T4Z7visMM4E',
              'https://www.youtube.com/watch?v=NPFbYpb0I7w',
              'https://kubernetes.io/docs/concepts/services-networking/service/',
            ],
          },
          {
            title: 'ConfigMaps, Secrets & Persistent Volumes', orderIndex: 3,
            description: 'Externalising config, managing secrets, and persisting data with PVs and PVCs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=FAnQTgr04mU',
              'https://www.youtube.com/watch?v=pF5BZLJRrMQ',
              'https://kubernetes.io/docs/concepts/storage/persistent-volumes/',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Helm, Scaling & Security', orderIndex: 1, weekNumber: 3,
        description: 'Packaging Kubernetes apps with Helm, autoscaling, RBAC, and cluster security.',
        topics: [
          {
            title: 'Helm — Kubernetes Package Manager', orderIndex: 0,
            description: 'Charts, values, templates, releases, and deploying from public registries.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=-ykwb1d0DXU',
              'https://www.youtube.com/watch?v=5_J7RWLLVeQ',
              'https://helm.sh/docs/intro/quickstart/',
            ],
          },
          {
            title: 'Horizontal & Vertical Pod Autoscaling', orderIndex: 1,
            description: 'HPA with CPU/custom metrics, VPA, and cluster autoscaler.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=jM36M39MA3I',
              'https://www.youtube.com/watch?v=dNBMjWnHVFQ',
              'https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/',
            ],
          },
          {
            title: 'RBAC & Kubernetes Security', orderIndex: 2,
            description: 'Roles, ClusterRoles, service accounts, network policies, and pod security.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=d6CE4b2AGOE',
              'https://www.youtube.com/watch?v=7X2BNs7Vyac',
              'https://kubernetes.io/docs/reference/access-authn-authz/rbac/',
            ],
          },
          {
            title: 'StatefulSets & Operators', orderIndex: 3,
            description: 'Running stateful workloads like databases, and building Kubernetes Operators.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=pPQKAR1pA9U',
              'https://www.youtube.com/watch?v=ha3LjlD6g7g',
              'https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Observability & GitOps', orderIndex: 2, weekNumber: 5,
        description: 'Monitoring with Prometheus/Grafana, distributed tracing, and GitOps with ArgoCD.',
        topics: [
          {
            title: 'Prometheus & Grafana Monitoring', orderIndex: 0,
            description: 'Scraping metrics, PromQL queries, and building Grafana dashboards.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=h4Sl21AKiDg',
              'https://www.youtube.com/watch?v=QoDqxm7ybLc',
              'https://prometheus.io/docs/introduction/overview/',
            ],
          },
          {
            title: 'Distributed Tracing with Jaeger & OpenTelemetry', orderIndex: 1,
            description: 'Tracing requests across microservices, spans, context propagation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=5h6AJpDSMnM',
              'https://www.youtube.com/watch?v=r8UvWSX3179',
              'https://opentelemetry.io/docs/what-is-opentelemetry/',
            ],
          },
          {
            title: 'GitOps with ArgoCD', orderIndex: 2,
            description: 'GitOps principles, syncing cluster state to Git, and ArgoCD application management.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=MeU5_k9ssrs',
              'https://www.youtube.com/watch?v=c4v7wGqKcEY',
              'https://argo-cd.readthedocs.io/en/stable/',
            ],
          },
          {
            title: 'Service Mesh with Istio', orderIndex: 3,
            description: 'Traffic management, mTLS, observability, and canary deployments with Istio.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=16fgzklcF7Y',
              'https://www.youtube.com/watch?v=1iyFq2VaL5Y',
              'https://istio.io/latest/docs/overview/what-is-istio/',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Kubernetes Core Concepts',       type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Deploy App to K8s',        type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 25 },
      { title: 'Midterm — Helm & Scaling Lab',          type: 'EXAM',       dueDaysFromNow: 49, totalMarks: 80,  weightPercent: 30 },
      { title: 'Final Project — GitOps Production Setup', type: 'PROJECT',  dueDaysFromNow: 70, totalMarks: 100, weightPercent: 35 },
    ],
    sessions: [
      { title: 'Week 1 — K8s Architecture',         dayOffset: 7,  hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 2 — Pods & Deployments',       dayOffset: 14, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 3 — Services & Networking',    dayOffset: 21, hour: 9, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/cd-de-201-w3' },
      { title: 'Week 4 — Helm & Autoscaling',       dayOffset: 28, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
      { title: 'Week 5 — Monitoring',               dayOffset: 35, hour: 9, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/cd-de-201-w5' },
      { title: 'Week 6 — GitOps & Istio',           dayOffset: 42, hour: 9, durationMins: 90, mode: 'IN_PERSON', location: 'Room 303' },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // PRODUCT DESIGN / UI DESIGN (UID)
  // ══════════════════════════════════════════════════════════════

  // ─── PD-UID-101: Figma & Design Fundamentals (ENRICHED) ──────
  {
    programmeCode: 'PD', trackCode: 'UID', facultyEmail: 'sade.owolabi@faculty.com',
    code: 'PD-UID-101', title: 'Figma & Design Fundamentals',
    description: 'Interface design using Figma — components, layouts, typography, design systems, and developer handoff.',
    semester: '2025-Spring', tags: ['figma', 'ui', 'design', 'components', 'beginner'],
    startDayOffset: 2, endDayOffset: 58,
    modules: [
      {
        title: 'Module 1: Design Basics & Figma Essentials', orderIndex: 0, weekNumber: 1,
        description: 'Navigating Figma, visual design principles, and building your first screens.',
        topics: [
          {
            title: 'Figma Interface & Navigation', orderIndex: 0,
            description: 'Canvas, layers panel, properties panel, shortcuts, and collaborative features.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Cx2dkpBxst8',
              'https://www.youtube.com/watch?v=FTFaQWZBqQ8',
              'https://help.figma.com/hc/en-us/articles/360038006974-Explore-the-Figma-editor',
            ],
          },
          {
            title: 'Frames, Groups & Layouts', orderIndex: 1,
            description: 'Frames vs groups, constraints, grids, and organising complex designs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=dXQ7IHkTiMM',
              'https://www.youtube.com/watch?v=rRQAQ1d9q9w',
              'https://help.figma.com/hc/en-us/articles/360041539473-Frames-in-Figma',
            ],
          },
          {
            title: 'Typography, Colour & Styles', orderIndex: 2,
            description: 'Type scales, font pairing, colour palettes, shared styles, and tokens.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=yNDgFK2Jj1E',
              'https://www.youtube.com/watch?v=9IFQG9xKHMk',
              'https://help.figma.com/hc/en-us/articles/360039956634-Manage-and-share-styles',
            ],
          },
          {
            title: 'Components, Instances & Variants', orderIndex: 3,
            description: 'Building master components, swapping instances, and variant properties.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=9uq0EFmJ8ME',
              'https://www.youtube.com/watch?v=grCJkU4wEgI',
              'https://help.figma.com/hc/en-us/articles/360038662654-Guide-to-components-in-Figma',
            ],
          },
        ],
      },
      {
        title: 'Module 2: UI Systems & Advanced Figma', orderIndex: 1, weekNumber: 3,
        description: 'Auto Layout, design tokens, responsive design, and prototyping for handoff.',
        topics: [
          {
            title: 'Auto Layout — Responsive Containers', orderIndex: 0,
            description: 'Padding, spacing, fill/hug/fixed sizing, and nesting auto layouts.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=NrKX46DzkGQ',
              'https://www.youtube.com/watch?v=Do5HSkten6Q',
              'https://help.figma.com/hc/en-us/articles/360040451373-Explore-auto-layout-properties',
            ],
          },
          {
            title: 'Design Systems & Component Libraries', orderIndex: 1,
            description: 'Building a scalable design system, publishing libraries, and team adoption.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=EK-pHkc5EL4',
              'https://www.youtube.com/watch?v=Dtd40cHQQlk',
              'https://www.figma.com/best-practices/components-styles-and-shared-libraries/',
            ],
          },
          {
            title: 'Responsive Design with Constraints', orderIndex: 2,
            description: 'Pin/scale constraints, breakpoints, and designing for mobile, tablet, and desktop.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=8B_Ov9scUIY',
              'https://www.youtube.com/watch?v=a5KYlboGE0Y',
              'https://help.figma.com/hc/en-us/articles/360039957734-Apply-responsive-design-with-constraints',
            ],
          },
          {
            title: 'Prototyping, Animations & Dev Handoff', orderIndex: 3,
            description: 'Interactive flows, Smart Animate, and preparing specs for developers.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=iBkXf6u8htI',
              'https://www.youtube.com/watch?v=rLqTp3g1e_g',
              'https://help.figma.com/hc/en-us/articles/360040314193-Guide-to-prototyping-in-Figma',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Real-World UI Projects', orderIndex: 2, weekNumber: 5,
        description: 'Applying everything to design polished screens across mobile and web contexts.',
        topics: [
          {
            title: 'Mobile UI Design Patterns', orderIndex: 0,
            description: 'iOS and Android design guidelines, navigation patterns, and touch targets.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=OttbzuD2rWs',
              'https://www.youtube.com/watch?v=c9Wg6Cb_YlU',
              'https://m3.material.io/',
            ],
          },
          {
            title: 'Web & Dashboard UI Design', orderIndex: 1,
            description: 'Data dashboard layout, hierarchy, empty states, and loading skeletons.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=fJEBGSPFnwc',
              'https://www.youtube.com/watch?v=18m_ssjfNJc',
              'https://www.nngroup.com/articles/dashboard-design/',
            ],
          },
          {
            title: 'Design Critique & Feedback Culture', orderIndex: 2,
            description: 'Giving and receiving structured design feedback and iterating on critique.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=S9MaFwCBqB0',
              'https://www.youtube.com/watch?v=O_0_Qf4gS-0',
              'https://www.figma.com/blog/design-critique-at-figma/',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Design Principles & Figma',      type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 20,  weightPercent: 10 },
      { title: 'Assignment — Design 3 App Screens',     type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 50,  weightPercent: 30 },
      { title: 'Final Project — Complete Design System', type: 'PROJECT',   dueDaysFromNow: 58, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — Figma Intro',           dayOffset: 2,  hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-101-w1' },
      { title: 'Week 2 — Typography & Colour',   dayOffset: 9,  hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-101-w2' },
      { title: 'Week 3 — Components',            dayOffset: 16, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-101-w3' },
      { title: 'Week 4 — Auto Layout',           dayOffset: 23, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-101-w4' },
      { title: 'Week 5 — Prototyping',           dayOffset: 30, hour: 13, durationMins: 90, mode: 'HYBRID', meetingLink: 'https://meet.example.com/pd-uid-101-w5' },
      { title: 'Week 6 — Project Critique',      dayOffset: 37, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-101-w6' },
    ],
  },

  // ─── PD-UID-201: Advanced UI & Design Systems (NEW) ──────────
  {
    programmeCode: 'PD', trackCode: 'UID', facultyEmail: 'sade.owolabi@faculty.com',
    code: 'PD-UID-201', title: 'Advanced UI & Design Systems',
    description: 'Building enterprise-scale design systems, motion design, accessibility standards, and bridging design to code with tokens.',
    semester: '2025-Summer', tags: ['design-system', 'accessibility', 'motion', 'tokens', 'intermediate'],
    startDayOffset: 6, endDayOffset: 62,
    modules: [
      {
        title: 'Module 1: Enterprise Design Systems', orderIndex: 0, weekNumber: 1,
        description: 'Architecting scalable design systems used by large product teams.',
        topics: [
          {
            title: 'Design Tokens — Foundation Layer', orderIndex: 0,
            description: 'Defining colour, spacing, typography, and elevation tokens for multi-brand theming.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=wtTstdiBuSk',
              'https://www.youtube.com/watch?v=Ka1I5TphDb0',
              'https://design-tokens.github.io/community-group/format/',
            ],
          },
          {
            title: 'Figma Variables & Theming', orderIndex: 1,
            description: 'Using Figma Variables for light/dark mode, brand theming, and density.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=1ONxxlJnvdM',
              'https://www.youtube.com/watch?v=c1YKiHBGAXU',
              'https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma',
            ],
          },
          {
            title: 'Component API Design & Documentation', orderIndex: 2,
            description: 'Designing flexible, well-documented components — prop APIs, do/don\'t guidelines.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=BHPeA7BEW3w',
              'https://www.youtube.com/watch?v=YLo6g58vUm0',
              'https://bradfrost.com/blog/post/atomic-web-design/',
            ],
          },
          {
            title: 'Managing & Versioning Design Systems', orderIndex: 3,
            description: 'Change management, Figma library updates, changelogs, and cross-team adoption.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Dtd40cHQQlk',
              'https://www.youtube.com/watch?v=EK-pHkc5EL4',
              'https://www.designsystemchecklist.com/',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Accessibility & Inclusive Design', orderIndex: 1, weekNumber: 3,
        description: 'Designing products that work for everyone — WCAG standards, colour contrast, and screen reader support.',
        topics: [
          {
            title: 'WCAG 2.1 & Accessibility Principles', orderIndex: 0,
            description: 'Perceivable, Operable, Understandable, Robust — and why it matters legally.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=3f31oufqFSM',
              'https://www.youtube.com/watch?v=dvSQOi7RpmE',
              'https://www.w3.org/WAI/WCAG21/quickref/',
            ],
          },
          {
            title: 'Colour Contrast & Visual Accessibility', orderIndex: 1,
            description: 'Contrast ratios, accessible palettes, focus indicators, and Figma plugins.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Qj1FK8n7WgY',
              'https://www.youtube.com/watch?v=AiD6etOB6qI',
              'https://webaim.org/resources/contrastchecker/',
            ],
          },
          {
            title: 'Screen Readers & Keyboard Navigation', orderIndex: 2,
            description: 'Testing with NVDA/VoiceOver, semantic markup, ARIA labels, and tab order.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=y0a7Z35uovc',
              'https://www.youtube.com/watch?v=5R-6WvAihms',
              'https://www.a11yproject.com/',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Motion Design & Design-to-Code', orderIndex: 2, weekNumber: 5,
        description: 'Bringing UI to life with motion and bridging the gap between Figma and production code.',
        topics: [
          {
            title: 'Motion Principles & Micro-interactions', orderIndex: 0,
            description: 'Timing, easing, duration, and designing purposeful animations.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=pMO26j0l7tE',
              'https://www.youtube.com/watch?v=HZHHBwzmJLk',
              'https://material.io/design/motion/understanding-motion.html',
            ],
          },
          {
            title: 'Figma Prototyping — Advanced Animations', orderIndex: 1,
            description: 'Smart Animate, After Delay triggers, overlays, and interactive components.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=iBkXf6u8htI',
              'https://www.youtube.com/watch?v=Vu4RiAe_Ptg',
              'https://help.figma.com/hc/en-us/articles/360040522373-Smart-Animate',
            ],
          },
          {
            title: 'Design-to-Code with Tokens Studio & Storybook', orderIndex: 2,
            description: 'Exporting design tokens to CSS, syncing with Storybook, and collaborating with developers.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=wtTstdiBuSk',
              'https://www.youtube.com/watch?v=BHPeA7BEW3w',
              'https://storybook.js.org/docs/get-started/introduction',
            ],
          },
          {
            title: 'Portfolio & Design Case Studies', orderIndex: 3,
            description: 'Structuring a compelling design portfolio and writing strong case studies.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=j8BXD5HSmT8',
              'https://www.youtube.com/watch?v=K4hBNBMBNig',
              'https://www.nngroup.com/articles/ux-portfolio-case-study/',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Design Tokens & Accessibility',      type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Accessible Component Library',  type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 30 },
      { title: 'Final Project — Design System + Case Study', type: 'PROJECT',   dueDaysFromNow: 62, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — Design Tokens',       dayOffset: 6,  hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-201-w1' },
      { title: 'Week 2 — Figma Variables',     dayOffset: 13, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-201-w2' },
      { title: 'Week 3 — Accessibility',       dayOffset: 20, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-201-w3' },
      { title: 'Week 4 — Motion Design',       dayOffset: 27, hour: 13, durationMins: 90, mode: 'HYBRID', meetingLink: 'https://meet.example.com/pd-uid-201-w4' },
      { title: 'Week 5 — Design to Code',      dayOffset: 34, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-201-w5' },
      { title: 'Week 6 — Portfolio Review',    dayOffset: 41, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uid-201-w6' },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // PRODUCT DESIGN / UX RESEARCH (UXR) — FROM SCRATCH
  // ══════════════════════════════════════════════════════════════

  // ─── PD-UXR-101: UX Research Foundations (NEW) ───────────────
  {
    programmeCode: 'PD', trackCode: 'UXR', facultyEmail: 'sade.owolabi@faculty.com',
    code: 'PD-UXR-101', title: 'UX Research Foundations',
    description: 'Understanding users through research — interviews, surveys, personas, journey mapping, and usability testing.',
    semester: '2025-Spring', tags: ['ux', 'research', 'usability', 'personas', 'beginner'],
    startDayOffset: 3, endDayOffset: 59,
    modules: [
      {
        title: 'Module 1: Research Fundamentals & Planning', orderIndex: 0, weekNumber: 1,
        description: 'The role of UX research, research methods, and planning a research project.',
        topics: [
          {
            title: 'What is UX Research & Why it Matters', orderIndex: 0,
            description: 'The UX research spectrum, generative vs evaluative, and research ROI.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Ovj4hFxko7c',
              'https://www.youtube.com/watch?v=0Qgx2iJRiB8',
              'https://www.nngroup.com/articles/which-ux-research-methods/',
            ],
          },
          {
            title: 'Research Planning & Study Design', orderIndex: 1,
            description: 'Defining research questions, choosing methods, writing screeners, and ethics.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=K_IcJJE_yRM',
              'https://www.youtube.com/watch?v=5mcwnFQ9M_0',
              'https://www.userinterviews.com/ux-research-field-guide-chapter/research-plan',
            ],
          },
          {
            title: 'User Interviews — Asking the Right Questions', orderIndex: 2,
            description: 'Semi-structured interviews, open vs closed questions, and avoiding bias.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Qq3OiHQ-HCU',
              'https://www.youtube.com/watch?v=9t3j5WFtHKM',
              'https://www.nngroup.com/articles/user-interviews/',
            ],
          },
          {
            title: 'Surveys & Quantitative Research', orderIndex: 3,
            description: 'Writing effective surveys, Likert scales, sample sizes, and analysing results.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=rRQAQ1d9q9w',
              'https://www.youtube.com/watch?v=X5bHYl6zBEs',
              'https://www.nngroup.com/articles/surveys-study-guide/',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Synthesis & Analysis', orderIndex: 1, weekNumber: 3,
        description: 'Turning raw research data into actionable insights — affinity maps, personas, and journey maps.',
        topics: [
          {
            title: 'Affinity Mapping & Thematic Analysis', orderIndex: 0,
            description: 'Sorting observations into themes using FigJam/Miro and identifying patterns.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=u2VkT-R5o-w',
              'https://www.youtube.com/watch?v=J4C2dkFxpfA',
              'https://www.nngroup.com/articles/affinity-diagram/',
            ],
          },
          {
            title: 'Personas & User Archetypes', orderIndex: 1,
            description: 'Building realistic, evidence-based personas and avoiding harmful stereotypes.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=DvS4OMeWWEk',
              'https://www.youtube.com/watch?v=u44pBnAn7hs',
              'https://www.nngroup.com/articles/persona/',
            ],
          },
          {
            title: 'Customer Journey Mapping', orderIndex: 2,
            description: 'Mapping user experiences end-to-end — touchpoints, emotions, pain points, opportunities.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=mSxpVRo3BLg',
              'https://www.youtube.com/watch?v=2W13ext26kQ',
              'https://www.nngroup.com/articles/customer-journey-mapping/',
            ],
          },
          {
            title: 'Jobs-to-be-Done Framework', orderIndex: 3,
            description: 'Understanding user motivations through JTBD theory and applying it to product decisions.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=sfGtw2C95Ms',
              'https://www.youtube.com/watch?v=2ep_oEdjCMk',
              'https://jtbd.info/2-what-is-jobs-to-be-done-jtbd-796b82081cca',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Usability Testing & Research Communication', orderIndex: 2, weekNumber: 5,
        description: 'Testing designs with real users and communicating findings to stakeholders.',
        topics: [
          {
            title: 'Moderated Usability Testing', orderIndex: 0,
            description: 'Recruiting participants, writing tasks, facilitating sessions, and taking notes.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=nYCJTea1AUQ',
              'https://www.youtube.com/watch?v=0YL0xoSmyZI',
              'https://www.nngroup.com/articles/usability-testing-101/',
            ],
          },
          {
            title: 'Unmoderated & Remote Testing Tools', orderIndex: 1,
            description: 'Using Maze, UserTesting, Hotjar, and Lookback for remote research at scale.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=ToeUE22Yx0s',
              'https://www.youtube.com/watch?v=GXTS7AV7iiA',
              'https://maze.co/guides/usability-testing/',
            ],
          },
          {
            title: 'Communicating Research to Stakeholders', orderIndex: 2,
            description: 'Writing reports, executive summaries, and presenting insights that drive decisions.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=r5_34YnCmMY',
              'https://www.youtube.com/watch?v=LiCRSCnKbHA',
              'https://www.nngroup.com/articles/communicating-research-findings/',
            ],
          },
          {
            title: 'A/B Testing & Experimentation', orderIndex: 3,
            description: 'Designing controlled experiments, statistical significance, and interpreting results.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=zFMgpxG-chM',
              'https://www.youtube.com/watch?v=0zqcPeOKRNQ',
              'https://www.optimizely.com/optimization-glossary/ab-testing/',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Research Methods',              type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 20,  weightPercent: 10 },
      { title: 'Assignment — User Interview & Persona', type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60, weightPercent: 30 },
      { title: 'Final Project — Full Research Report', type: 'PROJECT',    dueDaysFromNow: 59, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — Intro to UX Research',   dayOffset: 3,  hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uxr-101-w1' },
      { title: 'Week 2 — User Interviews',        dayOffset: 10, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uxr-101-w2' },
      { title: 'Week 3 — Affinity Mapping',       dayOffset: 17, hour: 13, durationMins: 90, mode: 'HYBRID', meetingLink: 'https://meet.example.com/pd-uxr-101-w3' },
      { title: 'Week 4 — Personas & Journeys',    dayOffset: 24, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uxr-101-w4' },
      { title: 'Week 5 — Usability Testing',      dayOffset: 31, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uxr-101-w5' },
      { title: 'Week 6 — Research Presentation',  dayOffset: 38, hour: 13, durationMins: 90, mode: 'ONLINE', meetingLink: 'https://meet.example.com/pd-uxr-101-w6' },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // MOBILE DEVELOPMENT / ANDROID (AND)
  // ══════════════════════════════════════════════════════════════

  // ─── MD-AND-101: Kotlin & Android Basics (ENRICHED) ──────────
  {
    programmeCode: 'MD', trackCode: 'AND', facultyEmail: 'tope.adeleke@faculty.com',
    code: 'MD-AND-101', title: 'Kotlin & Android Basics',
    description: 'Android development fundamentals using Kotlin, Jetpack components, and building your first real Android apps.',
    semester: '2025-Spring', tags: ['kotlin', 'android', 'jetpack', 'mobile', 'beginner'],
    startDayOffset: 4, endDayOffset: 60,
    modules: [
      {
        title: 'Module 1: Kotlin Language Fundamentals', orderIndex: 0, weekNumber: 1,
        description: 'Core Kotlin syntax, OOP patterns, and idiomatic Kotlin for Android.',
        topics: [
          {
            title: 'Variables, Types & Control Flow', orderIndex: 0,
            description: 'val/var, type inference, when expressions, ranges, and loops.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=F9UC9DY-vIU',
              'https://www.youtube.com/watch?v=5flXf8nuq60',
              'https://kotlinlang.org/docs/basic-types.html',
            ],
          },
          {
            title: 'Functions, Lambdas & Higher-Order Functions', orderIndex: 1,
            description: 'Kotlin functions, extension functions, lambdas, and functional programming basics.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=AeqFG_CNgaI',
              'https://www.youtube.com/watch?v=9bHCJAFGBJw',
              'https://kotlinlang.org/docs/functions.html',
            ],
          },
          {
            title: 'Classes, Data Classes & Objects', orderIndex: 2,
            description: 'OOP in Kotlin, data classes, sealed classes, companion objects, and enums.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=uqKSnHRpF5c',
              'https://www.youtube.com/watch?v=2iMATxX-pCo',
              'https://kotlinlang.org/docs/classes.html',
            ],
          },
          {
            title: 'Null Safety & Coroutines Intro', orderIndex: 3,
            description: 'Kotlin\'s null safety system, safe calls, and an introduction to coroutines.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=WdnMp4MoB7s',
              'https://www.youtube.com/watch?v=lmRzRKIsn1g',
              'https://kotlinlang.org/docs/coroutines-overview.html',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Android UI & Navigation', orderIndex: 1, weekNumber: 3,
        description: 'Building Android UIs with XML layouts, Jetpack Navigation, and RecyclerView.',
        topics: [
          {
            title: 'Activities, Fragments & Lifecycle', orderIndex: 0,
            description: 'Activity lifecycle callbacks, Fragment transactions, and managing back stack.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=SJw3Nu_h8kk',
              'https://www.youtube.com/watch?v=pBFeRqMvnOM',
              'https://developer.android.com/guide/components/activities/activity-lifecycle',
            ],
          },
          {
            title: 'XML Layouts & View Binding', orderIndex: 1,
            description: 'ConstraintLayout, LinearLayout, ViewBinding, and eliminating findViewById.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=4NNmMO8Aykw',
              'https://www.youtube.com/watch?v=pM3XzOM1TwE',
              'https://developer.android.com/develop/ui/views/layout/declaring-layout',
            ],
          },
          {
            title: 'Navigation Component & Deep Links', orderIndex: 2,
            description: 'NavGraph, SafeArgs, passing data between destinations, and deep link handling.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=IoT_2MiqDzE',
              'https://www.youtube.com/watch?v=byVTs9ST9-4',
              'https://developer.android.com/guide/navigation/get-started',
            ],
          },
          {
            title: 'RecyclerView & Lists', orderIndex: 3,
            description: 'Adapter pattern, DiffUtil, ListAdapter, and item click handling.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Vyqz_-sJGFk',
              'https://www.youtube.com/watch?v=jS0buQyfJfs',
              'https://developer.android.com/develop/ui/views/layout/recyclerview',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Data, Networking & Architecture', orderIndex: 2, weekNumber: 5,
        description: 'Persisting data with Room, consuming APIs with Retrofit, and MVVM architecture.',
        topics: [
          {
            title: 'Room Database & DAOs', orderIndex: 0,
            description: 'Defining entities, DAOs, migrations, and using Room with coroutines/Flow.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=bOd3wO0uFr8',
              'https://www.youtube.com/watch?v=lwAvI3WDXBY',
              'https://developer.android.com/training/data-storage/room',
            ],
          },
          {
            title: 'Retrofit & REST API Integration', orderIndex: 1,
            description: 'Setting up Retrofit, Gson/Moshi converters, coroutine call adapters.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=t6Sql3WMAnk',
              'https://www.youtube.com/watch?v=5ikLarVIPp4',
              'https://square.github.io/retrofit/',
            ],
          },
          {
            title: 'ViewModel, LiveData & StateFlow', orderIndex: 2,
            description: 'MVVM pattern, surviving configuration changes, and observing state in UI.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=HdHLEtMz6jU',
              'https://www.youtube.com/watch?v=VJi2vmaQe6w',
              'https://developer.android.com/topic/libraries/architecture/viewmodel',
            ],
          },
          {
            title: 'Dependency Injection with Hilt', orderIndex: 3,
            description: 'Setting up Hilt, @Inject, modules, components, and injecting into Android classes.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=bbMsuI2p1DQ',
              'https://www.youtube.com/watch?v=zTpM2olXCok',
              'https://developer.android.com/training/dependency-injection/hilt-android',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Kotlin & Android Basics',      type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 20,  weightPercent: 10 },
      { title: 'Assignment — Multi-Screen Android App', type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60, weightPercent: 30 },
      { title: 'Final Project — Full Android App',    type: 'PROJECT',    dueDaysFromNow: 60, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — Kotlin Basics',       dayOffset: 4,  hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 2 — OOP & Coroutines',    dayOffset: 11, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 3 — Layouts & Fragments', dayOffset: 18, hour: 11, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/md-and-101-w3' },
      { title: 'Week 4 — Navigation & Lists',  dayOffset: 25, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 5 — Room & Retrofit',     dayOffset: 32, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 6 — MVVM & Hilt',         dayOffset: 39, hour: 11, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/md-and-101-w6' },
    ],
  },

  // ─── MD-AND-201: Jetpack Compose & Advanced Android (NEW) ────
  {
    programmeCode: 'MD', trackCode: 'AND', facultyEmail: 'tope.adeleke@faculty.com',
    code: 'MD-AND-201', title: 'Jetpack Compose & Advanced Android',
    description: 'Modern Android UI development with Jetpack Compose, animations, testing, and publishing to the Play Store.',
    semester: '2025-Summer', tags: ['jetpack-compose', 'android', 'kotlin', 'testing', 'intermediate'],
    startDayOffset: 7, endDayOffset: 63,
    modules: [
      {
        title: 'Module 1: Jetpack Compose Fundamentals', orderIndex: 0, weekNumber: 1,
        description: 'Declarative UI with Compose — composables, state, and the composition model.',
        topics: [
          {
            title: 'Composable Functions & Layouts', orderIndex: 0,
            description: 'Writing composables, Column/Row/Box, Scaffold, and the recomposition model.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=cDabx3SjuOY',
              'https://www.youtube.com/watch?v=6_wK_Ud8--0',
              'https://developer.android.com/jetpack/compose/tutorial',
            ],
          },
          {
            title: 'State Management in Compose', orderIndex: 1,
            description: 'remember, mutableStateOf, state hoisting, and unidirectional data flow.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=mymWGMy9pYI',
              'https://www.youtube.com/watch?v=GMjIUymocZw',
              'https://developer.android.com/jetpack/compose/state',
            ],
          },
          {
            title: 'Theming & Material 3 in Compose', orderIndex: 2,
            description: 'MaterialTheme, colour schemes, typography, shapes, and dark mode support.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=PjUjBDfPsyg',
              'https://www.youtube.com/watch?v=9qEGTY3P8T4',
              'https://developer.android.com/jetpack/compose/designsystems/material3',
            ],
          },
          {
            title: 'LazyColumn, LazyRow & Grids', orderIndex: 3,
            description: 'Efficient list rendering in Compose with lazy layouts and item keys.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=1ANt65eoNhQ',
              'https://www.youtube.com/watch?v=4xyRBKNlOUs',
              'https://developer.android.com/jetpack/compose/lists',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Navigation, Animations & Performance', orderIndex: 1, weekNumber: 3,
        description: 'Navigation in Compose, animated transitions, and optimising Compose performance.',
        topics: [
          {
            title: 'Navigation in Jetpack Compose', orderIndex: 0,
            description: 'NavHost, NavController, passing arguments, and deep links in Compose.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=4gUeyNkGE3g',
              'https://www.youtube.com/watch?v=3klfUf3kRvo',
              'https://developer.android.com/jetpack/compose/navigation',
            ],
          },
          {
            title: 'Animations — animate* & Transition APIs', orderIndex: 1,
            description: 'animateFloatAsState, AnimatedVisibility, Crossfade, and custom transitions.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=XOZE1JE6MLM',
              'https://www.youtube.com/watch?v=OszSDPFi_-E',
              'https://developer.android.com/jetpack/compose/animation/introduction',
            ],
          },
          {
            title: 'Compose Performance Optimisation', orderIndex: 2,
            description: 'Avoiding unnecessary recomposition, stable classes, and using the Layout Inspector.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=ahXLwg2JYpc',
              'https://www.youtube.com/watch?v=0sBHe-gCqiA',
              'https://developer.android.com/jetpack/compose/performance',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Testing, CI/CD & Play Store', orderIndex: 2, weekNumber: 5,
        description: 'Unit & UI testing, GitHub Actions for Android, and publishing to the Play Store.',
        topics: [
          {
            title: 'Unit Testing with JUnit & Mockito', orderIndex: 0,
            description: 'Writing ViewModel tests, mocking dependencies, and test coverage.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=EkfVL5vCDmo',
              'https://www.youtube.com/watch?v=Hzs6OBcvNQE',
              'https://developer.android.com/training/testing/local-tests',
            ],
          },
          {
            title: 'UI Testing with Espresso & Compose Test', orderIndex: 1,
            description: 'Writing UI tests, finding nodes with Compose semantics, and running in CI.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=T_X4bpWFQB0',
              'https://www.youtube.com/watch?v=9Q1COzObhAw',
              'https://developer.android.com/jetpack/compose/testing',
            ],
          },
          {
            title: 'CI/CD for Android with GitHub Actions', orderIndex: 2,
            description: 'Build, test, and sign APKs automatically on every pull request.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=2oxjkfJ5Ykk',
              'https://www.youtube.com/watch?v=R8_veQiYBjI',
              'https://docs.github.com/en/actions/use-cases-and-examples/building-and-testing/building-and-testing-android',
            ],
          },
          {
            title: 'Publishing to Google Play Store', orderIndex: 3,
            description: 'App signing, release tracks, Play Console setup, and store listing best practices.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=5GHT4a5MwTY',
              'https://www.youtube.com/watch?v=Mb_TiPBQ6-I',
              'https://developer.android.com/distribute/google-play/start',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Compose & State Management',       type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Compose UI App',             type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 25 },
      { title: 'Midterm — Animations & Navigation',       type: 'EXAM',       dueDaysFromNow: 42, totalMarks: 80,  weightPercent: 30 },
      { title: 'Final Project — Published Android App',   type: 'PROJECT',    dueDaysFromNow: 63, totalMarks: 100, weightPercent: 35 },
    ],
    sessions: [
      { title: 'Week 1 — Compose Basics',       dayOffset: 7,  hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 2 — State & Theming',      dayOffset: 14, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 3 — Navigation',           dayOffset: 21, hour: 11, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/md-and-201-w3' },
      { title: 'Week 4 — Animations',           dayOffset: 28, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 5 — Testing',              dayOffset: 35, hour: 11, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/md-and-201-w5' },
      { title: 'Week 6 — Deploy & Publish',     dayOffset: 42, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // MOBILE DEVELOPMENT / iOS (IOS) — FROM SCRATCH
  // ══════════════════════════════════════════════════════════════

  // ─── MD-IOS-101: Swift & iOS Basics (NEW) ────────────────────
  {
    programmeCode: 'MD', trackCode: 'IOS', facultyEmail: 'tope.adeleke@faculty.com',
    code: 'MD-IOS-101', title: 'Swift & iOS Basics',
    description: 'iOS development fundamentals using Swift, UIKit, and core Apple frameworks — building your first iPhone apps.',
    semester: '2025-Spring', tags: ['swift', 'ios', 'uikit', 'xcode', 'beginner'],
    startDayOffset: 5, endDayOffset: 61,
    modules: [
      {
        title: 'Module 1: Swift Language Fundamentals', orderIndex: 0, weekNumber: 1,
        description: 'Core Swift syntax — the language that powers all Apple platform development.',
        topics: [
          {
            title: 'Variables, Constants & Data Types', orderIndex: 0,
            description: 'let/var, Int, String, Bool, Double, type inference, and string interpolation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=comQ1-x2a1Q',
              'https://www.youtube.com/watch?v=CwA1VWP0Ldw',
              'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/thebasics/',
            ],
          },
          {
            title: 'Control Flow, Functions & Closures', orderIndex: 1,
            description: 'if/guard/switch, for-in loops, function signatures, and closure syntax.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=FcsY1YPBwzQ',
              'https://www.youtube.com/watch?v=usJhfkFvCKo',
              'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/closures/',
            ],
          },
          {
            title: 'Optionals & Error Handling', orderIndex: 2,
            description: 'Optional binding, guard let, force unwrapping pitfalls, and do/try/catch.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=7a7As0uNWOQ',
              'https://www.youtube.com/watch?v=RHFG4O_HNLI',
              'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/optionals/',
            ],
          },
          {
            title: 'Structs, Classes & Protocols', orderIndex: 3,
            description: 'Value vs reference types, Swift protocols, extensions, and protocol conformance.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Y3kLm2VPTBY',
              'https://www.youtube.com/watch?v=wi9GkBLsXqY',
              'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/protocols/',
            ],
          },
        ],
      },
      {
        title: 'Module 2: UIKit & Interface Builder', orderIndex: 1, weekNumber: 3,
        description: 'Building iOS UIs with UIKit, Auto Layout, and Xcode\'s Interface Builder.',
        topics: [
          {
            title: 'Xcode Setup & UIViewController Lifecycle', orderIndex: 0,
            description: 'Xcode project structure, Simulator, and VC lifecycle — viewDidLoad, viewWillAppear.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=09TeUXjzpKs',
              'https://www.youtube.com/watch?v=vqcVKzBBBCk',
              'https://developer.apple.com/documentation/uikit/uiviewcontroller',
            ],
          },
          {
            title: 'Auto Layout & Storyboards', orderIndex: 1,
            description: 'Constraints, anchors, stack views, size classes, and building adaptive UIs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Eibe1ZqJMFI',
              'https://www.youtube.com/watch?v=MrMC3JqT5ks',
              'https://developer.apple.com/library/archive/documentation/UserExperience/Conceptual/AutolayoutPG/index.html',
            ],
          },
          {
            title: 'UITableView & UICollectionView', orderIndex: 2,
            description: 'Data source and delegate patterns, cell reuse, custom cells.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=R2Ng8H3bujc',
              'https://www.youtube.com/watch?v=6Aeudly3ETA',
              'https://developer.apple.com/documentation/uikit/uitableview',
            ],
          },
          {
            title: 'Navigation Controllers & Tab Bars', orderIndex: 3,
            description: 'Push/pop navigation, modal presentation, UITabBarController, and segues.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=X-uJNzGBkiA',
              'https://www.youtube.com/watch?v=RVNQQTuqJuo',
              'https://developer.apple.com/documentation/uikit/uinavigationcontroller',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Data, Networking & App Architecture', orderIndex: 2, weekNumber: 5,
        description: 'Persisting data with UserDefaults/CoreData, consuming REST APIs, and MVC/MVVM patterns.',
        topics: [
          {
            title: 'UserDefaults & Core Data Basics', orderIndex: 0,
            description: 'Persisting simple data with UserDefaults and structured data with Core Data.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=vmvmFUbWKbA',
              'https://www.youtube.com/watch?v=O7u9nYWjvKk',
              'https://developer.apple.com/documentation/coredata',
            ],
          },
          {
            title: 'Networking with URLSession & Codable', orderIndex: 1,
            description: 'URLSession data tasks, JSON decoding with Codable, async/await networking.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=xrFbm82Md-o',
              'https://www.youtube.com/watch?v=9O6gdwxUKEQ',
              'https://developer.apple.com/documentation/foundation/urlsession',
            ],
          },
          {
            title: 'MVC & MVVM Architecture Patterns', orderIndex: 2,
            description: 'Applying MVC properly, transitioning to MVVM with Combine observers.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Rbz_MhPSXuo',
              'https://www.youtube.com/watch?v=iI0LabCYZJo',
              'https://developer.apple.com/library/archive/documentation/General/Conceptual/CocoaEncyclopedia/Model-View-Controller/Model-View-Controller.html',
            ],
          },
          {
            title: 'Concurrency — Grand Central Dispatch & async/await', orderIndex: 3,
            description: 'GCD, DispatchQueue, main thread updates, and modern Swift concurrency.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=aVbITFADsVg',
              'https://www.youtube.com/watch?v=U6lQustiTGE',
              'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Swift Fundamentals',          type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 20,  weightPercent: 10 },
      { title: 'Assignment — Multi-Screen iOS App',  type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 30 },
      { title: 'Final Project — Full iOS App',       type: 'PROJECT',    dueDaysFromNow: 61, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — Swift Basics',          dayOffset: 5,  hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 2 — Optionals & OOP',       dayOffset: 12, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 3 — UIKit & Layouts',       dayOffset: 19, hour: 11, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/md-ios-101-w3' },
      { title: 'Week 4 — Tables & Navigation',   dayOffset: 26, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 5 — Networking & Data',     dayOffset: 33, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 6 — Architecture & Async',  dayOffset: 40, hour: 11, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/md-ios-101-w6' },
    ],
  },

  // ─── MD-IOS-201: SwiftUI & Modern iOS (NEW) ──────────────────
  {
    programmeCode: 'MD', trackCode: 'IOS', facultyEmail: 'tope.adeleke@faculty.com',
    code: 'MD-IOS-201', title: 'SwiftUI & Modern iOS Development',
    description: 'Declarative iOS UI with SwiftUI, Combine framework, Swift concurrency, and publishing to the App Store.',
    semester: '2025-Summer', tags: ['swiftui', 'combine', 'ios', 'swift', 'intermediate'],
    startDayOffset: 8, endDayOffset: 71,
    modules: [
      {
        title: 'Module 1: SwiftUI Fundamentals', orderIndex: 0, weekNumber: 1,
        description: 'Building declarative UIs with SwiftUI — Views, state, and bindings.',
        topics: [
          {
            title: 'SwiftUI Views, Modifiers & Layout', orderIndex: 0,
            description: 'Text, Image, VStack, HStack, ZStack, and chaining view modifiers.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=bqu6BsnrbIU',
              'https://www.youtube.com/watch?v=GUqBBa_V6O8',
              'https://developer.apple.com/tutorials/swiftui',
            ],
          },
          {
            title: '@State, @Binding & @ObservableObject', orderIndex: 1,
            description: 'SwiftUI property wrappers for local and shared state management.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=yJqOPMYWiA4',
              'https://www.youtube.com/watch?v=n8OpSmdqoHE',
              'https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app',
            ],
          },
          {
            title: 'Lists, Navigation & TabView', orderIndex: 2,
            description: 'List views, NavigationStack/NavigationSplitView, and TabView in SwiftUI.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=IFtpKSC2bTk',
              'https://www.youtube.com/watch?v=o6kEFVHHhNI',
              'https://developer.apple.com/documentation/swiftui/navigationstack',
            ],
          },
          {
            title: 'Custom Components & ViewBuilder', orderIndex: 3,
            description: 'Building reusable SwiftUI components with ViewBuilder and generics.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=3a7tuhVpoTQ',
              'https://www.youtube.com/watch?v=GT_q26GWvN8',
              'https://developer.apple.com/documentation/swiftui/viewbuilder',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Combine & Swift Concurrency', orderIndex: 1, weekNumber: 3,
        description: 'Reactive programming with Combine and modern Swift async/await patterns.',
        topics: [
          {
            title: 'Combine — Publishers, Subscribers & Operators', orderIndex: 0,
            description: 'Creating pipelines, operators (map, filter, merge), and cancellables.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=rdykOdOPNIs',
              'https://www.youtube.com/watch?v=bFR7E7lmqV4',
              'https://developer.apple.com/documentation/combine',
            ],
          },
          {
            title: 'async/await & Structured Concurrency', orderIndex: 1,
            description: 'async functions, await, Task, TaskGroup, and actor model for data isolation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=U6lQustiTGE',
              'https://www.youtube.com/watch?v=rAx8ajPEGJY',
              'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/',
            ],
          },
          {
            title: 'SwiftData & CloudKit Sync', orderIndex: 2,
            description: 'Modern persistence with SwiftData (iOS 17+) and syncing with iCloud.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=vKkC1-mSvIQ',
              'https://www.youtube.com/watch?v=5yLpzSnGx0A',
              'https://developer.apple.com/documentation/swiftdata',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Testing, Animations & App Store', orderIndex: 2, weekNumber: 5,
        description: 'Testing SwiftUI apps, building polished animations, and shipping to the App Store.',
        topics: [
          {
            title: 'Testing SwiftUI with XCTest', orderIndex: 0,
            description: 'Unit testing ViewModels, UI tests with XCUITest, and snapshot testing.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=P-Zow2yVx4o',
              'https://www.youtube.com/watch?v=8Sn6e5MVBOQ',
              'https://developer.apple.com/documentation/xctest',
            ],
          },
          {
            title: 'SwiftUI Animations & Transitions', orderIndex: 1,
            description: 'withAnimation, matchedGeometryEffect, custom transitions, and spring animations.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=0i7UwKv0KEQ',
              'https://www.youtube.com/watch?v=XOZE1JE6MLM',
              'https://developer.apple.com/documentation/swiftui/animation',
            ],
          },
          {
            title: 'App Store Submission & TestFlight', orderIndex: 2,
            description: 'App icons, provisioning profiles, TestFlight beta, and App Store Connect.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=7fV3tGbFbmQ',
              'https://www.youtube.com/watch?v=Mb_TiPBQ6-I',
              'https://developer.apple.com/app-store/submitting/',
            ],
          },
          {
            title: 'Monetisation — In-App Purchases & StoreKit', orderIndex: 3,
            description: 'StoreKit 2 API, consumable/non-consumable products, subscriptions, and receipts.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=NerBo0wQUVc',
              'https://www.youtube.com/watch?v=dOnXHirN9ow',
              'https://developer.apple.com/documentation/storekit',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — SwiftUI & Combine Concepts',       type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — SwiftUI App with Combine',   type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 25 },
      { title: 'Midterm — Concurrency & SwiftData',       type: 'EXAM',       dueDaysFromNow: 49, totalMarks: 80,  weightPercent: 30 },
      { title: 'Final Project — Published iOS App',       type: 'PROJECT',    dueDaysFromNow: 71, totalMarks: 100, weightPercent: 35 },
    ],
    sessions: [
      { title: 'Week 1 — SwiftUI Basics',          dayOffset: 8,  hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 2 — State & Bindings',        dayOffset: 15, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 3 — Combine',                 dayOffset: 22, hour: 11, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/md-ios-201-w3' },
      { title: 'Week 4 — async/await & SwiftData', dayOffset: 29, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
      { title: 'Week 5 — Animations & Testing',   dayOffset: 36, hour: 11, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/md-ios-201-w5' },
      { title: 'Week 6 — App Store & Monetisation', dayOffset: 43, hour: 11, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 3' },
    ],
  },


  /**
 * BATCH 4 — ARTIFICIAL INTELLIGENCE (AI)
 * Tracks: NLP (2 new), CV (2 new), GAI (2 new) — all built from scratch
 *
 * Rules applied:
 *  - Every topic has 3 resourceUrls: [YouTube #1, YouTube #2, Official Docs/Tutorial]
 *  - Min 3 modules per course, 3–4 topics per module
 *  - Min 3 assessments, min 4 sessions per course
 */

  // ══════════════════════════════════════════════════════════════
  // ARTIFICIAL INTELLIGENCE / NATURAL LANGUAGE PROCESSING (NLP)
  // ══════════════════════════════════════════════════════════════

  // ─── AI-NLP-101: NLP Fundamentals (NEW) ──────────────────────
  {
    programmeCode: 'AI', trackCode: 'NLP', facultyEmail: 'ifeanyi.obi@faculty.com',
    code: 'AI-NLP-101', title: 'NLP Fundamentals',
    description: 'Foundation course in Natural Language Processing — text processing pipelines, classical NLP techniques, and building real-world text applications with Python.',
    semester: '2025-Spring', tags: ['nlp', 'python', 'text', 'spacy', 'nltk', 'beginner'],
    startDayOffset: 3, endDayOffset: 59,
    modules: [
      {
        title: 'Module 1: Text Processing Foundations', orderIndex: 0, weekNumber: 1,
        description: 'Preparing raw text for machine processing — cleaning, tokenisation, and normalisation.',
        topics: [
          {
            title: 'Introduction to NLP & Its Applications', orderIndex: 0,
            description: 'What NLP can do — translation, sentiment, summarisation, chatbots — and the core challenges.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=CMrHM8a3hqw',
              'https://www.youtube.com/watch?v=fOvTtapxa9c',
              'https://www.nltk.org/book/ch01.html',
            ],
          },
          {
            title: 'Tokenisation, Stemming & Lemmatisation', orderIndex: 1,
            description: 'Splitting text into tokens, reducing words to roots, and normalising vocabulary.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=nxhCyeRR75Q',
              'https://www.youtube.com/watch?v=nxhCyeRR75Q',
              'https://spacy.io/usage/linguistic-features#tokenization',
            ],
          },
          {
            title: 'Stop Words, POS Tagging & Named Entity Recognition', orderIndex: 2,
            description: 'Filtering noise, labelling word roles, and extracting named entities with spaCy.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=jpWqz85F_4Y',
              'https://www.youtube.com/watch?v=0vj8Eo1BKGM',
              'https://spacy.io/usage/linguistic-features#pos-tagging',
            ],
          },
          {
            title: 'Regular Expressions for Text Processing', orderIndex: 3,
            description: 'Using regex to extract, clean, and pattern-match text data efficiently.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=AEE9ecgLgdQ',
              'https://www.youtube.com/watch?v=K8L6KVGG-7o',
              'https://docs.python.org/3/library/re.html',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Text Representation & Classical NLP', orderIndex: 1, weekNumber: 3,
        description: 'Converting text to numerical form and applying classical ML algorithms to text.',
        topics: [
          {
            title: 'Bag of Words & TF-IDF', orderIndex: 0,
            description: 'Vectorising text with CountVectorizer and TF-IDF for document similarity.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=7YacOe4XwhY',
              'https://www.youtube.com/watch?v=D2V1okCEsiE',
              'https://scikit-learn.org/stable/modules/feature_extraction.html#text-feature-extraction',
            ],
          },
          {
            title: 'Word Embeddings — Word2Vec & GloVe', orderIndex: 1,
            description: 'Dense vector representations, semantic similarity, and visualising embeddings.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=viZrOnJclY0',
              'https://www.youtube.com/watch?v=Eku_pbZ3-Mw',
              'https://radimrehurek.com/gensim/models/word2vec.html',
            ],
          },
          {
            title: 'Sentiment Analysis & Text Classification', orderIndex: 2,
            description: 'Building positive/negative classifiers with Naive Bayes, SVM, and logistic regression.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=M7SWr5xObkA',
              'https://www.youtube.com/watch?v=3Pvel_wtz3w',
              'https://scikit-learn.org/stable/tutorial/text_analytics/working_with_text_data.html',
            ],
          },
          {
            title: 'Topic Modelling with LDA', orderIndex: 3,
            description: 'Discovering hidden topics in a corpus using Latent Dirichlet Allocation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=T05t-SqKArY',
              'https://www.youtube.com/watch?v=3mHy4OSyRf0',
              'https://radimrehurek.com/gensim/models/ldamodel.html',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Deep Learning for NLP', orderIndex: 2, weekNumber: 5,
        description: 'Sequence models and transformer-based approaches for modern NLP tasks.',
        topics: [
          {
            title: 'RNNs & LSTMs for Sequence Modelling', orderIndex: 0,
            description: 'Building text classifiers and language models with LSTM networks.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=LHXXI4-IEns',
              'https://www.youtube.com/watch?v=8HyCNIVRbSU',
              'https://keras.io/api/layers/recurrent_layers/lstm/',
            ],
          },
          {
            title: 'Attention Mechanism & Transformers', orderIndex: 1,
            description: 'The attention is all you need paper, self-attention, and the transformer architecture.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=4Bdc55j80l4',
              'https://www.youtube.com/watch?v=TQQlZhbC5ps',
              'https://arxiv.org/abs/1706.03762',
            ],
          },
          {
            title: 'BERT & Fine-Tuning with HuggingFace', orderIndex: 2,
            description: 'Using pre-trained BERT for classification, NER, and Q&A with the Transformers library.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=x7X9w_GIm1s',
              'https://www.youtube.com/watch?v=D9yyt6BfgAM',
              'https://huggingface.co/docs/transformers/training',
            ],
          },
          {
            title: 'Text Summarisation & Machine Translation', orderIndex: 3,
            description: 'Extractive vs abstractive summarisation, seq2seq models, and translation pipelines.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=ogrJaOIuBx4',
              'https://www.youtube.com/watch?v=1smtPFBFwSU',
              'https://huggingface.co/docs/transformers/tasks/summarization',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — NLP Concepts & Text Processing',   type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Sentiment Classifier',       type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 30 },
      { title: 'Final Project — NLP Application Pipeline', type: 'PROJECT',   dueDaysFromNow: 59, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — NLP Intro & Text Prep',    dayOffset: 3,  hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 2 — POS, NER & Regex',         dayOffset: 10, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 3 — TF-IDF & Embeddings',      dayOffset: 17, hour: 10, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/ai-nlp-101-w3' },
      { title: 'Week 4 — Text Classification',      dayOffset: 24, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 5 — Deep NLP & Transformers',  dayOffset: 31, hour: 10, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/ai-nlp-101-w5' },
      { title: 'Week 6 — BERT & Final Project',     dayOffset: 38, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
    ],
  },

  // ─── AI-NLP-201: Advanced NLP & Large Language Models (NEW) ──
  {
    programmeCode: 'AI', trackCode: 'NLP', facultyEmail: 'ifeanyi.obi@faculty.com',
    code: 'AI-NLP-201', title: 'Advanced NLP & Large Language Models',
    description: 'Advanced NLP at scale — large language models, retrieval-augmented generation, fine-tuning, and deploying production NLP systems.',
    semester: '2025-Summer', tags: ['llm', 'rag', 'fine-tuning', 'huggingface', 'langchain', 'advanced'],
    startDayOffset: 5, endDayOffset: 68,
    modules: [
      {
        title: 'Module 1: Large Language Models — Architecture & APIs', orderIndex: 0, weekNumber: 1,
        description: 'How LLMs work, using frontier model APIs, and prompt engineering strategies.',
        topics: [
          {
            title: 'GPT Architecture & Transformer Deep Dive', orderIndex: 0,
            description: 'Multi-head attention, positional encoding, decoder stacks, and scaling laws.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=kCc8FmEb1nY',
              'https://www.youtube.com/watch?v=TQQlZhbC5ps',
              'https://jalammar.github.io/illustrated-gpt2/',
            ],
          },
          {
            title: 'OpenAI & HuggingFace API Essentials', orderIndex: 1,
            description: 'Calling GPT-4o, Claude, and open-source models via APIs for text tasks.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=uRQH2CFvedY',
              'https://www.youtube.com/watch?v=RM7DXkUHGcU',
              'https://platform.openai.com/docs/guides/text-generation',
            ],
          },
          {
            title: 'Prompt Engineering — Techniques & Patterns', orderIndex: 2,
            description: 'Zero-shot, few-shot, chain-of-thought, ReAct, and structured output prompting.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=_ZvnD73m40o',
              'https://www.youtube.com/watch?v=eTivsV_SIOQ',
              'https://www.promptingguide.ai/',
            ],
          },
          {
            title: 'Tokenisation & Context Windows', orderIndex: 3,
            description: 'How BPE tokenisation works, token counting, and managing long-context inputs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=zduSFxRajkE',
              'https://www.youtube.com/watch?v=viZrOnJclY0',
              'https://platform.openai.com/tokenizer',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Fine-Tuning & RAG', orderIndex: 1, weekNumber: 3,
        description: 'Adapting LLMs to custom domains through fine-tuning and retrieval-augmented generation.',
        topics: [
          {
            title: 'Fine-Tuning LLMs with LoRA & PEFT', orderIndex: 0,
            description: 'Parameter-efficient fine-tuning — LoRA, QLoRA, and training on domain data.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Us5ZFp16PaU',
              'https://www.youtube.com/watch?v=iYr1xZn26R8',
              'https://huggingface.co/docs/peft/index',
            ],
          },
          {
            title: 'Vector Databases — Pinecone & ChromaDB', orderIndex: 1,
            description: 'Embedding storage, semantic search, similarity metrics, and indexing strategies.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=dN0lsF2cvm4',
              'https://www.youtube.com/watch?v=klTvEwg3oJ4',
              'https://docs.trychroma.com/getting-started',
            ],
          },
          {
            title: 'Retrieval-Augmented Generation (RAG)', orderIndex: 2,
            description: 'Building RAG pipelines — chunking, embedding, retrieval, and response generation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=T-D1OfcDW1M',
              'https://www.youtube.com/watch?v=qppV3n3YlF8',
              'https://python.langchain.com/docs/use_cases/question_answering/',
            ],
          },
          {
            title: 'LangChain & LlamaIndex Frameworks', orderIndex: 3,
            description: 'Building chains, agents, memory, and tools with LangChain and LlamaIndex.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=aywZrzNaKjs',
              'https://www.youtube.com/watch?v=lG7Uxts9SXs',
              'https://python.langchain.com/docs/get_started/introduction',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Production NLP & Evaluation', orderIndex: 2, weekNumber: 5,
        description: 'Deploying NLP systems at scale, evaluation strategies, and safety considerations.',
        topics: [
          {
            title: 'LLM Evaluation — BLEU, ROUGE & LLM-as-Judge', orderIndex: 0,
            description: 'Automated and human evaluation, BLEU/ROUGE metrics, and LLM-based grading.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=M05L1DhFqcw',
              'https://www.youtube.com/watch?v=UMKzBZzCTyE',
              'https://huggingface.co/docs/evaluate/index',
            ],
          },
          {
            title: 'Deploying NLP Models with FastAPI', orderIndex: 1,
            description: 'Wrapping models as APIs, async inference, batching, and containerisation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=7t2alSnE2-I',
              'https://www.youtube.com/watch?v=h5wLuVDr0oc',
              'https://fastapi.tiangolo.com/tutorial/',
            ],
          },
          {
            title: 'AI Safety, Bias & Responsible NLP', orderIndex: 2,
            description: 'Hallucination, toxicity, bias in embeddings, red-teaming, and guardrails.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=L5tExhhIzFc',
              'https://www.youtube.com/watch?v=jXPFCXoYWr8',
              'https://huggingface.co/blog/ethics-soc-3',
            ],
          },
          {
            title: 'Capstone — Build & Deploy an NLP Product', orderIndex: 3,
            description: 'End-to-end NLP product — from data to deployed web app with a LangChain backend.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=aywZrzNaKjs',
              'https://www.youtube.com/watch?v=MoqgmWV1fm8',
              'https://python.langchain.com/docs/use_cases/',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — LLM Architecture & Prompting',      type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Fine-Tune a Domain Model',    type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 25 },
      { title: 'Midterm — RAG Pipeline Implementation',    type: 'EXAM',       dueDaysFromNow: 49, totalMarks: 80,  weightPercent: 30 },
      { title: 'Final Project — Production NLP Application', type: 'PROJECT',  dueDaysFromNow: 68, totalMarks: 100, weightPercent: 35 },
    ],
    sessions: [
      { title: 'Week 1 — LLM Architecture',         dayOffset: 5,  hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 2 — Prompt Engineering',       dayOffset: 12, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 3 — Fine-Tuning & LoRA',       dayOffset: 19, hour: 10, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/ai-nlp-201-w3' },
      { title: 'Week 4 — Vector DBs & RAG',         dayOffset: 26, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 5 — LangChain & Deployment',   dayOffset: 33, hour: 10, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/ai-nlp-201-w5' },
      { title: 'Week 6 — Evaluation & Safety',      dayOffset: 40, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // ARTIFICIAL INTELLIGENCE / COMPUTER VISION (CV)
  // ══════════════════════════════════════════════════════════════

  // ─── AI-CV-101: Computer Vision Fundamentals (NEW) ───────────
  {
    programmeCode: 'AI', trackCode: 'CV', facultyEmail: 'zainab.suleiman@faculty.com',
    code: 'AI-CV-101', title: 'Computer Vision Fundamentals',
    description: 'Teaching machines to see — image processing, convolutional neural networks, object detection, and classical CV with OpenCV and PyTorch.',
    semester: '2025-Spring', tags: ['computer-vision', 'opencv', 'cnn', 'pytorch', 'beginner'],
    startDayOffset: 4, endDayOffset: 60,
    modules: [
      {
        title: 'Module 1: Image Processing with OpenCV', orderIndex: 0, weekNumber: 1,
        description: 'Manipulating images programmatically — pixels, filters, transformations, and feature extraction.',
        topics: [
          {
            title: 'Images as Arrays — OpenCV Basics', orderIndex: 0,
            description: 'Loading, displaying, and saving images, colour spaces (BGR/RGB/HSV), and pixel operations.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=oXlwWbU8l2o',
              'https://www.youtube.com/watch?v=WQeoO7MI0Bs',
              'https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html',
            ],
          },
          {
            title: 'Image Filtering, Blurring & Edge Detection', orderIndex: 1,
            description: 'Gaussian blur, Sobel operator, Canny edge detection, and morphological operations.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=9S3GNMl1A7o',
              'https://www.youtube.com/watch?v=7o8Q4YMsTrA',
              'https://docs.opencv.org/4.x/d4/d13/tutorial_py_filtering.html',
            ],
          },
          {
            title: 'Feature Detection — SIFT, ORB & Keypoints', orderIndex: 2,
            description: 'Detecting and matching keypoints across images for object recognition.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=7az_0MNKDNQ',
              'https://www.youtube.com/watch?v=NroUNuGDruk',
              'https://docs.opencv.org/4.x/dc/dc3/tutorial_py_matcher.html',
            ],
          },
          {
            title: 'Contours, Shapes & Image Segmentation', orderIndex: 3,
            description: 'Finding contours, bounding boxes, shape analysis, and thresholding techniques.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=7_iSVQFPFIY',
              'https://www.youtube.com/watch?v=ot_OHvnEUFY',
              'https://docs.opencv.org/4.x/d4/d73/tutorial_py_contours_begin.html',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Deep Learning for Images', orderIndex: 1, weekNumber: 3,
        description: 'Building and training CNNs for image classification and recognition tasks.',
        topics: [
          {
            title: 'CNN Architecture — Conv, Pool & FC Layers', orderIndex: 0,
            description: 'How convolutional layers extract features, pooling for spatial reduction, and fully-connected heads.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=YRhxdVk_sIs',
              'https://www.youtube.com/watch?v=HGwBXDKFk9I',
              'https://pytorch.org/tutorials/beginner/blitz/cifar10_tutorial.html',
            ],
          },
          {
            title: 'Image Classification with PyTorch', orderIndex: 1,
            description: 'Building a CNN from scratch in PyTorch, DataLoaders, transforms, and training loop.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=mozBidd58VQ',
              'https://www.youtube.com/watch?v=GIsg-ZUy0MY',
              'https://pytorch.org/tutorials/beginner/blitz/neural_networks_tutorial.html',
            ],
          },
          {
            title: 'Transfer Learning — ResNet, EfficientNet & VGG', orderIndex: 2,
            description: 'Leveraging ImageNet pre-trained models for custom classification tasks.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=LsdxvjLWkIY',
              'https://www.youtube.com/watch?v=K0lWSB2QoIQ',
              'https://pytorch.org/tutorials/beginner/transfer_learning_tutorial.html',
            ],
          },
          {
            title: 'Data Augmentation & Class Imbalance', orderIndex: 3,
            description: 'torchvision transforms, Albumentations, oversampling, and class weighting.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=mTVf7BN7S8w',
              'https://www.youtube.com/watch?v=nUHh_Vc3K0c',
              'https://albumentations.ai/docs/',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Object Detection & Real-Time Vision', orderIndex: 2, weekNumber: 5,
        description: 'Detecting and localising multiple objects in images and video streams.',
        topics: [
          {
            title: 'Object Detection — YOLO Architecture', orderIndex: 0,
            description: 'How YOLO works — anchor boxes, confidence scores, and the detection head.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=ag3DLKsl2vk',
              'https://www.youtube.com/watch?v=Grir6TZbc1M',
              'https://docs.ultralytics.com/',
            ],
          },
          {
            title: 'YOLOv8 — Training & Custom Detection', orderIndex: 1,
            description: 'Training YOLOv8 on custom datasets, labelling with LabelImg, and evaluating mAP.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=m9fH9OWn8YM',
              'https://www.youtube.com/watch?v=wuZtUMEiKWY',
              'https://docs.ultralytics.com/modes/train/',
            ],
          },
          {
            title: 'Image Segmentation — Semantic & Instance', orderIndex: 2,
            description: 'Pixel-level classification with U-Net, Mask R-CNN, and SAM (Segment Anything).',
            resourceUrls: [
              'https://www.youtube.com/watch?v=azM57JuQpQI',
              'https://www.youtube.com/watch?v=T-1QVpNuAHg',
              'https://segment-anything.com/',
            ],
          },
          {
            title: 'Real-Time CV — Webcam & Video Processing', orderIndex: 3,
            description: 'Processing video streams with OpenCV, integrating YOLO, and optimising FPS.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=WQeoO7MI0Bs',
              'https://www.youtube.com/watch?v=o8lNwRCBVMA',
              'https://docs.opencv.org/4.x/dd/d43/tutorial_py_video_capture.html',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — CV & CNN Concepts',              type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Image Classifier (PyTorch)', type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60, weightPercent: 30 },
      { title: 'Final Project — Object Detection System', type: 'PROJECT',   dueDaysFromNow: 60, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — OpenCV Basics',           dayOffset: 4,  hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 2 — Filtering & Features',    dayOffset: 11, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 3 — CNNs in PyTorch',         dayOffset: 18, hour: 10, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/ai-cv-101-w3' },
      { title: 'Week 4 — Transfer Learning',       dayOffset: 25, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 5 — YOLO & Detection',        dayOffset: 32, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 6 — Segmentation & Real-Time', dayOffset: 39, hour: 10, durationMins: 90, mode: 'ONLINE',   meetingLink: 'https://meet.example.com/ai-cv-101-w6' },
    ],
  },

  // ─── AI-CV-201: Advanced Computer Vision & 3D (NEW) ──────────
  {
    programmeCode: 'AI', trackCode: 'CV', facultyEmail: 'zainab.suleiman@faculty.com',
    code: 'AI-CV-201', title: 'Advanced Computer Vision & 3D Perception',
    description: 'Advanced vision topics — generative models for images, 3D point clouds, multi-modal vision-language models, and production CV deployment.',
    semester: '2025-Summer', tags: ['diffusion', 'vit', 'clip', '3d-vision', 'multimodal', 'advanced'],
    startDayOffset: 6, endDayOffset: 69,
    modules: [
      {
        title: 'Module 1: Vision Transformers & Multi-Modal Models', orderIndex: 0, weekNumber: 1,
        description: 'Attention-based vision models and connecting vision with language.',
        topics: [
          {
            title: 'Vision Transformer (ViT) Architecture', orderIndex: 0,
            description: 'Patching images, positional embeddings, and self-attention over image patches.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=TrdevFK_am4',
              'https://www.youtube.com/watch?v=j3VNqtJUoz0',
              'https://huggingface.co/docs/transformers/model_doc/vit',
            ],
          },
          {
            title: 'CLIP — Connecting Text and Images', orderIndex: 1,
            description: 'How CLIP aligns image and text embeddings, zero-shot classification, and image search.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=T9XSU0pKX2E',
              'https://www.youtube.com/watch?v=dh8Rxhk1hBc',
              'https://openai.com/research/clip',
            ],
          },
          {
            title: 'Grounding DINO & Open-Vocabulary Detection', orderIndex: 2,
            description: 'Detecting objects by text description — zero-shot open-vocabulary object detection.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=cMa77r3YrDk',
              'https://www.youtube.com/watch?v=zKS3oQgQ8RI',
              'https://github.com/IDEA-Research/GroundingDINO',
            ],
          },
          {
            title: 'Visual Question Answering (VQA)', orderIndex: 3,
            description: 'Multi-modal models that answer natural language questions about images.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=nTua7W0FPBM',
              'https://www.youtube.com/watch?v=K3TbGIXghqI',
              'https://huggingface.co/docs/transformers/tasks/visual_question_answering',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Generative Vision Models', orderIndex: 1, weekNumber: 3,
        description: 'Creating and editing images with GANs and diffusion models.',
        topics: [
          {
            title: 'Generative Adversarial Networks (GANs)', orderIndex: 0,
            description: 'Generator vs discriminator, training dynamics, mode collapse, and StyleGAN.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=8L11aMN5KY8',
              'https://www.youtube.com/watch?v=OljTVUVzPpM',
              'https://pytorch.org/tutorials/beginner/dcgan_faces_tutorial.html',
            ],
          },
          {
            title: 'Diffusion Models — DDPM & Stable Diffusion', orderIndex: 1,
            description: 'Forward/reverse diffusion process, U-Net denoiser, and the latent diffusion model.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=vu6eKteJWew',
              'https://www.youtube.com/watch?v=W-O7AZNzbzQ',
              'https://huggingface.co/docs/diffusers/index',
            ],
          },
          {
            title: 'Image Editing — ControlNet & Inpainting', orderIndex: 2,
            description: 'Conditioning diffusion on poses/edges, inpainting masked regions, and image-to-image.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=vhaqkSh1M4M',
              'https://www.youtube.com/watch?v=FkG-j9hWMrA',
              'https://huggingface.co/docs/diffusers/using-diffusers/controlnet',
            ],
          },
          {
            title: 'Video Generation & Temporal Modelling', orderIndex: 3,
            description: 'Extending vision to video — optical flow, video diffusion, and temporal CNNs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=2OdKTAEHUqA',
              'https://www.youtube.com/watch?v=FvOHv0CWRCI',
              'https://huggingface.co/docs/diffusers/using-diffusers/text-img2vid',
            ],
          },
        ],
      },
      {
        title: 'Module 3: 3D Vision & Production Deployment', orderIndex: 2, weekNumber: 5,
        description: '3D point cloud processing, depth estimation, and serving vision models in production.',
        topics: [
          {
            title: 'Depth Estimation & Stereo Vision', orderIndex: 0,
            description: 'Monocular depth estimation with MiDaS, stereo disparity maps, and depth cameras.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Wt3EB28HoM8',
              'https://www.youtube.com/watch?v=HyNPwTHChac',
              'https://github.com/isl-org/MiDaS',
            ],
          },
          {
            title: '3D Point Clouds with Open3D', orderIndex: 1,
            description: 'Working with LiDAR point clouds, visualisation, filtering, and segmentation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=zF3MreN1w6c',
              'https://www.youtube.com/watch?v=1bGlkP8V9hU',
              'https://www.open3d.org/docs/release/tutorial/geometry/pointcloud.html',
            ],
          },
          {
            title: 'Deploying CV Models — TorchServe & ONNX', orderIndex: 2,
            description: 'Exporting models to ONNX, serving with TorchServe, and optimising inference.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=4930q6NPOBU',
              'https://www.youtube.com/watch?v=sJWLDFM5H4E',
              'https://pytorch.org/serve/getting_started.html',
            ],
          },
          {
            title: 'Edge AI — Deploying CV on Raspberry Pi & Jetson', orderIndex: 3,
            description: 'Quantisation, TensorRT, TFLite, and running CV inference on edge hardware.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=LsP-EkFKFfs',
              'https://www.youtube.com/watch?v=jJbkBknCcjY',
              'https://developer.nvidia.com/embedded/learn/get-started-jetson-nano-devkit',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — ViT, CLIP & Generative Models',      type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Image Generation with Diffusion', type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60, weightPercent: 25 },
      { title: 'Midterm — Multi-Modal Vision App',           type: 'EXAM',       dueDaysFromNow: 49, totalMarks: 80,  weightPercent: 30 },
      { title: 'Final Project — Production CV System',       type: 'PROJECT',    dueDaysFromNow: 69, totalMarks: 100, weightPercent: 35 },
    ],
    sessions: [
      { title: 'Week 1 — Vision Transformers',      dayOffset: 6,  hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 2 — CLIP & Multi-Modal',       dayOffset: 13, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 3 — GANs',                     dayOffset: 20, hour: 10, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/ai-cv-201-w3' },
      { title: 'Week 4 — Diffusion Models',         dayOffset: 27, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
      { title: 'Week 5 — 3D Vision & Depth',        dayOffset: 34, hour: 10, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/ai-cv-201-w5' },
      { title: 'Week 6 — Edge Deployment',          dayOffset: 41, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Lab 1' },
    ],
  },

  // ══════════════════════════════════════════════════════════════
  // ARTIFICIAL INTELLIGENCE / GENERATIVE AI (GAI)
  // ══════════════════════════════════════════════════════════════

  // ─── AI-GAI-101: Generative AI Fundamentals (NEW) ────────────
  {
    programmeCode: 'AI', trackCode: 'GAI', facultyEmail: 'emeka.okonkwo@faculty.com',
    code: 'AI-GAI-101', title: 'Generative AI Fundamentals',
    description: 'A comprehensive introduction to Generative AI — understanding LLMs, image generation, multimodal AI, and building your first AI-powered applications.',
    semester: '2025-Spring', tags: ['generative-ai', 'llm', 'chatgpt', 'prompt', 'python', 'beginner'],
    startDayOffset: 3, endDayOffset: 59,
    modules: [
      {
        title: 'Module 1: Understanding Generative AI', orderIndex: 0, weekNumber: 1,
        description: 'What generative AI is, how it works, and the landscape of models available today.',
        topics: [
          {
            title: 'What is Generative AI? — History & Landscape', orderIndex: 0,
            description: 'From RNNs to GPT-4 and Gemini — the evolution and key milestones of generative AI.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=2IK3DFHRFfw',
              'https://www.youtube.com/watch?v=hfIUstzHs9A',
              'https://www.mckinsey.com/featured-insights/mckinsey-explainers/what-is-generative-ai',
            ],
          },
          {
            title: 'How LLMs Work — Tokens, Attention & Sampling', orderIndex: 1,
            description: 'Tokenisation, the attention mechanism, temperature, top-p sampling, and decoding strategies.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=kCc8FmEb1nY',
              'https://www.youtube.com/watch?v=zjkBMFhNj_g',
              'https://jalammar.github.io/illustrated-transformer/',
            ],
          },
          {
            title: 'Prompt Engineering for Beginners', orderIndex: 2,
            description: 'System prompts, user prompts, few-shot examples, and getting reliable outputs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=_ZvnD73m40o',
              'https://www.youtube.com/watch?v=eTivsV_SIOQ',
              'https://learnprompting.org/docs/introduction',
            ],
          },
          {
            title: 'Responsible AI & Ethical Considerations', orderIndex: 3,
            description: 'Hallucination, deepfakes, copyright, misuse risks, and principles for responsible AI use.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=L5tExhhIzFc',
              'https://www.youtube.com/watch?v=jXPFCXoYWr8',
              'https://ai.google/responsibility/responsible-ai-practices/',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Working with Generative Models', orderIndex: 1, weekNumber: 3,
        description: 'Hands-on use of text, image, audio, and code generation models via APIs.',
        topics: [
          {
            title: 'Text Generation with OpenAI & Claude APIs', orderIndex: 0,
            description: 'Chat completions, system instructions, streaming, and function calling.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=uRQH2CFvedY',
              'https://www.youtube.com/watch?v=JTxsNm9IdYU',
              'https://platform.openai.com/docs/guides/text-generation',
            ],
          },
          {
            title: 'Image Generation — Stable Diffusion & DALL-E', orderIndex: 1,
            description: 'Generating, editing, and variating images with diffusion models and DALL-E 3.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=SVcsDDABEkM',
              'https://www.youtube.com/watch?v=uo0ZcRQdI6U',
              'https://platform.openai.com/docs/guides/images',
            ],
          },
          {
            title: 'Audio & Music Generation — TTS & Suno', orderIndex: 2,
            description: 'Text-to-speech with OpenAI/ElevenLabs, AI music generation, and voice cloning.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=WbADIDJH6EQ',
              'https://www.youtube.com/watch?v=bKXbL3A3UfY',
              'https://platform.openai.com/docs/guides/text-to-speech',
            ],
          },
          {
            title: 'Code Generation — GitHub Copilot & Codex', orderIndex: 3,
            description: 'AI-assisted coding, generating tests, explaining code, and using Copilot Chat.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Fi3AJZZregI',
              'https://www.youtube.com/watch?v=4RfD5JiXt3A',
              'https://docs.github.com/en/copilot/using-github-copilot/getting-started-with-github-copilot',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Building AI-Powered Applications', orderIndex: 2, weekNumber: 5,
        description: 'Chaining AI capabilities together to build real, useful applications.',
        topics: [
          {
            title: 'Building a Chatbot with Memory', orderIndex: 0,
            description: 'Conversation history management, system personas, and multi-turn context handling.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=CYorient2vkM',
              'https://www.youtube.com/watch?v=2OdKTAEHUqA',
              'https://python.langchain.com/docs/expression_language/how_to/message_history',
            ],
          },
          {
            title: 'Document Q&A — RAG with LangChain', orderIndex: 1,
            description: 'Uploading PDFs, chunking text, embedding into a vector store, and querying.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=T-D1OfcDW1M',
              'https://www.youtube.com/watch?v=qppV3n3YlF8',
              'https://python.langchain.com/docs/use_cases/question_answering/',
            ],
          },
          {
            title: 'AI Agents & Tool Use', orderIndex: 2,
            description: 'Building agents that can search the web, write and run code, and use APIs.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=WT_WvzzVMJ8',
              'https://www.youtube.com/watch?v=sAd3dBxHy8U',
              'https://python.langchain.com/docs/modules/agents/',
            ],
          },
          {
            title: 'Deploying AI Apps with Streamlit & Gradio', orderIndex: 3,
            description: 'Wrapping AI pipelines in interactive web UIs and sharing with the world.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=_9WiB2HDtgE',
              'https://www.youtube.com/watch?v=1BoPaMPeJCw',
              'https://docs.streamlit.io/library/get-started',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — GenAI Concepts & Prompting',        type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 20,  weightPercent: 10 },
      { title: 'Assignment — Build an AI Chatbot',         type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 30 },
      { title: 'Final Project — AI-Powered Web Application', type: 'PROJECT',  dueDaysFromNow: 59, totalMarks: 100, weightPercent: 60 },
    ],
    sessions: [
      { title: 'Week 1 — GenAI Landscape',           dayOffset: 3,  hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
      { title: 'Week 2 — Prompt Engineering',        dayOffset: 10, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
      { title: 'Week 3 — Text & Image APIs',         dayOffset: 17, hour: 10, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/ai-gai-101-w3' },
      { title: 'Week 4 — Chatbots & Memory',         dayOffset: 24, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
      { title: 'Week 5 — RAG & Document Q&A',        dayOffset: 31, hour: 10, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/ai-gai-101-w5' },
      { title: 'Week 6 — Agents & Deployment',       dayOffset: 38, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
    ],
  },

  // ─── AI-GAI-201: Advanced Generative AI & Model Fine-Tuning (NEW) ─
  {
    programmeCode: 'AI', trackCode: 'GAI', facultyEmail: 'emeka.okonkwo@faculty.com',
    code: 'AI-GAI-201', title: 'Advanced Generative AI & Model Fine-Tuning',
    description: 'Going deeper — fine-tuning foundation models, multi-agent systems, evaluation frameworks, and building production-grade generative AI products.',
    semester: '2025-Summer', tags: ['fine-tuning', 'agents', 'evaluation', 'rlhf', 'multi-agent', 'advanced'],
    startDayOffset: 7, endDayOffset: 70,
    modules: [
      {
        title: 'Module 1: Fine-Tuning Foundation Models', orderIndex: 0, weekNumber: 1,
        description: 'Adapting pre-trained models to custom tasks and domains.',
        topics: [
          {
            title: 'Instruction Tuning & RLHF', orderIndex: 0,
            description: 'How ChatGPT-style models are trained — SFT, reward modelling, and PPO.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=2MBJOuVq380',
              'https://www.youtube.com/watch?v=hhiLw5Q_UFg',
              'https://huggingface.co/blog/rlhf',
            ],
          },
          {
            title: 'LoRA & QLoRA Fine-Tuning on Custom Data', orderIndex: 1,
            description: 'Fine-tuning Llama 3, Mistral, and Phi-3 with LoRA on domain-specific datasets.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=Us5ZFp16PaU',
              'https://www.youtube.com/watch?v=eC6Hd1hFvos',
              'https://huggingface.co/docs/trl/sft_trainer',
            ],
          },
          {
            title: 'Dataset Curation & Synthetic Data Generation', orderIndex: 2,
            description: 'Creating high-quality instruction datasets, data cleaning, and using AI to generate training data.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=nFDmpuMFAcY',
              'https://www.youtube.com/watch?v=1BoPaMPeJCw',
              'https://huggingface.co/docs/datasets/index',
            ],
          },
          {
            title: 'Model Merging & Mixture of Experts', orderIndex: 3,
            description: 'SLERP model merging, Task Arithmetic, and how MoE architectures like Mixtral work.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=D4oBd7kAVvM',
              'https://www.youtube.com/watch?v=mwO6v4BlgZQ',
              'https://huggingface.co/blog/moe',
            ],
          },
        ],
      },
      {
        title: 'Module 2: Multi-Agent Systems & Advanced Architectures', orderIndex: 1, weekNumber: 3,
        description: 'Building systems where multiple AI agents collaborate to solve complex tasks.',
        topics: [
          {
            title: 'AI Agents — ReAct, Tool Use & Planning', orderIndex: 0,
            description: 'The ReAct loop, tool calling, planning frameworks, and agent memory types.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=WT_WvzzVMJ8',
              'https://www.youtube.com/watch?v=sAd3dBxHy8U',
              'https://python.langchain.com/docs/modules/agents/',
            ],
          },
          {
            title: 'Multi-Agent Frameworks — CrewAI & AutoGen', orderIndex: 1,
            description: 'Orchestrating teams of AI agents with roles, tasks, and inter-agent communication.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=tnejrr-0a94',
              'https://www.youtube.com/watch?v=VPu9JOe9mMg',
              'https://docs.crewai.com/',
            ],
          },
          {
            title: 'Graph-Based Agent Workflows with LangGraph', orderIndex: 2,
            description: 'Defining stateful, cyclical agent workflows using LangGraph nodes and edges.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=R8KB-Zcynxc',
              'https://www.youtube.com/watch?v=5h-JBkySK34',
              'https://langchain-ai.github.io/langgraph/',
            ],
          },
          {
            title: 'Structured Outputs & Function Calling', orderIndex: 3,
            description: 'Forcing LLMs to return JSON, using function/tool schemas, and Pydantic validation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=cPPnVkMvHCY',
              'https://www.youtube.com/watch?v=8u4yvAT_BNE',
              'https://platform.openai.com/docs/guides/function-calling',
            ],
          },
        ],
      },
      {
        title: 'Module 3: Evaluation, Safety & Production', orderIndex: 2, weekNumber: 5,
        description: 'Evaluating generative systems rigorously, applying safety guardrails, and deploying at scale.',
        topics: [
          {
            title: 'LLM Evaluation Frameworks — Ragas & DeepEval', orderIndex: 0,
            description: 'Faithfulness, answer relevance, context recall, and automated RAG evaluation.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=M05L1DhFqcw',
              'https://www.youtube.com/watch?v=wGimYsn_5qQ',
              'https://docs.ragas.io/en/latest/',
            ],
          },
          {
            title: 'Guardrails, Red-Teaming & Safety', orderIndex: 1,
            description: 'Prompt injection, jailbreaks, Guardrails AI, Constitutional AI, and responsible deployment.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=jXPFCXoYWr8',
              'https://www.youtube.com/watch?v=L5tExhhIzFc',
              'https://www.guardrailsai.com/docs',
            ],
          },
          {
            title: 'Observability — LangSmith & Weights & Biases', orderIndex: 2,
            description: 'Tracing LLM calls, debugging chains, logging experiments, and monitoring production systems.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=TRL-FvUBIDM',
              'https://www.youtube.com/watch?v=859OxXrt_TI',
              'https://docs.smith.langchain.com/',
            ],
          },
          {
            title: 'Building & Monetising AI Products', orderIndex: 3,
            description: 'Product thinking for AI, pricing models, latency vs cost trade-offs, and go-to-market.',
            resourceUrls: [
              'https://www.youtube.com/watch?v=1GnbYIr4sRc',
              'https://www.youtube.com/watch?v=MoqgmWV1fm8',
              'https://a16z.com/ai-canon/',
            ],
          },
        ],
      },
    ],
    assessments: [
      { title: 'Quiz — Fine-Tuning & Agent Concepts',        type: 'QUIZ',       dueDaysFromNow: 14, totalMarks: 25,  weightPercent: 10 },
      { title: 'Assignment — Fine-Tune & Evaluate an LLM',   type: 'ASSIGNMENT', dueDaysFromNow: 35, totalMarks: 60,  weightPercent: 25 },
      { title: 'Midterm — Multi-Agent System Build',         type: 'EXAM',       dueDaysFromNow: 49, totalMarks: 80,  weightPercent: 30 },
      { title: 'Final Project — Production GenAI Product',   type: 'PROJECT',    dueDaysFromNow: 70, totalMarks: 100, weightPercent: 35 },
    ],
    sessions: [
      { title: 'Week 1 — Fine-Tuning & RLHF',        dayOffset: 7,  hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
      { title: 'Week 2 — LoRA & Dataset Curation',   dayOffset: 14, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
      { title: 'Week 3 — AI Agents & Tool Use',      dayOffset: 21, hour: 10, durationMins: 90, mode: 'HYBRID',    meetingLink: 'https://meet.example.com/ai-gai-201-w3' },
      { title: 'Week 4 — Multi-Agent Systems',       dayOffset: 28, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
      { title: 'Week 5 — Evaluation & Safety',       dayOffset: 35, hour: 10, durationMins: 90, mode: 'ONLINE',    meetingLink: 'https://meet.example.com/ai-gai-201-w5' },
      { title: 'Week 6 — Production & Monetisation', dayOffset: 42, hour: 10, durationMins: 90, mode: 'IN_PERSON', location: 'Room 101' },
    ],
  },

];

// ─────────────────────────────────────────────────────────────────
// RESOLUTION HELPERS
// ─────────────────────────────────────────────────────────────────
async function resolveProgrammeId(
  code: string,
): Promise<Types.ObjectId | null> {
  const p = await Programme.findOne({ code });
  return p ? (p._id as Types.ObjectId) : null;
}

async function resolveTrackId(
  programmeId: Types.ObjectId,
  trackCode: string,
): Promise<Types.ObjectId | null> {
  const t = await Track.findOne({ programmeId, code: trackCode });
  return t ? (t._id as Types.ObjectId) : null;
}

async function resolveFacultyId(email: string): Promise<Types.ObjectId | null> {
  const u = await User.findOne({ email, role: "FACULTY" });
  return u ? (u._id as Types.ObjectId) : null;
}

async function getEnrolledStudents(
  programmeId: Types.ObjectId,
  trackId: Types.ObjectId,
): Promise<Types.ObjectId[]> {
  const students = await User.find({
    programmeId,
    trackId,
    role: "STUDENT",
    isActive: true,
  })
    .select("_id")
    .lean();
  return students.map((s) => s._id as Types.ObjectId);
}

// ─────────────────────────────────────────────────────────────────
// CLEAN
// ─────────────────────────────────────────────────────────────────
async function clean() {
  const c = await Course.deleteMany({});
  log.warn(`Deleted ${c.deletedCount} course(s)`);
}

// ─────────────────────────────────────────────────────────────────
// SEED
// ─────────────────────────────────────────────────────────────────
async function seedCourses(): Promise<void> {
  log.title("Courses");
  let created = 0,
    skipped = 0;

  for (const def of COURSES) {
    const existing = await Course.findOne({ code: def.code });
    if (existing) {
      log.warn(`SKIP   ${def.code} — ${def.title}`);
      skipped++;
      continue;
    }

    // Resolve all references — abort this course if any are missing
    const programmeId = await resolveProgrammeId(def.programmeCode);
    if (!programmeId) {
      log.error(
        `ABORT  ${def.code} — programme "${def.programmeCode}" not found. Run seed:programmes first.`,
      );
      continue;
    }
    const trackId = await resolveTrackId(programmeId, def.trackCode);
    if (!trackId) {
      log.error(
        `ABORT  ${def.code} — track "${def.trackCode}" not found in ${def.programmeCode}.`,
      );
      continue;
    }
    const facultyId = await resolveFacultyId(def.facultyEmail);
    if (!facultyId) {
      log.error(
        `ABORT  ${def.code} — faculty "${def.facultyEmail}" not found. Run seed:users first.`,
      );
      continue;
    }

    const enrolledStudents = await getEnrolledStudents(programmeId, trackId);

    const sessions = def.sessions.map((s) => ({
      title: s.title,
      scheduledAt: daysFromNow(s.dayOffset, s.hour),
      durationMins: s.durationMins,
      mode: s.mode,
      location: s.location,
      meetingLink: s.meetingLink,
      status: "SCHEDULED" as const,
      facultyId,
    }));

    const assessments = def.assessments.map((a) => ({
      title: a.title,
      type: a.type,
      description: a.description,
      dueAt: a.dueDaysFromNow ? daysFromNow(a.dueDaysFromNow) : undefined,
      totalMarks: a.totalMarks,
      weightPercent: a.weightPercent,
    }));

    await Course.create({
      programmeId,
      trackId,
      facultyId,
      code: def.code,
      title: def.title,
      description: def.description,
      semester: def.semester,
      tags: def.tags,
      startDate: daysFromNow(def.startDayOffset),
      endDate: daysFromNow(def.endDayOffset),
      maxEnrollment: def.maxEnrollment,
      enrolledStudents,
      modules: def.modules,
      sessions,
      assessments,
    });

    const topicCount = def.modules.reduce((sum, m) => sum + m.topics.length, 0);
    log.success(
      `CREATE [${def.programmeCode}/${def.trackCode}] ${def.code} — ${def.title}` +
        `  (${def.modules.length} mod, ${topicCount} topics, ` +
        `${sessions.length} sessions, ${assessments.length} assessments, ` +
        `${enrolledStudents.length} students enrolled)`,
    );
    created++;
  }

  log.divider();
  log.success(`Courses: ${created} created, ${skipped} skipped`);
}

// ─────────────────────────────────────────────────────────────────
// EXPORTED RUNNER
// ─────────────────────────────────────────────────────────────────
export async function runCourseSeed(
  mode: "seed" | "fresh" | "clean",
): Promise<void> {
  if (mode === "clean" || mode === "fresh") {
    await clean();
    if (mode === "clean") return;
  }
  await seedCourses();
}
