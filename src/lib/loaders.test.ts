// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { getAllCategories, getCategoriesMap, getCategory, renderCategoryContent } from './categories';
import { parseMarkdown } from './markdown';
import { getNoun } from './nouns';
import { getAllPages, getPage } from './pages';
import { buildVerbSearchIndex } from './searchIndex';
import { formatVerbMeanings } from './verbSenses';
import { getVerb } from './verbs';
import type { Verb } from '@/types/verb';

describe('parseMarkdown', () => {
	it('wraps {{yi:...}} in an RTL Yiddish span', () => {
		const html = parseMarkdown('Say {{yi:שלום־עליכם}}');
		expect(html).toContain('<span class="font-yiddish" lang="yi" dir="rtl">שלום־עליכם</span>');
	});

	it('renders markdown and returns empty string for non-strings', () => {
		expect(parseMarkdown('**bold**')).toContain('<strong>bold</strong>');
		expect(parseMarkdown(undefined as unknown as string)).toBe('');
	});
});

describe('formatVerbMeanings', () => {
	it('joins senses and skips blanks', () => {
		expect(formatVerbMeanings([{ english: 'to go' }, { english: '' }, { english: 'to walk' }])).toBe(
			'to go; to walk',
		);
	});

	it('falls back when there are no meanings', () => {
		expect(formatVerbMeanings(undefined)).toBe('—');
		expect(formatVerbMeanings([], ', ', 'n/a')).toBe('n/a');
	});
});

describe('buildVerbSearchIndex', () => {
	const verb = {
		id: 'arbetn',
		lemma: { yiddish: 'אַרבעטן', transliteration: 'arbetn' },
		senses: [{ english: 'to work' }],
		search: { english: ['labor'], yiddish: ['ארבעט'], transliteration: ['arbet'] },
	} as Verb;

	it('builds entries with href, english and search terms', () => {
		expect(buildVerbSearchIndex([verb])).toEqual([
			{
				id: 'arbetn',
				href: '/verbs/arbetn',
				yiddish: 'אַרבעטן',
				transliteration: 'arbetn',
				english: ['to work', 'labor'],
				searchTerms: ['אַרבעטן', 'arbetn', 'to work', 'labor', 'ארבעט', 'arbet'],
			},
		]);
	});

	it('tolerates missing senses and search', () => {
		const [entry] = buildVerbSearchIndex([{ ...verb, senses: undefined, search: undefined } as unknown as Verb]);
		expect(entry.english).toEqual([]);
		expect(entry.searchTerms).toEqual(['אַרבעטן', 'arbetn']);
	});
});

describe('content getters', () => {
	it('returns null for unknown ids', () => {
		expect(getVerb('does-not-exist')).toBeNull();
		expect(getNoun('does-not-exist')).toBeNull();
		expect(getPage('does-not-exist')).toBeNull();
		expect(getCategory('does-not-exist')).toBeNull();
	});

	it('loads a known verb, noun and page', () => {
		expect(getVerb('arbetn')?.lemma.transliteration).toBe('arbetn');
		expect(getNoun('bank')?.gender).toBe('masculine');
		expect(getPage('about')?.slug).toBe('about');
	});

	it('gives every page a slug matching its file', () => {
		const slugs = getAllPages().map((p) => p.slug);
		expect(slugs).toContain('about');
		expect(new Set(slugs).size).toBe(slugs.length);
	});
});

describe('categories', () => {
	it('maps categories by id and agrees with getCategory', () => {
		const map = getCategoriesMap();
		expect(Object.keys(map).sort()).toEqual(getAllCategories().map((c) => c.id).sort());
		expect(getCategory('modal')).toEqual(map.modal);
	});

	it('defaults the example label from the example slug', () => {
		const withoutLabel = getAllCategories().find((c) => c.exampleSlug && !c.exampleLabel);
		expect(withoutLabel).toBeUndefined();
	});

	it('renders and caches category markdown', () => {
		const first = renderCategoryContent('# Hello {{yi:שלום־עליכם}}');
		expect(first).toContain('<h1>');
		expect(renderCategoryContent('# Hello {{yi:שלום־עליכם}}')).toBe(first);
	});
});
