import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import '@thzero/library_common/utility/string.js';
import UsageMetricsRoute from '../routes/usageMetrics.js';

const newRouter = () => {
	const routes = {};
	return {
		routes,
		auth: (functions, options) => ({ functions, options }),
		authenticationDefault: 'authentication',
		authorizationDefault: 'authorization',
		post: (path, options) => { routes[path] = options; }
	};
};

const mount = async (auth) => {
	const route = new UsageMetricsRoute();
	route._inject = () => {};
	const router = newRouter();
	await route.init({ getService: () => null }, router, { get: (key, value) => (key === 'auth' ? auth : value) });
	return router.routes[Object.keys(router.routes).find(path => path.endsWith('/usageMetrics/tag'))];
};

describe('UsageMetricsRoute tag', () => {
	it('is anonymous by default', async () => {
		assert.deepEqual(await mount(null), {});
	});

	it('requires authentication when auth.usageMetrics.tag.required is true', async () => {
		const options = await mount({ usageMetrics: { tag: { required: true } } });
		assert.deepEqual(options.preHandler.functions, [ 'authentication' ]);
		assert.equal(options.preHandler.options.required, true);
	});
});
