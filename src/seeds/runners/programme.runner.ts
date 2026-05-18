/**
 * src/seeds/runners/programme.runner.ts
 *
 * Thin runner wrapper for the programme + track seed.
 * Called by the master index or directly via:
 *   npm run seed:programmes
 *   npm run seed:programmes:fresh
 *   npm run seed:programmes:clean
 */

import { Types } from 'mongoose';
import { Programme } from '../../models/Programme.model';
import { Track }     from '../../models/Track.model';

// ─────────────────────────────────────────────────────────────────
// LOGGER
// ─────────────────────────────────────────────────────────────────
const log = {
  success: (msg: string) => console.log(`\x1b[32m    ✔  ${msg}\x1b[0m`),
  warn:    (msg: string) => console.log(`\x1b[33m    ⚠  ${msg}\x1b[0m`),
  error:   (msg: string) => console.log(`\x1b[31m    ✖  ${msg}\x1b[0m`),
  title:   (msg: string) => console.log(`\n\x1b[1m\x1b[36m  ▸ ${msg}\x1b[0m`),
  divider: ()            => console.log(`\x1b[90m    ${'─'.repeat(50)}\x1b[0m`),
};

// ─────────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────────
interface TrackDef {
  name:        string;
  code:        string;
  description: string;
  orderIndex:  number;
}

interface ProgrammeDef {
  name:        string;
  code:        string;
  description: string;
  totalLevels: number;
  tracks:      TrackDef[];
}

