import type { TimelineItem } from "@/components/work-timeline";

export const siteConfig = {
  name: "Anastasios Theodosiou",
  role: "Senior Frontend Engineer",
  url: "https://anastasios.theodosiou.me",
  description:
    "Anastasios Theodosiou is a Senior Frontend Engineer in Thessaloniki, Greece, specializing in Angular and building full-stack products with TypeScript, Node.js and NestJS.",
  author: "Anastasios Theodosiou",
  email: "anastasios.theodosiou@gmail.com",
  links: {
    whatsapp: "https://wa.me/306978687577",
    github: "https://github.com/atheodosiou",
    linkedin: "https://www.linkedin.com/in/anastasios-theodosiou",
    arhsHellas: "https://www.arhs-group.com/entities/developments-hellas",
    devto: "https://dev.to/atheodosiou",
    personalSite: "https://anastasios.theodosiou.me",
    resume: "/Anastasios_Theodosiou_Senior_Frontend_Engineer_CV.pdf",
    buymeacoffee: "https://buymeacoffee.com/atheodosiou",
  },
  placeOfBirth:
    "https://www.google.com/maps/place/%CE%91%CE%BB%CE%B5%CE%BE%CE%B1%CE%BD%CE%B4%CF%81%CE%BF%CF%8D%CF%80%CE%BF%CE%BB%CE%B7+681+00/@40.8429547,25.8404621,12.75z/data=!4m5!3m4!1s0x14b21c9f5c02c8d5:0xbab0f92b441e41e3!8m2!3d40.8457193!4d25.873962",
  placeOfWork:
    "https://www.google.com/maps/place/%CE%98%CE%B5%CF%83%CF%83%CE%B1%CE%BB%CE%BF%CE%BD%CE%AF%CE%BA%CE%B7/@40.6169853,22.9703081,12z/data=!4m6!3m5!1s0x14a838f41428e0ed:0x9bae715b8d574a9!8m2!3d40.6400629!4d22.9444191!16zL20vMGIybWM?entry=ttu",
};

export type SiteConfig = typeof siteConfig;

