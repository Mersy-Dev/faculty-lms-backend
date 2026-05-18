/**
 * src/seeds/runners/user.runner.ts
 *
 * Creates Admin, Faculty, and Student users.
 * Faculty and students resolve programmeId + trackId from already-seeded data.
 *
 * Dependency: programme.runner must have run first.
 */

import bcrypt    from 'bcryptjs';
import { Types } from 'mongoose';
import { User, IUser } from '../../models/User.model';
import { Programme }   from '../../models/Programme.model';
import { Track }       from '../../models/Track.model';

// ─────────────────────────────────────────────────────────────────
// LOGGER
// ─────────────────────────────────────────────────────────────────
const log = {
  success: (msg: string) => console.log(`\x1b[32m    ✔  ${msg}\x1b[0m`),
  warn:    (msg: string) => console.log(`\x1b[33m    ⚠  ${msg}\x1b[0m`),
  title:   (msg: string) => console.log(`\n\x1b[1m\x1b[36m  ▸ ${msg}\x1b[0m`),
  divider: ()            => console.log(`\x1b[90m    ${'─'.repeat(50)}\x1b[0m`),
};

export const SEED_PASSWORD = 'Password@123';

// ─────────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────────
const ADMINS = [
  {
    firstName: 'Super', lastName: 'Admin',
    email:     'admin@faculty.com',
    role:      'ADMIN' as const,
    avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=SA',
  },
];

