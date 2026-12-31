/**
 * All editable site content lives here.
 * Projects are the exception: they live in src/content/projects (one file each).
 */

export const site = {
  name: 'Ravindra Singh Meyda',
  shortName: 'Ravindra S.',
  logo: 'RSM.dev_',
  role: 'WordPress Developer',
  tagline: 'Hack The Future',
  experience: '5+ Years Experience',
  location: 'Indore, India',
  url: 'https://ravindra.seahawkdirect.com',
  description:
    'Ravindra Singh Meyda — WordPress developer specializing in custom themes, plugin engineering, WooCommerce and secure, scalable solutions.',
  hud: { subject: 'ONLINE', status: 'ACTIVE', id: 'RSM-0421' },
  availability: 'Available for freelance • Usually responds within 24h',
} as const;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Skills', href: '/skills' },
  { label: 'Contact', href: '/contact' },
] as const;

/** Colour switcher options. `id` must match a [data-accent] block in src/styles/global.css. */
export const accents = [
  { id: 'green', name: 'Neon Green', swatch: '#9dff4a' },
  { id: 'cyan', name: 'Cyber Cyan', swatch: '#2be4ff' },
  { id: 'pink', name: 'Synth Pink', swatch: '#ff48b0' },
  { id: 'violet', name: 'Electric Violet', swatch: '#b282ff' },
  { id: 'amber', name: 'Amber', swatch: '#ffb829' },
  { id: 'red', name: 'Red Alert', swatch: '#ff5262' },
] as const;
export const defaultAccent = 'green';

export const links = {
  email: 'hello@ravindrasinghmeyda.dev',
  github: 'https://github.com/ravindra107/',
  linkedin: 'https://www.linkedin.com/in/ravindra-singh-meyda/',
} as const;

export const stats = [
  { value: 150, suffix: '+', label: 'Projects Completed', icon: 'briefcase' },
  { value: 5, suffix: '+', label: 'Years Experience', icon: 'clock' },
  { value: 99, suffix: '%', label: 'Client Satisfaction', icon: 'shield' },
] as const;

export const bio =
  'I am a passionate WordPress Developer specializing in custom theme development, plugin engineering, and secure scalable solutions. For over 5 years I’ve been building modern, performance-focused websites and e-commerce platforms, blending clean code with intuitive UI/UX to deliver digital experiences that are reliable, secure, and future-ready.';

export const bioShort =
  'Passionate WordPress Developer specializing in custom themes, plugin development, and secure scalable solutions. I blend modern design with robust code to build digital experiences that perform and hack the future.';

/** Home hero terminal (typed line by line). */
export const heroTerminal = [
  { prompt: '$', text: 'whoami' },
  { prompt: 'ravindra@cyberdev:~$', text: 'php artisan serve --dev' },
  { prompt: '$', text: 'skills --list' },
  { prompt: '>', text: 'WordPress • WooCommerce • PHP • React • REST API • Security', output: true },
] as const;

/** About page bio.md terminal. */
export const bioTerminal = [
  { key: 'passion', value: 'clean code, performance, security' },
  { key: 'focus', value: 'WordPress | WooCommerce | PHP | Laravel | REST API' },
  { key: 'philosophy', value: 'build fast, build secure, hack the future' },
] as const;

export const heroSkills = [
  { name: 'WordPress Development', level: 95 },
  { name: 'PHP / Laravel', level: 88 },
  { name: 'UI/UX & Frontend', level: 82 },
] as const;

export const technicalSkills = [
  { name: 'WordPress', level: 95 },
  { name: 'Elementor', level: 90 },
  { name: 'PHP', level: 85 },
  { name: 'WooCommerce', level: 92 },
  { name: 'JavaScript', level: 78 },
] as const;

export const services = [
  {
    title: 'WordPress Development',
    icon: 'gear',
    description:
      'Custom themes, plugins, WooCommerce stores, and responsive sites built with clean code, SEO-ready and scalable architecture.',
    tags: ['Custom Themes', 'Plugins', 'WooCommerce'],
  },
  {
    title: 'Site Performance & Security',
    icon: 'shield',
    description:
      'Speed optimization, caching, SSL, firewall setup, malware cleanup, and security hardening to keep sites fast and safe.',
    tags: ['Caching', 'SSL', 'Security', 'Monitoring'],
  },
  {
    title: 'SaaS Landing Page / Membership Platform',
    icon: 'layers',
    description:
      'Design & development of SaaS landing pages, user onboarding, membership portals, and integrations with Stripe, REST API, and CRM tools.',
    tags: ['SaaS', 'Membership', 'Stripe', 'REST API'],
  },
] as const;

export const projectTypes = [
  'WordPress Development',
  'WooCommerce Store',
  'Custom Plugin',
  'Performance & Security',
] as const;

export const tickers = {
  about: ['Based in India', 'Available for freelance & collabs', 'Online now'],
  projects: ['30+ clients', '150+ projects launched', 'Open to freelance collabs', 'Code on GitHub'],
  skills: ['Also skilled in: REST API', 'ACF', 'Laravel', 'Git', 'SEO', 'Cloud hosting'],
} as const;
