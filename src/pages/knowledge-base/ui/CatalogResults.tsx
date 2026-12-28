import { Link } from '@tanstack/react-router';
import { Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { getQuestionStatus, levelLabels, useProgressStore } from '@/entities/question';

import { countQuestions, formatQuestionCount, type CatalogTopic } from '../model/knowledge-base';
import { topicRoutePath } from '../model/search-params';
import type { StudyPlan } from '../model/study-plans';
import { BookmarkButton } from './Bookmarks';
import styles from './KnowledgeBasePage.module.css';

type ResultsProps = Readonly<{
  groups: readonly CatalogTopic[];
  plan: StudyPlan | undefined;
  saved: boolean;
}>;

export const CatalogResults = ({ groups, plan, saved }: ResultsProps) => {
  const compact = countQuestions(groups) > 60;
  return (
    <div className={styles.results}>
      {groups.map((topic) => (
        <ResultGroup
          compact={compact}
          key={`${topic.id}:${compact}`}
          plan={plan}
          saved={saved}
          topic={topic}
        />
      ))}
    </div>
  );
};

const ResultGroup = ({
  compact,
  plan,
  saved,
  topic,
}: Readonly<{
  compact: boolean;
  plan: StudyPlan | undefined;
  saved: boolean;
  topic: CatalogTopic;
}>) => {
  const [expanded, setExpanded] = useState(!compact);
  const statuses = useProgressStore((state) => state.statuses);
  const step = plan?.topics.find(({ id }) => id === topic.id);
  return (
    <section className={styles.resultGroup}>
      <h3>
        <button aria-expanded={expanded} onClick={() => setExpanded(!expanded)} type="button">
          {topic.title}
          <span>{formatQuestionCount(topic.questions.length)}</span>
          <ChevronDown aria-hidden="true" size={17} />
        </button>
      </h3>
      {expanded &&
        topic.questions.map((question) => (
          <div className={styles.resultRow} key={question.id}>
            <Link
              className={styles.resultLink}
              params={{ topicId: topic.id }}
              search={{
                question: question.id,
                track: step?.questions.some(({ id }) => id === question.id) ? plan?.id : undefined,
              }}
              to={topicRoutePath}
            >
              {question.title}
              <span>
                {getQuestionStatus(statuses, question.id) === 'mastered' && (
                  <Check aria-label="Изучено" size={15} />
                )}
                {levelLabels[question.level]}
              </span>
            </Link>
            {saved && <BookmarkButton id={question.id} />}
          </div>
        ))}
    </section>
  );
};
