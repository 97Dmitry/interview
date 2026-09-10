import { Button, SegmentedControl, TextField } from '@radix-ui/themes';
import { getRouteApi } from '@tanstack/react-router';
import { Check, Search, Shuffle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import {
  getQuestionElementId,
  getQuestionStatus,
  topics,
  useProgressStore,
  type QuestionId,
} from '@/entities/question';

import {
  filterQuestions,
  getTopicProgress,
  questionFilters,
  type CatalogTopic,
} from '../model/knowledge-base';
import { createReviewQueue } from '../model/review-session';
import { topicRoutePath } from '../model/search-params';
import { useQueryDraft } from '../model/use-query-draft';
import styles from './KnowledgeBasePage.module.css';
import { QuestionList } from './QuestionList';
import { ReviewDialog } from './ReviewDialog';
import { TopicNavigation } from './TopicNavigation';

const routeApi = getRouteApi(topicRoutePath);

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
  const { topicId } = routeApi.useParams();
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const [reviewQueue, setReviewQueue] = useState<readonly QuestionId[] | null>(null);
  const statuses = useProgressStore((state) => state.statuses);
  const selectedByUserRef = useRef<string | null>(null);

  const activeTopic = catalogTopics.find(({ id }) => id === topicId) ?? defaultTopic;
  const filter = search.filter ?? 'all';

  const [query, changeQuery] = useQueryDraft(search.q ?? '', (value) => {
    // resetScroll: writing a param must not drag the page back to the top.
    void navigate({
      replace: true,
      resetScroll: false,
      search: (previous) => ({ ...previous, q: value === '' ? undefined : value }),
    });
  });

  // A question from another topic or from a stale link is simply ignored.
  const requestedQuestionId = search.question;
  const openQuestionId =
    requestedQuestionId !== undefined &&
    activeTopic.questions.some(({ id }) => id === requestedQuestionId)
      ? requestedQuestionId
      : undefined;

  const filteredQuestions = useMemo(
    () => filterQuestions(activeTopic.questions, { query, filter, statuses }),
    [activeTopic, filter, query, statuses],
  );
  const masteredTotal = catalogTopics.reduce(
    (total, topic) => total + getTopicProgress(topic, statuses).mastered,
    0,
  );
  const learningTotal = totalQuestions - masteredTotal;

  // Scroll only to a question that came from a link or from history: the page
  // must not jump to a card the reader just opened themselves.
  useEffect(() => {
    if (openQuestionId === undefined || selectedByUserRef.current === openQuestionId) {
      return;
    }

    const element = document.getElementById(getQuestionElementId(openQuestionId));

    element?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }, [openQuestionId]);

  const changeFilter = (nextFilter: string) => {
    const parsedFilter = questionFilters.find((value) => value === nextFilter);

    if (parsedFilter === undefined) {
      return;
    }

    void navigate({
      replace: true,
      resetScroll: false,
      search: (previous) => ({
        ...previous,
        filter: parsedFilter === 'all' ? undefined : parsedFilter,
      }),
    });
  };

  // The URL points at the question opened last; the other cards stay open,
  // because that state belongs to the card itself.
  const changeOpenQuestion = (questionId: QuestionId, open: boolean) => {
    selectedByUserRef.current = open ? questionId : null;

    void navigate({
      replace: true,
      resetScroll: false,
      search: (previous) => {
        if (open) {
          return { ...previous, question: questionId };
        }

        return previous.question === questionId ? { ...previous, question: undefined } : previous;
      },
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.workspace}>
        <aside className={styles.sidebar}>
          <TopicNavigation
            activeTopicId={activeTopic.id}
            getProgress={(topic) => getTopicProgress(topic, statuses)}
            items={catalogTopics}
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
              onChange={(event) => changeQuery(event.currentTarget.value)}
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

          <QuestionList
            filter={filter}
            onOpenQuestionChange={changeOpenQuestion}
            openQuestionId={openQuestionId}
            query={query}
            questions={filteredQuestions}
          />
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
