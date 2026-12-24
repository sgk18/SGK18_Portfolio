"use client";

import { useEffect, useState } from "react";
import type { GitHubData } from "@/app/api/github/route";

/** Live numbers from GitHub. Shows nothing if GitHub can't be reached. */
export default function GitHubNow() {
  const [data, setData] = useState<GitHubData | null>(null);

  useEffect(() => {
    let stale = false;
    fetch("/api/github")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => !stale && json?.recentRepos && setData(json))
      .catch(() => {});
    return () => {
      stale = true;
    };
  }, []);

  if (!data) return null;
  return (
    <div className="px-box mt-8 bg-ink p-5 text-white">
      <h3 className="font-pixel text-3xl">On GitHub</h3>
      <p className="mt-1">
        {data.publicRepos} public repositories, mostly {data.languageBreakdown.slice(0, 3).map((l) => l.name).join(", ")}.
      </p>
      <p className="mt-3 text-sm text-[#cfc6e6]">Recently updated</p>
      <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
        {data.recentRepos.slice(0, 4).map((repo) => (
          <li key={repo.name}>
            <a className="underline decoration-[#f28fbc] decoration-2 underline-offset-4 hover:text-[#f28fbc]" href={repo.url} target="_blank" rel="noopener noreferrer">
              {repo.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
