import type { IconType } from "react-icons";
import { FaAngular, FaBootstrap, FaCss3, FaDatabase, FaFigma, FaHtml5, FaJs, FaPython, FaReact, FaSass, FaUnity, FaWordpress } from "react-icons/fa";
import { FiCamera, FiCode, FiEdit3, FiFeather, FiFileText, FiGrid, FiHeadphones, FiLayers, FiLock, FiSearch, FiZap } from "react-icons/fi";
import { RiNextjsFill, RiTailwindCssFill } from "react-icons/ri";
import { AiOutlineDotNet } from "react-icons/ai";
import {
  SiAdobeillustrator, SiAdobeindesign, SiAdobepremierepro, SiAxios, SiCaddy, SiCplusplus, SiDocker,
  SiExpo, SiFastapi, SiFfmpeg, SiFirebase, SiFormik, SiGooglegemini, SiLangchain, SiNestjs,
  SiPostgresql, SiPydantic, SiReactquery, SiRedux, SiTypescript, SiVercel,
} from "react-icons/si";

export const titleList = [
  "SOFTWARE DEVELOPER",
  "REACT NATIVE DEVELOPER",
  "WEB DEVELOPER",
  "UI/UX DESIGNER",
  "ILLUSTRATOR",
  "FIELD RESEARCHER",
];

function group(name: string, entries: [string, IconType][]) {
  return {
    name,
    items: entries.map(([label, Icon]) => ({
      id: label, label, icon: <Icon className="text-4xl sm:text-6xl" aria-hidden />,
    })),
  };
}

export const skillGroups = [
  group("React & Next.js", [
    ["React", FaReact], ["Next.js", RiNextjsFill], ["TypeScript", SiTypescript], ["JavaScript", FaJs],
    ["Tailwind CSS", RiTailwindCssFill], ["Zustand", FiLayers], ["Formik", SiFormik], ["Axios", SiAxios],
  ]),
  group("React Native & Expo", [
    ["React Native", FaReact], ["Expo", SiExpo], ["TanStack Query", SiReactquery], ["Redux Toolkit", SiRedux],
    ["RTK Query", SiRedux], ["AsyncStorage", FaDatabase], ["SecureStore", FiLock], ["Expo Audio", FiHeadphones],
  ]),
  group("Angular & .NET", [
    ["Angular", FaAngular], ["Bootstrap", FaBootstrap], ["Sass", FaSass],
    ["C#", FiCode], [".NET", AiOutlineDotNet], ["ASP.NET Core", AiOutlineDotNet], ["SignalR", FiZap],
    ["REST APIs", FiCode], ["PostgreSQL", SiPostgresql],
  ]),
  group("NestJS & TypeScript", [
    ["NestJS", SiNestjs], ["TypeScript", SiTypescript], ["REST APIs", FiCode],
  ]),
  group("WordPress & web publishing", [
    ["WordPress CMS", FaWordpress], ["HTML", FaHtml5], ["CSS", FaCss3],
  ]),
  group("Python & AI", [
    ["Python", FaPython], ["FastAPI", SiFastapi], ["Pydantic", SiPydantic], ["LangChain", SiLangchain], ["RAG", FiSearch],
    ["Gemini API", SiGooglegemini], ["OCR", FiFileText], ["AI-assisted workflows", FiLayers],
  ]),
  group("Data & search", [
    ["PostgreSQL", SiPostgresql], ["PostGIS", FaDatabase], ["pgvector", FaDatabase], ["Qdrant", FaDatabase],
    ["BM25", FiSearch], ["BGE embeddings", FiSearch], ["Firebase", SiFirebase], ["Oracle", FaDatabase],
    ["SQL Server Management Studio", FaDatabase],
  ]),
  group("Deployment & media", [
    ["Docker", SiDocker], ["Docker Compose", SiDocker], ["Vercel", SiVercel], ["Caddy", SiCaddy],
    ["FFmpeg", SiFfmpeg], ["FFprobe", FiSearch], ["tus", FiFileText], ["NAS", FaDatabase],
  ]),
  group("Games & interactive systems", [
    ["Unity", FaUnity], ["C#", FiCode], ["C++", SiCplusplus],
  ]),
  group("Design & illustration", [
    ["Figma", FaFigma], ["Adobe Illustrator", SiAdobeillustrator], ["Adobe InDesign", SiAdobeindesign],
    ["Premiere Pro", SiAdobepremierepro], ["UI/UX design", FiGrid], ["Brand design", FiEdit3],
    ["Editorial layout", FiFileText], ["Proofreading", FiEdit3], ["Narrative illustration", FiFeather],
  ]),
  group("Research & documentation", [
    ["Field interviews", FiEdit3], ["Usability studies", FiSearch], ["Field documentation", FiFileText],
    ["Photography", FiCamera],
  ]),
];

