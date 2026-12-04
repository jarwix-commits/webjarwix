import React from "react";

/** Renders inline bold, italic, code, and safe http(s)/relative links without raw HTML injection. */
function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const tokenRegex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={key++} className="font-semibold text-[#FFF5F0]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-[#1A1A1A] text-[#FF5A1F] text-xs font-mono"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        const isExternal = /^https?:\/\//i.test(href);
        nodes.push(
          <a
            key={key++}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="text-[#FF5A1F] underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            {label}
          </a>
        );
      }
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/** Lightweight, XSS-safe Markdown block renderer for CMS blog posts. */
export function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Code fence
    if (line.trim().startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={key++}
          className="rounded-2xl p-5 overflow-x-auto text-xs font-mono leading-relaxed my-6"
          style={{
            background: "#121212",
            border: "1px solid rgba(255,90,31,0.15)",
            color: "rgba(255,245,240,0.85)",
          }}
        >
          <code>{codeLines.join("\n")}</code>
        </pre>
      );
      continue;
    }

    // Headings
    if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={key++}
          className="text-lg sm:text-xl uppercase mt-8 mb-3"
          style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
        >
          {renderInline(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={key++}
          className="text-2xl sm:text-3xl uppercase mt-10 mb-4"
          style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
        >
          {renderInline(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }
    if (line.startsWith("# ")) {
      blocks.push(
        <h2
          key={key++}
          className="text-3xl sm:text-4xl uppercase mt-10 mb-4"
          style={{ fontFamily: '"Hanson Bold", serif', color: "#FFF5F0" }}
        >
          {renderInline(line.slice(2))}
        </h2>
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      blocks.push(
        <blockquote
          key={key++}
          className="pl-4 py-1 my-5 text-sm sm:text-base italic"
          style={{
            borderLeft: "2px solid #FF5A1F",
            color: "rgba(255,245,240,0.72)",
          }}
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={key++} className="space-y-2 my-5 pl-5 list-disc marker:text-[#FF5A1F]">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: "rgba(255,245,240,0.72)" }}
            >
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={key++} className="space-y-2 my-5 pl-5 list-decimal marker:text-[#FF5A1F]">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: "rgba(255,245,240,0.72)" }}
            >
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (consume consecutive non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,3}\s|>\s|```|[-*]\s|\d+\.\s)/.test(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p
        key={key++}
        className="text-sm sm:text-base leading-relaxed my-4"
        style={{ color: "rgba(255,245,240,0.72)" }}
      >
        {renderInline(paraLines.join(" "))}
      </p>
    );
  }

  return <div>{blocks}</div>;
}
