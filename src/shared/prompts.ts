export type Prompt = {
  id: string;
  /** The full prompt, shown in the claim sheet and used for accessibility labels. */
  full: string;
};

/**
 * The 25 prompts for Leia's Birthday Bingo.
 * Each card randomly picks 9 different prompts from this list.
 * To adapt the game for someone else, replace "Leia" throughout this list
 * and update src/config.ts.
 */
export const PROMPTS: Prompt[] = [
  { id: 'full-name', full: 'Knows Leia’s full name.' },
  { id: 'five-plus-years', full: 'Has known Leia for more than 5 years.' },
  { id: 'photo-with-leia', full: 'Has a photo with Leia.' },
  { id: 'overseas-trip', full: 'Has travelled overseas with Leia.' },
  { id: 'shared-meal', full: 'Has eaten a meal with Leia.' },
  { id: 'favourite-food', full: 'Knows Leia’s favourite food.' },
  { id: 'favourite-colour', full: 'Knows Leia’s favourite colour.' },
  { id: 'pet-peeve', full: 'Knows Leia’s biggest pet peeve.' },
  { id: 'advice-from-leia', full: 'Has received advice from Leia.' },
  { id: 'funny-story', full: 'Has a funny embarrassing story about Leia.' },
  { id: 'birthday-together', full: 'Has celebrated a birthday with Leia before.' },
  { id: 'group-chat', full: 'Has been in the same group chat as Leia.' },
  { id: 'seen-cry', full: 'Has seen Leia cry.' },
  { id: 'seen-angry', full: 'Has seen Leia get angry.' },
  { id: 'nickname', full: 'Has a nickname for Leia.' },
  { id: 'biggest-fear', full: 'Knows Leia’s biggest fear.' },
  { id: 'spontaneous-adventure', full: 'Has gone on a spontaneous adventure with Leia.' },
  { id: 'scolded-by-leia', full: 'Has been scolded by Leia.' },
  { id: 'dream-holiday', full: 'Knows Leia’s dream holiday destination.' },
  { id: 'inside-joke', full: 'Has a shared inside joke with Leia.' },
  { id: 'witnessed-embarrassing', full: 'Has witnessed Leia do something embarrassing.' },
  { id: 'childhood-dream', full: 'Knows what Leia wanted to be when she was younger.' },
  { id: 'gift-from-leia', full: 'Has received a gift from Leia.' },
  { id: 'knows-best', full: 'Thinks they know Leia better than most people here.' },
  { id: 'memorable-moment', full: 'Can share a memorable moment they had with Leia.' },
];

export const PROMPT_IDS: string[] = PROMPTS.map((prompt) => prompt.id);

export const PROMPT_MAP: Record<string, Prompt> = Object.fromEntries(
  PROMPTS.map((prompt) => [prompt.id, prompt]),
);
