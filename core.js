(() => {
  "use strict";
  const core = {
    repoPath(value) {
      const cleaned = String(value || "").trim().replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/$/, "");
      const parts = cleaned.split("/");
      if (parts.length !== 2 || !parts.every((part) => /^[A-Za-z0-9_.-]+$/.test(part)) || parts.some((part) => part === "." || part === "..")) return null;
      return parts.map(encodeURIComponent).join("/");
    },
    compact(value) {
      return new Intl.NumberFormat(undefined, { notation: value > 999 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value);
    },
    dateLabel(value) {
      if (!value) return "Unknown";
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? "Unknown" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
    },
    publicIssueSignal(repository) {
      if (!repository.has_issues) return { value: 0, label: "Open issues" };
      return { value: repository.open_issues_count, label: "Open issues and pull requests" };
    },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = core;
  else window.RepoPulseCore = core;
})();
