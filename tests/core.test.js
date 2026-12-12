const test = require("node:test");
const assert = require("node:assert/strict");
const { repoPath, compact, dateLabel, publicIssueSignal } = require("../core.js");

test("accepts owner/repository and GitHub URLs", () => {
  assert.equal(repoPath("octocat/Hello-World"), "octocat/Hello-World");
  assert.equal(repoPath("https://github.com/octocat/Hello-World/"), "octocat/Hello-World");
});
test("rejects malformed or path-traversal repository names", () => {
  for (const value of ["", "owner", "a/b/c", "../repo", "owner/..", "https://evil.example/a/b"]) assert.equal(repoPath(value), null);
});
test("formats signals without mislabeling the GitHub issue metric", () => {
  assert.deepEqual(publicIssueSignal({ has_issues: true, open_issues_count: 12 }), { value: 12, label: "Open issues and pull requests" });
  assert.deepEqual(publicIssueSignal({ has_issues: false, open_issues_count: 4 }), { value: 0, label: "Open issues" });
  assert.equal(typeof compact(1200), "string");
  assert.equal(dateLabel("not-a-date"), "Unknown");
});
