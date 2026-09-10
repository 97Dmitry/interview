import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

import type { Question } from '../model/question';
import { AnswerContent } from './AnswerContent';
import styles from './QuestionItem.module.css';

type QuestionItemProps = Readonly<{
  question: Question;
  index: number;
  statusControl: ReactNode;
}>;

export const QuestionItem = ({ question, index, statusControl }: QuestionItemProps) => (
  <article className={styles.card}>
    <div className={styles.metaRow}>
      <span className={styles.number}>Вопрос {String(index).padStart(2, '0')}</span>
      <div className={styles.status}>{statusControl}</div>
    </div>

    <Accordion.Root collapsible type="single">
      <Accordion.Item className={styles.item} value={question.id}>
        <Accordion.Header className={styles.header}>
          <Accordion.Trigger
            aria-label={`Показать ответ: ${question.title}`}
            className={styles.trigger}
          >
            <span className={styles.questionCopy}>
              <span className={styles.title}>{question.title}</span>
              <span className={styles.summary}>{question.summary}</span>
            </span>
            <span aria-hidden="true" className={styles.revealLabel}>
              Ответ
              <ChevronDown className={styles.chevron} size={18} strokeWidth={1.8} />
            </span>
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content className={styles.content}>
          <div className={styles.contentInner}>
            <AnswerContent blocks={question.answer} />
          </div>
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  </article>
);
