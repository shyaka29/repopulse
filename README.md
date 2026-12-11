# RepoPulse

RepoPulse is a read-only dashboard for a public GitHub repository. It combines basic project metadata, open issue count, latest commit, and latest release into one snapshot. It uses GitHub's public REST API directly from the browser and does not ask users to sign in.

## Run locally

Serve this directory with a static web server, then open the local address. No build step is required. The browser needs internet access to request the GitHub API.

## Current scope

- Search by `owner/name` or a GitHub repository URL
- Show stars, open issues, primary language, and detected license
- Show latest commit and release when available
- Handle missing repositories, missing releases, network errors, and API rate limits

## Roadmap

- Add explicit rate-limit visibility and caching
- Add configurable maintenance signals without collapsing them into a misleading score
- Support comparing two repositories side by side
- Add pagination for activity and releases

## License

No license has been selected yet. Ask the maintainer before redistributing or reusing this code.
