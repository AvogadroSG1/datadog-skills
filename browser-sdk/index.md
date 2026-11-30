# Browser SDK

Datadog Browser SDK (RUM, Logs, Session Replay, Error Tracking) instrumentation, sourcemap upload, and major-version upgrade guides. See the [Baseline Guide](../datadog.md) for cross-cutting Datadog defaults.

## Topic Guides

- [Set Up Browser SDK Sourcemap Upload](setup-sourcemaps/guide.md) — Configure build-time JavaScript sourcemap upload via the Datadog build plugin (Vite, Webpack, Rollup, Rspack, esbuild) for un-minified stack traces. `tags: browser-sdk, rum, error-tracking, sourcemaps, build-plugin`
- [Upgrade Datadog Browser SDK to v5](upgrade-v5/guide.md) — Migrate from Browser SDK v4 to v5 (CDN paths, removed options, deprecated APIs). `tags: browser-sdk, rum, logs, migration, v5, upgrade`
- [Upgrade Datadog Browser SDK to v6](upgrade-v6/guide.md) — Migrate from Browser SDK v5 to v6 (CDN paths, removed options, dropping IE11 support). `tags: browser-sdk, rum, logs, migration, v6, upgrade`
- [Upgrade Datadog Browser SDK to v7](upgrade-v7/guide.md) — Migrate from Browser SDK v6 to v7 (CDN paths, removed options, changed APIs). `tags: browser-sdk, rum, logs, migration, v7, upgrade`

## Version & Task Routing

- **Upgrading from v4 to v5** — Removed options like `proxyUrl`, `sampleRate`, `replaySampleRate`, `premiumSampleRate`, `allowedTracingOrigins`, deprecated APIs like `addRumGlobalContext`, `removeUser`, or `/v4/` CDN paths → open [upgrade-v5/guide.md](upgrade-v5/guide.md).
- **Upgrading from v5 to v6** — Removed options like `useCrossSiteSessionCookie`, `sendLogsAfterSessionExpiration`, dropping IE11 support, or `/v5/` CDN paths → open [upgrade-v6/guide.md](upgrade-v6/guide.md).
- **Upgrading from v6 to v7** — Removed options like `betaEncodeCookieOptions`, `allowFallbackToLocalStorage`, `trackBfcacheViews`, `usePciIntake`, changed APIs like `forwardErrorsToLogs`, `startDurationVital`, `stopDurationVital`, or `/v6/` CDN paths → open [upgrade-v7/guide.md](upgrade-v7/guide.md).
- **Setting up sourcemap upload** — Minified stack traces in RUM or Error Tracking, requests to "upload sourcemaps" or "unminify errors", or a project with a Vite/Webpack/Rollup/Rspack/esbuild config and no `@datadog/*-plugin` configured → open [setup-sourcemaps/guide.md](setup-sourcemaps/guide.md).
