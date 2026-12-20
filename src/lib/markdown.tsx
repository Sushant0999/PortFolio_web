import { Fragment, type ReactNode } from 'react';

function isSafeHref(href: string): boolean {
  const trimmed = href.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

/** Render inline markdown (**bold**, *italic*, `code`, [text](url)). */
function renderInline(text: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key++} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key++} className="italic text-zinc-200">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-[#0a0a0a] border border-white/10 font-mono text-[12px] text-[#d8f53e]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const external = linkMatch[2].startsWith('http');
        tokens.push(
          <a
            key={key++}
            href={linkMatch[2]}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="text-[#d8f53e] hover:text-[#e7fa7c] underline underline-offset-2"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        tokens.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

/** Render a ```flow block (`main: A -> B -> C`, `side: X, Y`, `output: Z`) as blueprint boxes. */
function FlowBlock({ raw }: { raw: string }) {
  let mainPath: string[] = [];
  let sideBranches: string[] = [];
  let outputEnd = '';

  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (trimmed.toLowerCase().startsWith('main:')) {
      mainPath = trimmed
        .slice(5)
        .split(/->|→/)
        .map(s => s.trim())
        .filter(Boolean);
    } else if (trimmed.toLowerCase().startsWith('side:')) {
      sideBranches = trimmed
        .slice(5)
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    } else if (trimmed.toLowerCase().startsWith('output:')) {
      outputEnd = trimmed.slice(7).trim();
    }
  }

  if (mainPath.length === 0) {
    return (
      <pre className="rounded-xl bg-[#0a0a0a] border border-white/10 p-4 overflow-x-auto text-xs font-mono text-zinc-200">
        <code>{raw}</code>
      </pre>
    );
  }

  return (
    <div className="rounded-xl bg-[#0a0a0a] border border-white/10 p-4 sm:p-5 space-y-4 my-4">
      <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-500">
        Architecture Flow
      </p>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 flex-wrap">
        {mainPath.map((node, i) => (
          <div key={`${node}-${i}`} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <div className="px-3.5 py-2.5 rounded-lg bg-[#141414] border border-white/15 text-xs font-mono font-semibold text-white text-center">
              {node}
            </div>
            {i < mainPath.length - 1 && (
              <span className="text-[#d8f53e] font-mono text-sm text-center" aria-hidden="true">
                <span className="hidden sm:inline">→</span>
                <span className="sm:hidden">↓</span>
              </span>
            )}
          </div>
        ))}

        {outputEnd && (
          <>
            <span className="text-[#d8f53e] font-mono text-sm text-center" aria-hidden="true">
              <span className="hidden sm:inline">→</span>
              <span className="sm:hidden">↓</span>
            </span>
            <div className="px-3.5 py-2.5 rounded-lg bg-[#d8f53e]/12 border border-[#d8f53e]/40 text-xs font-mono font-semibold text-[#d8f53e] text-center">
              {outputEnd}
            </div>
          </>
        )}
      </div>

      {sideBranches.length > 0 && (
        <div className="pt-3 border-t border-white/8 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 mr-1">
            Integrations / Async:
          </span>
          {sideBranches.map(branch => (
            <span
              key={branch}
              className="px-2.5 py-1 rounded-md bg-[#141414] border border-white/10 text-[11px] font-mono text-zinc-300"
            >
              {branch}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code or flow block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      const rawCode = codeLines.join('\n');
      if (lang === 'flow') {
        blocks.push(<FlowBlock key={key++} raw={rawCode} />);
      } else {
        blocks.push(
          <pre
            key={key++}
            className="rounded-xl bg-[#0a0a0a] border border-white/10 p-4 overflow-x-auto text-xs font-mono text-zinc-200 my-4"
          >
            <code>{rawCode}</code>
          </pre>
        );
      }
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push(<hr key={key++} className="border-white/10 my-5" />);
      i++;
      continue;
    }

    // Headings
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      if (level === 1) {
        blocks.push(
          <h2 key={key++} className="text-xl sm:text-2xl font-black text-white tracking-tight pt-2">
            {renderInline(text)}
          </h2>
        );
      } else if (level === 2) {
        blocks.push(
          <h3
            key={key++}
            className="text-xs font-mono uppercase tracking-[0.18em] text-[#d8f53e] font-bold pt-5 pb-2 border-b border-white/10"
          >
            {renderInline(text)}
          </h3>
        );
      } else if (level === 3) {
        blocks.push(
          <h4 key={key++} className="text-sm font-bold text-white pt-3">
            {renderInline(text)}
          </h4>
        );
      } else {
        blocks.push(
          <h5 key={key++} className="text-xs font-mono font-bold text-zinc-300 pt-2">
            {renderInline(text)}
          </h5>
        );
      }
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="border-l-2 border-[#d8f53e]/60 bg-[#141414] rounded-r-xl px-4 py-3 text-sm text-zinc-300 italic my-3"
        >
          {renderInline(quoteLines.join(' '))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={key++} className="space-y-2 my-2">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-300 leading-relaxed">
              <span className="text-[#d8f53e] font-mono mt-0.5 shrink-0">•</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={key++} className="space-y-2 my-2">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-300 leading-relaxed">
              <span className="text-xs font-mono text-[#d8f53e] mt-0.5 shrink-0">{idx + 1}.</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    blocks.push(
      <p key={key++} className="text-sm text-zinc-300 leading-relaxed">
        {renderInline(paraLines.join(' '))}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {blocks.map((block, idx) => (
        <Fragment key={idx}>{block}</Fragment>
      ))}
    </div>
  );
}
