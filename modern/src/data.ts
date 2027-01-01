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
  subtitle?: string;
  category: string;
  date: string;
  location: string;
  image: string;
  summary: string;
  description: string;
  tags: string[];
  links: { label: string; url: string }[];
  gallery?: { src: string; caption: string }[];
  cardPoints?: string[];
  highlights?: string[];
  result?: string;
  decision: string;
  demo?: { caption: string; output: string };
  flow?: [string, string][];
};

export const experiences: Entry[] = [
  {
    id: 'northrop', title: 'Northrop Grumman', subtitle: 'Software Engineer II',
    category: 'Software engineering', date: 'Feb 2026 to Present', location: 'Chandler, AZ', image: northrop,
    summary: 'Led the design and deployment of a search system that lets engineers find documents across Teamcenter and IBM DOORS.',
    cardPoints: [
      'Coordinated implementation, mentored an intern and built the nightly indexing pipeline.',
      'Automated VM provisioning and GitLab upgrades across secured environments.',
    ],
    description: 'I led the design and development of our team’s document retrieval framework. I set the architecture, coordinated implementation, mentored an intern and owned deployment. Engineers can now find relevant passages across Teamcenter and IBM DOORS even when their search terms differ from the document wording.',
    decision: 'I stored text embeddings alongside document metadata in Qdrant so engineers can combine semantic search with filters. Nightly indexing means edits appear after the next run.',
    highlights: [
      'Built a backend that retrieves engineering documents through the Teamcenter and IBM DOORS REST APIs each night, transforms the text and indexes embeddings and metadata in Qdrant.',
      'I’m building a workflow that uses the framework to apply department software standards during code mapping, code generation, unit and end-to-end testing, static analysis and code reviews.',
      'Built a single Linux operations tool to control systemd jobs, collect logs, deploy services, monitor health and send alerts.',
      'Used Ansible to automate VM provisioning and reproduce environment configurations across secured environments.',
      'Deployed and maintained containerized services for isolated tenants. Managed authentication, authorization, service accounts, permissions and configuration for each tenant.',
      'Automated upgrades for containerized GitLab services. The workflow validates upgrade paths, checks live VM and application health, verifies services and confirms migrations completed.',
    ],
    tags: ['Go', 'Python', 'Qdrant', 'Ansible', 'Linux', 'Docker', 'GitLab', 'systemd', 'REST APIs'],
    links: [{ label: 'Company website', url: 'https://www.northropgrumman.com' }],
  },
  {
    id: 'range', title: 'Range Automation Systems', subtitle: 'Full-Stack Engineer I',
    category: 'Cloud & full-stack', date: 'Jan 2024 to Feb 2026', location: 'Scottsdale, AZ', image: range,
    flow: [
      ['Equipment', 'Machine services report status and handle operator commands.'],
      ['AWS', 'Lambda routes updates using connections stored in DynamoDB. Cognito authenticates operators.'],
      ['Dashboard', 'The Blazor dashboard shows live bay status and sends commands back to the machines.'],
    ],
    summary: 'Built and launched a Blazor app for live monitoring and remote control of driving-range equipment across 50+ venues.',
    cardPoints: [
      'My backend services controlled 40+ machines per venue and supported 50% more active machines on the same infrastructure.',
      'Replaced polling with real-time WebSocket updates and built a Python OCR system to sort golf balls by brand and color.',
    ],
    description: 'I built and launched a Blazor application that let operators at 50+ driving ranges check each bay and control equipment remotely. The C# and VB.NET services I built and maintained supported a 50% increase in active machines without additional backend infrastructure.',
    decision: 'I designed and deployed WebSocket APIs to replace polling so operators received updates as machine status changed. AWS Lambda routed events, DynamoDB tracked connections and Cognito authenticated operators.',
    highlights: [
      'Designed and managed AWS API Gateway integrations, REST endpoints and Lambda pipelines to standardize how 50+ venues sent telemetry and handled client-specific commands.',
      'Improved reliability by handling start and stop commands, errors and usage tracking for 40+ machines per venue in C# and VB.NET services.',
      'Built a Python application that used optical character recognition (OCR) to automate real-time golf ball sorting by brand and color.',
      'Trained a sequence-to-sequence model to analyze equipment error logs.',
    ],
    tags: ['C#', 'Blazor', 'AWS Lambda', 'WebSockets', 'API Gateway', 'DynamoDB', 'Cognito', 'Python', 'TensorFlow', 'VB.NET'],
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
    summary: 'Led development of part of Circle’s Flutter app and simplified how attendees shared profiles.',
    description: 'At events, attendees needed to share profiles with the person next to them. I developed an algorithm to estimate the distance between two phones and simplified the sharing menu so attendees could exchange profiles with a tap.',
    decision: 'I built the shared interface in Flutter and used Nearby Connections on Android and Multipeer Connectivity on iOS for wireless exchange.',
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
    description: 'Employee onboarding involved gathering data from web pages and preparing emails. I built a Python app to automate those steps so staff could run them together for each new hire.',
    decision: 'I provided a desktop form for individual runs and a command-line interface so the same process could run from a script.',
    tags: ['Python', 'Pandas', 'Polars', 'Beautiful Soup', 'Selectolax', 'MAPI', 'Tkinter', 'PyInstaller', 'py2app'],
    links: [{ label: 'Company website', url: 'https://www.infosys.com' }],
  },
];

