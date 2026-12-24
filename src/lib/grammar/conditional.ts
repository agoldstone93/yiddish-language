import { Verb, Person, VerbForm } from '@/types/verb';
import { buildCompoundForms } from './reflexive';

export const voltPresent: Record<Person, VerbForm> = {
  ikh: { yiddish: 'וואָלט', transliteration: 'volt' },
  du: { yiddish: 'וואָלטסט', transliteration: 'voltst' },
  er_zi_es: { yiddish: 'וואָלט', transliteration: 'volt' },
  mir: { yiddish: 'וואָלטן', transliteration: 'voltn' },
  ir: { yiddish: 'וואָלט', transliteration: 'volt' },
  zey: { yiddish: 'וואָלטן', transliteration: 'voltn' },
};

export function getConditionalForms(
  verb: Verb
): Record<Person, VerbForm> | null {
  if (!verb.conjugation) return null;
  const pp = verb.conjugation.past_participle;
  if (!pp) return null;

  return buildCompoundForms(voltPresent, pp, verb.reflexive);
}
