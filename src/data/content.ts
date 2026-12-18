/**
 * All written content for the scroll. Kept in one place so the scenes stay
 * presentational and the copy can be edited without touching layout.
 */

export const person = {
  name: 'Krish Parikh',
  kana: 'クリシュ・パリク',
  title: 'Full-stack engineer',
  subtitle: 'M.Sc. Computer Science · Paderborn University',
  from: { label: 'Ahmedabad, India', kanji: '印度' },
  to: { label: 'Paderborn, Germany', kanji: '独逸' },
  email: 'krishparikhingermany@gmail.com',
  phone: '+49 163 6182181',
  phoneHref: 'tel:+491636182181',
  github: 'https://github.com/krish-0510',
  githubAlt: 'https://github.com/coder-phoder',
  linkedin: 'https://www.linkedin.com/in/krish2004parikh',
  cvEnglish: '/assets/docs/Krish_Parikh_CV.pdf',
  cvGerman: '/assets/docs/Krish_Parikh_Lebenslauf.pdf',
  portrait: '/assets/images/krish-portrait.jpg',
  availability: 'Open to Werkstudent, part-time and full-time roles',
  permit: 'Student residence permit · 20 h/week in semester, full-time in breaks',
  opening:
    'I build web platforms that people actually use every day. Three of them are live right now — a sublet marketplace for students in Germany, a software storefront that takes real payments, and a learning portal with a code editor built into the browser.',
  second:
    'I moved from Ahmedabad to Paderborn in October 2026 for my master’s. The first thing I shipped here was a rental platform for the students around me, because finding a room with Anmeldung was the problem nobody had solved.',
};

export const marks = [
  { id: 'jo', kanji: '序', roman: 'Jo', label: 'Prelude' },
  { id: 'person', kanji: '人', roman: 'Hito', label: 'The person' },
  { id: 'works', kanji: '作', roman: 'Saku', label: 'The works' },
  { id: 'archive', kanji: '蔵', roman: 'Kura', label: 'The archive' },
  { id: 'craft', kanji: '技', roman: 'Waza', label: 'The craft' },
  { id: 'path', kanji: '道', roman: 'Michi', label: 'The path' },
  { id: 'honors', kanji: '誉', roman: 'Homare', label: 'Honours' },
  { id: 'colophon', kanji: '跋', roman: 'Batsu', label: 'Colophon' },
];

export const counts = [
  { figure: '3', unit: '', caption: 'live platforms in production' },
  { figure: '100', unit: '+', caption: 'peak daily users on Projectly' },
  { figure: '1', unit: 'st', caption: 'nationally, CodeChef Monday Munch' },
  { figure: '9.11', unit: '/10', caption: 'B.E. Computer Engineering CGPA' },
];

export const tongues = [
  { name: 'Gujarati', kanji: '母語', note: 'Native' },
  { name: 'Hindi', kanji: '流暢', note: 'Fluent' },
  { name: 'English', kanji: '流暢', note: 'C1 · IELTS 8.0' },
  { name: 'German', kanji: '修行', note: 'A2/B1 · in progress' },
];

export type Work = {
  id: string;
  numeral: string;
  name: string;
  kanji: string;
  line: string;
  period: string;
  standing: string;
  role: string;
  body: string;
  facts: { k: string; v: string }[];
  notes: string[];
  stack: string[];
  liveUrl?: string;
  liveLabel?: string;
  repoUrl: string;
};

