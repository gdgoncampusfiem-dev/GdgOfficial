export type GoogleColor = 'blue' | 'red' | 'yellow' | 'green';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  domain?: string;
  imageUrl: string;
  linkedinUrl?: string;
  githubUrl?: string;
  intro?: string;
  accentColor: GoogleColor;
}

const colors: GoogleColor[] = ['blue', 'red', 'yellow', 'green'];

const getRandomColor = (index: number) => colors[index % colors.length];

export const teacherMentor: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Sahitya Mondal',
    role: 'Faculty Coordinator',
    imageUrl: '/images/faculty/SahityaMondal.webp',
    intro: 'Guiding the community with experience and vision, enabling students to explore beyond the curriculum.',
    accentColor: 'blue',
  }
];

export const organizers: TeamMember[] = [
  {
    id: 'org-0',
    name: 'RISHITA KUNDU',
    role: 'Organizer',
    imageUrl: '/images/organizers/RishitaKundu.webp',
    linkedinUrl: '#',
    githubUrl: '#',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'red',
  },
  {
    id: 'org-1',
    name: 'ROHAN CHAKRABORTY',
    role: 'Organizer',
    imageUrl: '/images/organizers/RohanChakraborty.webp',
    linkedinUrl: '#',
    githubUrl: '#',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'yellow',
  },
  {
    id: 'org-2',
    name: 'SHUVRONIL MALLICK',
    role: 'Organizer',
    imageUrl: '/images/organizers/ShuvronilMallick.webp',
    linkedinUrl: '#',
    githubUrl: '#',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'green',
  },
];

const makeDomainTeam = (
  prefix: string,
  role: string,
  colorOffset: number,
  members: { name: string; imageUrl: string }[]
): TeamMember[] =>
  members.map((member, i) => ({
    id: `${prefix}-${i}`,
    name: member.name,
    role,
    imageUrl: member.imageUrl,
    linkedinUrl: '#',
    githubUrl: '#',
    intro: 'Passionate about building cool things, exploring new tech stacks, and helping others learn.',
    accentColor: getRandomColor(i + colorOffset),
  }));

export const techTeam: TeamMember[] = makeDomainTeam('tech', 'Tech', 0, [
  { name: 'ANKAN PATRA', imageUrl: '/images/core-team/AnkanPatra.webp' },
  { name: 'ANANYA GHOSH', imageUrl: '/images/core-team/AnanyaGhosh.webp' },
  { name: 'DEBOLINA SAHA', imageUrl: '/images/core-team/DebolinaSaha.webp' },
  { name: 'DYT', imageUrl: '/images/core-team/DYT.webp' },
  { name: 'KUNTAL BALL', imageUrl: '/images/core-team/KuntalBall.webp' },
  { name: 'SARTHAK KARMAKAR', imageUrl: '/images/core-team/SarthakKarmakar.webp' },
  { name: 'SHLOK BASAK', imageUrl: '/images/core-team/ShlokBasak.webp' },
  { name: 'SREJONI SAHA', imageUrl: '/images/core-team/SrejoniSaha.webp' },
  { name: 'TINA SAHA', imageUrl: '/images/core-team/TinaSaha.webp' },
]);

export const graphicsTeam: TeamMember[] = makeDomainTeam('graphics', 'Graphics', 1, [
  { name: 'ADITYA SARKAR', imageUrl: '/images/core-team/AdityaSarkar.webp' },
  { name: 'ANAMITRA CHOWDHURY', imageUrl: '/images/core-team/AnamitraChowdhury.webp' },
  { name: 'KINJAL SARKAR', imageUrl: '/images/core-team/KinjalSarkar.webp' },
  { name: 'MRITTIKA SARKAR', imageUrl: '/images/core-team/MrittikaSarkar.webp' },
  { name: 'SRIJA ROY', imageUrl: '/images/core-team/SrijaRoy.webp' },
  { name: 'SUMANA MONDAL', imageUrl: '/images/core-team/SumanaMondal.webp' },
]);

export const prOutreachTeam: TeamMember[] = makeDomainTeam('pr', 'PR & Outreach', 3, [
  { name: 'JITESH PRASAD', imageUrl: '/images/core-team/JiteshPrasad.webp' },
  { name: 'SOMDEEPA SARKAR', imageUrl: '/images/core-team/SomdeepaSarkar.webp' },
  { name: 'USHRITA PANDIT', imageUrl: '/images/core-team/UshritaPandit.webp' },
]);

export const eventManagementTeam: TeamMember[] = makeDomainTeam('event', 'Event Management', 2, [
  { name: 'AKASH ROY CHOWDHURY', imageUrl: '/images/core-team/AkashRoyChowdhury.webp' },
  { name: 'ANAMITRA MAJUMDER', imageUrl: '/images/core-team/AnamitraMajumder.webp' },
  { name: 'DEBATMA GANGULY', imageUrl: '/images/core-team/DebatmaGanguly.webp' },
  { name: 'DHIRAJ SINGH', imageUrl: '/images/core-team/DhirajSingh.webp' },
  { name: 'RISHIT SARKAR', imageUrl: '/images/core-team/RishitSarkar.webp' },
  { name: 'SUBHAYAN GAYEN', imageUrl: '/images/core-team/SubhayanGayen.webp' },
  { name: 'SUSHMITA JHA', imageUrl: '/images/core-team/SushmitaJha.webp' },
]);

export const coreTeam: TeamMember[] = [
  ...techTeam,
  ...graphicsTeam,
  ...prOutreachTeam,
  ...eventManagementTeam,
];
