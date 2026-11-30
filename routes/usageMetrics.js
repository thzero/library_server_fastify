import LibraryCommonnConstants from '@thzero/library_common/constants.js';
import LibraryCommonServiceConstants from '@thzero/library_common_service/constants.js';
import LibraryServerConstants from '@thzero/library_server/constants.js';

import BaseRoute from './index.js';

class UsageMetricsRoute extends BaseRoute {
	constructor(prefix) {
		super(prefix ? prefix : '');

		this._tagRequiresAuth = false;
	}

	async init(injector, app, config) {
		const serviceConfig = config ?? injector.getService(LibraryCommonServiceConstants.InjectorKeys.SERVICE_CONFIG);
		const auth = serviceConfig ? serviceConfig.get('auth', null) : null;
		this._tagRequiresAuth = !!(auth && auth.usageMetrics && auth.usageMetrics.tag && (auth.usageMetrics.tag.required === true));

		await super.init(injector, app, config);
		
		this._inject(app, injector, LibraryServerConstants.InjectorKeys.SERVICE_USAGE_METRIC, LibraryServerConstants.InjectorKeys.SERVICE_USAGE_METRIC);
	}

	_initializeRoutes(router) {
		super._initializeRoutes(router);

		router.post(this._join('/usageMetrics/listing'),
			{
				preHandler: router.auth([
					router.authenticationDefault,
					router.authorizationDefault
				],
				{
					relation: LibraryCommonnConstants.Security.logicalAnd,
					roles: [ 'admin' ]
				}),
			},
			 
			async (request, reply) => {
				const response = (await router[LibraryServerConstants.InjectorKeys.SERVICE_USAGE_METRIC].listing(request.correlationId, request.user, request.body)).check(request);
				// https://github.com/fastify/fastify-compress/issues/215#issuecomment-1210598312
				return this._jsonResponse(reply, response);
			}
		);

		// Anonymous unless auth.usageMetrics.tag.required is true, so client
		// telemetry before sign-in still lands; tag records `user ? user.id : null`.
		router.post(this._join('/usageMetrics/tag'),
			this._tagRequiresAuth ? {
				preHandler: router.auth([
					router.authenticationDefault
				],
				{
					relation: LibraryCommonnConstants.Security.logicalAnd,
					required: true
				}),
			} : {},
			 
			async (request, reply) => {
				const response = (await router[LibraryServerConstants.InjectorKeys.SERVICE_USAGE_METRIC].tag(request.correlationId, request.user, request.body)).check(request);
				// https://github.com/fastify/fastify-compress/issues/215#issuecomment-1210598312
				return this._jsonResponse(reply, response);
			}
		);
	}
}

export default UsageMetricsRoute;
