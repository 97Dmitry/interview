import { SegmentedControl } from '@radix-ui/themes';

import {
  getQuestionById,
  getQuestionStatus,
  useProgressStore,
  type QuestionId,
} from '@/entities/question';

import styles from './QuestionStatusControl.module.css';

type QuestionStatusControlProps = Readonly<{
  questionId: QuestionId;
  compact?: boolean;
}>;

export const QuestionStatusControl = ({
  questionId,
  compact = false,
}: QuestionStatusControlProps) => {
  const status = useProgressStore((state) => getQuestionStatus(state.statuses, questionId));
  const setStatus = useProgressStore((state) => state.setStatus);
  const questionTitle = getQuestionById(questionId)?.title ?? questionId;

  const changeStatus = (nextStatus: string) => {
    if (nextStatus === 'learning' || nextStatus === 'mastered') {
      setStatus(questionId, nextStatus);
    }
  };

  return (
    <SegmentedControl.Root
      aria-label={`Статус вопроса: ${questionTitle}`}
      className={styles.control}
      data-compact={compact || undefined}
      onValueChange={changeStatus}
      size={compact ? '1' : '2'}
      value={status}
    >
      <SegmentedControl.Item className={styles.learning} value="learning">
        Изучаю
      </SegmentedControl.Item>
      <SegmentedControl.Item className={styles.mastered} value="mastered">
        Изучено
      </SegmentedControl.Item>
    </SegmentedControl.Root>
  );
};