export const projects: Entry[] = [
  {
    id: 'vigil', title: 'Vigil',
    category: 'Developer tools', date: 'Personal project', location: 'Server monitoring', image: 'vigil-card',
    summary: 'A terminal dashboard that tracks server lag and memory pressure with 24-hour replay.',
    description: 'My game server could hit its memory limit while the host still had RAM to spare. I built Vigil so I could replay a slowdown over SSH and check what happened, even hours later.',
    decision: 'I keep recent readings in full detail, then save each minute’s average and worst status. That keeps 24 hours of history compact, though brief spikes can look smaller.',
    flow: [
      ['Collect', 'Go checks each service against its own memory limit and samples Minecraft tick times and network latency.'],
      ['Record', 'One recorder feeds every open dashboard so extra sessions don’t repeat the checks. Coding agents query it over SSH for one service’s status or its recent deploys and restarts instead of writing their own health checks.'],
      ['Replay', 'I can line up a lag spike with the service logs from that moment.'],
    ],
    result: 'In a 12-hour production run, the recorder used 231 CPU seconds over 44,450 seconds of elapsed time, averaging 0.52% of one CPU core. This measurement excludes the interactive dashboard.',
    tags: ['Go', 'Bubble Tea', 'Linux', 'Lip Gloss', 'PostgreSQL', 'systemd'], links: [],
  },
  {
    id: 'produce', title: 'Produce Identifier',
    category: 'Machine learning', date: 'Personal project', location: 'Computer vision', image: 'produce-card-v2',
    flow: [
      ['Camera', 'AVFoundation supplies live frames from the iPhone camera.'],
      ['Vision', 'Vision crops the center of each frame for a Core ML model with 22 labels, including one for no produce.'],
      ['Results', 'The app saves the top prediction only when its score clears the threshold I set.'],
    ],
    summary: 'An iPhone app that identifies produce through the camera with a custom Core ML model.',
    description: 'I wanted my iPhone to identify produce without uploading photos. I labeled training images and built a classifier that runs directly on the live camera feed.',
    decision: 'I run the model on the phone at most once every 150 ms. Skipping frames reduces processing, but the label can lag behind the camera.',
    result: 'In one Apple M3 CPU run, 100 Vision requests took 9.6 ms at the median and 17.9 ms at the 95th percentile. A second run measured 4.5 ms and 4.7 ms respectively. I ran ten images through ten timed passes after one warm-up pass, using fresh requests and image data in memory. This measures Mac processing time only.',
    demo: {
      caption: 'Five macOS tests show two misses. The model mistook an apple for a potato and has no lemon label.',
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
    id: 'awayplan', title: 'AwayPlan',
    category: 'Developer tools', date: 'Personal project', location: 'Terminal application', image: 'awayplan-card-v2',
    flow: [
      ['Terminal', 'Bubble Tea checks the date as I type.'],
      ['Calendar', 'Local YAML files track trips, holidays and scheduled Fridays off.'],
      ['Forecast', 'The forecast adds PTO every 14 days up to the cap and deducts booked days off.'],
    ],
    summary: 'A terminal app that forecasts your PTO balance for upcoming trips.',
    description: 'I needed to know whether taking a few days off now would leave enough PTO for a trip I’d already booked. I built AwayPlan to flag a shortfall before I save a new trip.',
    decision: 'I simulate each payday and trip in order. That catches a midyear shortfall even when the year-end balance looks fine.',
    tags: ['Go', 'Bubble Tea', 'Terminal UI', 'YAML', 'CLI Design'],
    links: [{ label: 'GitHub repository', url: github + '/AwayPlan' }, { label: 'Forecast code', url: github + '/AwayPlan/blob/f64d4ab410b797d2cdef5ecc8bb350d19602ce46/pto/calculate.go' }],
  },
  {
    id: 'workwins', title: 'WorkWins',
    category: 'Mobile apps', date: 'Personal project', location: 'Native iPhone app', image: 'workwins-card',
    flow: [
      ['Capture', 'I can turn a Momentum note into a completed win and keep the original context.'],
      ['Storage', 'Restore validates the backup and keeps the newest version of each entry when merging.'],
      ['Review', 'I select a review period and export the draft as Markdown.'],
    ],
    summary: 'An offline iPhone app for recording work accomplishments and preparing review drafts.',
    description: 'I didn’t want to reconstruct months of work from memory at review time. I built WorkWins to record each accomplishment and its impact while it was fresh, then turn those notes into a draft.',
    decision: 'I keep entries on my phone with SwiftData so I can write offline without an account. If I lose the phone, I need a separate JSON backup to recover my journal.',
    gallery: [
      { src: today, caption: 'Today view after saving a sample accomplishment in the iPhone simulator.' },
      { src: timeline, caption: 'The same test entry in the timeline, grouped by date.' },
    ],
    tags: ['Swift', 'SwiftUI', 'SwiftData', 'iOS', 'Local-first storage', 'Data migration', 'JSON backup'],
    links: [],
  },
];