const FACULTY: {
  firstName: string; lastName: string; email: string;
  role: 'FACULTY'; avatarUrl: string;
  programmeCode: string; trackCode: string;
}[] = [

  // ── EXISTING FACULTY (unchanged) ─────────────────────────────
  { firstName: 'James',   lastName: 'Okafor',  email: 'james.okafor@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=JO',  programmeCode: 'SE', trackCode: 'FE'  },
  { firstName: 'Kelechi', lastName: 'Eze',      email: 'kelechi.eze@faculty.com',   role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=KE',  programmeCode: 'SE', trackCode: 'BE'  },
  { firstName: 'Amaka',   lastName: 'Eze',      email: 'amaka.eze@faculty.com',     role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AE',  programmeCode: 'DS', trackCode: 'DA'  },
  { firstName: 'Bashir',  lastName: 'Yusuf',    email: 'bashir.yusuf@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=BY',  programmeCode: 'DS', trackCode: 'ML'  },
  { firstName: 'Chidi',   lastName: 'Nwosu',    email: 'chidi.nwosu@faculty.com',   role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=CN',  programmeCode: 'CY', trackCode: 'EH'  },
  { firstName: 'Ngozi',   lastName: 'Adaeze',   email: 'ngozi.adaeze@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=NA',  programmeCode: 'CD', trackCode: 'CE'  },
  { firstName: 'Sade',    lastName: 'Owolabi',  email: 'sade.owolabi@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=SO',  programmeCode: 'PD', trackCode: 'UID' },
  { firstName: 'Tope',    lastName: 'Adeleke',  email: 'tope.adeleke@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TP',  programmeCode: 'MD', trackCode: 'AND' },

  // ── ARTIFICIAL INTELLIGENCE ───────────────────────────────────
  { firstName: 'Ifeanyi',     lastName: 'Obi',       email: 'ifeanyi.obi@faculty.com',       role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=IO',  programmeCode: 'AI', trackCode: 'NLP' },
  { firstName: 'Zainab',      lastName: 'Suleiman',  email: 'zainab.suleiman@faculty.com',   role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ZS',  programmeCode: 'AI', trackCode: 'CV'  },
  { firstName: 'Emeka',       lastName: 'Okonkwo',   email: 'emeka.okonkwo@faculty.com',     role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=EO',  programmeCode: 'AI', trackCode: 'GAI' },

  // ── BLOCKCHAIN & WEB3 ─────────────────────────────────────────
  { firstName: 'Babatunde',   lastName: 'Fashola',   email: 'babatunde.fashola@faculty.com', role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=BF',  programmeCode: 'BC', trackCode: 'SCD' },
  { firstName: 'Akinwale',    lastName: 'Bello',     email: 'akinwale.bello@faculty.com',    role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AB',  programmeCode: 'BC', trackCode: 'WD3' },

  // ── GAME DEVELOPMENT ─────────────────────────────────────────
  { firstName: 'Chinedu',     lastName: 'Eze',       email: 'chinedu.eze@faculty.com',       role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=CE',  programmeCode: 'GD', trackCode: 'UCS' },
  { firstName: 'Rotimi',      lastName: 'Adesola',   email: 'rotimi.adesola@faculty.com',    role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=RA',  programmeCode: 'GD', trackCode: 'UEC' },
  { firstName: 'Yetunde',     lastName: 'Adeyinka',  email: 'yetunde.adeyinka@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=YA',  programmeCode: 'GD', trackCode: 'GDS' },

  // ── DATABASE ENGINEERING ──────────────────────────────────────
  { firstName: 'Obiageli',    lastName: 'Nwosu',     email: 'obiageli.nwosu@faculty.com',    role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ON',  programmeCode: 'DB', trackCode: 'SQL' },
  { firstName: 'Musa',        lastName: 'Abdullahi', email: 'musa.abdullahi@faculty.com',    role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=MA',  programmeCode: 'DB', trackCode: 'NSQ' },
  { firstName: 'Chiamaka',    lastName: 'Okafor',    email: 'chiamaka.okafor@faculty.com',   role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=CO',  programmeCode: 'DB', trackCode: 'DEN' },

  // ── NETWORK ENGINEERING ───────────────────────────────────────
  { firstName: 'Kayode',      lastName: 'Olusegun',  email: 'kayode.olusegun@faculty.com',   role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=KO',  programmeCode: 'NE', trackCode: 'NA'  },
  { firstName: 'Hauwa',       lastName: 'Ibrahim',   email: 'hauwa.ibrahim@faculty.com',     role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=HI',  programmeCode: 'NE', trackCode: 'WV'  },

  // ── QUALITY ASSURANCE & TESTING ───────────────────────────────
  { firstName: 'Ifeoma',      lastName: 'Nwachukwu', email: 'ifeoma.nwachukwu@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=IN',  programmeCode: 'QA', trackCode: 'MT'  },
  { firstName: 'Gbenga',      lastName: 'Olawale',   email: 'gbenga.olawale@faculty.com',    role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=GO',  programmeCode: 'QA', trackCode: 'TA'  },

  // ── IT SUPPORT & SYSTEMS ADMINISTRATION ──────────────────────
  { firstName: 'Adebimpe',    lastName: 'Oladele',   email: 'adebimpe.oladele@faculty.com',  role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AOl', programmeCode: 'IT', trackCode: 'HD'  },
  { firstName: 'Nnamdi',      lastName: 'Okonkwo',   email: 'nnamdi.okonkwo@faculty.com',    role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=NO',  programmeCode: 'IT', trackCode: 'SLA' },

  // ── EMBEDDED SYSTEMS & IOT ────────────────────────────────────
  { firstName: 'Oluwaseun',   lastName: 'Adeyemi',   email: 'oluwaseun.adeyemi@faculty.com', role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=OA',  programmeCode: 'EM', trackCode: 'ECM' },
  { firstName: 'Fatimah',     lastName: 'Garba',     email: 'fatimah.garba@faculty.com',     role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=FG',  programmeCode: 'EM', trackCode: 'IOT' },

  // ── ROBOTICS & AUTOMATION ─────────────────────────────────────
  { firstName: 'Chukwuemeka', lastName: 'Obi',       email: 'chukwuemeka.obi@faculty.com',   role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=CkO', programmeCode: 'RB', trackCode: 'ROS' },
  { firstName: 'Abdulrahman', lastName: 'Yusuf',     email: 'abdulrahman.yusuf@faculty.com', role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AY',  programmeCode: 'RB', trackCode: 'IAU' },

  // ── AR/VR DEVELOPMENT ─────────────────────────────────────────
  { firstName: 'Tolulope',    lastName: 'Akinwande', email: 'tolulope.akinwande@faculty.com',role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TA2', programmeCode: 'XR', trackCode: 'UXR' },
  { firstName: 'Blessing',    lastName: 'Eze',       email: 'blessing.eze@faculty.com',      role: 'FACULTY', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=BE',  programmeCode: 'XR', trackCode: 'WXR' },
];

const STUDENTS: {
  firstName: string; lastName: string; email: string;
  role: 'STUDENT'; avatarUrl: string;
  programmeCode: string; trackCode: string; level: number;
}[] = [

  // ── EXISTING STUDENTS (unchanged) ────────────────────────────

  // Software Engineering / Frontend
  { firstName: 'Tunde',   lastName: 'Adeyemi',  email: 'tunde.adeyemi@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TuAd', programmeCode: 'SE', trackCode: 'FE',  level: 1 },
  { firstName: 'Ngozi',   lastName: 'Obi',       email: 'ngozi.obi@student.com',       role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=NgOb', programmeCode: 'SE', trackCode: 'FE',  level: 1 },
  { firstName: 'Emeka',   lastName: 'Uche',      email: 'emeka.uche@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=EmUc', programmeCode: 'SE', trackCode: 'FE',  level: 2 },
  // Software Engineering / Backend
  { firstName: 'Fatima',  lastName: 'Bello',     email: 'fatima.bello@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=FaBe', programmeCode: 'SE', trackCode: 'BE',  level: 1 },
  { firstName: 'Obinna',  lastName: 'Igwe',      email: 'obinna.igwe@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ObIg', programmeCode: 'SE', trackCode: 'BE',  level: 2 },
  // Data Science / Data Analysis
  { firstName: 'Chukwu',  lastName: 'Agu',       email: 'chukwu.agu@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ChAg', programmeCode: 'DS', trackCode: 'DA',  level: 1 },
  { firstName: 'Aisha',   lastName: 'Musa',      email: 'aisha.musa@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AiMu', programmeCode: 'DS', trackCode: 'DA',  level: 2 },
  // Data Science / Machine Learning
  { firstName: 'Usman',   lastName: 'Garba',     email: 'usman.garba@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=UsGa', programmeCode: 'DS', trackCode: 'ML',  level: 1 },
  // Cybersecurity / Ethical Hacking
  { firstName: 'Segun',   lastName: 'Lawal',     email: 'segun.lawal@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=SeLa', programmeCode: 'CY', trackCode: 'EH',  level: 1 },
  { firstName: 'Chioma',  lastName: 'Nkem',      email: 'chioma.nkem@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ChNk', programmeCode: 'CY', trackCode: 'EH',  level: 2 },
  // Cloud & DevOps / Cloud Engineering
  { firstName: 'Yemi',    lastName: 'Coker',     email: 'yemi.coker@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=YeCo', programmeCode: 'CD', trackCode: 'CE',  level: 1 },
  { firstName: 'Funmi',   lastName: 'Adesanya',  email: 'funmi.adesanya@student.com',  role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=FuAd', programmeCode: 'CD', trackCode: 'CE',  level: 2 },
  // Product Design / UI Design
  { firstName: 'Adaeze',  lastName: 'Okonkwo',   email: 'adaeze.okonkwo@student.com',  role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AdOk', programmeCode: 'PD', trackCode: 'UID', level: 1 },
  // Mobile Development / Android
  { firstName: 'Ola',     lastName: 'Mensah',    email: 'ola.mensah@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=OlMe', programmeCode: 'MD', trackCode: 'AND', level: 1 },

  // ── ARTIFICIAL INTELLIGENCE / NLP ────────────────────────────
  { firstName: 'Adebayo',    lastName: 'Ojo',      email: 'adebayo.ojo@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AdOj', programmeCode: 'AI', trackCode: 'NLP', level: 1 },
  { firstName: 'Chidinma',   lastName: 'Nwosu',    email: 'chidinma.nwosu@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ChNw', programmeCode: 'AI', trackCode: 'NLP', level: 2 },

  // ── ARTIFICIAL INTELLIGENCE / COMPUTER VISION ────────────────
  { firstName: 'Salihu',     lastName: 'Musa',     email: 'salihu.musa@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=SaMu', programmeCode: 'AI', trackCode: 'CV',  level: 1 },
  { firstName: 'Adaora',     lastName: 'Obi',      email: 'adaora.obi@student.com',       role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AdOb', programmeCode: 'AI', trackCode: 'CV',  level: 1 },

  // ── ARTIFICIAL INTELLIGENCE / GENERATIVE AI ───────────────────
  { firstName: 'Olumide',    lastName: 'Adeyemi',  email: 'olumide.adeyemi@student.com',  role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=OlAd', programmeCode: 'AI', trackCode: 'GAI', level: 1 },
  { firstName: 'Temitope',   lastName: 'Balogun',  email: 'temitope.balogun@student.com', role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TeBa', programmeCode: 'AI', trackCode: 'GAI', level: 2 },

  // ── BLOCKCHAIN / SMART CONTRACT DEVELOPMENT ───────────────────
  { firstName: 'Kunle',      lastName: 'Afolabi',  email: 'kunle.afolabi@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=KuAf', programmeCode: 'BC', trackCode: 'SCD', level: 1 },
  { firstName: 'Amina',      lastName: 'Yusuf',    email: 'amina.yusuf@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AmYu', programmeCode: 'BC', trackCode: 'SCD', level: 1 },

  // ── BLOCKCHAIN / WEB3 & DEFI ──────────────────────────────────
  { firstName: 'Ikechukwu',  lastName: 'Eze',      email: 'ikechukwu.eze@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=IkEz', programmeCode: 'BC', trackCode: 'WD3', level: 1 },
  { firstName: 'Precious',   lastName: 'Okafor',   email: 'precious.okafor@student.com',  role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=PrOk', programmeCode: 'BC', trackCode: 'WD3', level: 2 },

  // ── GAME DEVELOPMENT / UNITY ──────────────────────────────────
  { firstName: 'Lanre',      lastName: 'Ogundimu', email: 'lanre.ogundimu@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=LaOg', programmeCode: 'GD', trackCode: 'UCS', level: 1 },
  { firstName: 'Ngozi',      lastName: 'Chukwu',   email: 'ngozi.chukwu@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=NgCh', programmeCode: 'GD', trackCode: 'UCS', level: 1 },

  // ── GAME DEVELOPMENT / UNREAL ─────────────────────────────────
  { firstName: 'Femi',       lastName: 'Adebisi',  email: 'femi.adebisi@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=FeAd', programmeCode: 'GD', trackCode: 'UEC', level: 1 },
  { firstName: 'Halima',     lastName: 'Sule',     email: 'halima.sule@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=HaSu', programmeCode: 'GD', trackCode: 'UEC', level: 2 },

  // ── GAME DEVELOPMENT / GAME DESIGN ───────────────────────────
  { firstName: 'Tochukwu',   lastName: 'Nweze',    email: 'tochukwu.nweze@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ToNw', programmeCode: 'GD', trackCode: 'GDS', level: 1 },
  { firstName: 'Shade',      lastName: 'Oluwole',  email: 'shade.oluwole@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ShOl', programmeCode: 'GD', trackCode: 'GDS', level: 1 },

  // ── DATABASE ENGINEERING / SQL ────────────────────────────────
  { firstName: 'Emeka',      lastName: 'Agu',      email: 'emeka.agu@student.com',        role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=EmAg', programmeCode: 'DB', trackCode: 'SQL', level: 1 },
  { firstName: 'Bisi',       lastName: 'Adesanya', email: 'bisi.adesanya@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=BiAd', programmeCode: 'DB', trackCode: 'SQL', level: 2 },

  // ── DATABASE ENGINEERING / NOSQL ──────────────────────────────
  { firstName: 'Uche',       lastName: 'Obi',      email: 'uche.obi@student.com',         role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=UcOb', programmeCode: 'DB', trackCode: 'NSQ', level: 1 },
  { firstName: 'Khadija',    lastName: 'Bello',    email: 'khadija.bello@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=KhBe', programmeCode: 'DB', trackCode: 'NSQ', level: 1 },

  // ── DATABASE ENGINEERING / DATA ENGINEERING ───────────────────
  { firstName: 'Temi',       lastName: 'Adeyinka', email: 'temi.adeyinka@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TeAd', programmeCode: 'DB', trackCode: 'DEN', level: 1 },
  { firstName: 'Ikem',       lastName: 'Okonkwo',  email: 'ikem.okonkwo@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=IkOk', programmeCode: 'DB', trackCode: 'DEN', level: 2 },

  // ── NETWORK ENGINEERING / NETWORK ADMIN ──────────────────────
  { firstName: 'Wale',       lastName: 'Adekunle', email: 'wale.adekunle@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=WaAd', programmeCode: 'NE', trackCode: 'NA',  level: 1 },
  { firstName: 'Aminat',     lastName: 'Saliu',    email: 'aminat.saliu@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AmSa', programmeCode: 'NE', trackCode: 'NA',  level: 1 },

  // ── NETWORK ENGINEERING / WIRELESS & VOIP ────────────────────
  { firstName: 'Bayo',       lastName: 'Olawale',  email: 'bayo.olawale@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=BaOl', programmeCode: 'NE', trackCode: 'WV',  level: 1 },
  { firstName: 'Chisom',     lastName: 'Eze',      email: 'chisom.eze@student.com',       role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ChEz', programmeCode: 'NE', trackCode: 'WV',  level: 2 },

  // ── QUALITY ASSURANCE / MANUAL TESTING ───────────────────────
  { firstName: 'Tobi',       lastName: 'Adegoke',  email: 'tobi.adegoke@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ToAd', programmeCode: 'QA', trackCode: 'MT',  level: 1 },
  { firstName: 'Nkechi',     lastName: 'Obi',      email: 'nkechi.obi@student.com',       role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=NkOb', programmeCode: 'QA', trackCode: 'MT',  level: 1 },

  // ── QUALITY ASSURANCE / TEST AUTOMATION ──────────────────────
  { firstName: 'Damilola',   lastName: 'Ogunyemi', email: 'damilola.ogunyemi@student.com',role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=DaOg', programmeCode: 'QA', trackCode: 'TA',  level: 1 },
  { firstName: 'Maryam',     lastName: 'Aliyu',    email: 'maryam.aliyu@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=MaAl', programmeCode: 'QA', trackCode: 'TA',  level: 2 },

  // ── IT SUPPORT / HELP DESK ────────────────────────────────────
  { firstName: 'Seun',       lastName: 'Oladipo',  email: 'seun.oladipo@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=SeOl', programmeCode: 'IT', trackCode: 'HD',  level: 1 },
  { firstName: 'Nneka',      lastName: 'Eze',      email: 'nneka.eze@student.com',        role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=NnEz', programmeCode: 'IT', trackCode: 'HD',  level: 1 },

  // ── IT SUPPORT / SYSADMIN & LINUX ────────────────────────────
  { firstName: 'Goke',       lastName: 'Abiodun',  email: 'goke.abiodun@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=GoAb', programmeCode: 'IT', trackCode: 'SLA', level: 1 },
  { firstName: 'Fatima',     lastName: 'Musa',     email: 'fatima.musa@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=FaMu', programmeCode: 'IT', trackCode: 'SLA', level: 2 },

  // ── EMBEDDED SYSTEMS / EMBEDDED C ────────────────────────────
  { firstName: 'Kayode',     lastName: 'Adewale',  email: 'kayode.adewale@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=KaAd', programmeCode: 'EM', trackCode: 'ECM', level: 1 },
  { firstName: 'Chinwe',     lastName: 'Okoye',    email: 'chinwe.okoye@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ChOk', programmeCode: 'EM', trackCode: 'ECM', level: 1 },

  // ── EMBEDDED SYSTEMS / IOT ────────────────────────────────────
  { firstName: 'Biodun',     lastName: 'Ojo',      email: 'biodun.ojo@student.com',       role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=BiOj', programmeCode: 'EM', trackCode: 'IOT', level: 1 },
  { firstName: 'Hadiza',     lastName: 'Garba',    email: 'hadiza.garba@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=HaGa', programmeCode: 'EM', trackCode: 'IOT', level: 2 },

  // ── ROBOTICS / ROS ────────────────────────────────────────────
  { firstName: 'Ifechukwu',  lastName: 'Agu',      email: 'ifechukwu.agu@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=IfAg', programmeCode: 'RB', trackCode: 'ROS', level: 1 },
  { firstName: 'Zara',       lastName: 'Yusuf',    email: 'zara.yusuf@student.com',       role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ZaYu', programmeCode: 'RB', trackCode: 'ROS', level: 1 },

  // ── ROBOTICS / INDUSTRIAL AUTOMATION ─────────────────────────
  { firstName: 'Ayo',        lastName: 'Oluwafemi', email: 'ayo.oluwafemi@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AyOl', programmeCode: 'RB', trackCode: 'IAU', level: 1 },
  { firstName: 'Asmau',      lastName: 'Ibrahim',  email: 'asmau.ibrahim@student.com',    role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=AsIb', programmeCode: 'RB', trackCode: 'IAU', level: 2 },

  // ── AR/VR DEVELOPMENT / UNITY XR ─────────────────────────────
  { firstName: 'Kolade',     lastName: 'Adeyemi',  email: 'kolade.adeyemi@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=KoAd', programmeCode: 'XR', trackCode: 'UXR', level: 1 },
  { firstName: 'Obioma',     lastName: 'Nwosu',    email: 'obioma.nwosu@student.com',     role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=ObNw', programmeCode: 'XR', trackCode: 'UXR', level: 1 },

  // ── AR/VR DEVELOPMENT / WEBXR ─────────────────────────────────
  { firstName: 'Tunji',      lastName: 'Olatunji', email: 'tunji.olatunji@student.com',   role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TuOl', programmeCode: 'XR', trackCode: 'WXR', level: 1 },
  { firstName: 'Nadia',      lastName: 'Aliyu',    email: 'nadia.aliyu@student.com',      role: 'STUDENT', avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=NaAl', programmeCode: 'XR', trackCode: 'WXR', level: 2 },
];

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────
async function resolveIds(programmeCode: string, trackCode: string) {
  const [prog, track] = await Promise.all([
    Programme.findOne({ code: programmeCode }),
    Track.findOne({ code: trackCode }),
  ]);
  return {
    programmeId: prog  ? (prog._id  as Types.ObjectId) : null,
    trackId:     track ? (track._id as Types.ObjectId) : null,
  };
}

// ─────────────────────────────────────────────────────────────────
// INSERT ADMINS
// ─────────────────────────────────────────────────────────────────
async function insertAdmins(): Promise<{ created: number; skipped: number; ids: Record<string, string> }> {
  log.title('Admins');
  let created = 0, skipped = 0;
  const ids: Record<string, string> = {};

  for (const u of ADMINS) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      log.warn(`SKIP   ${u.email}  (already exists)`);
      ids[u.email] = existing._id.toString();
      skipped++; continue;
    }
    const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);
    const user = await User.create({ ...u, passwordHash, isActive: true }) as IUser;
    ids[u.email] = user._id.toString();
    log.success(`CREATE ${user.email}  [ADMIN]  id:${user._id}`);
    created++;
  }
  return { created, skipped, ids };
}

// ─────────────────────────────────────────────────────────────────
// INSERT FACULTY
// ─────────────────────────────────────────────────────────────────
async function insertFaculty(): Promise<{ created: number; skipped: number; ids: Record<string, string> }> {
  log.title('Faculty');
  let created = 0, skipped = 0;
  const ids: Record<string, string> = {};

  for (const u of FACULTY) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      log.warn(`SKIP   ${u.email}  (already exists)`);
      ids[u.email] = existing._id.toString();
      skipped++; continue;
    }

    const { programmeId, trackId } = await resolveIds(u.programmeCode, u.trackCode);
    const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);
    const { programmeCode, trackCode, ...rest } = u;

    const user = await User.create({
      ...rest, passwordHash, isActive: true,
      programmeId: programmeId ?? undefined,
      trackId:     trackId     ?? undefined,
    }) as IUser;

    ids[u.email] = user._id.toString();
    log.success(
      `CREATE ${user.email}  [FACULTY]  ${u.programmeCode}/${u.trackCode}` +
      `${programmeId ? '' : '  ⚠ programme not seeded yet'}  id:${user._id}`,
    );
    created++;
  }
  return { created, skipped, ids };
}

// ─────────────────────────────────────────────────────────────────
// INSERT STUDENTS
// ─────────────────────────────────────────────────────────────────
async function insertStudents(): Promise<{ created: number; skipped: number; ids: Record<string, string> }> {
  log.title('Students');
  let created = 0, skipped = 0;
  const ids: Record<string, string> = {};

  for (const u of STUDENTS) {
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      log.warn(`SKIP   ${u.email}  (already exists)`);
      ids[u.email] = existing._id.toString();
      skipped++; continue;
    }

    const { programmeId, trackId } = await resolveIds(u.programmeCode, u.trackCode);
    const passwordHash = await bcrypt.hash(SEED_PASSWORD, 12);
    const { programmeCode, trackCode, level, ...rest } = u;

    const user = await User.create({
      ...rest, passwordHash, isActive: true, level,
      programmeId: programmeId ?? undefined,
      trackId:     trackId     ?? undefined,
    }) as IUser;

    ids[u.email] = user._id.toString();
    log.success(
      `CREATE ${user.email}  [STUDENT]  ${u.programmeCode}/${u.trackCode}  Lv${level}  id:${user._id}`,
    );
    created++;
  }
  return { created, skipped, ids };
}

// ─────────────────────────────────────────────────────────────────
// CLEAN
// ─────────────────────────────────────────────────────────────────
async function clean() {
  const result = await User.deleteMany({});
  log.warn(`Deleted ${result.deletedCount} user(s)`);
}

// ─────────────────────────────────────────────────────────────────
// PRINT CREDENTIALS TABLE
// ─────────────────────────────────────────────────────────────────
function printCredentials() {
  console.log('\n\x1b[1m\x1b[36m  Test Credentials:\x1b[0m');
  console.log(`\x1b[90m  ${'Role'.padEnd(10)} ${'Email'.padEnd(45)} ${'Prog/Track/Lv'.padEnd(18)} Password\x1b[0m`);
  log.divider();

  for (const u of ADMINS) {
    console.log(`  \x1b[33m${'ADMIN'.padEnd(10)}\x1b[0m \x1b[37m${u.email.padEnd(45)}\x1b[0m \x1b[90m${'—'.padEnd(18)}\x1b[0m \x1b[32m${SEED_PASSWORD}\x1b[0m`);
  }
  for (const u of FACULTY) {
    const prog = `${u.programmeCode}/${u.trackCode}`.padEnd(18);
    console.log(`  \x1b[33m${'FACULTY'.padEnd(10)}\x1b[0m \x1b[37m${u.email.padEnd(45)}\x1b[0m \x1b[36m${prog}\x1b[0m \x1b[32m${SEED_PASSWORD}\x1b[0m`);
  }
  for (const u of STUDENTS) {
    const prog = `${u.programmeCode}/${u.trackCode} Lv${u.level}`.padEnd(18);
    console.log(`  \x1b[33m${'STUDENT'.padEnd(10)}\x1b[0m \x1b[37m${u.email.padEnd(45)}\x1b[0m \x1b[36m${prog}\x1b[0m \x1b[32m${SEED_PASSWORD}\x1b[0m`);
  }
  console.log();
}

// ─────────────────────────────────────────────────────────────────
// EXPORTED RUNNER
// ─────────────────────────────────────────────────────────────────
export async function runUserSeed(mode: 'seed' | 'fresh' | 'clean'): Promise<void> {
  if (mode === 'clean' || mode === 'fresh') {
    await clean();
    if (mode === 'clean') return;
  }

  const adminResult   = await insertAdmins();
  const facultyResult = await insertFaculty();
  const studentResult = await insertStudents();

  const totalCreated = adminResult.created + facultyResult.created + studentResult.created;
  const totalSkipped = adminResult.skipped + facultyResult.skipped + studentResult.skipped;

  log.divider();
  console.log(`\n  \x1b[1mUsers:\x1b[0m  \x1b[32m${totalCreated} created\x1b[0m  \x1b[33m${totalSkipped} skipped\x1b[0m`);
  printCredentials();
} 