export const works: Work[] = [
  {
    id: 'getsubmate',
    numeral: '一',
    name: 'GetSubMate',
    kanji: '宿',
    line: 'Sublet marketplace for students in Germany',
    period: '10/2026 — present',
    standing: 'Live in production',
    role: 'Founder, full-stack engineer',
    body:
      'Students arriving in Germany lose weeks to expired listings and WhatsApp group chaos, never knowing whether a room allows Anmeldung or whether the host is real. GetSubMate replaces that with structured listings, email-verified messaging, and rooms that expire on their own.',
    facts: [
      { k: 'First city', v: 'Paderborn' },
      { k: 'Listing life', v: '30 days' },
      { k: 'Runtime', v: 'Cloudflare edge' },
    ],
    notes: [
      'Every listing carries an explicit Anmeldung flag — the registration question that decides whether a room is usable at all.',
      'Inquiry threads open only after email verification, which keeps anonymous scams out of the inbox.',
      'A scheduled job expires listings at 30 days, so what you see on the page is a room that still exists.',
      'Filters match how students actually search: warm rent, semester dates, district, registration.',
    ],
    stack: ['Next.js', 'TypeScript', 'Cloudflare', 'Tailwind CSS'],
    liveUrl: 'https://getsubmate.com',
    liveLabel: 'getsubmate.com',
    repoUrl: 'https://github.com/krish-0510',
  },
  {
    id: 'projectly',
    numeral: '二',
    name: 'Projectly',
    kanji: '市',
    line: 'Software storefront with live demos and instant delivery',
    period: '05/2026 — present',
    standing: '100+ peak daily users',
    role: 'Creator, lead engineer',
    body:
      'A marketplace where developers try a project in the browser before buying it, pay through Razorpay, and receive the complete source the moment the signature clears. No waiting on a human to send a zip file.',
    facts: [
      { k: 'Peak traffic', v: '100+ / day' },
      { k: 'Checkout', v: 'Razorpay, verified' },
      { k: 'Edge', v: 'Cloudflare Workers' },
    ],
    notes: [
      'Orders are created atomically and the HMAC signature is confirmed server-side before a single asset unlocks.',
      'The catalogue filters on four axes at once — stack, category, difficulty, budget — against indexed Mongo queries.',
      'Every listing has a public live demo on its own route, so buyers judge the running thing rather than screenshots.',
      'A Cloudflare Workers proxy absorbs the class-sized traffic bursts without the origin noticing.',
    ],
    stack: ['MongoDB', 'Express', 'React', 'Node.js', 'Razorpay', 'Cloudflare Workers'],
    liveUrl: 'https://projectly.cc',
    liveLabel: 'projectly.cc',
    repoUrl: 'https://github.com/coder-phoder',
  },
  {
    id: 'jacktech',
    numeral: '三',
    name: 'Jack Technologies',
    kanji: '塾',
    line: 'Institute learning portal with an in-browser IDE',
    period: '03/2026 — 04/2026',
    standing: '50+ daily active students',
    role: 'Sole architect, full-stack developer',
    body:
      'The whole operation of a computer science institute in one portal: 51 hours of lectures I recorded, the notes that go with them, attendance, three tiers of staff permissions, and an editor where students run code without installing anything.',
    facts: [
      { k: 'Daily users', v: '50+ students' },
      { k: 'Library', v: '51 hours of video' },
      { k: 'Access', v: 'Three-tier RBAC' },
    ],
    notes: [
      'A VS Code-shaped editor in the browser removed the setup day that used to start every course.',
      'JWT and role-scoped middleware keep admin, staff, and student endpoints genuinely separate.',
      'Attendance and course notes share one ledger, tied to the curriculum module they belong to.',
      'Runs on Render and has served 50+ learners a day without an outage.',
    ],
    stack: ['MongoDB', 'Express', 'React', 'Node.js', 'RBAC', 'Render'],
    liveUrl: 'https://jacktechnologies.onrender.com',
    liveLabel: 'jacktechnologies.onrender.com',
    repoUrl: 'https://github.com/krish-0510',
  },
  {
    id: 'tooling',
    numeral: '四',
    name: 'Developer tooling',
    kanji: '具',
    line: 'A VS Code extension, three npm packages, two desktop apps',
    period: '08/2025',
    standing: 'Published, open source',
    role: 'Author, maintainer',
    body:
      'Tools built because the same half hour kept disappearing every week — booting a MERN workspace twice a day, and stitching hundreds of raw screen recordings into lectures by hand.',
    facts: [
      { k: 'Extension', v: '30+ developers' },
      { k: 'npm', v: '3 packages' },
      { k: 'Desktop', v: 'macOS & Windows' },
    ],
    notes: [
      '“MERN Start” sits in the VS Code status bar and brings up client and server together in one click.',
      'Three npm generators enforce one folder architecture, so a new project starts correct instead of tidy later.',
      'An offline Python video merger concatenates losslessly and has assembled 150+ lectures.',
    ],
    stack: ['JavaScript', 'Node.js', 'VS Code API', 'npm', 'Python'],
    liveUrl: 'https://github.com/krish-0510',
    liveLabel: 'github.com/krish-0510',
    repoUrl: 'https://github.com/krish-0510',
  },
];

