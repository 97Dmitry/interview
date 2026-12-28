import { Button, Dialog } from '@radix-ui/themes';
import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { AnswerContent, type QuestionId } from '@/entities/question';

import type { Choice } from '../model/quiz/check';
import { prepareItem, prepareQuiz, type QuizItem } from '../model/quiz/quiz';
import { SaveForLater } from './Bookmarks';
import styles from './KnowledgeBasePage.module.css';
import quizStyles from './QuizDialog.module.css';
import { SessionHeader } from './SessionQuestion';
import { SessionSetup, type SessionProps } from './SessionSetup';

type SingleTaskProps = Readonly<{ lessonId: QuestionId; onClose: () => void }>;

export const QuizPanel = (props: SessionProps | SingleTaskProps) =>
  'lessonId' in props ? <SingleTask {...props} /> : <QuizSession {...props} />;

const SingleTask = ({ lessonId, onClose }: SingleTaskProps) => {
  const [item] = useState(() => prepareItem(lessonId));
  return <QuizTask item={item} onClose={onClose} position={1} total={1} />;
};

const QuizSession = (props: SessionProps) => {
  const [items, setItems] = useState<readonly QuizItem[] | null>(null);
  const [results, setResults] = useState<readonly boolean[]>([]);
  const current = items?.[results.length];
  const missed = items?.filter((_, index) => results[index] === false) ?? [];
  const start = (ids: readonly QuestionId[]) => {
    setItems(prepareQuiz(ids));
    setResults([]);
  };

  return !items ? (
    <SessionSetup {...props} onStart={start} quiz />
  ) : current ? (
    <QuizTask
      item={current}
      key={current.id}
      onClose={props.onClose}
      onNext={(correct) => setResults([...results, correct])}
      position={results.length + 1}
      total={items.length}
    />
  ) : (
    <div className={styles.reviewComplete}>
      <Dialog.Title>Результат теста</Dialog.Title>
      <Dialog.Description aria-live="polite">
        Верно: {items.length - missed.length} из {items.length}.
        {missed.length ? ' Стоит повторить:' : ' Все задания решены верно.'}
      </Dialog.Description>
      {missed.length > 0 && (
        <>
          <ul className={styles.missed}>
            {missed.map(({ id, lesson }) => (
              <li key={id}>{lesson.title}</li>
            ))}
          </ul>
          <Button onClick={() => start(missed.map(({ id }) => id))} size="3">
            <RotateCcw aria-hidden="true" size={17} /> Повторить ошибки · {missed.length}
          </Button>
          <SaveForLater ids={missed.map(({ id }) => id)} />
        </>
      )}
      <Button onClick={() => setItems(null)} size="3" variant="soft">
        Другой тест
      </Button>
      <Button onClick={props.onClose} size="3" variant="ghost">
        Закрыть
      </Button>
    </div>
  );
};

type TaskProps = Readonly<{
  item: QuizItem;
  position: number;
  total: number;
  onNext?: (correct: boolean) => void;
  onClose: () => void;
}>;

const QuizTask = ({ item, position, total, onNext, onClose }: TaskProps) => {
  const [selected, setSelected] = useState<Choice>();
  const [graded, setGraded] = useState(false);
  const [showLesson, setShowLesson] = useState(false);
  const feedback = useRef<HTMLDivElement>(null);
  const { check, choices, lesson } = item;
  const correct = selected === check.correct;
  useEffect(() => {
    if (graded) feedback.current?.focus();
  }, [graded]);

  return (
    <>
      <SessionHeader onClose={onClose} position={position} question={lesson} total={total} />
      <Dialog.Title className={quizStyles.task}>{check.task}</Dialog.Title>
      <Dialog.Description className={styles.reviewSummary}>Выберите один ответ.</Dialog.Description>
      <div aria-label="Варианты ответа" className={quizStyles.options} role="radiogroup">
        {choices.map((choice) => (
          <label
            className={quizStyles.choice}
            data-result={
              !graded
                ? undefined
                : choice === check.correct
                  ? 'correct'
                  : choice === selected
                    ? 'incorrect'
                    : undefined
            }
            key={choice[0]}
          >
            <input
              checked={selected === choice}
              disabled={graded}
              name="choice"
              onChange={() => setSelected(choice)}
              type="radio"
            />
            {choice[0]}
          </label>
        ))}
      </div>
      {graded && selected ? (
        <>
          <div className={styles.comparison} ref={feedback} tabIndex={-1}>
            <strong>{correct ? 'Верно' : 'Неверно'}</strong>
            <p>{selected[1]}</p>
            {!correct && (
              <>
                <p>
                  <strong>Верный ответ: {check.correct[0]}</strong>
                </p>
                <p>{check.correct[1]}</p>
              </>
            )}
          </div>
          <button
            aria-expanded={showLesson}
            className={styles.textAction}
            onClick={() => setShowLesson(!showLesson)}
            type="button"
          >
            {showLesson ? 'Скрыть разбор' : `Открыть разбор: ${lesson.title}`}
          </button>
          {showLesson && (
            <div className={styles.reviewAnswer}>
              <h3>{lesson.title}</h3>
              <p>{lesson.summary}</p>
              {lesson.prompt && <AnswerContent blocks={[lesson.prompt]} />}
              <AnswerContent blocks={lesson.answer} />
            </div>
          )}
          {!onNext && !correct && <SaveForLater ids={[item.id]} />}
          {onNext ? (
            <Button onClick={() => onNext(correct)} size="3">
              {position === total ? 'Результат теста' : 'Следующий вопрос'}
            </Button>
          ) : (
            <Button onClick={onClose} size="3">
              Вернуться к вопросу
            </Button>
          )}
        </>
      ) : (
        <Button disabled={!selected} onClick={() => setGraded(true)} size="3">
          Проверить ответ
        </Button>
      )}
    </>
  );
};
