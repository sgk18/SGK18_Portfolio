"use client";

import { useEffect, useRef } from "react";

interface MermaidDiagramProps {
  readonly chart: string;
  readonly id: string;
}

export default function MermaidDiagram({ chart, id }: MermaidDiagramProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || !chart) return;
    let cancelled = false;

    import("mermaid")
      .then((mermaid) => {
        if (cancelled) return;
        mermaid.default.initialize({
          startOnLoad: false,
          theme: "base",
          themeVariables: {
            background: "#ffffff",
            primaryColor: "#ffdfe9",
            primaryTextColor: "#231b3e",
            primaryBorderColor: "#231b3e",
            lineColor: "#b8286a",
            secondaryColor: "#fff4f0",
            tertiaryColor: "#fff4f0",
            clusterBkg: "#fff4f0",
            clusterBorder: "#231b3e",
            edgeLabelBackground: "#fffcfa",
          },
        });
        return mermaid.default.render(id, chart.trim());
      })
      .then((result) => {
        if (result && ref.current && !cancelled) {
          ref.current.innerHTML = result.svg;
        }
      })
      .catch(() => {
        if (ref.current && !cancelled) {
          ref.current.textContent = "";
          const pre = document.createElement("pre");
          pre.className = "text-xs font-mono text-ink p-4 overflow-auto w-full";
          pre.textContent = chart;
          ref.current.appendChild(pre);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, id]);

  return (
    <div
      ref={ref}
      className="bg-card px-box px-thin p-4 overflow-auto min-h-[120px] flex items-center justify-center"
    />
  );
}
