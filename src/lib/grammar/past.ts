import { Verb, Person, VerbForm } from '@/types/verb';
import { auxiliaries } from './auxiliaries';
import { buildCompoundForms } from './reflexive';

export function getPastForms(
  verb: Verb
): Record<Person, VerbForm> | null {
  if (!verb.conjugation) return null;
  const pp = verb.conjugation.past_participle;
  if (!pp) return null;

  return buildCompoundForms(auxiliaries[verb.auxiliary], pp, verb.reflexive);
}
