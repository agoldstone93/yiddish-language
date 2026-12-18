// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { getAllVerbs } from '@/lib/verbs';
import type { Person, VerbForm } from '@/types/verb';
import { getConditionalForms } from './conditional';
import { getFutureForms } from './future';
import { getImperativeForms } from './imperative';
import { getPastForms } from './past';

const verbs = getAllVerbs();
const persons = ['ikh', 'du', 'er_zi_es', 'mir', 'ir', 'zey'] as const satisfies readonly Person[];

const tenses = {
	past: getPastForms,
	future: getFutureForms,
	conditional: getConditionalForms,
	imperative: getImperativeForms,
} as const;

const countWord = (text: string, word: string) =>
	text.split(/\s+/).filter((token) => token === word).length;

const allForms = (forms: Partial<Record<Person, VerbForm>> | null) =>
	Object.values(forms ?? {});

describe('grammar engine over all verbs', () => {
	it.each(Object.entries(tenses))('%s forms are complete and well-formed for every verb', (name, fn) => {
		const bad: string[] = [];
		for (const verb of verbs) {
			const forms = fn(verb);
			const imperative = verb.conjugation.imperative;
			const imperativePersons = imperative ? Object.keys(imperative) : ['du', 'ir'];
			const expectedPersons = name === 'imperative' ? imperativePersons : persons;
			expect.soft(forms && Object.keys(forms).sort(), verb.id).toEqual([...expectedPersons].sort());

			for (const form of allForms(forms)) {
				const text = `${form.yiddish}|${form.transliteration}`;
				if (
					/undefined|null|\s{2}/.test(text) ||
					[form.yiddish, form.transliteration].some((value) => !value || value !== value.trim())
				) {
					bad.push(`${verb.id}: ${text}`);
				}
			}
		}
		expect(bad).toEqual([]);
	});

	it('past tense uses the verb auxiliary and never drops the participle', () => {
		const bad: string[] = [];
		for (const verb of verbs) {
			const past = getPastForms(verb);
			const participle = verb.conjugation.past_participle;
			if (!past || !participle) {
				bad.push(`${verb.id}: missing past forms or past participle`);
				continue;
			}

			const auxiliary = verb.auxiliary === 'zayn' ? 'bin' : 'hob';
			if (!past.ikh?.transliteration.startsWith(`${auxiliary} `)) {
				bad.push(`${verb.id} (ikh): expected auxiliary ${auxiliary}`);
			}

			const yiddish = verb.reflexive ? participle.yiddish.replace(/ זיך$/, '') : participle.yiddish;
			const transliteration = verb.reflexive
				? participle.transliteration.replace(/ zikh$/, '')
				: participle.transliteration;
			for (const person of persons) {
				const form = past[person];
				if (!form?.yiddish.endsWith(` ${yiddish}`) || !form.transliteration.endsWith(` ${transliteration}`)) {
					bad.push(`${verb.id} (${person}): expected past participle ${yiddish} | ${transliteration}`);
				}
			}
		}
		expect(bad).toEqual([]);
	});

	it('reflexive verbs contain zikh / זיך exactly once per form, others never', () => {
		const bad: string[] = [];
		for (const verb of verbs) {
			for (const [name, fn] of Object.entries(tenses)) {
				if (name === 'imperative') continue;
				for (const form of allForms(fn(verb))) {
					const expected = verb.reflexive ? 1 : 0;
					if (
						countWord(form.transliteration, 'zikh') !== expected ||
						countWord(form.yiddish, 'זיך') !== expected
					) {
						bad.push(`${verb.id} (${name}): ${form.yiddish} | ${form.transliteration}`);
					}
				}
			}
		}
		expect(bad).toEqual([]);
	});
});
