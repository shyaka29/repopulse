# RepoPulse

RepoPulse is a read-only dashboard for a public GitHub repository. It combines project metadata, GitHub's open issue and pull request total, latest commit, and latest release into one snapshot. It uses GitHub's public REST API directly from the browser and does not ask users to sign in.

## Run locally

Serve this directory with a static web server, then open the local address. No build step is required. The browser needs internet access to request the GitHub API.

Run checks with `node --check app.js`, `node --check core.js`, and `node --test tests/*.test.js`.

## Current scope

- Search by `owner/name` or a GitHub repository URL
- Show stars, open issues, primary language, and detected license
- Show latest commit and release when available
- Handle missing repositories, missing releases, network errors, and API rate limits
- Cancel an in-flight request
- Label GitHub's combined open issue and pull request total accurately

## Data and deployment limits

RepoPulse makes unauthenticated requests to GitHub's public API from the visitor's browser. GitHub applies per-IP rate limits, so a shared public deployment can temporarily hit that limit. The app does not send credentials or proxy requests. Displayed counts are snapshots, not a project-quality score.

## Project status and roadmap

- Add explicit rate-limit visibility and caching
- Add configurable maintenance signals without collapsing them into a misleading score
- Support comparing two repositories side by side
- Add pagination for activity and releases

This is an AI-assisted project under active development. Review and understand the code before presenting it as your work.

## License

No license has been selected yet. Ask the maintainer before redistributing or reusing this code.
