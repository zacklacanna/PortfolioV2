# Portfolio analytics

Open `https://www.zacklacanna.dev/admin/`. Configure these **Azure App Service application settings**, never source-controlled configuration:

- `Admin__Username`: your chosen username.
- `Admin__Password`: a unique password of at least 16 characters, preferably password-manager generated.
- `Analytics__DataPath`: optional; defaults to `/home/data/portfolio-analytics` in Azure and `.local-data/analytics` locally.

In Azure: PortfolioV2 > Settings > Environment variables > App settings. Add the two credentials, apply, and restart if prompted. No GitHub secret or frontend environment variable is needed. Missing credentials or a short password disables login with HTTP 503; there is no default account. Do not paste credentials into chat. Changing either credential invalidates existing admin sessions.

Cookie authentication: HttpOnly, Secure in production, SameSite Strict, eight-hour absolute expiry. Login has a global limit of ten requests per five minutes. POST endpoints require same-origin Origin headers; login uses JSON only. API data requires the admin scheme. The HTML/JS shell is public but contains no visit data. Admin responses are no-store and noindex. Encryption keys persist beside the telemetry, outside the public web root.

Collection covers the React portfolio: page views, sections visible for at least 1.5 seconds, experience/project detail opens, and link clicks including resume links. It respects DNT and GPC and excludes authenticated admin activity. It does not collect resume viewer page activity, legacy site activity, real names, raw IPs, or verified country/city. Session storage identifies browser-tab visits; counts are estimates, not unique people. Referral hosts and optional `utm_source` provide attribution (e.g. `https://www.zacklacanna.dev/?utm_source=linkedin`). Browsers and `noreferrer` links may hide referrers.

Daily JSONL files have a 1 MB/day write cap and a rolling 90-day retention period, pruned on the next write. Records and keys survive normal deployments via Azure's persistent `/home` storage. Back these up privately if required. This first version assumes a single App Service worker. Before scaling out, replace the file store and in-process rate limits with shared storage and distributed limits. No paid service has been provisioned.

Run `python3 scripts/check-analytics.py` after `dotnet build ZackV2.csproj`. The integration check runs an isolated local host with temporary credentials/data and verifies authorization, login, CSRF rejection, collection, privacy, retention, restart persistence, logout, credential rotation, and unconfigured login.
