// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { getAllCategories, getCategory } from './categories';
import { getAllNouns, getNoun } from './nouns';
import { getAllVerbs, getVerb } from './verbs';

const contentDir = path.join(process.cwd(), 'content');
const persons = ['ikh', 'du', 'er_zi_es', 'mir', 'ir', 'zey'] as const;

const mismatchedIds = (dir: string, getEntry: (id: string) => { id: string } | null) =>
	fs
		.readdirSync(path.join(contentDir, dir))
		.filter((f) => f.endsWith('.yml'))
		.flatMap((file) => {
			const stem = path.parse(file).name;
			const id = getEntry(stem)?.id;
			return id === stem ? [] : [{ file, id }];
		});

const verbs = getAllVerbs();
const nouns = getAllNouns();
const categories = getAllCategories();
const verbIds = new Set(verbs.map((v) => v.id));
const categoryIds = new Set(categories.map((c) => c.id));

const hasForm = (form?: { yiddish?: string; transliteration?: string }) =>
	Boolean(form?.yiddish?.trim() && form?.transliteration?.trim());

describe('verb content', () => {
	it('has an id matching its filename', () => {
		expect(mismatchedIds('verbs', getVerb)).toEqual([]);
	});

	it('has a complete lemma', () => {
		const bad = verbs.filter((v) => !hasForm(v.lemma));
		expect(bad.map((v) => v.id)).toEqual([]);
	});

	it('has a valid auxiliary', () => {
		const bad = verbs.filter((v) => !['hobn', 'zayn'].includes(v.auxiliary));
		expect(bad.map((v) => `${v.id} -> ${v.auxiliary}`)).toEqual([]);
	});

	it('has at least one sense with english text', () => {
		const bad = verbs.filter((v) => !v.senses?.some((s) => s.english?.trim()));
		expect(bad.map((v) => v.id)).toEqual([]);
	});

	it('references an existing category', () => {
		const bad = verbs.filter((v) => v.categoryId && !categoryIds.has(v.categoryId));
		expect(bad.map((v) => `${v.id} -> ${v.categoryId}`)).toEqual([]);
	});

	it('has a boolean reflexive flag when present', () => {
		const bad = verbs.filter((v) => v.reflexive !== undefined && typeof v.reflexive !== 'boolean');
		expect(bad.map((v) => v.id)).toEqual([]);
	});

	it('has a complete past participle', () => {
		const bad = verbs.filter((v) => !hasForm(v.conjugation.past_participle));
		expect(bad.map((v) => v.id)).toEqual([]);
	});

	it('has complete imperative forms when specified', () => {
		const bad = verbs.filter((v) =>
			Object.values(v.conjugation.imperative ?? {}).some((f) => !hasForm(f)),
		);
		expect(bad.map((v) => v.id)).toEqual([]);
	});

	it('has no blank present-tense forms', () => {
		const bad = verbs.filter((v) => persons.some((p) => !hasForm(v.conjugation.present[p])));
		expect(bad.map((v) => v.id)).toEqual([]);
	});
});

describe('noun content', () => {
	it('has an id matching its filename', () => {
		expect(mismatchedIds('nouns', getNoun)).toEqual([]);
	});

	it('has a lemma, valid gender and number, and senses', () => {
		const bad = nouns.filter(
			(n) =>
				!hasForm(n.lemma) ||
				!['masculine', 'feminine', 'neuter'].includes(n.gender) ||
				!['countable', 'uncountable', 'invariant', 'plural-only', 'collective'].includes(n.number) ||
				!n.senses?.some((s) => s.english?.trim()),
		);
		expect(bad.map((n) => n.id)).toEqual([]);
	});

	it('has a complete plural form when specified', () => {
		const bad = nouns.filter((n) => n.plural && !hasForm(n.plural));
		expect(bad.map((n) => n.id)).toEqual([]);
	});
});

describe('category content', () => {
	it('has an id matching its filename', () => {
		expect(mismatchedIds('categories', getCategory)).toEqual([]);
	});

	it('has an example slug that is an existing verb', () => {
		const bad = categories.filter((c) => c.exampleSlug && !verbIds.has(c.exampleSlug));
		expect(bad.map((c) => `${c.id} -> ${c.exampleSlug}`)).toEqual([]);
	});

	it('only links to verbs that exist', () => {
		const broken: string[] = [];
		for (const c of categories) {
			for (const [, id] of c.content.matchAll(/\]\(\/verbs\/([^)#?\s]+)\)/g)) {
				if (!verbIds.has(id)) broken.push(`${c.id} -> ${id}`);
			}
		}
		expect(broken).toEqual([]);
	});
});
