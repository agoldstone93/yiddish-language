import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SearchEntry } from '@/lib/searchIndex';
import { VerbSearch } from './VerbSearch';

const push = vi.fn();
vi.mock('next/router', () => ({ useRouter: () => ({ push }) }));

const entry = (id: string, yiddish: string, english: string, extra: string[] = []): SearchEntry => ({
	id,
	href: `/verbs/${id}`,
	yiddish,
	transliteration: id,
	english: [english],
	searchTerms: [yiddish, id, english, ...extra],
});

const verbs = [
	entry('geyn', 'גיין', 'to go'),
	entry('geboyrn', 'געבוירן', 'to be born'),
	entry('shraybn', 'שרײַבן', 'to write'),
	entry('leyenen', 'לייענען', 'to read'),
];

beforeEach(() => push.mockClear());
afterEach(cleanup);

describe('VerbSearch', () => {
	it('shows no results until the user types', () => {
		render(<VerbSearch verbs={verbs} />);
		expect(screen.queryAllByRole('option')).toHaveLength(0);
	});

	it('ranks exact matches before prefix and substring matches', async () => {
		const user = userEvent.setup();
		const ranked = [
			entry('a', 'א', 'bago'),
			entry('b', 'ב', 'goal'),
			entry('c', 'ג', 'go'),
		];
		render(<VerbSearch verbs={ranked} />);
		await user.type(screen.getByRole('combobox'), 'go');
		const ids = screen.getAllByRole('option').map((o) => o.textContent);
		expect(ids).toEqual([
			expect.stringContaining('go'),
			expect.stringContaining('goal'),
			expect.stringContaining('bago'),
		]);
		expect(ids[0]).not.toContain('goal');
		expect(ids[0]).not.toContain('bago');
	});

	it('matches multiple verbs on a shared prefix', async () => {
		const user = userEvent.setup();
		render(<VerbSearch verbs={verbs} />);
		await user.type(screen.getByRole('combobox'), 'ge');
		const text = screen.getAllByRole('option').map((o) => o.textContent).join('');
		expect(screen.getAllByRole('option')).toHaveLength(2);
		expect(text).toContain('to go');
		expect(text).toContain('to be born');
	});

	it('matches Yiddish ligature spellings', async () => {
		const user = userEvent.setup();
		render(<VerbSearch verbs={verbs} />);
		await user.type(screen.getByRole('combobox'), 'שרייבן');
		expect(screen.getAllByRole('option')).toHaveLength(1);
		expect(screen.getByRole('option').textContent).toContain('to write');
	});

	it('limits the number of results', async () => {
		const user = userEvent.setup();
		render(<VerbSearch verbs={verbs} maxResults={1} />);
		await user.type(screen.getByRole('combobox'), 'e');
		expect(screen.getAllByRole('option')).toHaveLength(1);
	});

	it('offers to add a verb when nothing matches', async () => {
		const user = userEvent.setup();
		render(<VerbSearch verbs={verbs} />);
		await user.type(screen.getByRole('combobox'), 'zzz');
		expect(screen.getByRole('link', { name: /No matches found/ }).getAttribute('href')).toBe(
			'/admin/#/collections/verbs/new',
		);
	});

	it('navigates to the verb page on selection and clears the input', async () => {
		const user = userEvent.setup();
		render(<VerbSearch verbs={verbs} />);
		const input = screen.getByRole('combobox') as HTMLInputElement;
		await user.type(input, 'geyn');
		await user.click(screen.getByRole('option'));
		expect(push).toHaveBeenCalledWith('/verbs/geyn');
		expect(input.value).toBe('');
	});

	it('calls onSelect instead of navigating when provided', async () => {
		const user = userEvent.setup();
		const onSelect = vi.fn();
		render(<VerbSearch verbs={verbs} onSelect={onSelect} />);
		await user.type(screen.getByRole('combobox'), 'write');
		await user.keyboard('{ArrowDown}{Enter}');
		expect(onSelect).toHaveBeenCalledWith(verbs[2]);
		expect(push).not.toHaveBeenCalled();
	});

	it('clears the input when the active verb changes', async () => {
		const user = userEvent.setup();
		const { rerender } = render(<VerbSearch verbs={verbs} />);
		const input = screen.getByRole('combobox') as HTMLInputElement;
		await user.type(input, 'ge');
		rerender(<VerbSearch verbs={verbs} activeVerbId="geyn" />);
		expect(input.value).toBe('');
	});
});
