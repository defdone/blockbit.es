// All page copy that changes over time lives here. `sample: true` shows a "sample content" note on the page:
// replace the items with real ones, then remove the flag.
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

export const telegram = 'https://t.me/theblockbites';

export const social = {
  linkedin: 'https://www.linkedin.com/company/blockbites/',
  x: 'https://x.com/theblockbites',
  telegram,
};

export const services = [
  { title: 'Blockchain', img: service1, text: 'Secure, transparent and scalable blockchain solutions: smart contracts, decentralized apps and whole ecosystems.' },
  { title: 'Gaming', img: service4, text: 'Web3 games with blockchain mechanics built in, so players can own, trade and earn from in-game assets.' },
  { title: 'AI agents', img: service2, text: 'AI systems that automate processes, analyze data and talk to your users, making workflows faster and safer.' },
  { title: 'Social media', img: service3, text: 'Data-driven strategy, content and community management that grows visibility, engagement and Web3 adoption.' },
];

export const projects = [
  {
    id: 'unicorn', name: 'The Unicorn Jump', kind: 'Mobile game', tags: ['Gaming', 'Design', 'Coding'],
    text: 'A fast-paced mobile platformer: guide a unicorn across floating platforms, dodge obstacles, collect treasures and customize its look.',
    url: 'https://unicornjump.com/', label: 'unicornjump.com',
    shots: [
      { img: unicorn1, alt: 'The Unicorn Jump game screens' },
      { img: unicorn2, alt: 'The Unicorn Jump gameplay' },
      { img: unicorn3, alt: 'The Unicorn Jump unicorn customization' },
      { img: unicorn4, alt: 'The Unicorn Jump store screens' },
    ],
  },
  {
    id: 'swiss', name: 'SwissStake', kind: 'Staking service', tags: ['Blockchain', 'Design', 'Coding'],
    text: 'A Swiss validator service for the Casper Network: secure, private and reliable staking infrastructure.',
    url: 'https://swissstake.net/', label: 'swissstake.net',
    shots: [
      { img: swiss1, alt: 'SwissStake mobile site, hero and features' },
      { img: swiss2, alt: 'SwissStake mobile site sections' },
    ],
  },
  {
    id: 'casper', name: 'Casper Ecosystem', kind: 'Ecosystem explorer', tags: ['Blockchain', 'Design', 'Coding'],
    text: 'An explorer that maps blockchain projects, teams and repositories, bringing transparency and on-chain insight to the whole ecosystem.',
    url: 'https://www.casper.network/casper-ecosystem', label: 'casper.network',
    shots: [
      { img: casper1, alt: 'Casper Ecosystem price and market cap widgets' },
      { img: casper2, alt: 'Casper Ecosystem project directory' },
    ],
  },
];

export const process = {
  sample: true,
  steps: [
    { title: 'Intro call', text: 'A 30-minute call about your idea, audience and deadline. No preparation needed.' },
    { title: 'Scope and quote', text: 'We write down what we will build, how long it takes and what it costs.' },
    { title: 'Design and build', text: 'We work in two-week sprints and show you a working demo after each one.' },
    { title: 'Launch and grow', text: 'We deploy, monitor the first weeks and help you grow the community around it.' },
  ],
};

export const team = {
  sample: true,
  people: [
    { name: 'Name Surname', role: 'Founder, blockchain lead', img: service1 },
    { name: 'Name Surname', role: 'Game designer', img: service4 },
    { name: 'Name Surname', role: 'AI engineer', img: service2 },
    { name: 'Name Surname', role: 'Community manager', img: service3 },
  ],
};

export const faq = {
  sample: true,
  items: [
    { q: 'How much does a project cost?', a: 'It depends on the scope. After the intro call we send a fixed quote, so you know the cost before any work starts.' },
    { q: 'How long does it take?', a: 'A smart contract or landing page takes a few weeks. A full game or platform takes a few months. The quote includes a timeline.' },
    { q: 'Which blockchains do you work with?', a: 'Casper, Polygon, NEAR and EVM-compatible chains. Ask us about others.' },
    { q: 'Do you audit smart contracts?', a: 'We test every contract we write and can coordinate an external audit before launch.' },
    { q: 'Can you take over an existing project?', a: 'Yes. We start with a review of the code and product, then propose next steps.' },
    { q: 'Do you accept crypto payments?', a: 'Yes, we accept stablecoins as well as bank transfers.' },
  ],
};