const PROGRAMMES: ProgrammeDef[] = [

  // ── EXISTING PROGRAMMES (unchanged) ──────────────────────────

  {
    name:        'Software Engineering',
    code:        'SE',
    description: 'Design, development, and maintenance of large-scale software systems.',
    totalLevels: 4,
    tracks: [
      { name: 'Frontend Development',   code: 'FE', orderIndex: 0, description: 'Building user interfaces with HTML, CSS, JavaScript and modern frameworks.' },
      { name: 'Backend Development',    code: 'BE', orderIndex: 1, description: 'Server-side development, APIs, databases, and system architecture.' },
      { name: 'Full Stack Development', code: 'FS', orderIndex: 2, description: 'End-to-end development covering both frontend and backend.' },
    ],
  },
  {
    name:        'Data Science',
    code:        'DS',
    description: 'Statistical analysis, machine learning, and data-driven decision making.',
    totalLevels: 4,
    tracks: [
      { name: 'Data Analysis',    code: 'DA', orderIndex: 0, description: 'Python, pandas, statistics, and data visualisation.' },
      { name: 'Machine Learning', code: 'ML', orderIndex: 1, description: 'Supervised and unsupervised learning, deep learning, and model deployment.' },
    ],
  },
  {
    name:        'Cybersecurity',
    code:        'CY',
    description: 'Network security, ethical hacking, cryptography, and digital forensics.',
    totalLevels: 4,
    tracks: [
      { name: 'Ethical Hacking',  code: 'EH', orderIndex: 0, description: 'Penetration testing, vulnerability assessment, and offensive security.' },
      { name: 'Network Security', code: 'NS', orderIndex: 1, description: 'Firewalls, intrusion detection, VPNs, and network defence.' },
    ],
  },
  {
    name:        'Cloud & DevOps',
    code:        'CD',
    description: 'Cloud infrastructure, CI/CD pipelines, containerisation, and SRE practices.',
    totalLevels: 4,
    tracks: [
      { name: 'Cloud Engineering',  code: 'CE', orderIndex: 0, description: 'AWS, GCP, Azure — compute, storage, networking, and IAM.' },
      { name: 'DevOps Engineering', code: 'DE', orderIndex: 1, description: 'Docker, Kubernetes, GitHub Actions, and production deployment workflows.' },
    ],
  },
  {
    name:        'Product Design',
    code:        'PD',
    description: 'User experience design, visual design, and design systems.',
    totalLevels: 3,
    tracks: [
      { name: 'UI Design',   code: 'UID', orderIndex: 0, description: 'Figma, design systems, components, and visual design principles.' },
      { name: 'UX Research', code: 'UXR', orderIndex: 1, description: 'User interviews, usability testing, personas, and journey mapping.' },
    ],
  },
  {
    name:        'Mobile Development',
    code:        'MD',
    description: 'Native and cross-platform mobile application development.',
    totalLevels: 3,
    tracks: [
      { name: 'Android Development', code: 'AND', orderIndex: 0, description: 'Kotlin, Jetpack Compose, and Android SDK.' },
      { name: 'iOS Development',     code: 'IOS', orderIndex: 1, description: 'Swift, SwiftUI, and the Apple SDK.' },
    ],
  },

  // ── NEW PROGRAMMES ────────────────────────────────────────────

  {
    name:        'Artificial Intelligence',
    code:        'AI',
    description: 'Building intelligent systems through machine perception, language understanding, and generative models.',
    totalLevels: 4,
    tracks: [
      { name: 'Natural Language Processing', code: 'NLP', orderIndex: 0, description: 'Text processing, transformers, sentiment analysis, and language models.' },
      { name: 'Computer Vision',             code: 'CV',  orderIndex: 1, description: 'Image classification, object detection, and neural networks for visual data.' },
      { name: 'Generative AI',               code: 'GAI', orderIndex: 2, description: 'Prompt engineering, LLM fine-tuning, diffusion models, and AI application development.' },
    ],
  },

  {
    name:        'Blockchain & Web3',
    code:        'BC',
    description: 'Decentralised applications, smart contracts, and the emerging Web3 ecosystem.',
    totalLevels: 3,
    tracks: [
      { name: 'Smart Contract Development', code: 'SCD', orderIndex: 0, description: 'Solidity, Hardhat, testing, and deploying contracts on EVM-compatible chains.' },
      { name: 'Web3 & DeFi',                code: 'WD3', orderIndex: 1, description: 'DeFi protocols, dApp frontends with ethers.js/wagmi, NFTs, and wallet integration.' },
    ],
  },

  {
    name:        'Game Development',
    code:        'GD',
    description: 'Designing and building interactive games for desktop, mobile, and console platforms.',
    totalLevels: 3,
    tracks: [
      { name: 'Unity & C#',      code: 'UCS', orderIndex: 0, description: '2D/3D game development using Unity engine and C# scripting.' },
      { name: 'Unreal & C++',    code: 'UEC', orderIndex: 1, description: 'AAA-quality game development with Unreal Engine and C++ gameplay code.' },
      { name: 'Game Design',     code: 'GDS', orderIndex: 2, description: 'Level design, game mechanics, narrative design, and prototyping.' },
    ],
  },

  {
    name:        'Database Engineering',
    code:        'DB',
    description: 'Design, optimisation, and administration of relational and non-relational database systems.',
    totalLevels: 3,
    tracks: [
      { name: 'SQL & Relational Databases', code: 'SQL', orderIndex: 0, description: 'PostgreSQL, MySQL, query optimisation, indexing, and database design.' },
      { name: 'NoSQL & Document Stores',    code: 'NSQ', orderIndex: 1, description: 'MongoDB, Redis, Cassandra, and choosing the right database for the job.' },
      { name: 'Data Engineering',           code: 'DEN', orderIndex: 2, description: 'ETL pipelines, data warehousing, Apache Spark, and real-time streaming.' },
    ],
  },

  {
    name:        'Network Engineering',
    code:        'NE',
    description: 'Design, implementation, and management of enterprise and service-provider networks.',
    totalLevels: 3,
    tracks: [
      { name: 'Network Administration', code: 'NA',  orderIndex: 0, description: 'Routing, switching, OSPF, BGP, VLANs, and Cisco/Juniper configuration.' },
      { name: 'Wireless & VoIP',        code: 'WV',  orderIndex: 1, description: 'Wi-Fi standards, access points, VoIP protocols, and unified communications.' },
    ],
  },

  {
    name:        'Quality Assurance & Testing',
    code:        'QA',
    description: 'Ensuring software quality through manual, automated, and performance testing strategies.',
    totalLevels: 3,
    tracks: [
      { name: 'Manual Testing',    code: 'MT',  orderIndex: 0, description: 'Test planning, test case design, exploratory testing, and bug reporting.' },
      { name: 'Test Automation',   code: 'TA',  orderIndex: 1, description: 'Selenium, Playwright, Cypress, API testing, and CI integration.' },
    ],
  },

  {
    name:        'IT Support & Systems Administration',
    code:        'IT',
    description: 'Deploying, maintaining, and securing IT infrastructure for organisations of all sizes.',
    totalLevels: 3,
    tracks: [
      { name: 'Help Desk & End-User Support', code: 'HD',  orderIndex: 0, description: 'Troubleshooting hardware/software, ITIL fundamentals, and ticketing systems.' },
      { name: 'Systems & Linux Admin',        code: 'SLA', orderIndex: 1, description: 'Linux administration, shell scripting, Active Directory, and virtualisation.' },
    ],
  },

  {
    name:        'Embedded Systems & IoT',
    code:        'EM',
    description: 'Programming microcontrollers, sensors, and connected hardware for real-world applications.',
    totalLevels: 3,
    tracks: [
      { name: 'Embedded C & Microcontrollers', code: 'ECM', orderIndex: 0, description: 'C/C++ for ARM, STM32, AVR, RTOS fundamentals, and bare-metal programming.' },
      { name: 'IoT & Sensor Networks',         code: 'IOT', orderIndex: 1, description: 'Arduino, Raspberry Pi, MQTT, cloud IoT platforms, and sensor integration.' },
    ],
  },

  {
    name:        'Robotics & Automation',
    code:        'RB',
    description: 'Design and programming of robotic systems, motion control, and industrial automation.',
    totalLevels: 3,
    tracks: [
      { name: 'ROS & Autonomous Robotics', code: 'ROS', orderIndex: 0, description: 'Robot Operating System, sensor fusion, SLAM, and autonomous navigation.' },
      { name: 'Industrial Automation',     code: 'IAU', orderIndex: 1, description: 'PLCs, SCADA systems, ladder logic, and process automation.' },
    ],
  },

  {
    name:        'AR/VR Development',
    code:        'XR',
    description: 'Building immersive augmented, virtual, and mixed-reality experiences for headsets and the web.',
    totalLevels: 3,
    tracks: [
      { name: 'Unity XR',               code: 'UXR', orderIndex: 0, description: 'Building AR/VR apps with Unity, XR Interaction Toolkit, and OpenXR.' },
      { name: 'WebXR & Immersive Web',  code: 'WXR', orderIndex: 1, description: 'Three.js, A-Frame, WebXR API, and browser-based immersive experiences.' },
    ],
  },

];

