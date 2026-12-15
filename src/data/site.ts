// All page copy that changes over time lives here. `team.sample: true` shows a "sample content" note on the page:
// replace the people with real ones, then remove the flag.
import service1 from '../assets/service-1.svg';
import service2 from '../assets/service-2.svg';
import service3 from '../assets/service-3.svg';
import service4 from '../assets/service-4.svg';
import unicorn1 from '../assets/projects/unicorn-1.png';
import unicorn2 from '../assets/projects/unicorn-2.png';
import unicorn3 from '../assets/projects/unicorn-3.png';
import unicorn4 from '../assets/projects/unicorn-4.png';
import swiss1 from '../assets/projects/swiss-1.png';
import swiss2 from '../assets/projects/swiss-2.png';
import casper1 from '../assets/projects/casper-1.png';
import casper2 from '../assets/projects/casper-2.png';

export const site = {
  name: 'Blockbit.es',
  title: 'Blockbit | Onchain & AI builders',
  description:
    'Web3 & AI product studio. We build blockchain apps, smart contracts, Web3 games and AI agents for crypto projects, and grow their communities.',
};

export const email = 'hello@blockbit.es';

// Named on the page (FAQ), in llms.txt and in the structured data.
export const chains = ['Casper', 'Polygon', 'NEAR', 'Sui'];
export const chainList = `${chains.join(', ')} and EVM-compatible chains`;

// The page's sections, for the header menu and the footer.
export const sections = [
  { href: '#services', label: 'Services' },
  { href: '#projects', label: 'Projects' },
  { href: '#process', label: 'How we work' },
  { href: '#team', label: 'Team' },
  { href: '#faq', label: 'FAQ' },
];

export const social = {
  linkedin: 'https://www.linkedin.com/company/blockbites/',
  x: 'https://x.com/thedefdone',
};

export const services = [
  {
    title: 'Blockchain',
    img: service1,
    text: 'Secure, transparent and scalable blockchain solutions: smart contracts, decentralized apps and whole ecosystems.',
  },
  {
    title: 'Gaming',
    img: service4,
    text: 'Web3 games with blockchain mechanics built in, so players can own, trade and earn from in-game assets.',
  },
  {
    title: 'AI agents',
    img: service2,
    text: 'AI systems that automate processes, analyze data and talk to your users, making workflows faster and safer.',
  },
  {
    title: 'Social media',
    img: service3,
    text: 'Data-driven strategy, content and community management that grows visibility, engagement and Web3 adoption.',
  },
];

export const projects = [
  {
    id: 'unicorn',
    name: 'The Unicorn Jump',
    kind: 'Mobile game',
    tags: ['Gaming', 'Design', 'Coding'],
    text: 'A fast-paced mobile platformer: guide a unicorn across floating platforms, dodge obstacles, collect treasures and customize its look.',
    url: 'https://unicornjump.com/',
    label: 'unicornjump.com',
    shots: [
      { img: unicorn1, alt: 'The Unicorn Jump game screens' },
      { img: unicorn2, alt: 'The Unicorn Jump gameplay' },
      { img: unicorn3, alt: 'The Unicorn Jump unicorn customization' },
      { img: unicorn4, alt: 'The Unicorn Jump store screens' },
    ],
  },
  {
    id: 'swiss',
    name: 'SwissStake',
    kind: 'Staking service',
    tags: ['Blockchain', 'Design', 'Coding'],
    text: 'A Swiss validator service for the Casper Network: secure, private and reliable staking infrastructure.',
    url: 'https://swissstake.net/',
    label: 'swissstake.net',
    shots: [
      { img: swiss1, alt: 'SwissStake mobile site, hero and features' },
      { img: swiss2, alt: 'SwissStake mobile site sections' },
    ],
  },
  {
    id: 'casper',
    name: 'Casper Ecosystem',
    kind: 'Ecosystem explorer',
    tags: ['Blockchain', 'Design', 'Coding'],
    text: 'An explorer that maps blockchain projects, teams and repositories, bringing transparency and on-chain insight to the whole ecosystem.',
    url: 'https://www.casper.network/casper-ecosystem',
    label: 'casper.network',
    shots: [
      { img: casper1, alt: 'Casper Ecosystem price and market cap widgets' },
      { img: casper2, alt: 'Casper Ecosystem project directory' },
    ],
  },
];

// `time` is a typical length for one product; the quote gives the real timeline.
export const steps = [
  {
    title: 'Intro call',
    time: '45 minutes',
    text: 'We talk about your idea, users and deadline, and tell you honestly whether we are the right team for it.',
  },
  {
    title: 'Discovery',
    time: '1–2 weeks',
    text: 'Workshops with your team about goals, users, chains and integrations. We review any existing code or designs and list the risks.',
  },
  {
    title: 'Scope, quote and contract',
    time: 'About 1 week',
    text: 'A written scope with milestones, a timeline and a fixed price for each milestone. We sign a contract before any work starts.',
  },
  {
    title: 'Design',
    time: '2–4 weeks',
    text: 'User flows first, then screens and a clickable prototype. You review every round and we refine it until it works for your users.',
  },
  {
    title: 'Build in sprints',
    time: 'Two-week sprints',
    text: 'A working demo after every sprint and a short weekly call. Priorities can change between sprints, and you always see where things stand.',
  },
  {
    title: 'Testing and launch',
    time: '1–3 weeks',
    text: 'Testnet, QA on real devices and a security review of the smart contracts, with an external audit if you need one. Then mainnet.',
  },
  {
    title: 'Support and growth',
    time: 'Ongoing',
    text: 'We watch the first weeks closely, fix what comes up, and can keep maintaining the product and growing its community.',
  },
];

export const team = {
  sample: true,
  people: [
    { name: 'Name Surname', role: 'Founder, blockchain lead', img: service1 },
    { name: 'Name Surname', role: 'Project engineer', img: service2 },
    { name: 'Name Surname', role: 'Community manager', img: service3 },
  ],
};

export const faq = [
  {
    q: 'How much does a project cost?',
    a: 'It depends on the scope. After discovery you get a fixed price for each milestone, so you know the cost before the build starts.',
  },
  {
    q: 'How long does it take?',
    a: 'A smart contract or landing page takes a few weeks. A full game or platform takes a few months. The quote includes a timeline.',
  },
  { q: 'Which blockchains do you work with?', a: `${chainList}. Ask us about others.` },
  {
    q: 'Do you audit smart contracts?',
    a: 'We test every contract we write and can coordinate an external audit before launch.',
  },
  {
    q: 'Can you take over an existing project?',
    a: 'Yes. We start with a review of the code and product, then propose next steps.',
  },
  {
    q: 'Do you accept crypto payments?',
    a: 'Yes. Every project runs on a signed contract with invoices for each milestone, and you can pay them in stablecoins or by regular bank transfer.',
  },
];