export const archive = [
  {
    group: 'Pocket apps, built in Expo',
    kanji: '携',
    items: [
      {
        name: 'Pricely',
        note: 'Compares grocery prices across Paderborn supermarkets, because the same basket is not the same price twice.',
        stack: ['Expo', 'Node.js', 'MongoDB'],
        url: 'https://github.com/coder-phoder',
      },
      {
        name: 'Gamely',
        note: 'Offline classics — tic-tac-toe, snakes and ladders, dots and dashes, pong — plus room-based live poker.',
        stack: ['Expo', 'Socket rooms', 'MongoDB'],
        url: 'https://github.com/coder-phoder',
      },
      {
        name: 'Moneta',
        note: 'Expense logging fast enough to do while paying, with category breakdowns for student budgets.',
        stack: ['Expo', 'Node.js', 'MongoDB'],
        url: 'https://github.com/coder-phoder',
      },
      {
        name: 'Knotted',
        note: 'Notes and checklists for rapid capture, synced across devices.',
        stack: ['Expo', 'Node.js', 'MongoDB'],
        url: 'https://github.com/coder-phoder',
      },
      {
        name: 'Subzy',
        note: 'Coursework tracker holding deadlines and submission status across every subject at once.',
        stack: ['Expo', 'Node.js', 'MongoDB'],
        url: 'https://github.com/coder-phoder',
      },
    ],
  },
  {
    group: 'Hackathons and earlier builds',
    kanji: '古',
    items: [
      {
        name: 'Smart-Shala',
        note: 'AI-assisted digital classroom that reached the Smart India Hackathon 2024 national grand finale in New Delhi.',
        stack: ['MERN', 'AI/ML', 'REST'],
        url: 'https://github.com/krish-0510',
      },
      {
        name: 'DesiChat',
        note: 'Real-time messaging on Socket.IO with JWT auth and live presence.',
        stack: ['React', 'Node.js', 'Socket.IO'],
        url: 'https://desichat.onrender.com/',
      },
      {
        name: 'Uber Clone',
        note: 'Ride-hailing with driver–rider matching, coordinate streaming over WebSockets, and map routing.',
        stack: ['React', 'Node.js', 'Maps API'],
        url: 'https://uberclonebykrish.onrender.com/',
      },
      {
        name: 'StaySphere',
        note: 'Property discovery and reviews, server-rendered, with authentication, maps, and cloud media.',
        stack: ['Express', 'MongoDB', 'EJS'],
        url: 'https://majorprojectbykrish.onrender.com/',
      },
    ],
  },
];

export const craft = [
  {
    id: 'languages',
    kanji: '基',
    title: 'Languages and algorithms',
    gloss:
      'Years of timed practice on CodeChef, LeetCode, Codeforces and AtCoder — both the Babbar sheet and Striver A2Z, twice each.',
    primary: ['TypeScript', 'JavaScript', 'Python', 'C++'],
    rest: ['Java', 'C', 'SQL', 'PHP', 'Data structures', 'OOP'],
  },
  {
    id: 'interface',
    kanji: '面',
    title: 'Interface and cross-platform',
    gloss:
      'Web and mobile front ends built to hold frame rate, with component architecture that survives the second feature.',
    primary: ['React', 'Next.js', 'React Native (Expo)', 'Tailwind CSS'],
    rest: ['HTML5', 'CSS3', 'Framer Motion', 'EJS'],
  },
  {
    id: 'systems',
    kanji: '骨',
    title: 'Backend, real-time and storage',
    gloss:
      'APIs that stay up: role-scoped auth, WebSocket channels, and payment pipelines that verify before they deliver.',
    primary: ['Node.js', 'Express', 'MongoDB', 'MySQL'],
    rest: ['FastAPI', 'ASP.NET', 'Socket.IO', 'Redis', 'PostgreSQL'],
  },
  {
    id: 'infra',
    kanji: '土',
    title: 'Cloud, payments and tooling',
    gloss:
      'Shipping to the edge, taking money safely, and publishing the tools that shorten the next build.',
    primary: ['Cloudflare Workers', 'Render', 'Razorpay', 'Git'],
    rest: ['Linux', 'npm', 'VS Code API', 'Postman'],
  },
  {
    id: 'agents',
    kanji: '刃',
    title: 'AI-native workflow',
    gloss:
      'Coding agents run in my loop every day, with architectural review on the way out — faster shipping, not looser review.',
    primary: ['Claude Code', 'OpenAI Codex', 'Google Antigravity'],
    rest: ['Prompt architecture', 'MCP plugins', 'AI/ML prototyping'],
  },
];

