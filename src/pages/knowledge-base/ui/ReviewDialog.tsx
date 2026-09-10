import { Button, Dialog } from '@radix-ui/themes';
import { Check, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';

import {
  AnswerContent,
  getQuestionById,
  useProgressStore,
  type QuestionId,
  type QuestionStatus,
} from '@/entities/question';

import styles from './KnowledgeBasePage.module.css';

type ReviewDialogProps = Readonly<{
  open: boolean;
  queue: readonly QuestionId[];
  onOpenChange: (open: boolean) => void;
}>;

export const ReviewDialog = ({ open, queue, onOpenChange }: ReviewDialogProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answerVisible, setAnswerVisible] = useState(false);
  const setStatus = useProgressStore((state) => state.setStatus);
  const currentQuestionId = queue[currentIndex];
  const currentQuestion =
    currentQuestionId === undefined ? undefined : getQuestionById(currentQuestionId);
  const isComplete = currentIndex >= queue.length;

  const completeQuestion = (status: QuestionStatus) => {
    if (currentQuestionId === undefined) {
      return;
    }

    setStatus(currentQuestionId, status);
    setAnswerVisible(false);
    setCurrentIndex((index) => index + 1);
  };

  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Content className={styles.reviewDialog} maxWidth="50rem">
        {isComplete ? (
          <div className={styles.reviewComplete}>
            <span aria-hidden="true" className={styles.completeIcon}>
              <Check size={28} strokeWidth={1.8} />
            </span>
            <Dialog.Title>Сессия завершена</Dialog.Title>
            <Dialog.Description>
              Очередь пройдена. Изменённые статусы уже сохранены на этом устройстве.
            </Dialog.Description>
            <Button onClick={() => onOpenChange(false)} size="3">
              Закрыть
            </Button>
          </div>
        ) : currentQuestion === undefined ? (
          <div className={styles.reviewComplete}>
            <Dialog.Title>Вопрос недоступен</Dialog.Title>
            <Dialog.Description>
              Каталог изменился после запуска сессии. Закройте окно и начните повторение заново.
            </Dialog.Description>
            <Button onClick={() => onOpenChange(false)}>Закрыть</Button>
          </div>
        ) : (
          <>
            <div className={styles.reviewTopline}>
              <span className={styles.reviewStep}>
                Вопрос {currentIndex + 1} из {queue.length}
              </span>
              <Button
                aria-label="Закрыть повторение"
                color="gray"
                onClick={() => onOpenChange(false)}
                size="2"
                variant="ghost"
              >
                <X aria-hidden="true" size={18} />
              </Button>
            </div>

            <Dialog.Title className={styles.reviewTitle}>{currentQuestion.title}</Dialog.Title>
            <Dialog.Description className={styles.reviewSummary}>
              {currentQuestion.summary}
            </Dialog.Description>

            {answerVisible ? (
              <div className={styles.reviewAnswer}>
                <AnswerContent blocks={currentQuestion.answer} />
              </div>
            ) : (
              <button
                className={styles.revealAnswer}
                onClick={() => setAnswerVisible(true)}
                type="button"
              >
                <span>Показать ответ</span>
                <span aria-hidden="true">→</span>
              </button>
            )}

            {answerVisible && (
              <div className={styles.reviewActions}>
                <Button
                  color="gray"
                  onClick={() => completeQuestion('learning')}
                  size="3"
                  variant="soft"
                >
                  <RotateCcw aria-hidden="true" size={17} />
                  Оставить в изучении
                </Button>
                <Button onClick={() => completeQuestion('mastered')} size="3">
                  <Check aria-hidden="true" size={17} />
                  Отметить изученным
                </Button>
              </div>
            )}
          </>
        )}
      </Dialog.Content>
    </Dialog.Root>
  );
};
