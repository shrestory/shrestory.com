import type { Messages } from '@geeth.io/internationalization';

/**
 * The texts that every page shares. The first language is the fallback.
 * Add a language as an object with the same keys.
 */
export const messages: Record<string, Messages> = {
  en: {
    skip: 'Skip to the text',
    menu: {
      label: 'Pages',
      open: 'Menu',
      plans: 'House plans',
      homeowners: 'Homeowners',
      contractors: 'Contractors',
      roadmap: 'Roadmap',
      about: 'About',
      contact: 'Contact',
      privacy: 'Privacy and terms',
      questions: 'Questions',
      home: 'Shrestory, home page',
    },
    footer: {
      line: 'House plans, contractors and construction progress, connected in one place.',
      discover: 'Discover',
      company: 'Company',
    },
  },
};
