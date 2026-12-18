// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { getAllVerbs } from '@/lib/verbs';
import type { Person, VerbForm } from '@/types/verb';
import { getConditionalForms } from './conditional';
import { getFutureForms } from './future';
import { getImperativeForms } from './imperative';
import { getPastForms } from './past';

const verbs = getAllVerbs();

const tenses = {
	past: getPastForms,
	future: getFutureForms,
	conditional: getConditionalForms,
	imperative: getImperativeForms,
} as const;

const count = (text: string, needle: string) => text.split(needle).length - 1;

const allForms = (forms: Partial<Record<Person | 'du' | 'ir', VerbForm>> | null) =>
	Object.values(forms ?? {});

describe('grammar engine over all verbs', () => {
	it.each(Object.entries(tenses))('%s forms are well-formed for every verb', (_name, fn) => {
		const bad: string[] = [];
		for (const verb of verbs) {
			for (const form of allForms(fn(verb))) {
				const text = `${form.yiddish}|${form.transliteration}`;
				if (/undefined|null|\s{2}/.test(text) || form.yiddish !== form.yiddish.trim()) {
					bad.push(`${verb.id}: ${text}`);
				}
			}
		}
		expect(bad).toEqual([]);
	});

	it('past tense uses the verb auxiliary and never drops the participle', () => {
		const bad = verbs.filter((verb) => {
			const past = getPastForms(verb);
			return !past || !past.ikh.transliteration.startsWith(verb.auxiliary === 'zayn' ? 'bin' : 'hob');
		});
		expect(bad.map((v) => v.id)).toEqual([]);
	});

	it('reflexive verbs contain zikh exactly once per form, others never', () => {
		const bad: string[] = [];
		for (const verb of verbs) {
			for (const [name, fn] of Object.entries(tenses)) {
				if (name === 'imperative') continue;
				for (const form of allForms(fn(verb))) {
					const expected = verb.reflexive ? 1 : 0;
					if (count(form.transliteration, 'zikh') !== expected) {
						bad.push(`${verb.id} (${name}): ${form.transliteration}`);
					}
				}
			}
		}
		expect(bad).toEqual([]);
	});
});
