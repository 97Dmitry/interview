import { QuestionItem, type QuestionId } from '@/entities/question';
import { EmptyState } from '@/shared/ui';

import type { CatalogQuestion, QuestionFilter } from '../model/knowledge-base';
import styles from './KnowledgeBasePage.module.css';
import { QuestionStatusControl } from './QuestionStatusControl';

type QuestionListProps = Readonly<{
  questions: readonly CatalogQuestion[];
  query: string;
  filter: QuestionFilter;
  openQuestionId: string | undefined;
  onOpenQuestionChange: (questionId: QuestionId, open: boolean) => void;
}>;

export const QuestionList = ({
  questions,
  query,
  filter,
  openQuestionId,
  onOpenQuestionChange,
}: QuestionListProps) => {
  if (questions.length === 0) {
    const activeConstraint = query.trim().length > 0 ? 'поисковый запрос' : 'фильтр статуса';

    return (
      <EmptyState
        description={`Измените ${activeConstraint} или выберите другую тему.`}
        title="Ничего не найдено"
      />
    );
  }

  return (
    <div className={styles.questionList} data-filter={filter}>
      {questions.map((question, index) => (
        <QuestionItem
          defaultOpen={question.id === openQuestionId}
          highlighted={question.id === openQuestionId}
          index={index + 1}
          key={question.id}
          onOpenChange={(open) => onOpenQuestionChange(question.id, open)}
          question={question}
          statusControl={<QuestionStatusControl compact questionId={question.id} />}
        />
      ))}
    </div>
  );
};
