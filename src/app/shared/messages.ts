import type { Messages } from '@geeth.io/internationalization';

/**
 * The texts of each language. The first language is the fallback.
 * Add a language as an object with the same keys.
 */
export const messages: Record<string, Messages> = {
  en: {
    home: {
      title: 'shrestory.com',
      description: 'Welcome to shrestory.com.',
    },
  },
};
