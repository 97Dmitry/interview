import { SegmentedControl, TextField } from '@radix-ui/themes';
import { getRouteApi, Link } from '@tanstack/react-router';
import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';

import {
  getQuestionElementId,
  levelLabels,
  questionLevels,
  topics,
  useProgressStore,
  type QuestionId,
} from '@/entities/question';
import { EmptyState } from '@/shared/ui';

import {
  catalog,
  countQuestions,
  filterTopics,
  formatQuestionCount,
  getTopicProgress,
  questionFilters,
  type CatalogTopic,
} from '../model/knowledge-base';
import { topicRoutePath, type KnowledgeBaseSearch } from '../model/search-params';
import { getNextTopic, getPlan, type StudyPlan } from '../model/study-plans';
import { useQueryDraft } from '../model/use-query-draft';
import { CatalogResults } from './CatalogResults';
import styles from './KnowledgeBasePage.module.css';
import { PracticeActions } from './PracticeActions';
import { QuestionList } from './QuestionList';
import { TopicNavigation } from './TopicNavigation';

const routeApi = getRouteApi(topicRoutePath);

export const KnowledgeBasePage = () => {
  const { topicId } = routeApi.useParams();
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const statuses = useProgressStore((state) => state.statuses);

  const fullTopic: CatalogTopic = catalog.find(({ id }) => id === topicId) ?? topics[0];
  const requestedPlan = getPlan(search.track);
  const step = requestedPlan?.topics.find(({ id }) => id === topicId);
  // A direct link to a task always wins over a plan which omits that language.
  const outsideStep =
    search.question &&
    fullTopic.questions.some(({ id }) => id === search.question) &&
    !step?.questions.some(({ id }) => id === search.question);
  const plan = step && !outsideStep ? requestedPlan : undefined;
  const activeTopic = plan && step ? step : fullTopic;

  const changePlan = (id: string) => {
    const next = getPlan(id);
    const destination = next
      ? (getNextTopic(next.topics, statuses) ?? next.topics[0])
      : activeTopic;
    // The plan selector is sticky and may be used several screens into the old topic.
    document.documentElement.scrollTop = 0;
    void navigate({
      to: topicRoutePath,
      params: { topicId: destination?.id ?? activeTopic.id },
      search: { track: next?.id },
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.workspace}>
        <aside className={styles.sidebar}>
          <TopicNavigation
            activeTopicId={activeTopic.id}
            onPlanChange={changePlan}
            onTopicChange={(id) => {
              void navigate({
                to: topicRoutePath,
                params: { topicId: id },
                search: { track: plan?.id },
              });
            }}
            plan={plan}
            statuses={statuses}
          />
        </aside>
        {/* Changing destinations must cancel a pending search for the previous topic. */}
        <TopicWorkspace
          activeTopic={activeTopic}
          key={`${activeTopic.id}:${plan?.id}:${search.scope}`}
          plan={plan}
        />
      </div>
    </div>
  );
};

type WorkspaceProps = Readonly<{ activeTopic: CatalogTopic; plan: StudyPlan | undefined }>;

const TopicWorkspace = ({ activeTopic, plan }: WorkspaceProps) => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const statuses = useProgressStore((state) => state.statuses);
  const selectedByUserRef = useRef<string | null>(null);
  const bookmarks = useProgressStore((state) => state.bookmarks);
  const saved = search.scope === 'saved';
  const global = search.scope !== undefined;
  const filter = search.filter ?? 'all';
  const stepIndex = plan?.topics.indexOf(activeTopic) ?? -1;
  const nextStep = plan?.topics[stepIndex + 1];
  const progress = getTopicProgress(activeTopic, statuses);

  const updateSearch = (patch: Partial<KnowledgeBaseSearch>) => {
    void navigate({
      replace: true,
      resetScroll: false,
      search: (previous) => ({ ...previous, ...patch }),
    });
  };
  const [query, changeQuery] = useQueryDraft(search.q ?? '', (value) => {
    updateSearch({ q: value || undefined });
  });
  const selection = useMemo(
    () =>
      filterTopics(global ? catalog : [activeTopic], {
        query,
        filter,
        statuses,
        level: search.level,
        includedIds: saved ? new Set(bookmarks) : undefined,
      }),
    [activeTopic, global, filter, query, search.level, statuses, saved, bookmarks],
  );
  const count = countQuestions(selection);
  const filtered = Boolean(query || search.level || filter !== 'all');

  const changeScope = (scope: string) => {
    updateSearch({
      scope: scope === 'all' || scope === 'saved' ? scope : undefined,
      q: query || undefined,
      question: undefined,
    });
  };
  const changeOpenQuestion = (id: QuestionId, open: boolean) => {
    selectedByUserRef.current = open ? id : null;
    if (open || search.question === id) updateSearch({ question: open ? id : undefined });
  };
  const openQuestionId =
    !global && activeTopic.questions.some(({ id }) => id === search.question)
      ? search.question
      : undefined;

  useEffect(() => {
    const localChange = selectedByUserRef.current === openQuestionId;
    selectedByUserRef.current = null;
    if (!openQuestionId || localChange) return;
    // The router resets document scroll when the newly mounted route has rendered.
    // Position the linked card after that reset, but never on a local accordion click.
    const frame = requestAnimationFrame(() => {
      document
        .getElementById(getQuestionElementId(openQuestionId))
        ?.scrollIntoView?.({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [openQuestionId]);

  return (
    <main className={styles.main}>
      <section className={styles.topicHeader}>
        <div>
          <span className={styles.sectionLabel}>
            {global
              ? 'Поиск и подборки'
              : plan
                ? `${plan.title} · Шаг ${stepIndex + 1} из ${plan.topics.length}`
                : 'Тема'}
          </span>
          <h2>{saved ? 'Закладки' : global ? 'Весь каталог' : activeTopic.title}</h2>
          <p>
            {saved
              ? 'Здесь собраны вопросы, которые вы сохранили в этом браузере. По ним можно пройти тест или пробное интервью.'
              : global
                ? 'Выберите вопрос, чтобы перейти к разбору в его теме. Поиск учитывает условия задач, примеры кода и ответы.'
                : activeTopic.description}
          </p>
          {!global && activeTopic.resources && (
            <div className={styles.resources}>
              {activeTopic.resources.map(({ label, url }) => (
                <a href={url} key={url} rel="noreferrer" target="_blank">
                  {label} <ExternalLink aria-hidden="true" size={13} />
                </a>
              ))}
            </div>
          )}
        </div>
        <PracticeActions preferSelection={global || filtered} plan={plan} selection={selection} />
      </section>

      <section aria-label="Поиск и фильтры" className={styles.controls}>
        <div className={styles.searchRow}>
          <TextField.Root
            aria-label="Поиск по вопросам"
            className={styles.search}
            onChange={(event) => changeQuery(event.currentTarget.value)}
            placeholder="Найти вопрос…"
            size="3"
            type="search"
            value={query}
          >
            <TextField.Slot>
              <Search aria-hidden="true" size={17} />
            </TextField.Slot>
          </TextField.Root>
          <select
            aria-label="Область поиска"
            className={styles.select}
            onChange={(event) => changeScope(event.currentTarget.value)}
            value={search.scope ?? 'topic'}
          >
            <option value="topic">{global ? `Тема: ${activeTopic.title}` : 'В этой теме'}</option>
            <option value="all">Во всём каталоге</option>
            <option value="saved">Закладки · {bookmarks.length}</option>
          </select>
        </div>
        <div className={styles.filterRow}>
          <SegmentedControl.Root
            aria-label="Фильтр вопросов"
            onValueChange={(value) =>
              updateSearch({
                filter: questionFilters.find((item) => item !== 'all' && item === value),
              })
            }
            size="2"
            value={filter}
          >
            <SegmentedControl.Item value="all">Все</SegmentedControl.Item>
            <SegmentedControl.Item value="learning">Изучаю</SegmentedControl.Item>
            <SegmentedControl.Item value="mastered">Изучено</SegmentedControl.Item>
          </SegmentedControl.Root>
          <select
            aria-label="Уровень сложности"
            className={styles.select}
            onChange={(event) =>
              updateSearch({
                level: questionLevels.find((item) => item === event.currentTarget.value),
              })
            }
            value={search.level ?? ''}
          >
            <option value="">Все уровни</option>
            {questionLevels.map((level) => (
              <option key={level} value={level}>
                {levelLabels[level]}
              </option>
            ))}
          </select>
          {filtered && (
            <button
              className={styles.textAction}
              onClick={() => {
                changeQuery('');
                updateSearch({ filter: undefined, level: undefined });
              }}
              type="button"
            >
              Сбросить
            </button>
          )}
        </div>
      </section>

      <div className={styles.resultsMeta}>
        <span aria-live="polite">{formatQuestionCount(count)}</span>
        <span>
          {global
            ? `Тем найдено: ${selection.length}`
            : `${progress.mastered}/${progress.total} изучено в теме`}
        </span>
      </div>

      {saved && bookmarks.length === 0 ? (
        <EmptyState
          title="В закладках пока пусто"
          description="Нажмите на значок закладки рядом со статусом вопроса или сохраните сложные вопросы после тренировки."
        />
      ) : global && count > 0 ? (
        <CatalogResults groups={selection} plan={plan} saved={saved} />
      ) : (
        <QuestionList
          filter={filter}
          onOpenQuestionChange={changeOpenQuestion}
          openQuestionId={openQuestionId}
          questions={selection[0]?.questions ?? []}
        />
      )}
      {search.scope !== 'all' && count === 0 && (
        <button className={styles.textAction} onClick={() => changeScope('all')} type="button">
          Искать во всём каталоге →
        </button>
      )}
      {!global && nextStep && (
        <Link
          className={styles.nextStep}
          params={{ topicId: nextStep.id }}
          search={{ track: plan?.id }}
          to={topicRoutePath}
        >
          Следующая тема: {nextStep.title} <ArrowRight aria-hidden="true" size={18} />
        </Link>
      )}
    </main>
  );
};
