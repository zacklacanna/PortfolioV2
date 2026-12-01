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
  gallery?: string[];
  highlights?: string[];
  focusAreas?: string[];
};

export const experiences: Entry[] = [
  {
    id: 'northrop', title: 'Northrop Grumman', subtitle: 'Software Engineer II',
    category: 'Software engineering', date: 'Feb 2026 to Present', location: 'Chandler, AZ', image: northrop,
    summary: 'Software architecture, backend engineering, and SDLC automation.',
    description: 'I design and develop backend systems, document retrieval frameworks, and end-to-end SDLC workflows, with ownership from architecture through testing and deployment.',
    focusAreas: ['Software architecture', 'Backend engineering', 'SDLC automation'],
    highlights: [
      'Led the team’s end-to-end retrieval framework, shaping architecture, coordinating implementation, mentoring an intern, and owning deployment.',
      'Developing an end-to-end software development lifecycle (SDLC) workflow that uses the retrieval framework to apply department software standards across code mapping, code generation, unit and end-to-end testing, static analysis, and department code reviews.',
      'Integrated Teamcenter and IBM DOORS REST APIs for nightly document ingestion, content vectorization, and semantic search with filtered retrieval in Qdrant.',
      'Built a unified Linux operations tool with systemd job control, log collection, deployment workflows, health monitoring, and alerting.',
      'Automated VM provisioning and environment configuration with Ansible infrastructure as code.',
      'Deployed and maintained containerized services across isolated tenant environments, including authentication, authorization, service accounts, permissions, and tenant-specific configuration.',
      'Automated containerized GitLab upgrades with validated upgrade paths, VM and application health checks, service verification, and post-upgrade migration validation.',
    ],
    tags: ['SDLC', 'Qdrant', 'Ansible', 'Linux', 'Teamcenter', 'IBM DOORS', 'REST APIs', 'systemd', 'Docker', 'GitLab', 'Python', 'Go', 'CI/CD'],
    links: [{ label: 'Company website', url: 'https://www.northropgrumman.com' }],
  },
  {
    id: 'range', title: 'Range Automation Systems', subtitle: 'Full-Stack Engineer I',
    category: 'Cloud & full-stack', date: 'Jan 2024 to Feb 2026', location: 'Scottsdale, AZ', image: range,
    summary: 'Cloud applications and automation for golf systems.',
    description: 'I led full-stack development for automated golf systems, building a Blazor app for global equipment tracking and remote control. I architected AWS REST and WebSocket APIs using Lambda, DynamoDB, Cognito, and CloudWatch, alongside SaaS services in C#, Java, and VB.NET. My machine learning work includes a TensorFlow/Keras sequence-to-sequence model for error-log analysis and an OCR application for golf-ball sorting that increased throughput fivefold.',
    tags: ['Blazor', 'Python', 'TensorFlow', 'OCR', 'AWS Lambda', 'DynamoDB', 'Cognito', 'CloudWatch', 'WebSockets', 'C#', 'Java', 'VB.NET'],
    links: [{ label: 'Company website', url: 'https://web.rangesystems.com' }],
    gallery: [rangeDashboard, rangeBays, rangeLogin],
  },
  {
    id: 'circle', title: 'Circle.ooo', subtitle: 'Software Engineer',
    category: 'Mobile development', date: 'May 2023 to Dec 2023', location: 'Tempe, AZ', image: circle,
    summary: 'Mobile development for contact and profile sharing.',
    description: 'I led development of a key section of the Circle cross-platform mobile app. I built a phone-to-phone distance detection algorithm, streamlined profile sharing, and created sharing menus in Flutter and Dart for wireless data exchange. The work brought together NFC, Bluetooth Low Energy, accelerometer data, Android Nearby Connections, and iOS Multipeer Connectivity.',
    tags: ['Flutter', 'Dart', 'NFC', 'Bluetooth Low Energy', 'Android', 'iOS', 'Git'],
    links: [{ label: 'Company website', url: 'https://www.circle.ooo' }],
    gallery: [circleDashboard, circleUi, circleVouch],
  },
  {
    id: 'infosys', title: 'Infosys', subtitle: 'Software Engineer',
    category: 'Workflow automation', date: 'May 2023 to Aug 2023', location: 'Phoenix, AZ', image: infosys,
    summary: 'Python automation for employee onboarding.',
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
    description: 'I built a produce recognition application around a custom-trained model that identifies roughly 30 produce types. I assembled and labeled the training images, trained the classifier, and integrated live camera inference. The application is designed to recognize what a user is holding across different angles, backgrounds, and lighting conditions.',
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
