import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { useState, type ReactNode } from 'react';

import { levelLabels, type Question } from '../model/question';
import { AnswerContent } from './AnswerContent';
import styles from './QuestionItem.module.css';

/**
 * The card's DOM id: the page uses it to find the question a link points at and
 * scroll to it.
 */
export const getQuestionElementId = (questionId: string): string => `question-${questionId}`;

type QuestionItemProps = Readonly<{
  question: Question;
  index: number;
  statusControl: ReactNode;
  answerAction?: ReactNode;
  highlighted?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

export const QuestionItem = ({
  question,
  index,
  statusControl,
  answerAction,
  highlighted = false,
  onOpenChange,
}: QuestionItemProps) => {
  const [open, setOpen] = useState(highlighted);
  const [wasHighlighted, setWasHighlighted] = useState(highlighted);
  // An incoming link may target a mounted card. Moving the link to a different
  // question must leave previously expanded answers open.
  if (wasHighlighted !== highlighted) {
    setWasHighlighted(highlighted);
    if (highlighted) setOpen(true);
  }
  return (
    <article
      className={styles.card}
      data-highlighted={highlighted || undefined}
      id={getQuestionElementId(question.id)}
    >
      <div className={styles.metaRow}>
        <span className={styles.number}>
          Вопрос {String(index).padStart(2, '0')}
          <span className={styles.level} data-level={question.level}>
            {levelLabels[question.level]}
          </span>
        </span>
        <div className={styles.status}>{statusControl}</div>
      </div>

      <Accordion.Root
        collapsible
        value={open ? question.id : ''}
        onValueChange={(value) => {
          const expanded = value === question.id;
          setOpen(expanded);
          onOpenChange?.(expanded);
        }}
        type="single"
      >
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
          {question.prompt && (
            <div className={styles.prompt}>
              <AnswerContent blocks={[question.prompt]} />
            </div>
          )}
          <Accordion.Content className={styles.content}>
            <div className={styles.contentInner}>
              <AnswerContent blocks={question.answer} />
              {answerAction && <div className={styles.answerAction}>{answerAction}</div>}
            </div>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion.Root>
    </article>
  );
};
