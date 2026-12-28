import { QuestionItem, type QuestionId } from '@/entities/question';
import { EmptyState } from '@/shared/ui';

import type { CatalogQuestion, QuestionFilter } from '../model/knowledge-base';
import { BookmarkButton } from './Bookmarks';
import styles from './KnowledgeBasePage.module.css';
import { QuestionStatusControl } from './QuestionStatusControl';
import { QuizDialog } from './QuizDialog';

type QuestionListProps = Readonly<{
  questions: readonly CatalogQuestion[];
  filter: QuestionFilter;
  openQuestionId: string | undefined;
  onOpenQuestionChange: (questionId: QuestionId, open: boolean) => void;
}>;

export const QuestionList = ({
  questions,
  filter,
  openQuestionId,
  onOpenQuestionChange,
}: QuestionListProps) => {
  if (questions.length === 0) {
    return (
      <EmptyState
        description="Измените запрос, уровень или статус вопроса."
        title="Ничего не найдено"
      />
    );
  }

  return (
    <div className={styles.questionList} data-filter={filter}>
      {questions.map((question, index) => (
        <QuestionItem
          answerAction={<QuizDialog lessonId={question.id} />}
          highlighted={question.id === openQuestionId}
          index={index + 1}
          key={question.id}
          onOpenChange={(open) => onOpenQuestionChange(question.id, open)}
          question={question}
          statusControl={
            <>
              <QuestionStatusControl compact questionId={question.id} />
              <BookmarkButton id={question.id} />
            </>
          }
        />
      ))}
    </div>
  );
};
