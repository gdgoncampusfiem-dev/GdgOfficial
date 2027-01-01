export type GoogleColor = 'blue' | 'red' | 'yellow' | 'green';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  domain?: string;
  imageUrl: string;
  instagramUrl?: string;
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
  },
];

export const organizers: TeamMember[] = [
  {
    id: 'org-0',
    name: 'RISHITA KUNDU',
    role: 'Organizer',
    imageUrl: '/images/organizers/RishitaKundu.webp',
    instagramUrl: 'https://www.instagram.com/rix_04turtle',
    linkedinUrl: 'https://www.linkedin.com/in/rishita-kundu/',
    githubUrl: 'https://github.com/rix-04turtle',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'red',
  },
  {
    id: 'org-1',
    name: 'ROHAN CHAKRABORTY',
    role: 'Organizer',
    imageUrl: '/images/organizers/RohanChakraborty.webp',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'yellow',
  },
  {
    id: 'org-2',
    name: 'SHUVRONIL MALLICK',
    role: 'Organizer',
    imageUrl: '/images/organizers/ShuvronilMallick.webp',
    instagramUrl: 'https://www.instagram.com/_phaka.frame_',
    linkedinUrl: 'https://www.linkedin.com/in/shuvronil-mallick-136390349',
    githubUrl: 'https://github.com/yours-shuvro',
    intro: 'Leading by example and driving the GDG FIEM community forward through collaborative efforts.',
    accentColor: 'green',
  },
];

interface DomainMemberInput {
  name: string;
  imageUrl: string;
  instagramUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
}

const makeDomainTeam = (
  prefix: string,
  role: string,
  colorOffset: number,
  members: DomainMemberInput[]
): TeamMember[] =>
  members.map((member, i) => ({
    id: `${prefix}-${i}`,
    name: member.name,
    role,
    imageUrl: member.imageUrl,
    instagramUrl: member.instagramUrl,
    linkedinUrl: member.linkedinUrl,
    githubUrl: member.githubUrl,
    intro: 'Passionate about building cool things, exploring new tech stacks, and helping others learn.',
    accentColor: getRandomColor(i + colorOffset),
  }));

export const techTeam: TeamMember[] = makeDomainTeam('tech', 'Tech', 0, [
  {
    name: 'ANANYA GHOSH',
    imageUrl: '/images/core-team/AnanyaGhosh.webp',
    instagramUrl: 'https://www.instagram.com/fierce.yogini',
    githubUrl: 'https://github.com/ananya21-ghosh',
    linkedinUrl: 'https://www.linkedin.com/in/ananya-ghosh-172673379',
  },
  {
    name: 'TINA SAHA',
    imageUrl: '/images/core-team/TinaSaha.webp',
    instagramUrl: 'https://www.instagram.com/saha_teena',
    githubUrl: 'https://github.com/humangds-hash',
    linkedinUrl: 'https://www.linkedin.com/in/tina-saha-380b27343/',
  },
  {
    name: 'DEBOLINA SAHA',
    imageUrl: '/images/core-team/DebolinaSaha.webp',
    instagramUrl: 'https://www.instagram.com/miss__sunshine_06',
    githubUrl: 'https://github.com/sahalina1106-crypto',
    linkedinUrl: 'https://www.linkedin.com/in/debolina-saha-a002b43b3',
  },
  {
    name: 'SREJONI SAHA',
    imageUrl: '/images/core-team/SrejoniSaha.webp',
    instagramUrl: 'https://www.instagram.com/srxjxni/',
    githubUrl: 'https://github.com/YukiCodesUwU',
    linkedinUrl: 'https://www.linkedin.com/in/srejoni-saha-1757aa389/',
  },
  {
    name: 'SARTHAK KARMAKAR',
    imageUrl: '/images/core-team/SarthakKarmakar.webp',
    instagramUrl: 'https://www.instagram.com/star_rocks_2.0',
    githubUrl: 'https://github.com/sarthakofficial25-alt',
    linkedinUrl: 'https://www.linkedin.com/in/sarthak-karmakar-737540383',
  },
  {
    name: 'ANKAN PATRA',
    imageUrl: '/images/core-team/AnkanPatraV5.webp',
    instagramUrl: 'https://www.instagram.com/ankan__patra_2006',
    githubUrl: 'https://github.com/Ankan21ap',
    linkedinUrl: 'https://www.linkedin.com/in/ankan-patra-839068327/',
  },
  {
    name: 'KUNTAL BALL',
    imageUrl: '/images/core-team/KuntalBall.webp',
  },
  {
    name: 'SHLOK BASAK',
    imageUrl: '/images/core-team/ShlokBasak.webp',
  },
  {
    name: 'DYUTIRANJAN PATRA',
    imageUrl: '/images/core-team/DYT.webp',
    instagramUrl: 'https://www.instagram.com/me_DYT',
    githubUrl: 'https://github.com/DYT-git',
    linkedinUrl: 'https://www.linkedin.com/in/dyt-4aa220383',
  },
]);

