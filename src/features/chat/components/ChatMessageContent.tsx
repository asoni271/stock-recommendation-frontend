import { Fragment, type ReactNode } from 'react';

interface ChatMessageContentProps {
  content: string;
}

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return <strong key={idx}>{token.slice(2, -2)}</strong>;
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return <code key={idx}>{token.slice(1, -1)}</code>;
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

export function ChatMessageContent({ content }: ChatMessageContentProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;
  let paragraphLines: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    blocks.push(
      <p key={`p-${blocks.length}`} className="chat-msg__p">
        {paragraphLines.map((line, i) => (
          <Fragment key={i}>
            {i > 0 ? <br /> : null}
            {renderInlineFormatting(line)}
          </Fragment>
        ))}
      </p>,
    );
    paragraphLines = [];
  };

  const flushList = () => {
    if (!listItems || listItems.items.length === 0) return;
    const Tag = listItems.ordered ? 'ol' : 'ul';
    blocks.push(
      <Tag key={`list-${blocks.length}`} className="chat-msg__list">
        {listItems.items.map((item, idx) => (
          <li key={idx}>{renderInlineFormatting(item)}</li>
        ))}
      </Tag>,
    );
    listItems = null;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const bulletMatch = /^[-*]\s+(.+)$/.exec(trimmed);
    const orderedMatch = /^\d+[.)]\s+(.+)$/.exec(trimmed);

    if (bulletMatch) {
      flushParagraph();
      if (listItems && listItems.ordered) {
        flushList();
      }
      if (!listItems) {
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(bulletMatch[1]);
      continue;
    }

    if (orderedMatch) {
      flushParagraph();
      if (listItems && !listItems.ordered) {
        flushList();
      }
      if (!listItems) {
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(orderedMatch[1]);
      continue;
    }

    flushList();
    paragraphLines.push(rawLine);
  }

  flushParagraph();
  flushList();

  return <div className="chat-msg__rich">{blocks}</div>;
}
