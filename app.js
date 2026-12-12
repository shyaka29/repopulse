(() => {
  "use strict";
  const form = document.querySelector("#repo-form");
  const input = document.querySelector("#repo-input");
  const status = document.querySelector("#status");
  const results = document.querySelector("#results");
  const cancelButton = document.querySelector("#cancel-button");
  const { repoPath, compact, dateLabel, publicIssueSignal } = window.RepoPulseCore;
  let activeController;

  function setStatus(text, error = false) {
    status.textContent = text;
    status.classList.toggle("error", error);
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
    cancelButton.disabled = false;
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
      const issueSignal = publicIssueSignal(repo);
      const license = repo.license?.spdx_id || (repo.license ? repo.license.name : "Not detected");
      const grid = document.querySelector("#metrics");
      grid.replaceChildren(
        metric("Stars", compact(repo.stargazers_count)),
        metric(issueSignal.label, compact(issueSignal.value)),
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
      if (activeController === controller) cancelButton.disabled = true;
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

  cancelButton.addEventListener("click", () => {
    activeController?.abort();
    activeController = null;
    cancelButton.disabled = true;
    results.hidden = true;
    setStatus("Request cancelled.");
  });
})();