export const graphicsTeam: TeamMember[] = makeDomainTeam('graphics', 'Graphics', 1, [
  {
    name: 'SRIJA ROY',
    imageUrl: '/images/core-team/SrijaRoy.webp',
    instagramUrl: 'https://www.instagram.com/_sriijjaa_',
    githubUrl: 'https://github.com/srija-roy12',
    linkedinUrl: 'https://www.linkedin.com/in/srija-roy-081663454',
  },
  {
    name: 'KINJAL SARKAR',
    imageUrl: '/images/core-team/KinjalSarkar.webp',
    instagramUrl: 'https://www.instagram.com/kinsscrap',
    linkedinUrl: 'https://www.linkedin.com/in/kinjal-sarkar-906681388',
  },
  {
    name: 'SUMANA MONDAL',
    imageUrl: '/images/core-team/SumanaMondal.webp',
    instagramUrl: 'https://www.instagram.com/salvation_512',
    githubUrl: 'https://github.com/TheOmniscientFool',
    linkedinUrl: 'https://www.linkedin.com/in/sumana-mondal-8872483b2/',
  },
  {
    name: 'ADITYA SARKAR',
    imageUrl: '/images/core-team/AdityaSarkar.webp',
  },
  {
    name: 'MRITTIKA SARKAR',
    imageUrl: '/images/core-team/MrittikaSarkar.webp',
    githubUrl: 'https://github.com/msarkar1927moon-svg',
    linkedinUrl: 'https://www.linkedin.com/in/mrittika-sarkar-1b424a386',
  },
  {
    name: 'ANAMITRA CHOWDHURY',
    imageUrl: '/images/core-team/AnamitraChowdhury.webp',
    instagramUrl: 'https://www.instagram.com/abysmal._.chaos/',
    githubUrl: 'https://github.com/Access-to-Anamitra',
  },
]);

export const prOutreachTeam: TeamMember[] = makeDomainTeam('pr', 'PR & Outreach', 3, [
  {
    name: 'JITESH PRASAD',
    imageUrl: '/images/core-team/JiteshPrasad.webp',
    instagramUrl: 'https://www.instagram.com/rajagupta7041',
    githubUrl: 'https://github.com/Jiteshprasad778',
    linkedinUrl: 'https://www.linkedin.com/in/jitesh-prasad-691398324',
  },
  {
    name: 'SOMDEEPA SARKAR',
    imageUrl: '/images/core-team/SomdeepaSarkar.webp',
    instagramUrl: 'https://www.instagram.com/priyotoma_koto_trauma_',
    githubUrl: 'https://github.com/sarkarsomdeepa-oss',
    linkedinUrl: 'https://www.linkedin.com/in/somdeepa-sarkar-122758386',
  },
  {
    name: 'USHRITA PANDIT',
    imageUrl: '/images/core-team/UshritaPandit.webp',
    instagramUrl: 'https://www.instagram.com/ushrita__',
    githubUrl: 'https://github.com/ushritapandit',
    linkedinUrl: 'https://www.linkedin.com/in/ushrita-pandit-0315933a1',
  },
]);

export const eventManagementTeam: TeamMember[] = makeDomainTeam('event', 'Event Management', 2, [
  {
    name: 'SUSHMITA JHA',
    imageUrl: '/images/core-team/SushmitaJha.webp',
    instagramUrl: 'https://www.instagram.com/susmita_jha07',
    githubUrl: 'https://github.com/commitbysusmita',
    linkedinUrl: 'https://www.linkedin.com/in/susmita-jha-b2b432385',
  },
  {
    name: 'RISHIT SARKAR',
    imageUrl: '/images/core-team/RishitSarkar.webp',
    instagramUrl: 'https://www.instagram.com/hacker_of_heaven/',
    githubUrl: 'https://github.com/hacker-of-heaven007',
    linkedinUrl: 'https://www.linkedin.com/in/risit-sarkar-95445b379',
  },
  {
    name: 'AKASH ROY CHOWDHURY',
    imageUrl: '/images/core-team/AkashRoyChowdhury.webp',
    instagramUrl: 'https://www.instagram.com/_akashology_',
    githubUrl: 'https://github.com/Akash8-Git',
    linkedinUrl: 'https://www.linkedin.com/in/akash-roy-chowdhury-81955234a',
  },
  {
    name: 'DHIRAJ SINGH',
    imageUrl: '/images/core-team/DhirajSingh.webp',
    githubUrl: 'https://github.com/vagabondcodes',
    linkedinUrl: 'https://www.linkedin.com/in/dhiraj-singh-a143b3385/',
  },
  {
    name: 'ANAMITRA MAJUMDER',
    imageUrl: '/images/core-team/AnamitraMajumder.webp',
    instagramUrl: 'https://www.instagram.com/anamitra.majumder',
    githubUrl: 'https://github.com/Lord-Rishav',
    linkedinUrl: 'https://www.linkedin.com/in/anamitra-majumder-750012396',
  },
  {
    name: 'SUBHAYAN GAYEN',
    imageUrl: '/images/core-team/SubhayanGayen.webp',
  },
  {
    name: 'DEBATMA GANGULY',
    imageUrl: '/images/core-team/DebatmaGanguly.webp',
    instagramUrl: 'https://www.instagram.com/__debatma',
  },
]);

export const coreTeam: TeamMember[] = [
  ...techTeam,
  ...graphicsTeam,
  ...prOutreachTeam,
  ...eventManagementTeam,
];
