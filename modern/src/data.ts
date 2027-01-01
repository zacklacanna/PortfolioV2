import portrait from './assets/zack-profile.webp';
import northrop from './assets/ng-card.webp';
import range from './assets/ras-card.webp';
import circle from './assets/circle-card.webp';
import infosys from './assets/infosys-card.webp';
import produce from './assets/produce-card-v2.webp';
import awayplan from './assets/awayplan-card-v2.webp';
import workwins from './assets/workwins-card.webp';
import rangeBays from './assets/ras-bays.webp';
import rangeDashboard from './assets/ras-dashboard.webp';
import rangeLogin from './assets/ras-login.webp';
import circleDashboard from './assets/circle-dash.webp';
import circleUi from './assets/circle-ui.webp';
import circleVouch from './assets/circle-vouch.webp';
import georgiaTechCampus from './assets/georgia-tech-campus.webp';
import georgiaTechLogo from './assets/georgia-tech-logo.png';
import asuCampus from './assets/asu-campus.webp';
import asuLogo from './assets/asu-logo.png';
export { portrait };
export const resume = 'https://resume.zacklacanna.dev/';
export const email = 'zacklacanna23@gmail.com';
export const github = 'https://github.com/zacklacanna';
export const linkedin = 'https://www.linkedin.com/in/zacklacanna';

export const education = [
  {
    id: 'georgia-tech',
    image: georgiaTechCampus,
    imageAlt: 'Tech Tower and the lawn on the Georgia Tech campus',
    logo: georgiaTechLogo,
    school: 'Georgia Institute of Technology',
    degree: 'M.S. in Computer Science',
    status: 'In progress',
  },
  {
    id: 'asu',
    image: asuCampus,
    imageAlt: 'Old Main and its fountain on the Arizona State University Tempe campus',
    logo: asuLogo,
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
    id: 'produce', title: 'Produce Identifier', subtitle: 'Image classification from a live camera feed.',
    category: 'Machine learning', date: 'Personal project', location: 'Computer vision', image: produce,
    summary: 'A computer vision app that identifies produce in real time using a custom-trained machine learning model.',
    description: 'I built a produce recognition application around a custom-trained model that identifies produce from a live camera feed. I assembled and labeled the training images, trained the classifier, and integrated live camera inference. The application is designed to recognize what a user is holding across different angles, backgrounds, and lighting conditions.',
    tags: ['Python', 'Machine Learning', 'Computer Vision', 'Image Classification', 'Live Inference'], links: [],
  },
  {
    id: 'awayplan', title: 'AwayPlan', subtitle: 'PTO forecasting and trip planning in the terminal.',
    category: 'Developer tools', date: 'Personal project', location: 'Terminal application', image: awayplan,
    summary: 'A Go terminal app for forecasting PTO balances and planning trips.',
    description: 'AwayPlan forecasts future PTO balances, manages holidays and trips, and validates travel plans against projected accrual. I built the terminal interface in Go with Bubble Tea, using YAML to store configuration and trip data.',
    tags: ['Go', 'Bubble Tea', 'Terminal UI', 'YAML', 'CLI Design'],
    links: [{ label: 'View on GitHub', url: 'https://github.com/zacklacanna/AwayPlan' }],
  },
  {
    id: 'workwins', title: 'WorkWins', subtitle: 'An offline iPhone journal for work accomplishments.',
    category: 'Mobile apps', date: 'Personal project', location: 'Native iPhone app', image: workwins,
    summary: 'An offline iPhone app for recording work accomplishments and preparing review drafts.',
    description: 'I built WorkWins in Swift and SwiftUI to record work accomplishments and prepare review drafts. Users organize entries by work context and track initiatives through Momentum notes that can become completed wins. The app generates review drafts for monthly, fiscal-quarter, fiscal-year, year-to-date, or custom date ranges, with Markdown export. SwiftData stores records on the device using a versioned schema with explicit data migration. Features include JSON backup and restore, recoverable deletion, local reminders, and an app lock. All storage and review generation run on the device.',
    tags: ['Swift', 'SwiftUI', 'SwiftData', 'iOS', 'Local-first storage', 'Data migration', 'JSON backup'],
    links: [],
  },
];