// ─────────────────────────────────────────────────────────────────
// SEED PROGRAMMES
// ─────────────────────────────────────────────────────────────────
async function seedProgrammes(): Promise<Record<string, Types.ObjectId>> {
  log.title('Programmes');
  const ids: Record<string, Types.ObjectId> = {};
  let created = 0, skipped = 0;

  for (const data of PROGRAMMES) {
    const { tracks: _, ...fields } = data;
    const existing = await Programme.findOne({ code: data.code });

    if (existing) {
      log.warn(`SKIP   [${data.code}] ${data.name}`);
      ids[data.code] = existing._id as Types.ObjectId;
      skipped++; continue;
    }

    const programme = await Programme.create(fields);
    ids[data.code]  = programme._id as Types.ObjectId;
    log.success(`CREATE [${data.code}] ${data.name}  (${data.totalLevels} levels, ${data.tracks.length} tracks)`);
    created++;
  }

  log.divider();
  log.success(`Programmes: ${created} created, ${skipped} skipped`);
  return ids;
}

// ─────────────────────────────────────────────────────────────────
// SEED TRACKS
// ─────────────────────────────────────────────────────────────────
async function seedTracks(
  programmeIds: Record<string, Types.ObjectId>,
): Promise<Record<string, Types.ObjectId>> {
  log.title('Tracks');
  const ids: Record<string, Types.ObjectId> = {};
  let created = 0, skipped = 0;

  for (const prog of PROGRAMMES) {
    const programmeId = programmeIds[prog.code];
    if (!programmeId) {
      log.error(`No programmeId for ${prog.code} — skipping its tracks`);
      continue;
    }

    for (const trackData of prog.tracks) {
      const existing = await Track.findOne({ programmeId, code: trackData.code });

      if (existing) {
        log.warn(`SKIP   [${prog.code}/${trackData.code}] ${trackData.name}`);
        ids[trackData.code] = existing._id as Types.ObjectId;
        skipped++; continue;
      }

      const track = await Track.create({ ...trackData, programmeId });
      ids[trackData.code] = track._id as Types.ObjectId;
      log.success(`CREATE [${prog.code}/${trackData.code}] ${trackData.name}`);
      created++;
    }
  }

  log.divider();
  log.success(`Tracks: ${created} created, ${skipped} skipped`);
  return ids;
}

// ─────────────────────────────────────────────────────────────────
// PRINT STRUCTURE TABLE
// ─────────────────────────────────────────────────────────────────
function printSummary() {
  console.log('\n\x1b[1m\x1b[36m  Programme / Track Structure:\x1b[0m');
  for (const prog of PROGRAMMES) {
    console.log(`\n  \x1b[1m[${prog.code}]\x1b[0m \x1b[37m${prog.name}\x1b[0m  \x1b[90m(${prog.totalLevels} levels)\x1b[0m`);
    for (const track of prog.tracks) {
      console.log(`    \x1b[36m└── [${track.code}]\x1b[0m ${track.name}`);
    }
  }
  console.log();
}

// ─────────────────────────────────────────────────────────────────
// CLEAN
// ─────────────────────────────────────────────────────────────────
async function clean() {
  const [p, t] = await Promise.all([
    Programme.deleteMany({}),
    Track.deleteMany({}),
  ]);
  log.warn(`Deleted ${p.deletedCount} programme(s) and ${t.deletedCount} track(s)`);
}

// ─────────────────────────────────────────────────────────────────
// EXPORTED RUNNER
// ─────────────────────────────────────────────────────────────────
export async function runProgrammeSeed(mode: 'seed' | 'fresh' | 'clean'): Promise<void> {
  if (mode === 'clean' || mode === 'fresh') {
    await clean();
    if (mode === 'clean') return;
  }

  const programmeIds = await seedProgrammes();
  await seedTracks(programmeIds);
  printSummary();
}