export const workExperienceAndEducationInfo: {
  experience: TimelineItem[];
  education: TimelineItem[];
} = {
  experience: [
    {
      title: "Senior Frontend Engineer · Associate Manager",
      company: "ARHS Group · Full-time · Remote",
      date: "Nov 2026 - Present",
      description: `
      Promoted to Associate Manager on the redesign and rebranding of the corporate e-banking platform of a leading Greek systemic bank, combining hands-on frontend engineering with technical and people leadership.

      - Drive frontend architecture and technical direction in a 7-developer team, one of 7 teams in the bank's digital programme, working alongside the client's technical facilitator.
      - Owner and sole maintainer of the bank's shared Angular component library: 16 components in production with versioned releases, adopted by 2 of 5 Angular teams and rolling out to all.
      - People Lead for 4 engineers: regular 1:1s, goal setting, constructive feedback, career development and promotion recommendations.
      - Lead technical discussions with architects, product owners, backend and UX/UI teams to meet business goals.

      Tech: Angular 20 (v21 in progress), TypeScript, Signals / SignalStore, RxJS, PrimeNG, Tailwind CSS, Jest, Azure DevOps
      `,
    },
    {
      title: "Senior Frontend Engineer",
      company: "ARHS Group · Full-time · Remote",
      date: "Jun 2022 - Nov 2026",
      description: `
      Senior frontend engineer on the new corporate e-banking platform of a leading Greek systemic bank, from the first commit to production.

      - Set up the new client-facing Angular application on v17 and led every upgrade through v20, introducing standalone components, Signals, SignalStore and the new control flow.
      - Delivered the Angular 19 to 20 migration in 3 weeks: upgraded and released the shared component library first, then migrated the large consumer application.
      - Started the bank's shared component library on my own initiative and built it into a production dependency for multiple teams.
      - Defined and enforced coding standards: strict typing, OnPush change detection, signal-based inputs and WCAG 2.1 AA accessibility.
      - Designed reusable table, result-list and pagination components with shared loading, empty and error states.
      - Delivered security-critical banking flows (transfers, re-execution, Verification of Payee, MFA orchestration), applying HTTP interceptors, Content Security Policy and XSS sanitization.
      - Built centralized HTTP error handling that reports errors to Azure Application Insights.
      - Review pull requests daily and have onboarded and mentored 6+ junior and mid-level developers.

      Tech: Angular 17-20, TypeScript, RxJS, SignalStore, PrimeNG, Tailwind CSS, SCSS, Jest, Azure DevOps, Git
      `,
    },
    {
      title: "Senior Frontend Developer",
      company: "Netcompany-Intrasoft · Full-time · Hybrid",
      date: "Jul 2020 - Jun 2022",
      description: `
      Built mission-critical EU customs and risk-management systems used by customs authorities across Europe, handling sensitive customs and financial data under strict security requirements.

      - CRMS2: UI modules for risk centres and border-control operations.
      - ICS2: the EU platform for advance cargo and shipment data analysis.
      - CSMIS: data workflows across customs systems.
      - Built data-heavy dashboards and reusable UI modules, applying OnPush change detection, virtual scrolling and lazy loading to keep large datasets responsive.
      - Wrote unit and end-to-end tests with Jest and Playwright as part of the CI/CD pipeline.
      - Mentored junior developers, ran code reviews and took part in sprint planning and delivery coordination.

      Tech: Angular 11-14, TypeScript, RxJS, Jest, Playwright, CI/CD, Docker
      `,
    },
    {
      title: "Frontend Developer / Frontend Team Lead",
      company: "OR-CO Organization & Computing · Full-time",
      date: "Feb 2018 - Jul 2020",
      description: `
      Led the frontend of the modernisation of healthcare applications for 20 public hospitals in Greece, moving legacy PowerBuilder systems to Angular.

      - Led a team of 3 frontend developers within an 8-person delivery team while staying hands-on.
      - Set up the Angular development environment and tooling from scratch, and evaluated and introduced the UI libraries (Angular Material, PrimeNG, Flex Layout).
      - Designed reusable components shared across multiple healthcare applications.
      - Delivered Progressive Web App (PWA) and WebSocket features for real-time communication.
      - Integrated Angular frontends with Java EE backend services and worked with UI/UX and QA teams.

      Tech: Angular 7+, TypeScript, RxJS, Angular Material, PrimeNG, PWA, WebSockets, Karma, Jasmine, Java EE
      `,
    },
    {
      title: "Frontend Developer (part-time)",
      company: "Freelance · Alexandroupolis, Greece",
      date: "Jun 2016 - Mar 2018",
      description:
        "Delivered web applications for small-business clients with AngularJS / Angular, Node.js, Express and MongoDB, from requirements to delivery.",
    },
  ],
  education: [
    {
      title: "Aristotle University of Thessaloniki · AUTH",
      company: "MSc, Data and Web Science · Grade: 9.3/10",
      description: `
      Master Thesis: Distributed Link Prediction in Large Scale Graphs using Apache Spark 
      The purpose of this master diploma thesis is to create models and experiment with various techniques of machine learning, both supervised and unsupervised, in order to predict links to a network of academic papers using document-based similarity metrics based on the characteristics of the nodes but also other on other structural features, of the network. Experimentation and implementation of the application took place using Apache Spark to manage the large data volume using the Scala programming language. 
      Remarkable master courses could be found below.
      Courses:
      Minning from Massive Datasets (Based on CS246 course of Stanford University)
      Technologies for Big Data Management and Analytics
      Web Mining and Information Retrieval
      Social Network Analysis
      Advanced Topics in Distributed Processing
      Internet of Services and Things (IoT)
      Semantic Web
      Economic and Business Processes in the Web
      `,
      date: "2017 - 2019",
    },
    {
      title:
        "Technological Educational Institute of Thessaly · TEI of Thessaly",
      company: "BSc in Computer Science and Telecommunications · Grade 7.66/10",
      description: `
      Thesis: FuelGR is a map-based application about fuel stations and prices of the Greek market. It receives data from the Fuel Prices Observatory (a Greek State organization where fuel station owners register their prices), and enhances it with geolocation data. The user can filter out the information he receives based on multiple criteria, have direct access to the three cheapest stations, can get driving directions to the selected station, etc. fuelGR can be easily used by non-Greek speakers and will be useful to anyone moving around Greece by car.`,
      date: "2010 - 2014",
    },
  ],
};

export type ExperienceEducation = typeof workExperienceAndEducationInfo;
