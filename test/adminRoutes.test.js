import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import AdminBaseRoute from '../routes/admin/index.js';

const newRouter = () => {
	const routes = [];
	return {
		routes,
		auth: () => () => {},
		authenticationDefault: () => {},
		authorizationDefault: () => {},
		delete: (path) => routes.push([ 'delete', path ]),
		post: (path) => routes.push([ 'post', path ])
	};
};

class NoDeleteRoute extends AdminBaseRoute {
	_allowsDelete() {
		return false;
	}
}

class ReadOnlyRoute extends AdminBaseRoute {
	_allowsCreate() {
		return false;
	}

	_allowsDelete() {
		return false;
	}

	_allowsUpdate() {
		return false;
	}
}

describe('AdminBaseRoute', () => {
	it('mounts delete, search, update and create by default', () => {
		const router = newRouter();
		new AdminBaseRoute('things', 'things', 'serviceThings')._initializeRoutes(router);
		assert.deepEqual(router.routes, [
			[ 'delete', '/admin/things/:id' ],
			[ 'post', '/admin/things/search' ],
			[ 'post', '/admin/things/:id' ],
			[ 'post', '/admin/things' ]
		]);
	});

	it('does not mount delete when the subclass disallows it', () => {
		const router = newRouter();
		new NoDeleteRoute('things', 'things', 'serviceThings')._initializeRoutes(router);
		assert.equal(router.routes.some(([ method ]) => method === 'delete'), false);
	});

	it('mounts only search when every write is disallowed', () => {
		const router = newRouter();
		new ReadOnlyRoute('things', 'things', 'serviceThings')._initializeRoutes(router);
		assert.deepEqual(router.routes, [ [ 'post', '/admin/things/search' ] ]);
	});
});
