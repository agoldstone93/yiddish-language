// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { parseMarkdown } from './markdown';
import { buildVerbSearchIndex } from './searchIndex';
import { formatVerbMeanings } from './verbSenses';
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
