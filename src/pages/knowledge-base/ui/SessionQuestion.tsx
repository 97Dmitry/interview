import { Button, Dialog } from '@radix-ui/themes';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

import { AnswerContent, levelLabels, type Question } from '@/entities/question';

import styles from './KnowledgeBasePage.module.css';

type SessionQuestionProps = Readonly<{
  question: Question;
  position: number;
  total: number;
  onClose: () => void;
  extra?: ReactNode;
  stage?: string | undefined;
}>;

export const SessionHeader = ({
  question,
  position,
  total,
  onClose,
  extra,
}: SessionQuestionProps) => {
  const header = useRef<HTMLDivElement>(null);
  useEffect(() => {
    header.current?.focus({ preventScroll: true });
    header.current?.scrollIntoView?.({ block: 'nearest' });
  }, [question.id]);

  return (
    <div className={styles.reviewTopline} ref={header} tabIndex={-1}>
      <span aria-live="polite" className={styles.reviewStep}>
        Вопрос {position} из {total}
      </span>
      <span className={styles.level}>{levelLabels[question.level]}</span>
      {extra}
      <Button aria-label="Закрыть сессию" color="gray" onClick={onClose} size="2" variant="ghost">
        <X aria-hidden="true" size={18} />
      </Button>
    </div>
  );
};

export const SessionQuestion = (props: SessionQuestionProps) => (
  <>
    <SessionHeader {...props} />
    {props.stage && <span className={styles.stage}>{props.stage}</span>}
    <Dialog.Title className={styles.reviewTitle}>{props.question.title}</Dialog.Title>
    <Dialog.Description className={styles.reviewSummary}>
      {props.question.summary}
    </Dialog.Description>
    {props.question.prompt && <AnswerContent blocks={[props.question.prompt]} />}
  </>
);
