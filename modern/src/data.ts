import today from './assets/wins-today.webp';
import timeline from './assets/wins-timeline.webp';
import portrait from './assets/zack-profile.webp';
import northrop from './assets/ng-card.webp';
import range from './assets/ras-card.webp';
import circle from './assets/circle-card.webp';
import infosys from './assets/infosys-card.webp';
import rangeBays from './assets/ras-bays.webp';
import rangeDashboard from './assets/ras-dashboard.webp';
import rangeLogin from './assets/ras-login.webp';
import circleDashboard from './assets/circle-dash.webp';
import circleUi from './assets/circle-ui.webp';
import circleVouch from './assets/circle-vouch.webp';
import georgiaTechLogo from './assets/georgia-tech-logo.png';
import asuLogo from './assets/asu-logo.png';
export { portrait };
export const resume = 'https://resume.zacklacanna.dev/';
export const email = 'zacklacanna23@gmail.com';
export const github = 'https://github.com/zacklacanna';
export const linkedin = 'https://www.linkedin.com/in/zacklacanna';

export const education = [
  {
    id: 'georgia-tech',
    image: 'georgia-tech-campus',
    imageAlt: 'Tech Tower and the lawn on the Georgia Tech campus',
    logo: georgiaTechLogo, logoWidth: 1080, logoHeight: 384,
    school: 'Georgia Institute of Technology',
    degree: 'M.S. in Computer Science',
    status: 'In progress',
  },
  {
    id: 'asu',
    image: 'asu-campus',
    imageAlt: 'Old Main and its fountain on the Arizona State University Tempe campus',
    logo: asuLogo, logoWidth: 303, logoHeight: 234,
    school: 'Arizona State University',
    degree: 'B.S. in Computer Science',
    status: 'Completed',
  },
];

export type Entry = {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  location: string;
  image: string;
  summary: string;
  description: string;
  tags: string[];
  links: { label: string; url: string }[];
  gallery?: { src: string; caption: string }[];
  highlights?: string[];
  result?: string;
  tradeoff?: string;
  demo?: { caption: string; output: string };
  flow?: [string, string][];
};

export const experiences: Entry[] = [
  {
    id: 'northrop', title: 'Northrop Grumman', subtitle: 'Software Engineer II',
    category: 'Software engineering', date: 'Feb 2026 to Present', location: 'Chandler, AZ', image: northrop,
    summary: 'Led the team’s document retrieval framework from architecture through deployment and mentored an intern.',
    description: 'I led the design and rollout of the team’s document retrieval framework. I coordinated implementation, mentored an intern and owned deployment.',
    highlights: [
      'Integrated Teamcenter and IBM DOORS APIs to ingest documents nightly and index content and metadata in Qdrant for filtered semantic search.',
      'Built a Linux operations tool for systemd job control, logging, deployment and health alerts.',
      'Automated VM provisioning with Ansible and GitLab upgrades with health checks and migration validation.',
      'I’m developing a workflow that applies department standards during code generation, testing and review using the retrieval framework.',
    ],
    tags: ['Go', 'Python', 'Qdrant', 'Ansible', 'Linux', 'Docker', 'GitLab', 'systemd'],
    links: [{ label: 'Company website', url: 'https://www.northropgrumman.com' }],
  },
  {
    id: 'range', title: 'Range Automation Systems', subtitle: 'Full-Stack Engineer I',
    category: 'Cloud & full-stack', date: 'Jan 2024 to Feb 2026', location: 'Scottsdale, AZ', image: range,
    flow: [
      ['Equipment', 'Operators monitor equipment status and send commands to driving-range machines.'],
      ['AWS', 'Lambda handles WebSocket events. DynamoDB tracks connections and Cognito authenticates users.'],
      ['Dashboard', 'The Blazor dashboard receives live status updates without polling the server.'],
    ],
    summary: 'Built and launched a Blazor app for live monitoring and remote control of driving-range equipment across 50+ venues.',
    description: 'I led full-stack development for automated driving ranges. Operators use the Blazor dashboard to monitor equipment and control machines remotely across 50+ venues.',
    highlights: [
      'Replaced polling with WebSocket updates using AWS Lambda, DynamoDB connection state and Cognito authentication.',
      'Built C# and VB.NET services to handle machine commands, errors and usage tracking for 40+ machines per venue.',
      'Developed a Python OCR application to sort golf balls by brand and color in real time.',
      'Trained a sequence-to-sequence model to analyze equipment error logs.',
    ],
    result: 'The backend supported 50% more active machines without additional infrastructure.',
    tags: ['C#', 'Blazor', 'AWS Lambda', 'WebSockets', 'DynamoDB', 'Cognito', 'Python', 'TensorFlow', 'VB.NET'],
    links: [],
    gallery: [
      { src: rangeDashboard, caption: 'Equipment dashboard with usage trends and operating totals.' },
      { src: rangeBays, caption: 'Live bay status shown on a map of the driving range.' },
      { src: rangeLogin, caption: 'Operator sign-in for the range management app.' },
    ],
  },
  {
    id: 'circle', title: 'Circle.ooo', subtitle: 'Software Engineer',
    category: 'Mobile development', date: 'May 2023 to Dec 2023', location: 'Tempe, AZ', image: circle,
    summary: 'Built phone proximity detection and cross-platform profile sharing in Flutter.',
    description: 'I led development of a key section of the Circle cross-platform mobile app. I built a phone-to-phone distance detection algorithm, streamlined profile sharing, and created sharing menus in Flutter and Dart for wireless data exchange. The work brought together NFC, Bluetooth Low Energy, accelerometer data, Android Nearby Connections, and iOS Multipeer Connectivity.',
    tags: ['Flutter', 'Dart', 'NFC', 'Bluetooth Low Energy', 'Android', 'iOS', 'Git'],
    links: [{ label: 'Company website', url: 'https://www.circle.ooo' }],
    gallery: [
      { src: circleDashboard, caption: 'Circle’s event networking homepage.' },
      { src: circleUi, caption: 'Event passport and QR code for attendees.' },
      { src: circleVouch, caption: 'Member testimonials on the Circle website.' },
    ],
  },
  {
    id: 'infosys', title: 'Infosys', subtitle: 'Software Engineer',
    category: 'Workflow automation', date: 'May 2023 to Aug 2023', location: 'Phoenix, AZ', image: infosys,
    summary: 'Automated employee onboarding with a Python desktop app and command-line tools.',
    description: 'I designed a Python application to automate employee onboarding, using Pandas and Polars for data handling, Beautiful Soup and Selectolax for web parsing, and MAPI for email integration. I built a Tkinter interface with argparse support and packaged it for macOS, Windows, and Linux with PyInstaller and py2app.',
    tags: ['Python', 'Pandas', 'Polars', 'Beautiful Soup', 'Selectolax', 'MAPI', 'Tkinter', 'PyInstaller', 'py2app'],
    links: [{ label: 'Company website', url: 'https://www.infosys.com' }],
  },
];

