import { CodeBlock } from '../questions/CodeBlock';

/**
 * Lightweight, XSS-safe Markdown-like renderer for structured study notes.
 * Supports headings (##, ###), bullet lists (-), tables (|...|), and inline `code`.
 */
export function NoteReader({ content, codeSnippet, codeLanguage }) {
  const lines = (content || '').split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push(<h3 key={i}>{line.slice(4)}</h3>);
      i++;
    } else if (line.startsWith('## ')) {
      blocks.push(<h2 key={i}>{line.slice(3)}</h2>);
      i++;
    } else if (line.startsWith('- ')) {
      const items = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`}>
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    } else if (line.startsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const rows = tableLines
        .filter((r) => !/^\|[\s:-]+\|/.test(r))
        .map((r) =>
          r
            .split('|')
            .slice(1, -1)
            .map((cell) => cell.trim())
        );
      if (rows.length > 0) {
        const [header, ...body] = rows;
        blocks.push(
          <div key={`tbl-${i}`} className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  {header.map((h, idx) => (
                    <th key={idx}>{renderInline(h)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{renderInline(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
    } else {
      blocks.push(<p key={i}>{renderInline(line)}</p>);
      i++;
    }
  }

  return (
    <div className="book-prose text-base sm:text-[17px]">
      {blocks}
      {codeSnippet && <CodeBlock code={codeSnippet} language={codeLanguage || 'python'} />}
    </div>
  );
}

function renderInline(text) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}
