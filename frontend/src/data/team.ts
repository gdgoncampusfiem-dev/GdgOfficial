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
    name: '[Faculty Name]',
    role: 'Faculty Coordinator',
    imageUrl: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=500&q=80',
    linkedinUrl: '#',
    intro: 'Guiding the community with experience and vision, enabling students to explore beyond the curriculum.',
    accentColor: 'blue',
  }
];

export const organizers: TeamMember[] = [
  {
    id: 'org-0',
    name: 'RISHITA KUNDU',
    role: 'Organizer',
    imageUrl: '/images/organizers/RishitaKundu.png',
    linkedinUrl: '#',
    githubUrl: '#',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'red',
  },
  {
    id: 'org-1',
    name: 'ROHAN CHAKRABORTY',
    role: 'Organizer',
    imageUrl: '/images/organizers/RohanChakraborty.png',
    linkedinUrl: '#',
    githubUrl: '#',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'yellow',
  },
  {
    id: 'org-2',
    name: 'SHUVRONIL MALLICK',
    role: 'Organizer',
    imageUrl: '/images/organizers/ShuvronilMallick.png',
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
  { name: 'ANANYA GHOSH', imageUrl: '/images/core-team/AnanyaGhosh.png' },
  { name: 'ANKAN PATRA', imageUrl: '/images/core-team/AnkanPatra.png' },
  { name: 'DEBOLINA SAHA', imageUrl: '/images/core-team/DebolinaSaha.png' },
  { name: 'DYT', imageUrl: '/images/core-team/DYT.png' },
  { name: 'KUNTAL BALL', imageUrl: '/images/core-team/KuntalBall.png' },
  { name: 'SARTHAK KARMAKAR', imageUrl: '/images/core-team/SarthakKarmakar.png' },
  { name: 'SHLOK BASAK', imageUrl: '/images/core-team/ShlokBasak.png' },
  { name: 'SREJONI SAHA', imageUrl: '/images/core-team/SrejoniSaha.png' },
  { name: 'TINA SAHA', imageUrl: '/images/core-team/TinaSaha.png' },
]);

export const graphicsTeam: TeamMember[] = makeDomainTeam('graphics', 'Graphics', 1, [
  { name: 'ADITYA SARKAR', imageUrl: '/images/core-team/AdityaSarkar.png' },
  { name: 'ANAMITRA CHOWDHURY', imageUrl: '/images/core-team/AnamitraChowdhury.png' },
  { name: 'KINJAL SARKAR', imageUrl: '/images/core-team/KinjalSarkar.png' },
  { name: 'MRITTIKA SARKAR', imageUrl: '/images/core-team/MrittikaSarkar.png' },
  { name: 'SRIJA ROY', imageUrl: '/images/core-team/SrijaRoy.png' },
  { name: 'SUMANA MONDAL', imageUrl: '/images/core-team/SumanaMondal.png' },
]);

export const prOutreachTeam: TeamMember[] = makeDomainTeam('pr', 'PR & Outreach', 3, [
  { name: 'JITESH PRASAD', imageUrl: '/images/core-team/JiteshPrasad.png' },
  { name: 'SOMDEEPA SARKAR', imageUrl: '/images/core-team/SomdeepaSarkar.png' },
  { name: 'USHRITA PANDIT', imageUrl: '/images/core-team/UshritaPandit.png' },
]);

export const eventManagementTeam: TeamMember[] = makeDomainTeam('event', 'Event Management', 2, [
  { name: 'AKASH ROY CHOWDHURY', imageUrl: '/images/core-team/AkashRoyChowdhury.png' },
  { name: 'ANAMITRA MAJUMDER', imageUrl: '/images/core-team/AnamitraMajumder.png' },
  { name: 'DEBATMA GANGULY', imageUrl: '/images/core-team/DebatmaGanguly.png' },
  { name: 'DHIRAJ SINGH', imageUrl: '/images/core-team/DhirajSingh.png' },
  { name: 'RISHIT SARKAR', imageUrl: '/images/core-team/RishitSarkar.png' },
  { name: 'SUBHAYAN GAYEN', imageUrl: '/images/core-team/SubhayanGayen.png' },
  { name: 'SUSHMITA JHA', imageUrl: '/images/core-team/SushmitaJha.png' },
]);

export const coreTeam: TeamMember[] = [
  ...techTeam,
  ...graphicsTeam,
  ...prOutreachTeam,
  ...eventManagementTeam,
];
