# Release Notes

## 21.0.0 — 2026-12-14

### Changed

- Updated `@eliware/common`, `@eliware/discord`, and `@eliware/test` to 21.0.0.

## 20.1.0 — 2026-12-14

### Changed

- Updated `@eliware/common` and `@eliware/discord` to 20.1.0.
- Updated `@eliware/test` to 20.1.0 and scoped the glob and minimatch overrides to it.

### Fixed

- Show a general error when a request fails without a reported content policy violation.
- Preserve emoji when long replies span multiple Discord messages.
- Acknowledge slash commands before fetching channel context.

## 19.0.0 — 2026-12-14

### Changed

- Updated the package version and dependencies to 19.0.0.
- Applied the approved package description and keywords.
- Moved the default health port from 3000 to 4010.
- Replaced `@eliware/openai` with native fetch calls to the Responses API.
- Updated setup guidance for OpenAI requests and health checks.

### Breaking changes

- Removed `ask.service`. Run Ask with Docker Compose or Node.js.

## 15.2.0 — 2026-11-20

### Added

- Expanded end-user guides for setup, commands, configuration, deployment, troubleshooting, and data handling.
- Added message-trigger replies for responses that contain only generated image files.

### Changed

- Updated the package version to 15.2.0 and refreshed the lockfile with current dependencies.
- Changed the container base image to Eliware CentOS Stream 10 with Node.js 26. The container runs as the unprivileged `node` user.
- Reorganized interaction, response, logging, configuration, and locale modules with focused tests.
- Clarified Discord bot permissions and container setup instructions in the user guides.

### Fixed

- Prevented file-only message replies from turning attachment metadata into text.
- Prevented undefined message replies from stopping chunk creation.
- Handled rejected typing refreshes and waited for health server cleanup during startup shutdown.
- Preserved repeated non-cyclic objects during log sanitization.
- Sanitized generated image filenames to remove path separators and unsupported characters.

## 15.1.2 — 2026-11-12

### Changed

- Updated outdated dependencies and refreshed the lockfile.
- Updated the package version to 15.1.2.

## 15.1.1 — 2026-11-01

### Added

- Added `HEALTH_HOST` to configure the address used by `/health` and `/ready`.
- Added Read Message History to the permissions declared for `/ask` and `/help`.

### Changed

- Reorganized application modules and tests into focused directories by responsibility.
- Updated setup, usage, configuration, and deployment guidance for the current application behavior.
- Updated the package version and lockfile to 15.1.1.

### Fixed

- Fixed health server cleanup when startup fails or shutdown arrives during startup.
- Fixed stale readiness after health server listener errors and Discord session invalidation.
- Fixed message responses that combine maximum-length text with image URLs.
- Rejected malformed base64 image data and image URLs that do not use HTTP or HTTPS.
- Rejected empty locale catalog values during validation.

## 15.1.0 — 2026-11-01

### Added

- Added `/health` and `/ready` endpoints. The `/ready` endpoint returns `503` until Discord emits `clientReady`.
- Added a Docker Compose health check for the readiness endpoint.
- Added setup, command, configuration, deployment, and troubleshooting guides.

### Changed

- Updated the Discord integration and Eliware dependencies from version 1 to version 15.
- Updated the runtime entry point to `bin/ask.mjs` and grouped source modules and tests by purpose.
- Changed response generation to use `gpt-6-luna` with low reasoning.
- Added server locale fallback when Discord does not provide an interaction locale.
- Added the 100 most recent earlier channel messages to conversation context and excluded the request message.
- Updated shutdown to close Discord and health server resources cleanly.
- Updated GHCR publication to use version tags and record the image digest. Publication does not deploy the bot.
- Removed runnable examples and their documentation links.

### Fixed

- Fixed slash-command image replies that displayed `[object Object]` as text.
- Split long quoted replies to keep each message under Discord's 2,000-character limit.
- Fixed Docker Compose health-check command quoting.
- Improved response parsing and log sanitization.
- Excluded local `.env` files from Docker builds, kept `.env.example`, and added image validation.
- Cleared readiness when Discord invalidates its session. A later `clientReady` event restores readiness.
