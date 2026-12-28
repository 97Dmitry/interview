import { Button } from '@radix-ui/themes';
import { Check, MessagesSquare, Shuffle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { useProgressStore, type QuestionId } from '@/entities/question';

import {
  catalog,
  countQuestions,
  getTopicProgress,
  type CatalogTopic,
} from '../model/knowledge-base';
import { createReviewQueue } from '../model/review-session';
import type { StudyPlan } from '../model/study-plans';
import { InterviewDialog } from './InterviewDialog';
import styles from './KnowledgeBasePage.module.css';
import { QuizDialog } from './QuizDialog';
import { ReviewDialog } from './ReviewDialog';

type PracticeProps = Readonly<{
  plan: StudyPlan | undefined;
  selection: readonly CatalogTopic[];
  preferSelection: boolean;
}>;

type Session = 'interview' | readonly QuestionId[];

export const PracticeActions = ({ plan, selection, preferSelection }: PracticeProps) => {
  const [session, setSession] = useState<Session | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const interview = useRef<HTMLButtonElement>(null);
  const statuses = useProgressStore((state) => state.statuses);
  const topics = preferSelection ? selection : (plan?.topics ?? catalog);
  const learning =
    countQuestions(topics) -
    topics.reduce((sum, topic) => sum + getTopicProgress(topic, statuses).mastered, 0);
  const reviewTitle = preferSelection
    ? 'Неизученные вопросы выборки'
    : plan
      ? 'Неизученные вопросы плана'
      : 'Все неизученные вопросы каталога';
  const start = (button: HTMLButtonElement, next: Session) => {
    trigger.current = button;
    setSession(next);
  };
  useEffect(() => {
    if (session !== null || !trigger.current) return;
    // Finishing the last review can remove its own launch button.
    const button = trigger.current.isConnected ? trigger.current : interview.current;
    button?.focus({ preventScroll: true });
    trigger.current = null;
  }, [session]);
  const startReview = (button: HTMLButtonElement) => {
    const candidates = topics.flatMap((topic) => topic.questions.map(({ id }) => id));
    const queue = createReviewQueue(statuses, candidates);
    if (queue.length) start(button, queue);
  };

  return (
    <div className={styles.practiceActions}>
      <Button onClick={(event) => start(event.currentTarget, 'interview')} ref={interview} size="3">
        <MessagesSquare aria-hidden="true" size={18} />
        Пробное интервью
      </Button>
      <QuizDialog plan={plan} preferSelection={preferSelection} selection={selection} />
      {learning === 0 && !preferSelection && (
        <span className={styles.allMastered}>
          <Check aria-hidden="true" size={17} />
          {plan ? 'План пройден' : 'Все вопросы изучены'}
        </span>
      )}
      {learning > 0 && (
        <Button
          onClick={(event) => startReview(event.currentTarget)}
          size="3"
          title={reviewTitle}
          variant="outline"
        >
          <Shuffle aria-hidden="true" size={17} />
          Повторить {learning}
        </Button>
      )}

      {session === 'interview' ? (
        <InterviewDialog
          onClose={() => setSession(null)}
          plan={plan}
          preferSelection={preferSelection}
          selection={selection}
        />
      ) : (
        session && (
          <ReviewDialog
            onOpenChange={(open) => {
              if (!open) setSession(null);
            }}
            open
            queue={session}
          />
        )
      )}
    </div>
  );
};
