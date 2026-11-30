const allowedHeaders = new Set([
	'accept',
	'accept-encoding',
	'accept-language',
	'content-length',
	'content-type',
	'correlation-id',
	'host',
	'origin',
	'referer',
	'user-agent',
	'x-forwarded-for',
	'x-forwarded-host',
	'x-forwarded-proto',
	'x-real-ip',
	'x-request-id'
]);

const sensitiveQuery = /token|code|key|secret|pass|auth|session|sig|cred/i;

const redacted = '[redacted]';

const filterHeaders = (headers) => {
	const result = {};
	if (!headers)
		return result;
	for (const name of Object.keys(headers)) {
		if (allowedHeaders.has(name.toLowerCase()))
			result[name] = headers[name];
	}
	return result;
};

const filterQuery = (query) => {
	const result = {};
	if (!query || (typeof query !== 'object'))
		return result;
	for (const name of Object.keys(query))
		result[name] = sensitiveQuery.test(name) ? redacted : query[name];
	return result;
};

const stripQuery = (url) => {
	if (!url)
		return url;
	const index = url.indexOf('?');
	return index === -1 ? url : url.substring(0, index);
};

const usageMetricsFromRequest = (request) => {
	return {
		url: request.routeOptions ? request.routeOptions.url : null,
		correlationId: request.correlationId,
		href: stripQuery(request.url),
		headers: filterHeaders(request.headers),
		host: request.hostname,
		hostname: request.hostname,
		querystring: filterQuery(request.query),
		token: String.isNullOrEmpty(request.token) ? null : redacted
	};
};

export { filterHeaders, filterQuery, stripQuery, usageMetricsFromRequest };

export default usageMetricsFromRequest;
