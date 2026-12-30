import type { Shape } from '../film/shapes.ts';

/** The chapters of the film on the home page. Each one has a shape and a field of color (see styles.scss). */
export type Chapter = {
  id: string;
  name: string;
  stage: string;
  title: string;
  text: string;
  link?: { name: string; path: string };
  shape: Shape;
  field: 'leaf' | 'mist' | 'sun' | 'deep';
  lit?: true;
};

export const CHAPTERS: Chapter[] = [
  { id: 'find', name: 'House plans', stage: 'Stage 1', title: 'Find the home you’ve been imagining', text: 'Browse by style, size and bedrooms. Open a plan and walk through it room by room, before anyone picks up a shovel.', link: { name: 'Explore house plans', path: '/plans' }, shape: 'plan', field: 'mist' },
  { id: 'people', name: 'Contractors', stage: 'Stage 1', title: 'Great homes start with the right people', text: 'See who builds in your area, look at the homes they finished, and ask for a quotation with your plan attached.', link: { name: 'For homeowners', path: '/homeowners' }, shape: 'crew', field: 'sun' },
  { id: 'project', name: 'One project', stage: 'Stage 2', title: 'One home. One project. Everything connected.', text: 'Drawings, photos, messages and tasks belong to the same project, so nobody has to ask which version is the right one.', shape: 'frame', field: 'deep' },
  { id: 'photos', name: 'Site photos', stage: 'Stage 2', title: 'Every important moment, captured', text: 'Each photo carries its date, its room and its stage. Years later, you can still see what is behind every wall.', shape: 'camera', field: 'leaf' },
  { id: 'talk', name: 'Conversation', stage: 'Stage 3', title: 'Everyone connected. Every decision documented.', text: 'A question sits next to the photo it is about. When the answer is yes, it becomes a task with a name on it.', shape: 'talk', field: 'mist' },
  { id: 'progress', name: 'Progress', stage: 'Stage 3', title: 'Watch your home take shape', text: 'Follow the build stage by stage, from the foundation to the last coat of paint, wherever you are.', link: { name: 'See a sample build', path: '/homeowners' }, shape: 'rising', field: 'sun' },
  { id: 'handover', name: 'Handover', stage: 'Stage 4', title: 'Every finished home tells your next success story', text: 'Homeowners get the keys and the whole record of their house. Contractors get a portfolio made of real work.', link: { name: 'For contractors', path: '/contractors' }, shape: 'home', field: 'deep', lit: true },
];
