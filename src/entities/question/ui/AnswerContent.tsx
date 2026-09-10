import type { ReactNode } from 'react';

import { assertNever } from '../model/question';
import type { AnswerBlock, CodeLanguage } from '../model/question';
import styles from './AnswerContent.module.css';

const languageLabels: Record<CodeLanguage, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  sql: 'SQL',
  json: 'JSON',
  http: 'HTTP',
  text: 'Text',
};

const renderBlock = (block: AnswerBlock): ReactNode => {
  switch (block.kind) {
    case 'paragraph':
      return <p className={styles.paragraph}>{block.text}</p>;
    case 'list':
      return (
        <ul className={styles.list}>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'code':
      return (
        <figure className={styles.codeBlock}>
          <figcaption>{languageLabels[block.language]}</figcaption>
          <pre>
            <code>{block.code}</code>
          </pre>
        </figure>
      );
    case 'note':
      return (
        <aside className={styles.note} data-tone={block.tone} role="note">
          {block.text}
        </aside>
      );
    case 'visualization':
      return (
        <div className={styles.visualization} data-visualization={block.visualization}>
          Интерактивная схема загружается…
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
