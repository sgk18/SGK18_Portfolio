/** Counts a project view in the admin analytics. */
export function trackProjectView(projectId: string): void {
  fetch("/api/analytics/project", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ projectId }),
    keepalive: true,
  }).catch(() => {});
}

/** Counts a resume download in the admin analytics. */
export function trackResumeDownload(): void {
  fetch("/api/analytics/download", { method: "POST", keepalive: true }).catch(() => {});
}
