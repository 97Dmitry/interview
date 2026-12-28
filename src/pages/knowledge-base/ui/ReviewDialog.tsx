import { Button, Dialog } from '@radix-ui/themes';
import { Check, RotateCcw } from 'lucide-react';
import { useState } from 'react';

import {
  AnswerContent,
  getQuestionById,
  useProgressStore,
  type QuestionId,
  type QuestionStatus,
} from '@/entities/question';

import { SaveForLater } from './Bookmarks';
import styles from './KnowledgeBasePage.module.css';
import { SessionQuestion } from './SessionQuestion';

type ReviewDialogProps = Readonly<{
  open: boolean;
  queue: readonly QuestionId[];
  onOpenChange: (open: boolean) => void;
}>;

export const ReviewDialog = ({ open, queue, onOpenChange }: ReviewDialogProps) => (
  <Dialog.Root onOpenChange={onOpenChange} open={open}>
    <Dialog.Content className={styles.reviewDialog} maxWidth="50rem">
      <ReviewPanel onClose={() => onOpenChange(false)} queue={queue} />
    </Dialog.Content>
  </Dialog.Root>
);

type ReviewPanelProps = Readonly<{
  queue: readonly QuestionId[];
  onClose: () => void;
}>;

const ReviewPanel = ({ queue, onClose }: ReviewPanelProps) => {
  const [retry, setRetry] = useState<readonly QuestionId[] | null>(null);
  const [ratings, setRatings] = useState<readonly QuestionStatus[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const setStatus = useProgressStore((state) => state.setStatus);
  const items = retry ?? queue;
  const index = ratings.length;
  const id = items[index];
  const question = id === undefined ? undefined : getQuestionById(id);

  const rate = (status: QuestionStatus) => {
    if (id === undefined) return;
    setStatus(id, status);
    setRatings([...ratings, status]);
    setRevealed(false);
  };

  if (finished || index >= items.length) {
    const missed = items.filter((_, i) => ratings[i] === 'learning');
    return (
      <div className={styles.reviewComplete}>
        <span aria-hidden="true" className={styles.completeIcon}>
          <Check size={28} />
        </span>
        <Dialog.Title>Сессия завершена</Dialog.Title>
        <Dialog.Description>
          По вашей оценке, изучено {index - missed.length} из {index}. На повторение:{' '}
          {missed.length}.{index < items.length && ` Без оценки: ${items.length - index}.`}
        </Dialog.Description>
        {missed.length > 0 && (
          <>
            <ul className={styles.missed}>
              {missed.map((questionId) => (
                <li key={questionId}>{getQuestionById(questionId)?.title}</li>
              ))}
            </ul>
            <Button
              onClick={() => {
                setRetry(missed);
                setRatings([]);
                setFinished(false);
                setRevealed(false);
              }}
              size="3"
            >
              <RotateCcw aria-hidden="true" size={17} /> Повторить сложные · {missed.length}
            </Button>
            <SaveForLater ids={missed} />
          </>
        )}
        <Button onClick={onClose} size="3" variant={missed.length ? 'soft' : 'solid'}>
          Закрыть
        </Button>
      </div>
    );
  }

  if (!question) {
    return (
      <div className={styles.reviewComplete}>
        <Dialog.Title>Вопрос недоступен</Dialog.Title>
        <Dialog.Description>Закройте окно и начните повторение заново.</Dialog.Description>
        <Button onClick={onClose}>Закрыть</Button>
      </div>
    );
  }

  return (
    <>
      <SessionQuestion
        onClose={onClose}
        position={index + 1}
        question={question}
        total={items.length}
      />
      {revealed ? (
        <>
          <div className={styles.reviewAnswer} key={question.id}>
            <h3>Разбор</h3>
            <AnswerContent blocks={question.answer} />
          </div>
          <p className={styles.reviewTip}>
            Сверьте основной вывод, объяснение и граничный случай. Сможете воспроизвести их без
            подсказок?
          </p>
          <div className={styles.reviewActions}>
            <Button color="gray" onClick={() => rate('learning')} size="3" variant="soft">
              <RotateCcw aria-hidden="true" size={17} />
              Оставить в изучении
            </Button>
            <Button onClick={() => rate('mastered')} size="3">
              <Check aria-hidden="true" size={17} /> Отметить изученным
            </Button>
          </div>
        </>
      ) : (
        <button className={styles.revealAnswer} onClick={() => setRevealed(true)} type="button">
          <span>Показать ответ</span>
          <span aria-hidden="true">→</span>
        </button>
      )}
      {index > 0 && (
        <button className={styles.textAction} onClick={() => setFinished(true)} type="button">
          Подвести итог сейчас
        </button>
      )}
    </>
  );
};
