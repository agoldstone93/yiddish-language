import type { Person, VerbForm } from '@/types/verb';

export function stripTrailingZikh(form: VerbForm): VerbForm {
  return {
    yiddish: form.yiddish.replace(/\s?זיך$/, ''),
    transliteration: form.transliteration.replace(/\s?zikh$/, ''),
  };
}

export function buildCompoundForms(
  auxiliary: Record<Person, VerbForm>,
  complement: VerbForm,
  reflexive: boolean
): Record<Person, VerbForm> {
  const yiddishZikh = reflexive ? ' זיך' : '';
  const transliterationZikh = reflexive ? ' zikh' : '';
  const stripped = reflexive ? stripTrailingZikh(complement) : complement;

  const result = {} as Record<Person, VerbForm>;
  (Object.keys(auxiliary) as Person[]).forEach((person) => {
    result[person] = {
      yiddish: `${auxiliary[person].yiddish}${yiddishZikh} ${stripped.yiddish}`,
      transliteration: `${auxiliary[person].transliteration}${transliterationZikh} ${stripped.transliteration}`,
    };
  });

  return result;
}