export const skills = Array.from(new Map(skillGroups.flatMap(group => group.items).map(item => [item.id, item])).values());

export type Project = {
  id: number;
  title: string;
  tech: string;
  description: string;
  field?: "Design" | "Research";
  live?: string;
  liveLabel?: string;
  repo?: string;
  video?: string;
  appstore?: string;
};

export const projects: Project[] = [
  {
    id: 9,
    title: "Elakar Technician (Local Orchestra)",
    tech: "React Native, Expo, TanStack Query, ASP.NET Core 10, PostgreSQL, PostGIS, pgvector, Python, FastAPI, Gemini API, Docker, Caddy, Vercel",
    description: `I co-developed a Bangla-first app that helps households find and call verified electricians and appliance technicians. PostGIS ranks nearby technicians within a 500-metre radius. The app supports both Bangla and English.

I built the REST APIs in layers, with session authentication, profiles, image uploads and badges verified by administrators.

For the training tools, I combined OCR and PDF processing with retrieval-augmented generation (RAG). The system uses FastAPI, Gemini and pgvector to turn bilingual learning materials into quizzes and evaluate answers.`,
    live: "https://elakar-technician.vercel.app/",
  },
  {
    id: 10,
    title: "AI Business Development Copilot",
    tech: "React, Next.js, Python, FastAPI, Pydantic, PostgreSQL, LangChain, Qdrant, BGE embeddings, BM25, Docker, Docker Compose, Vercel",
    description: `I built a prospect research and CRM platform that ranks sales leads against four evidence-based criteria. Teams can review the evidence behind each ranking, draft personalized outreach and approve messages before sending.

The retrieval pipeline combines semantic search with BM25 keyword matching. It achieved 94.44% retrieval recall on a synthetic benchmark.

The REST APIs support pipeline management, follow-up scheduling and audit trails. I validated the workflows with 185 automated tests.`,
    live: "https://ai-business-development-copilot.vercel.app/",
  },
  {
    id: 11,
    title: "Ogopogo Studios Platform (In progress)",
    tech: "Next.js, React, TypeScript, Tailwind CSS, Zustand, ASP.NET Core, PostgreSQL, SignalR, FFmpeg, FFprobe, tus, Docker, NAS",
    description: `I survey animators and directors about how they edit and review episodes. Their feedback guides three connected tools that share sign-in, role-based permissions and real-time updates.

Workspace manages staffing, schedules, performance, approvals, task boards and Gantt charts. Moodboard links tasks to visual plans with sticky notes and connectors. SceneFlow lets editors work in a browser, leave frame-specific feedback and track revisions.

I’m building resumable uploads, authenticated video seeking and background media processing. The Docker deployment runs on network-attached storage and keeps the API and database on a private network.`,
    live: "https://khp-demo.vercel.app/",
    liveLabel: "Open demo",
  },
  {
    id: 12,
    title: "Shoronkholar Golpo (Oxfam)",
    field: "Design",
    tech: "Local Orchestra · Field interviews, art direction, narrative illustration",
    description: "I interviewed residents in Sharankhola about Cyclone Sidr and its aftermath. I helped direct the comic and illustrated pages that weave their accounts together with folklore from the Sundarbans.",
    live: "https://www.behance.net/gallery/253468331/Shoronkholar-Golpo-Comic-Illustration",
    liveLabel: "View illustrations",
  },
  {
    id: 13,
    title: "Born in a Camp (2025 Venice Architecture Biennale)",
    field: "Research",
    tech: "Local Orchestra · Field research, spatial prototyping, exhibition installation",
    description: "I visited a Rohingya refugee camp to collect letters from residents, including children. Working with architect Rizvi Hassan, I explored ways to use movement in the installation, planned how to present the letters, coordinated stationery and helped assemble the exhibition.",
    live: "https://www.labiennale.org/en/architecture/2025/collective/born-camp",
    liveLabel: "View exhibition",
  },
  {
    id: 14,
    title: "Child Sight Foundation (CSF Global)",
    tech: "Local Orchestra · Program documentation, web development · August 2026 – Present",
    description: "I documented activities during a visit to the CSF Centre and reviewed program reports. I’m using that material to update the foundation’s website so visitors can understand its work, see the impact of its partnerships and find ways to donate.",
    live: "https://csf-global.vercel.app/",
  },
  {
    id: 15,
    title: "Specialized ENT and Vertigo Centre",
    field: "Design",
    tech: "Brand identity, bilingual print design, portrait photography · April 2026",
    description: "I designed the centre’s logo and clinical stationery in Bangla and English, with a focus on clear communication with patients. I also photographed the team on site, taking individual portraits and group photographs.",
    live: "https://www.behance.net/gallery/250503449/Graphic-Branding-of-Specialized-ENT-and-Vertigo-Centre",
    liveLabel: "View identity",
  },
  {
    id: 16,
    title: "Beyond Buttons (Undergraduate thesis)",
    field: "Research",
    tech: "American International University-Bangladesh · Usability research, observation, questionnaires",
    description: "My team studied how people use a swipe-based interface for a television remote. We observed participants using the controls and collected questionnaire responses. We used that feedback to refine the volume and power controls.",
  },
  {
    id: 17,
    title: "Where There Is No Therapist (GLM CPR)",
    field: "Design",
    tech: "Local Orchestra · Manuscript editing and proofreading",
    description: "I reorganized sections, edited the text and proofread the final manuscript of a disability care guide for families, caregivers and community health workers.",
  },
  {
    id: 18,
    title: "Keep Clean Posters",
    field: "Design",
    tech: "Local Orchestra · Civic illustration, Bangla public information",
    description: "I illustrated Bangla posters about littering and the loss of children’s playgrounds.",
    live: "https://www.behance.net/gallery/218724023/Keep-Clean-Posters",
    liveLabel: "View posters",
  },
  {
    id: 19,
    title: "Ek Bag Cox’s Bazar",
    field: "Design",
    tech: "Local Orchestra · Hand-drawn 2D animation",
    description: "I illustrated flipbooks released by Ek Bag Cox’s Bazar, a brand and merchandise project inspired by the coastal city.",
    live: "https://www.behance.net/gallery/218723457/Coxs-Bazar-Animation",
    liveLabel: "View animation",
  },
  {
    id: 8,
    title: "Abdullah and Associates Law Firm Website (Freelance)",
    tech: "Wordpress, html, css",
    description: `Redesigned and Developed a modern and responsive website for a law firm using Wordpress, HTML, and CSS. The website features a clean and professional design, easy navigation, and is optimized for both desktop and mobile devices. It includes sections for practice areas, attorney profiles, client testimonials, and a contact form to enhance user engagement and provide essential information about the firm's services.`,
    live: "https://abdullahandassociates.com/",
  },
  {
    id: 7,
    title: "Dreams Compass (Sparktech Agency)",
    tech: "Expo React Native, TailwindCSS, Redux Toolkit",
    description: `Refactored the Mobile Frontend and Integrated RESTful APIs of an existing project designed to support
personal development and continuous learning for an overseas client with Authentication, Stripe payment for
subscription, Viewing and Creating tasks. Used RTK-Query for API communication State and Data Management using Redux-Toolkit, Async Storage and Expo Secure-Storage.
Chatbot API Integrated, Audio recorder and player created for voice notes using Expo-Audio`,
    appstore: "https://apps.apple.com/us/app/dreams-compass/id6755804710",
  },
  {
    id: 6,
    title: "Ultim8Sports (Sparktech Agency)",
    tech: "Expo React Native, TailwindCSS",
    description: `Developed the Mobile Frontend and Integrating RESTful APIs of a Card Collectors application for an overseas client which provides showcasing cards, presents price charts from Ebay, scanning and adding new cards to the collection. Used TWRNC for styling with tailwindCSS.`,
    video:
      "https://docs.google.com/videos/d/1wO4UzPoBKbmcypXUXtmSy8_Ag4Eau4sUvvY4xQsYeNE/edit?usp=drive_link",
  },
  {
    id: 5,
    title: "Soulflag Dating App (Sparktech Agency)",
    tech: "Expo React Native, TailwindCSS",
    description: `Developed the Mobile Frontend of a Tinder-like application for an overseas client which provides dating services with On-boarding, Authentication, Profile Creation, Swipe, Match, Chatting features and find people by Events. Used TWRNC for styling with tailwindCSS.`,
    video:
      "https://drive.google.com/file/d/1ZgSVixPls6Ragd7TVNMfd2AoQFp707U4/view",
  },
  {
    id: 4,
    title: "AirShip Send (Sparktech Agency)",
    tech: "Expo React Native, TailwindCSS, Redux Toolkit",
    description: `Developed the Mobile Frontend a Pathao-like application for an overseas client which provides multiple
services- Food Delivery, Shopping, Errands, Pickup and Delivery, Ride sharing with On-boarding, Auth, Cart and 
Order Management. Used TWRNC for styling with tailwindCSS. State and Data Management using Redux-Toolkit and Async Storage. Used community UI libraries such as Reanimated Carousel, Slider, Picker-Select, OTP-Entry`,
    video:
      "https://drive.google.com/file/d/1QzkalAiSI3j8JxxFa19w2cb-0cx4qALw/view",
  },
  {
    id: 3,
    title: "ManageResto (Threesquare)",
    tech: "Angular, Bootstrap, SASS, .Net Core, Postgres",
    description: `A Multi tenant POS application where you can register orders, customize, put on hold, make payment. A terminal Dashboard to have a clear picture on on-going orders and an overall summary. An admin section to make changes in the menu items, categories, variations etc.`,
  },
  {
    id: 2,
    title: "Property Buy Sell Web App (Personal)",
    tech: "NextJS, TailwindCSS",
    description: `A Front-End practice of Web application using NextJS where properties are listed, can be viewed, filtered, get started with email, showcase users, clients and reviews using beautiful caroussel. Login and Signup pages were implemented with form validation using Formik. The application has been styled using TailwindCSS with a modern look and have been made responsive for Mobile devices as well. The application is hosted on Vercel.`,
    repo: "https://github.com/RafidRisun/Property-buy-website",
    live: "https://property-buy-website.vercel.app/main/buy",
  },
  {
    id: 1,
    title: "Doctor Appointment Management System",
    tech: "Nextjs, Tailwind CSS, Axios",
    description: `An advanced, full-stack web application for managing doctor appointments, built with Next.js, TypeScript, Tailwind CSS, and Axios. This system provides seamless experiences for both patients and doctors, including authentication, dashboards, appointment booking, notifications, and more.`,
    repo: "https://github.com/RafidRisun/Doctor-Appointment-Management-System-HISHABEE",
    live: "https://doctor-appointment-management-syste-virid.vercel.app/",
  },
];

export { experiences } from "./experience";
