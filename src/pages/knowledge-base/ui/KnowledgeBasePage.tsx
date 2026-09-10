import { Button, SegmentedControl, TextField } from '@radix-ui/themes';
import { Check, Search, Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  getQuestionStatus,
  topics,
  useProgressStore,
  type QuestionId,
  type TopicId,
} from '@/entities/question';

import {
  filterQuestions,
  getTopicProgress,
  type CatalogTopic,
  type QuestionFilter,
} from '../model/knowledge-base';
import { createReviewQueue } from '../model/review-session';
import styles from './KnowledgeBasePage.module.css';
import { QuestionList } from './QuestionList';
import { ReviewDialog } from './ReviewDialog';
import { TopicNavigation } from './TopicNavigation';

const defaultTopic: CatalogTopic = topics[0];
const catalogTopics: readonly CatalogTopic[] = topics;
const totalQuestions = catalogTopics.reduce((total, topic) => total + topic.questions.length, 0);

const formatQuestionCount = (count: number): string => {
  if (count === 1) {
    return '1 вопрос';
  }

  if (count >= 2 && count <= 4) {
    return `${count} вопроса`;
  }

  return `${count} вопросов`;
};

export const KnowledgeBasePage = () => {
  const [activeTopicId, setActiveTopicId] = useState<TopicId>(topics[0].id);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<QuestionFilter>('all');
  const [reviewQueue, setReviewQueue] = useState<readonly QuestionId[] | null>(null);
  const statuses = useProgressStore((state) => state.statuses);

  const activeTopic = catalogTopics.find(({ id }) => id === activeTopicId) ?? defaultTopic;
  const filteredQuestions = useMemo(
    () => filterQuestions(activeTopic.questions, { query, filter, statuses }),
    [activeTopic, filter, query, statuses],
  );
  const masteredTotal = catalogTopics.reduce(
    (total, topic) => total + getTopicProgress(topic, statuses).mastered,
    0,
  );
  const learningTotal = totalQuestions - masteredTotal;

  const changeFilter = (nextFilter: string) => {
    if (nextFilter === 'all' || nextFilter === 'learning' || nextFilter === 'mastered') {
      setFilter(nextFilter);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.workspace}>
        <aside className={styles.sidebar}>
          <TopicNavigation
            activeTopicId={activeTopicId}
            getProgress={(topic) => getTopicProgress(topic, statuses)}
            items={catalogTopics}
            onSelect={setActiveTopicId}
          />
        </aside>

        <main className={styles.main}>
          <section className={styles.topicHeader}>
            <div>
              <span className={styles.sectionLabel}>Тема</span>
              <h2>{activeTopic.title}</h2>
              <p>{activeTopic.description}</p>
            </div>
            {learningTotal === 0 ? (
              <span className={styles.allMastered}>
                <Check aria-hidden="true" size={17} />
                Все вопросы изучены
              </span>
            ) : (
              <Button
                onClick={() => setReviewQueue(createReviewQueue(statuses))}
                size="3"
                variant="solid"
              >
                <Shuffle aria-hidden="true" size={17} />
                Повторить {learningTotal}
              </Button>
            )}
          </section>

          <section aria-label="Поиск и фильтры" className={styles.controls}>
            <TextField.Root
              aria-label="Поиск по вопросам"
              className={styles.search}
              onChange={(event) => setQuery(event.currentTarget.value)}
              placeholder="Поиск по вопросу или ответу…"
              size="3"
              type="search"
              value={query}
            >
              <TextField.Slot>
                <Search aria-hidden="true" size={17} />
              </TextField.Slot>
            </TextField.Root>

            <SegmentedControl.Root
              aria-label="Фильтр вопросов"
              onValueChange={changeFilter}
              size="2"
              value={filter}
            >
              <SegmentedControl.Item value="all">Все</SegmentedControl.Item>
              <SegmentedControl.Item value="learning">Изучаю</SegmentedControl.Item>
              <SegmentedControl.Item value="mastered">Изучено</SegmentedControl.Item>
            </SegmentedControl.Root>
          </section>

          <div className={styles.resultsMeta}>
            <span>{formatQuestionCount(filteredQuestions.length)}</span>
            <span>
              {
                activeTopic.questions.filter(
                  ({ id }) => getQuestionStatus(statuses, id) === 'mastered',
                ).length
              }
              /{activeTopic.questions.length} в этой теме
            </span>
          </div>

          <QuestionList filter={filter} query={query} questions={filteredQuestions} />
        </main>
      </div>

      {reviewQueue !== null && (
        <ReviewDialog
          onOpenChange={(open) => {
            if (!open) {
              setReviewQueue(null);
            }
          }}
          open
          queue={reviewQueue}
        />
      )}
    </div>
  );
};
