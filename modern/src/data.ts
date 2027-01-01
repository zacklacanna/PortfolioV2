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
  decision: { title: string; why: string; how: string; tradeoff?: string };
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
    description: 'I led the design and development of our team’s document retrieval framework: I set the architecture, coordinated the implementation, mentored an intern and owned deployment. Engineers can now find relevant passages across Teamcenter and IBM DOORS even when their search terms differ from the document wording.',
    decision: {
      title: 'Search by meaning and filter by document details',
      why: 'Engineers often search with different words than the document uses, so matching keywords alone misses relevant passages.',
      how: 'A nightly job pulls documents from Teamcenter and IBM DOORS through their REST APIs and converts the text into embeddings. Qdrant stores each embedding with its document’s metadata, so one search can match on meaning and filter the results.',
      tradeoff: 'Edits to a document don’t show up in search until the next nightly run.',
    },
    highlights: [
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
    summary: 'Built and launched a Blazor app for live monitoring and remote control of driving-range equipment across 50+ venues.',
    cardPoints: [
      'My backend services controlled 40+ machines per venue and supported 50% more active machines on the same infrastructure.',
      'Replaced polling with real-time WebSocket updates and built a Python OCR system to sort golf balls by brand and color.',
    ],
    description: 'I built and launched a Blazor application that let operators at 50+ driving ranges check each bay and control equipment remotely. The C# and VB.NET services I built and maintained supported a 50% increase in active machines without additional backend infrastructure.',
    decision: {
      title: 'Push status changes instead of polling for them',
      why: 'With polling, the dashboard asks for updates on a timer. Operators see changes late, and many requests return nothing new.',
      how: 'Operators sign in through Cognito and the dashboard opens a WebSocket connection, which is recorded in DynamoDB. When a machine’s status changes, AWS Lambda looks up the open connections and sends them the update.',
      tradeoff: 'The backend has to keep track of who is connected, which polling never needed.',
    },
    highlights: [
      'Led the Blazor app from development through launch, with live usage statistics, error tracking, member integration and remote start and stop controls.',
      'Designed and managed AWS API Gateway integrations, REST endpoints and Lambda pipelines to standardize how 50+ venues sent telemetry and handled client-specific commands.',
      'Improved the reliability of the C# and VB.NET services that handle start and stop commands, errors and usage tracking for 40+ machines per venue, and connected them to external APIs.',
      'Deployed web app updates to EC2 instances across multiple AWS regions.',
      'Built a Python application that used optical character recognition (OCR) to automate real-time golf ball sorting by brand and color.',
      'Trained a TensorFlow sequence-to-sequence model that analyzed CSV and PDF error logs, identified trends and generated recommendations for clients.',
      'Built a Chrome extension in JavaScript that collected data from web pages and sent it to a local C# application for processing.',
    ],
    tags: ['C#', 'Blazor', 'AWS Lambda', 'WebSockets', 'API Gateway', 'DynamoDB', 'Cognito', 'EC2', 'Python', 'TensorFlow', 'VB.NET', 'JavaScript'],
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
    summary: 'Led development of tap-to-share in Circle’s Flutter app so attendees could swap profiles with one tap.',
    description: 'At events, attendees needed to share profiles with the person next to them. I developed an algorithm to estimate the distance between two phones and simplified the sharing menu so attendees could exchange profiles with a tap.',
    decision: {
      title: 'Share one interface and use each phone’s own wireless tools',
      why: 'The app had to look the same on Android and iOS, but each platform has its own way to connect to a nearby phone.',
      how: 'I built the screens once in Flutter. Behind them, Android exchanges profiles through Nearby Connections and iOS uses Multipeer Connectivity.',
      tradeoff: 'The wireless code has to be maintained separately for each platform.',
    },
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
    description: 'Employee onboarding involved gathering data from web pages and preparing emails. I built a Python app that automates those steps so staff can run them in one pass for each new hire.',
    decision: {
      title: 'Run the same automation from a form or a script',
      why: 'Staff needed a simple form for one new hire at a time, while repeat runs were easier to start from a script.',
      how: 'A Tkinter form and a command-line interface both start the same Python process. It reads the web pages with Beautiful Soup and Selectolax, organizes the data with Pandas and Polars, then prepares the emails through MAPI.',
    },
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
    decision: {
      title: 'Keep a full day of history as minute summaries',
      why: 'I wanted to look back 24 hours, but host readings arrive every second. Saving all of them would add up quickly.',
      how: 'Vigil holds the latest 900 readings of each metric in memory, about 15 minutes for the host. For older history it saves each minute’s average and worst status to a file that grows about 5 MB a day.',
      tradeoff: 'A spike that lasts a few seconds looks smaller once it’s averaged into its minute.',
    },
    flow: [
      ['Collect', 'Go checks each service against its own memory limit and samples Minecraft tick times and network latency.'],
      ['Record', 'A background recorder keeps the history going when no dashboard is open. Coding agents query Vigil over SSH for one service’s status or its recent deploys and restarts instead of writing their own health checks.'],
      ['Replay', 'I can line up a lag spike with the service logs from that moment.'],
    ],
    result: 'Over a 12-hour production run (44,450 seconds), the recorder used 231 CPU seconds, an average of 0.52% of one CPU core. That figure doesn’t include the interactive dashboard.',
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
    decision: {
      title: 'Run the model on the phone and skip frames',
      why: 'I didn’t want to upload photos, so the phone does all the work. Classifying every camera frame would add processing I didn’t need.',
      how: 'The app waits at least 150 ms after starting one classification before it starts another. The camera drops any frame that arrives while the model is busy.',
      tradeoff: 'The label can lag slightly behind what the camera sees.',
    },
    result: 'I ran ten images through one warm-up pass and then ten timed passes on an Apple M3 CPU, with fresh Vision requests and the images already in memory. In the first run, the 100 timed requests took 9.6 ms at the median and 17.9 ms at the 95th percentile. A second run measured 4.5 ms and 4.7 ms. These numbers cover Mac processing time only, not camera capture or UI updates.',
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
    decision: {
      title: 'Check trips in date order, not by year-end total',
      why: 'A year-end balance can look fine even when a trip in June would use more PTO than I’d have by then.',
      how: 'The Go code sorts trips by start date. Before each one it adds the PTO earned so far, up to the cap, then subtracts the trip’s workdays. If the balance would drop below zero, AwayPlan won’t save the new trip.',
      tradeoff: 'PTO earned during a trip doesn’t count toward that trip, so the forecast is slightly cautious.',
    },
    tags: ['Go', 'Bubble Tea', 'Terminal UI', 'YAML', 'CLI Design'],
    links: [{ label: 'GitHub repository', url: github + '/AwayPlan' }, { label: 'Forecast code', url: github + '/AwayPlan/blob/f64d4ab410b797d2cdef5ecc8bb350d19602ce46/pto/calculate.go' }],
  },
  {
    id: 'workwins', title: 'WorkWins',
    category: 'Mobile apps', date: 'Personal project', location: 'Native iPhone app', image: 'workwins-card',
    flow: [
      ['Capture', 'I can turn a Momentum note into a completed win and keep the original context.'],
      ['Storage', 'SwiftData saves wins and notes on the phone.'],
      ['Review', 'I select a review period and export the draft as Markdown.'],
    ],
    summary: 'An offline iPhone app for recording work accomplishments and preparing review drafts.',
    description: 'I didn’t want to reconstruct months of work from memory at review time. I built WorkWins to record each accomplishment and its impact while it was fresh, then turn those notes into a draft.',
    decision: {
      title: 'Keep the journal on the phone',
      why: 'I wanted to add entries offline and without creating an account.',
      how: 'SwiftData stores everything on the device with cloud sync turned off. For backups I export a JSON file. Restoring checks the whole file before changing anything, and merging keeps the newest version of each entry.',
      tradeoff: 'If I lose the phone, I lose anything I added since my last backup.',
    },
    gallery: [
      { src: today, caption: 'Today view after saving a sample accomplishment in the iPhone simulator.' },
      { src: timeline, caption: 'The same test entry in the timeline, grouped by date.' },
    ],
    tags: ['Swift', 'SwiftUI', 'SwiftData', 'iOS', 'Local-first storage', 'Data migration', 'JSON backup'],
    links: [],
  },
];