export const projects: Entry[] = [
  {
    id: 'vigil', title: 'Vigil', subtitle: 'Investigating a server slowdown over SSH.',
    category: 'Developer tools', date: 'Personal project', location: 'Server monitoring', image: 'vigil-replay',
    summary: 'A terminal dashboard that flags memory pressure, tracks game server lag and replays the last 24 hours of activity.',
    description: 'I run a game server, websites and PostgreSQL on one machine. A service can approach its own memory limit while the host still has plenty of RAM. I built Vigil to see those limits alongside tick times, network latency and service logs in one SSH session.',
    flow: [
      ['Collect', 'Go collectors read Linux resource counters, check web endpoints and query PostgreSQL and Minecraft on separate schedules.'],
      ['Record', 'One writer saves minute summaries and events. Open dashboards reuse its latest regional latency and tick readings.'],
      ['Replay', 'I can step back to a slowdown, compare charts at the same time and search the journal up to that moment.'],
    ],
    highlights: [
      'Compared each service’s cgroup memory usage with its own limit and estimated time to the limit from a 30-minute trend.',
      'Separated stale readings and missing backup evidence from healthy checks.',
      'Built a synthetic incident so visitors can investigate a lag spike without seeing private server data.',
    ],
    result: 'In a 12-hour production run, the recorder used 231 CPU seconds over 44,450 seconds of elapsed time, averaging 0.52% of one CPU core. This measurement excludes the interactive dashboard.',
    tradeoff: 'I keep recent readings at full resolution and save minute averages with the worst status in each minute. That keeps a day of history compact, but short spikes can look smaller in replay.',
    tags: ['Go', 'Bubble Tea', 'Linux', 'Lip Gloss', 'PostgreSQL', 'systemd'], links: [],
  },
  {
    id: 'produce', title: 'Produce Identifier', subtitle: 'Image classification from a live camera feed.',
    category: 'Machine learning', date: 'Personal project', location: 'Computer vision', image: 'produce-card-v2',
    flow: [
      ['Camera', 'AVFoundation supplies camera frames. A 150 ms interval limits how often classification starts.'],
      ['Vision', 'Vision takes a center crop and runs the 22-label Core ML model on the device.'],
      ['Results', 'SwiftUI displays the leading prediction. The app keeps the top three results and checks the top score against a user setting.'],
    ],
    summary: 'An iPhone app that runs a custom image classifier on live camera frames using Vision and Core ML.',
    description: 'I collected and labeled training images, trained a produce classifier and integrated it into a SwiftUI camera view. Inference runs on the device.',
    highlights: [
      'Vision center-crops each frame before passing it to Core ML. The app keeps the top three predictions and adds the leading label to the detection list when it clears a configurable threshold.',
      'The bundled model has 22 labels, including a separate label for frames without produce.',
    ],
    tradeoff: 'I limit inference to one request every 150 ms to avoid processing every camera frame. This trades some responsiveness for less computation. The interval is a scheduling limit, not a prediction time.',
    result: 'In one Apple M3 CPU run, 100 Vision requests took 9.6 ms at the median and 17.9 ms at the 95th percentile. A second run measured 4.5 ms and 4.7 ms respectively. I ran ten images through ten timed passes after one warm-up pass, using fresh requests and image data in memory. This measures Mac processing time only.',
    demo: {
      caption: 'Five individual test images processed with Vision on macOS. The model confused an apple with a potato and has no lemon label. These examples illustrate failure cases, not overall accuracy.',
      output: `Image         Top prediction
Apple         potato
Banana        banana
Orange        orange
Lemon         orange
Tomato        tomato`,
    },
    tags: ['Swift', 'Core ML', 'Vision', 'SwiftUI', 'Python'], links: [],
  },
  {
    id: 'awayplan', title: 'AwayPlan', subtitle: 'PTO forecasting and trip planning in the terminal.',
    category: 'Developer tools', date: 'Personal project', location: 'Terminal application', image: 'awayplan-card-v2',
    flow: [
      ['Terminal', 'Bubble Tea updates the selected date as each keystroke arrives and flags incomplete dates.'],
      ['Calendar', 'Local YAML files provide the accrual settings, holidays and existing trips.'],
      ['Forecast', 'Go sorts trips by start date and simulates accrual and time off up to the requested date.'],
    ],
    summary: 'A Go terminal app for forecasting PTO balances and planning trips.',
    description: 'A trip can fit today’s balance and still leave too little time for a later booking. I built a terminal planner that checks future commitments before saving a trip.',
    highlights: [
      'The Go calculation sorts trips by start date, applies accruals every 14 days and caps the running balance.',
      'The trip calculation excludes holidays and scheduled Fridays off. The planner checks for overlapping dates and insufficient balances.',
    ],
    tradeoff: 'Local YAML files make the calendar easy to inspect and edit. The planner relies on the user to keep those files current across devices.',
    tags: ['Go', 'Bubble Tea', 'Terminal UI', 'YAML', 'CLI Design'],
    links: [{ label: 'GitHub repository', url: github + '/AwayPlan' }, { label: 'Forecast code', url: github + '/AwayPlan/blob/f64d4ab410b797d2cdef5ecc8bb350d19602ce46/pto/calculate.go' }],
  },
  {
    id: 'workwins', title: 'WorkWins', subtitle: 'An offline iPhone journal for work accomplishments.',
    category: 'Mobile apps', date: 'Personal project', location: 'Native iPhone app', image: 'workwins-card',
    flow: [
      ['Capture', 'A SwiftUI form saves a new accomplishment or converts a Momentum note into a linked win.'],
      ['Storage', 'A versioned SwiftData store keeps entries on the phone. JSON restore validates records before merging by ID.'],
      ['Review', 'Date filters select saved entries for a review draft that can be exported as Markdown.'],
    ],
    summary: 'An offline iPhone app for recording work accomplishments and preparing review drafts.',
    description: 'I built an offline journal that turns daily accomplishments into review drafts. A Momentum note can become a completed win while keeping its original context.',
    highlights: [
      'SwiftData stores records on the phone. A versioned migration brings existing journals forward when the data model changes.',
      'The restore flow validates the archive before writing. Merge keeps the newest record for each stable ID, while full replacement requires confirmation.',
      'Review drafts use a selected date range and export to Markdown without sending journal entries to a server.',
    ],
    tradeoff: 'Keeping entries on the device avoids a cloud account. Recovery after losing a phone depends on a separate backup, so I included JSON export and restore.',
    gallery: [
      { src: today, caption: 'Today view after saving a sample accomplishment in the iPhone simulator.' },
      { src: timeline, caption: 'The same test entry in the timeline, grouped by date.' },
    ],
    tags: ['Swift', 'SwiftUI', 'SwiftData', 'iOS', 'Local-first storage', 'Data migration', 'JSON backup'],
    links: [],
  },
];
