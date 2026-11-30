import portrait from './assets/zack-profile.webp';
import northrop from './assets/ng-card.webp';
import range from './assets/ras-card.webp';
import circle from './assets/circle-card.webp';
import infosys from './assets/infosys-card.webp';
import produce from './assets/produce-card.webp';
import awayplan from './assets/pto-card.webp';
import workwins from './assets/workwins-card.webp';
import rangeBays from './assets/ras-bays.webp';
import rangeDashboard from './assets/ras-dashboard.webp';
import rangeLogin from './assets/ras-login.webp';
import circleDashboard from './assets/circle-dash.webp';
import circleUi from './assets/circle-ui.webp';
import circleVouch from './assets/circle-vouch.webp';
import resume from '../../wwwroot/resume.pdf?url';

export { portrait, resume };
export const email = 'zacklacanna23@gmail.com';
export const github = 'https://github.com/zacklacanna';
export const linkedin = 'https://www.linkedin.com/in/zacklacanna';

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
};

export const experiences: Entry[] = [
  {
    id: 'northrop', title: 'Northrop Grumman', subtitle: 'Software Engineer II',
    category: 'Software & automation', date: 'Feb 2026 – Present', location: 'Chandler, AZ', image: northrop,
    summary: 'Dependable software. Better developer tools.',
    description: 'I work on dependable software, automation, and developer tooling at Northrop Grumman, with a focus on Go and Python. My technical toolkit includes PyTorch, Qdrant, Klocwork, and GitLab pipelines.',
    tags: ['Go', 'Python', 'PyTorch', 'Qdrant', 'Klocwork', 'GitLab Pipelines', 'CI/CD'],
    links: [{ label: 'Company website', url: 'https://www.northropgrumman.com' }],
  },
  {
    id: 'range', title: 'Range Automation Systems', subtitle: 'Full-Stack Engineer',
    category: 'Cloud & full-stack', date: 'Jan 2024 – Present', location: 'Scottsdale, AZ', image: range,
    summary: 'Connecting real equipment to real-time software.',
    description: 'I’ve led full-stack development for automated golf systems, building a Blazor app for global equipment tracking and remote control. I architected AWS REST and WebSocket APIs using Lambda, DynamoDB, Cognito, and CloudWatch, alongside SaaS services in C#, Java, and VB.NET. My machine learning work includes a TensorFlow/Keras sequence-to-sequence model for error-log analysis and an OCR application for golf-ball sorting that increased throughput fivefold.',
    tags: ['Blazor', 'Python', 'TensorFlow', 'OCR', 'AWS Lambda', 'DynamoDB', 'Cognito', 'CloudWatch', 'WebSockets', 'C#', 'Java', 'VB.NET'],
    links: [{ label: 'Company website', url: 'https://web.rangesystems.com' }],
    gallery: [rangeDashboard, rangeBays, rangeLogin],
  },
  {
    id: 'circle', title: 'Circle.ooo', subtitle: 'Software Engineer',
    category: 'Mobile development', date: 'May 2023 – Dec 2023', location: 'Tempe, AZ', image: circle,
    summary: 'Making it easier to connect, share, and exchange.',
    description: 'I led development of a key section of the Circle cross-platform mobile app. I built a phone-to-phone distance detection algorithm, streamlined profile sharing, and created sharing menus in Flutter and Dart for wireless data exchange. The work brought together NFC, Bluetooth Low Energy, accelerometer data, Android Nearby Connections, and iOS Multipeer Connectivity.',
    tags: ['Flutter', 'Dart', 'NFC', 'Bluetooth Low Energy', 'Android', 'iOS', 'Git'],
    links: [{ label: 'Company website', url: 'https://www.circle.ooo' }],
    gallery: [circleDashboard, circleUi, circleVouch],
  },
  {
    id: 'infosys', title: 'Infosys', subtitle: 'Software Engineer',
    category: 'Workflow automation', date: 'May 2023 – Aug 2023', location: 'Phoenix, AZ', image: infosys,
    summary: 'Turning manual workflows into practical tools.',
    description: 'I designed a Python application to automate employee onboarding, using Pandas and Polars for data handling, Beautiful Soup and Selectolax for web parsing, and MAPI for email integration. I built a Tkinter interface with argparse support and packaged it for macOS, Windows, and Linux with PyInstaller and py2app.',
    tags: ['Python', 'Pandas', 'Polars', 'Beautiful Soup', 'Selectolax', 'MAPI', 'Tkinter', 'PyInstaller', 'py2app'],
    links: [{ label: 'Company website', url: 'https://www.infosys.com' }],
  },
];

export const projects: Entry[] = [
  {
    id: 'produce', title: 'Produce Identifier', subtitle: 'A little less guessing. A little more machine learning.',
    category: 'Machine learning', date: 'Personal project', location: 'Computer vision', image: produce,
    summary: 'From a live camera feed to a produce prediction, powered by a custom-trained image model.',
    description: 'I built a produce recognition application around a custom-trained model that identifies roughly 30 produce types. I assembled and labeled the training images, trained the classifier, and integrated live camera inference. The application is designed to recognize what a user is holding across different angles, backgrounds, and lighting conditions.',
    tags: ['Python', 'Machine Learning', 'Computer Vision', 'Image Classification', 'Live Inference'], links: [],
  },
  {
    id: 'awayplan', title: 'AwayPlan', subtitle: 'More time planning trips. Less time in spreadsheets.',
    category: 'Developer tools', date: 'Personal project', location: 'Terminal application', image: awayplan,
    summary: 'An interactive Go terminal app for forecasting PTO balances and planning the next trip.',
    description: 'AwayPlan helps users forecast future PTO balances, manage holidays and trips, and check whether planned travel fits projected accrual. I built the interactive terminal experience in Go with Bubble Tea, using YAML to store configuration and trip data. The app handles PTO calculations over time so planning time off doesn’t require a spreadsheet.',
    tags: ['Go', 'Bubble Tea', 'Terminal UI', 'YAML', 'CLI Design'],
    links: [{ label: 'View on GitHub', url: 'https://github.com/zacklacanna/AwayPlan' }],
  },
  {
    id: 'workwins', title: 'WorkWins', subtitle: 'Remember the work that made a difference.',
    category: 'Mobile apps', date: 'Personal project', location: 'Native iPhone app', image: workwins,
    summary: 'A private, offline-first iPhone app for capturing accomplishments and turning them into review drafts.',
    description: 'I built WorkWins in Swift and SwiftUI to make it easier to remember and communicate meaningful work. Users capture daily accomplishments, organize them by work context, and track developing initiatives through Momentum notes that can become completed wins. The app builds review drafts for monthly, fiscal-quarter, fiscal-year, year-to-date, or custom date ranges, with Markdown export. SwiftData keeps records on the device using a versioned schema with explicit data migration. JSON backup and restore, recoverable deletion, local reminders, and an app lock help keep the journal useful over time. WorkWins works offline without an account, analytics, cloud sync, or external AI.',
    tags: ['Swift', 'SwiftUI', 'SwiftData', 'iOS', 'Local-first storage', 'Data migration', 'JSON backup'],
    links: [],
  },
];