export const path = [
  {
    id: 'paderborn',
    era: '10/2026 — present',
    kind: 'Study',
    title: 'M.Sc. Computer Science',
    place: 'Paderborn University, Germany',
    seal: 'Until 09/2028',
    lines: [
      'Graduate systems and research work while looking for a Werkstudent or developer role in the region.',
      'Shipped GetSubMate for the Paderborn student community inside the first month in the country.',
      'German moving from A2 toward B1, alongside C1 English.',
    ],
  },
  {
    id: 'instructor',
    era: '07/2023 — 09/2026',
    kind: 'Work',
    title: 'Computer science instructor',
    place: 'Jack Computer Infotech, Ahmedabad',
    seal: '3 years · 100+ students',
    lines: [
      'Taught C, C++, Java, Python, data structures and algorithms, and full-stack MERN.',
      'Recorded 51 hours of original course video — 37 on Python, 14 on SQL — watched daily by 50+ students.',
      'Wrote every lecture note, lab exercise, mock assessment and capstone brief myself.',
      'Built and maintained the institute’s student portal, including the in-browser IDE.',
    ],
  },
  {
    id: 'be',
    era: '06/2022 — 05/2026',
    kind: 'Study',
    title: 'B.E. Computer Engineering',
    place: 'Government Engineering College Gandhinagar (GTU)',
    seal: 'CGPA 9.11 / 10',
    lines: [
      'Finished at 9.11 across systems, algorithms, databases and software engineering.',
      'Led teams to first place at CodeCraft 2026 and the national top five at SIH 2024.',
      'Published the MERN Start extension, three npm packages, and several live deployments.',
    ],
  },
  {
    id: 'training',
    era: '07/2022 — 05/2025',
    kind: 'Training',
    title: 'C-DAC certification and DSA practice',
    place: 'C-DAC · Apna College · Love Babbar · Harkirat Singh',
    seal: 'Two full sheets, twice',
    lines: [
      'C-DAC certificate course in C, C++, Java and core web technologies.',
      'Completed Love Babbar’s 140-lecture DSA sheet and Striver’s A2Z sheet, each twice.',
      'Apna College Delta for MERN, Redis and Tailwind; Harkirat Singh’s AI/ML track.',
    ],
  },
  {
    id: 'school',
    era: '06/2010 — 05/2022',
    kind: 'School',
    title: 'Secondary and higher secondary',
    place: 'Sakar English School, Ahmedabad',
    seal: '99.91 PR, GSEB 10th',
    lines: [
      '99.91 percentile rank in the Gujarat state board tenth standard examinations.',
      'Finished higher secondary in the science stream in 2022.',
    ],
  },
];

export const honors = [
  {
    year: '2026',
    standing: 'First place',
    title: 'CodeCraft Hackathon',
    where: 'Nirma University',
    note: 'First overall against the competing engineering teams.',
    major: true,
  },
  {
    year: '2024',
    standing: 'Top 5 nationally',
    title: 'Smart India Hackathon grand finalist',
    where: 'New Delhi · project Smart-Shala',
    note: 'One of five teams chosen nationwide, and flown to the grand finale.',
    major: true,
  },
  {
    year: '2024',
    standing: 'Rank 1 nationally',
    title: 'CodeChef Monday Munch',
    where: 'CodeChef',
    note: 'First in the country on timed algorithmic optimisation.',
    major: true,
  },
  {
    year: '2024',
    standing: 'Global rank 939',
    title: 'LeetCode Weekly Contest 412',
    where: 'Worldwide',
    note: 'Among tens of thousands of entrants.',
  },
  {
    year: '2025',
    standing: '30+ developers',
    title: 'Published extension and npm packages',
    where: 'VS Code Marketplace and npm',
    note: 'MERN Start plus three scaffolding packages.',
  },
  {
    year: '2023',
    standing: 'State finalist',
    title: 'SSIP Hackathon',
    where: 'PDEU Gandhinagar, Gujarat',
    note: 'Recognised at state level for a student-built engineering project.',
  },
];

export const teaching = [
  {
    handle: '@phoder',
    title: 'Competitive programming lab',
    scale: 'Weekly and biweekly contest breakdowns',
    note: 'Optimal-complexity walkthroughs for LeetCode, CodeChef, Codeforces and AtCoder rounds.',
  },
  {
    handle: '@GTU-Express',
    title: 'C programming, 100 lectures',
    scale: 'A full university curriculum',
    note: 'Recorded and edited end to end for computer engineering students.',
  },
  {
    handle: 'Jack Computer Portal',
    title: 'Python and SQL academy',
    scale: '51 hours · 50+ daily learners',
    note: '37 hours of Python and 14 of SQL, streaming inside the portal I built.',
  },
];
