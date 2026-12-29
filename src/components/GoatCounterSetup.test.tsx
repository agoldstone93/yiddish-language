import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GoatCounterSetup } from './GoatCounterSetup';

let mockAsPath = '/';
vi.mock('next/router', () => ({ useRouter: () => ({ asPath: mockAsPath }) }));

describe('GoatCounterSetup', () => {
	const originalEnv = process.env.NEXT_PUBLIC_ENABLE_ANALYTICS;
	let fetchMock: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		mockAsPath = '/';
		fetchMock = vi.fn();
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		if (originalEnv === undefined) {
			delete process.env.NEXT_PUBLIC_ENABLE_ANALYTICS;
		} else {
			process.env.NEXT_PUBLIC_ENABLE_ANALYTICS = originalEnv;
		}
	});

	it('does not fetch when NEXT_PUBLIC_ENABLE_ANALYTICS is not "true"', () => {
		delete process.env.NEXT_PUBLIC_ENABLE_ANALYTICS;
		const { container } = render(<GoatCounterSetup />);
		expect(fetchMock).not.toHaveBeenCalled();
		expect(container.innerHTML).toBe('');
	});

	it('reserves space with an invisible placeholder while loading', () => {
		process.env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'true';
		fetchMock.mockImplementation(() => new Promise(() => {}));

		const { container } = render(<GoatCounterSetup className="mono" />);
		const wrapper = container.firstElementChild;
		expect(wrapper?.className).toContain('invisible');
		expect(wrapper?.getAttribute('aria-hidden')).toBe('true');
	});

	it('fetches once and renders zero-padded count in React state', async () => {
		process.env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'true';
		fetchMock.mockResolvedValue({
			ok: true,
			status: 200,
			json: async () => ({ count: '1,234' }),
		});

		render(<GoatCounterSetup customPath="/verbs" className="mono" />);

		await waitFor(() => {
			expect(screen.getByText('001234')).toBeTruthy();
		});
		expect(screen.getByText('Page visits:')).toBeTruthy();
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(fetchMock).toHaveBeenCalledWith(
			'/counter/%2Fverbs.json',
			expect.objectContaining({ signal: expect.any(AbortSignal) }),
		);
	});

	it('aborts the previous fetch when the route changes', () => {
		process.env.NEXT_PUBLIC_ENABLE_ANALYTICS = 'true';
		const signals: AbortSignal[] = [];
		fetchMock.mockImplementation((_url: string, init?: RequestInit) => {
			if (init?.signal) signals.push(init.signal);
			return new Promise(() => {});
		});

		const { rerender } = render(<GoatCounterSetup />);
		expect(signals).toHaveLength(1);
		expect(signals[0].aborted).toBe(false);

		mockAsPath = '/verbs';
		rerender(<GoatCounterSetup />);
		expect(signals[0].aborted).toBe(true);
		expect(signals).toHaveLength(2);
		expect(signals[1].aborted).toBe(false);
	});
});
