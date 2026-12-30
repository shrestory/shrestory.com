/** What the whole site knows about itself. */
export const SITE = {
  url: 'https://shrestory.com',
  name: 'Shrestory',
  description:
    'Shrestory keeps the whole story of a home in one place: house plans, the people who build them, and every day of construction.',
  /** When there is an address, the contact page also offers to write an email. */
  email: '',
};

/** The company behind the website, as the end of every page shows it. */
export const COMPANY = {
  name: 'Geeth Limited Liability Co.',
  street: '1431 Mohican Trl',
  city: 'Waukesha, WI 53189, USA',
  phone: '+1 (269) 217-7377',
  legal:
    'Geeth LLC. All rights reserved. All product names and trademarks belong to their owners. GEETH is not affiliated with these companies, and they do not endorse this website.',
};

/** The pages in the menu. Their names are in shared/messages.ts. */
export const MENU = [
  { key: 'plans', path: '/plans' },
  { key: 'homeowners', path: '/homeowners' },
  { key: 'contractors', path: '/contractors' },
  { key: 'roadmap', path: '/roadmap' },
  { key: 'about', path: '/about' },
];
