"use client";

import Link from "next/link";
import { trackProjectView } from "@/lib/analytics/track";

export default function StudyLink({ id, children = "Read the case study" }: { id: string; children?: React.ReactNode }) {
  return (
    <Link className="link" href={`/projects/${id}`} onClick={() => trackProjectView(id)}>
      {children}
    </Link>
  );
}
