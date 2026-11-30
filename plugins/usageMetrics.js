import fastifyPlugin from 'fastify-plugin';

import usageMetricsFromRequest from '../utility/usageMetrics.js';

export default fastifyPlugin((instance, opts, done) => {
	instance.addHook('onSend', (request, reply, payload, next) => {
		(async () => {
			const usageMetrics = usageMetricsFromRequest(request);
			await opts.usageMetrics.register(usageMetrics).catch((err) => {
				opts.logger.error('usageMetrics', 'start', 'usageMetrics', err);
			});
		})();

		next();
	});

	done();
});