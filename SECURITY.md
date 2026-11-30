# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 0.19.x | Yes |
| Older | No |

Only the latest minor release receives security fixes. Upgrade before reporting.

## Reporting a vulnerability

Do not open a public issue for a security problem.

Report it privately through [GitHub security advisories](https://github.com/thzero/library_server_fastify/security/advisories/new). Include:

- the version of `@thzero/library_server_fastify` affected
- a description of the problem and its impact
- steps or code to reproduce it

You should get an acknowledgment within 7 days. Once a fix is released the advisory is published with credit to the reporter, unless you ask otherwise.

## Deployment notes

- Do not run with debug logging in production. Debug output includes request authentication details.
- Boot logs a warning when `trustProxy` is `true`.
- Leave `trustProxy` at `false` unless the server sits behind a proxy that overwrites `X-Forwarded-For`. Prefer a hop count or proxy CIDR over `true`, otherwise clients can spoof their IP and bypass the per-IP rate limit.
- The auth plugin defaults to `relation: 'and'`, so every function in a route's chain must pass. Pass `'or'` only when any one of them is enough.
- Usage metrics record request headers and the query string. Restrict read access to the metrics collection and do not pass secrets in query strings.
- `POST /utility/logger` and `POST /usageMetrics/tag` accept anonymous writes by default, limited only by the rate limit. Set `auth.logger.external.required` and `auth.usageMetrics.tag.required` to `true` to require a signed-in caller.
- The response time line logs the request path without its query string.
- CORS defaults to `origin: '*'`. Configure explicit origins for production.
