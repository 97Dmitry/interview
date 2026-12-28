import { AlertDialog, Button, Dialog } from '@radix-ui/themes';
import { useEffect, useRef, useState } from 'react';

import { AnswerContent, getQuestionById, type QuestionId } from '@/entities/question';

import type { InterviewStage } from '../model/interview-scenario';
import styles from './KnowledgeBasePage.module.css';
import { ReviewPanel } from './ReviewDialog';
import { SessionQuestion } from './SessionQuestion';
import { SessionSetup, type SessionProps } from './SessionSetup';

type Round = Readonly<{
  queue: readonly QuestionId[];
  seconds: number;
  answers: readonly string[];
  stages?: readonly InterviewStage[];
}>;

export const InterviewDialog = (props: SessionProps) => {
  const { onClose } = props;
  const [round, setRound] = useState<Round | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState('');
  const index = round?.answers.length ?? 0;
  const id = round?.queue[index];
  const question = id && getQuestionById(id);
  const stage = round?.stages?.[index];
  const seconds = stage?.seconds ?? round?.seconds ?? 0;
  const followUp = question?.answer.find((part) => part.kind === 'follow-up');

  const requestClose = () => {
    if (!round || reviewed || (!index && !draft.trim())) {
      onClose();
      return;
    }
    returnFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setConfirmExit(true);
  };

  const submit = (finish: boolean) => {
    if (!round) return;
    setRound({
      ...round,
      queue: finish ? round.queue.slice(0, index + 1) : round.queue,
      answers: [...round.answers, draft.trim()],
    });
    setDraft('');
  };

  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (!open) requestClose();
      }}
      open
    >
      <Dialog.Content className={styles.reviewDialog} maxWidth="50rem">
        {!round ? (
          <SessionSetup
            {...props}
            onStart={(queue, duration) => setRound({ queue, seconds: duration, answers: [] })}
            onScenario={(stages) =>
              setRound({ queue: stages.map((step) => step.id), seconds: 0, answers: [], stages })
            }
          />
        ) : question ? (
          <>
            <SessionQuestion
              extra={seconds > 0 && <Countdown key={id} seconds={seconds} />}
              onClose={requestClose}
              position={index + 1}
              question={question}
              stage={stage?.label}
              total={round.queue.length}
            />
            {followUp && (
              <details className={styles.followUp} key={id}>
                <summary>Уточнение интервьюера</summary>
                <AnswerContent blocks={[{ kind: 'paragraph', text: followUp.question }]} />
              </details>
            )}
            <label className={styles.field}>
              <span>Ваш ответ или код</span>
              <textarea
                autoComplete="off"
                className={styles.draft}
                onChange={(event) => setDraft(event.currentTarget.value)}
                placeholder="Можно ответить вслух или записать ход решения здесь…"
                rows={6}
                spellCheck={false}
                value={draft}
              />
            </label>
            <div className={styles.reviewActions}>
              {index + 1 < round.queue.length && (
                <Button color="gray" onClick={() => submit(true)} size="3" variant="soft">
                  Завершить и разобрать
                </Button>
              )}
              <Button onClick={() => submit(false)} size="3">
                {index + 1 === round.queue.length ? 'Перейти к разбору' : 'Следующий вопрос'}
              </Button>
            </div>
          </>
        ) : (
          <ReviewPanel
            answers={round.answers}
            onClose={requestClose}
            onComplete={() => setReviewed(true)}
            queue={round.queue}
            stages={round.stages}
          />
        )}
        <AlertDialog.Root onOpenChange={setConfirmExit} open={confirmExit}>
          <AlertDialog.Content
            maxWidth="34rem"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              returnFocus.current?.focus({ preventScroll: true });
            }}
          >
            <AlertDialog.Title>
              {question ? 'Закрыть интервью?' : 'Прервать разбор?'}
            </AlertDialog.Title>
            <AlertDialog.Description>
              Ваши ответы будут потеряны. Уже выставленные отметки об изучении сохранятся.
            </AlertDialog.Description>
            <div className={styles.reviewActions}>
              <AlertDialog.Cancel>
                <Button size="3" variant="soft">
                  {question ? 'Продолжить интервью' : 'Продолжить разбор'}
                </Button>
              </AlertDialog.Cancel>
              <AlertDialog.Action>
                <Button color="red" onClick={onClose} size="3">
                  Выйти
                </Button>
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Root>
      </Dialog.Content>
    </Dialog.Root>
  );
};

// Count against a deadline so a throttled background tab cannot extend the timer.
const Countdown = ({ seconds }: Readonly<{ seconds: number }>) => {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    const deadline = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds]);
  return remaining > 0 ? (
    <span className={styles.timer} role="timer">
      {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
    </span>
  ) : (
    <output className={styles.timeUp}>Время вышло</output>
  );
};
