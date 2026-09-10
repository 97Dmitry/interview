import { QuestionItem } from '@/entities/question';
import { EmptyState } from '@/shared/ui';

import type { CatalogQuestion, QuestionFilter } from '../model/knowledge-base';
import styles from './KnowledgeBasePage.module.css';
import { QuestionStatusControl } from './QuestionStatusControl';

type QuestionListProps = Readonly<{
  questions: readonly CatalogQuestion[];
  query: string;
  filter: QuestionFilter;
}>;

export const QuestionList = ({ questions, query, filter }: QuestionListProps) => {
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
          index={index + 1}
          key={question.id}
          question={question}
          statusControl={<QuestionStatusControl compact questionId={question.id} />}
        />
      ))}
    </div>
  );
};
