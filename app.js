(() => {
  "use strict";
  const form = document.querySelector("#repo-form");
  const input = document.querySelector("#repo-input");
  const status = document.querySelector("#status");
  const results = document.querySelector("#results");
  let activeController;

  function setStatus(text, error = false) {
    status.textContent = text;
    status.classList.toggle("error", error);
  }

  function repoPath(value) {
    const cleaned = value.trim().replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/$/, "");
    const parts = cleaned.split("/");
    if (parts.length !== 2 || !parts.every((part) => /^[A-Za-z0-9_.-]+$/.test(part))) return null;
    return parts.map(encodeURIComponent).join("/");
  }

  async function github(path, signal, optional = false) {
    const response = await fetch(`https://api.github.com/repos/${path}`, {
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
      signal,
    });
    if (optional && response.status === 404) return null;
    if (response.status === 403) throw new Error("GitHub API rate limit reached. Wait a minute and try again.");
    if (!response.ok) throw new Error(response.status === 404 ? "Repository not found, or it is not public." : `GitHub API returned ${response.status}.`);
    return response.json();
  }

  function metric(label, value) {
    const card = document.createElement("article");
    card.className = "metric";
    const caption = document.createElement("span");
    caption.textContent = label;
    const strong = document.createElement("strong");
    strong.textContent = value;
    card.append(caption, strong);
    return card;
  }

  function compact(value) {
    return new Intl.NumberFormat(undefined, { notation: value > 999 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value);
  }

  function dateLabel(value) {
    if (!value) return "Unknown";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Unknown" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
  }

  async function load(value) {
    activeController?.abort();
    const path = repoPath(value);
    if (!path) {
      results.hidden = true;
      setStatus("Enter a repository as owner/name or a github.com/owner/name URL.", true);
      input.focus();
      return;
    }
    const controller = new AbortController();
    activeController = controller;
    const timedOut = { value: false };
    const timer = setTimeout(() => { timedOut.value = true; controller.abort(); }, 15000);
    results.hidden = true;
    setStatus("Fetching public repository details…");
    try {
      const [repo, commits, release] = await Promise.all([
        github(path, controller.signal),
        github(`${path}/commits?per_page=1`, controller.signal),
        github(`${path}/releases/latest`, controller.signal, true),
      ]);
      document.querySelector("#result-title").textContent = repo.full_name;
      document.querySelector("#description").textContent = repo.description || "No project description has been added.";
      const link = document.querySelector("#repo-link");
      link.href = repo.html_url;
      const issues = Math.max(0, repo.open_issues_count - (repo.has_issues ? 0 : repo.open_issues_count));
      const license = repo.license?.spdx_id || (repo.license ? repo.license.name : "Not detected");
      const grid = document.querySelector("#metrics");
      grid.replaceChildren(
        metric("Stars", compact(repo.stargazers_count)),
        metric("Open issues", compact(issues)),
        metric("Primary language", repo.language || "Not detected"),
        metric("License", license),
      );
      const commit = Array.isArray(commits) ? commits[0] : null;
      const commitMessage = commit?.commit?.message?.split("\n")[0] || "No commit details available.";
      document.querySelector("#activity").textContent = commit ? `${commitMessage} · ${dateLabel(commit.commit?.author?.date || commit.commit?.committer?.date)}` : "No recent commit found.";
      document.querySelector("#release").textContent = release ? `${release.name || release.tag_name} · published ${dateLabel(release.published_at)}` : "No published release found.";
      results.hidden = false;
      setStatus(`Snapshot loaded for ${repo.full_name}.`);
    } catch (error) {
      if (activeController !== controller) return;
      if (timedOut.value) setStatus("The request timed out. Check the connection and try again.", true);
      else if (error.name !== "AbortError") setStatus(error.message || "Could not read this repository.", true);
    } finally {
      clearTimeout(timer);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    load(input.value);
  });
  document.querySelector("#example-button").addEventListener("click", () => {
    input.value = "octocat/Hello-World";
    load(input.value);
  });
})();
