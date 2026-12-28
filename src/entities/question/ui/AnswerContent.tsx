import { useEffect, useState, type ReactNode } from 'react';

import { assertNever } from '../model/question';
import type { AnswerBlock, CodeLanguage } from '../model/question';
import styles from './AnswerContent.module.css';
import { EventLoopVisualization } from './event-loop/EventLoopVisualization';
import { Trace } from './Trace';

const languageLabels: Record<CodeLanguage, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  go: 'Go',
  rust: 'Rust',
  csharp: 'C#',
  python: 'Python',
  java: 'Java',
  html: 'HTML',
  css: 'CSS',
  sql: 'SQL',
  json: 'JSON',
  http: 'HTTP',
  text: 'Пример',
};

const inlineCode = (text: string): ReactNode =>
  text.split(/(`[^`\n]+`)/u).map((part, index) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code className={styles.inlineCode} key={index}>
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );

const CopyCode = ({ code }: Readonly<{ code: string }>) => {
  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(''), 2500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback('Скопировано');
    } catch {
      setFeedback('Скопируйте вручную');
    }
  };

  return (
    <button aria-live="polite" className={styles.copy} onClick={() => void copy()} type="button">
      {feedback || 'Копировать'}
    </button>
  );
};

const renderBlock = (block: AnswerBlock): ReactNode => {
  switch (block.kind) {
    case 'paragraph':
      return <p className={styles.paragraph}>{inlineCode(block.text)}</p>;
    case 'list':
      return (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item}>{inlineCode(item)}</li>
          ))}
        </ul>
      );
    case 'code':
      return (
        <figure className={styles.codeBlock}>
          <figcaption>
            {languageLabels[block.language]}
            <CopyCode code={block.code} />
          </figcaption>
          <pre>
            <code>{block.code}</code>
          </pre>
        </figure>
      );
    case 'note':
      return (
        <aside className={styles.note} data-tone={block.tone} role="note">
          {inlineCode(block.text)}
        </aside>
      );
    case 'follow-up':
      return (
        <details className={styles.followUp}>
          <summary>Уточнение: {inlineCode(block.question)}</summary>
          <p>{inlineCode(block.answer)}</p>
        </details>
      );
    case 'trace':
      return <Trace block={block} />;
    case 'visualization':
      return (
        <div data-visualization={block.visualization}>
          <EventLoopVisualization />
        </div>
      );
    default:
      return assertNever(block);
  }
};

type AnswerContentProps = Readonly<{
  blocks: readonly AnswerBlock[];
}>;

export const AnswerContent = ({ blocks }: AnswerContentProps) => (
  <div className={styles.answer}>
    {blocks.map((block, index) => (
      <div className={styles.block} key={`${block.kind}-${index}`}>
        {renderBlock(block)}
      </div>
    ))}
  </div>
);
