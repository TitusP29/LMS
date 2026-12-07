/**
 * UI constants for the Intergrid IT LMS frontend.
 * Static presentation assets — not connected to backend seed data.
 */

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    kicker: 'Enterprise Engineering Curriculum',
    headline: 'A feeling of possibilities in modern systems mastery.',
    subheadline:
      'Structured engineering tracks in cloud infrastructure, distributed architecture, and enterprise security — built for working practitioners.',
    image: '/src/assets/images/hero_engineering_studio_1794948454992.jpg',
    imageAlt: 'Software architects reviewing distributed system diagrams in a glass studio',
    metricLabel: 'Cohort Completion',
    metricValue: '91.4%',
  },
  {
    id: 'slide-2',
    kicker: 'Deep-Focus Study Workspace',
    headline: 'Precision tooling for deliberate technical practice.',
    subheadline:
      'Sequential chapter pacing, synchronized private study notes, and rigorous knowledge checks that convert study hours into verified capability.',
    image: '/src/assets/images/hero_focused_coding_1794948454938.jpg',
    imageAlt: 'Systems engineer analyzing topology and terminal logs at dual monitors',
    metricLabel: 'Verified Credentials',
    metricValue: '4,280+',
  },
  {
    id: 'slide-3',
    kicker: 'Production Cloud Architecture',
    headline: 'Bridge foundational theory and resilient infrastructure.',
    subheadline:
      'Authoritative reference labs, architectural decision records, and verifiable Certificates of Attendance recognized across engineering teams.',
    image: '/src/assets/images/hero_cloud_architecture_1794948455288.jpg',
    imageAlt: 'Modern enterprise cloud operations and brushed aluminum server infrastructure center',
    metricLabel: 'Core Modules',
    metricValue: '24 Tracks',
  },
];

export const DEFAULT_AVATAR_URL =
  '/src/assets/images/avatar_learner_portrait_1794948455258.jpg';

export const MODULE_THUMBNAILS: Record<string, string> = {
  'Cloud & DevOps': '/src/assets/images/hero_cloud_architecture_1794948455288.jpg',
  'Systems Engineering': '/src/assets/images/hero_focused_coding_1794948454938.jpg',
  Cybersecurity: '/src/assets/images/hero_engineering_studio_1794948454992.jpg',
  'Data Architecture': '/src/assets/images/hero_cloud_architecture_1794948455288.jpg',
};
