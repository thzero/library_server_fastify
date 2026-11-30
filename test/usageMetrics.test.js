import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import '@thzero/library_common/utility/string.js';
import usageMetricsFromRequest from '../utility/usageMetrics.js';

const newRequest = (overrides = {}) => ({
	headers: {},
	correlationId: 'cid',
	url: '/x',
	hostname: 'host',
	query: {},
	routeOptions: { url: '/x' },
	...overrides
});

describe('usageMetricsFromRequest', () => {
	it('keeps only allowed headers', () => {
		const record = usageMetricsFromRequest(newRequest({
			headers: {
				authorization: 'Bearer secret-token',
				'x-api-key': 'ak_live',
				cookie: 'session=abc',
				'proxy-authorization': 'Basic xyz',
				'x-firebase-appcheck': 'appcheck',
				'user-agent': 'test-agent',
				referer: 'https://example.com'
			}
		}));

		assert.deepEqual(record.headers, { 'user-agent': 'test-agent', referer: 'https://example.com' });
	});

	it('redacts sensitive query values and keeps the rest', () => {
		const record = usageMetricsFromRequest(newRequest({
			url: '/x?token=abc&code=123&page=2',
			query: { token: 'abc', code: '123', apiKey: 'k', page: '2' }
		}));

		assert.deepEqual(record.querystring, { token: '[redacted]', code: '[redacted]', apiKey: '[redacted]', page: '2' });
		assert.equal(record.href, '/x');
	});

	it('redacts the token', () => {
		assert.equal(usageMetricsFromRequest(newRequest({ token: 'raw' })).token, '[redacted]');
		assert.equal(usageMetricsFromRequest(newRequest()).token, null);
	});

	it('tolerates missing headers, query and route options', () => {
		const record = usageMetricsFromRequest({ correlationId: 'cid' });
		assert.deepEqual(record.headers, {});
		assert.deepEqual(record.querystring, {});
		assert.equal(record.url, null);
	});
});
