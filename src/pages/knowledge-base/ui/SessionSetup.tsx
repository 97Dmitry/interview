import { Button, Dialog } from '@radix-ui/themes';
import { useState } from 'react';

import { levelLabels, questionLevels, type QuestionId } from '@/entities/question';

import {
  createScenario,
  getScenarioSchedule,
  type InterviewStage,
} from '../model/interview-scenario';
import {
  catalog,
  countQuestions,
  filterTopics,
  formatQuestionCount,
  type CatalogTopic,
} from '../model/knowledge-base';
import { createInterviewQueue } from '../model/review-session';
import { getPlan, studyPlans, type StudyPlan } from '../model/study-plans';
import styles from './KnowledgeBasePage.module.css';

export type SessionProps = Readonly<{
  plan: StudyPlan | undefined;
  preferSelection?: boolean;
  selection: readonly CatalogTopic[];
  onClose: () => void;
}>;

type SetupProps = SessionProps &
  Readonly<{
    onStart: (queue: readonly QuestionId[], seconds: number) => void;
  }> &
  (
    | Readonly<{ quiz: true; onScenario?: never }>
    | Readonly<{ quiz?: false; onScenario: (stages: readonly InterviewStage[]) => void }>
  );

export const SessionSetup = ({
  plan,
  preferSelection,
  selection,
  onClose,
  onStart,
  quiz,
  onScenario,
}: SetupProps) => {
  const [structured, setStructured] = useState(false);
  const [source, setSource] = useState<string>(plan && !preferSelection ? plan.id : 'selection');
  const [difficulty, setDifficulty] = useState('');
  const [limit, setLimit] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const level = questionLevels.find((value) => value === difficulty);
  const pool = source === 'selection' ? selection : (getPlan(source)?.topics ?? catalog);
  const available = level
    ? filterTopics(pool, { level, query: '', filter: 'all', statuses: {} })
    : pool;
  const total = countQuestions(available);
  const size = Math.min(limit, total);

  return (
    <>
      <Dialog.Title className={styles.reviewTitle}>
        {quiz ? 'Тест с проверкой' : 'Пробное интервью'}
      </Dialog.Title>
      <Dialog.Description className={styles.reviewSummary}>
        {quiz
          ? 'Решите новые примеры по материалам карточек. После каждого ответа вы увидите объяснение. Результат теста не меняет отметки об изучении.'
          : 'Ответьте без подсказок, затем сравните с разбором и оцените себя. Черновики удаляются при закрытии окна. Код не исполняется.'}
      </Dialog.Description>
      {onScenario && (
        <label className={styles.field}>
          <span>Формат интервью</span>
          <select
            className={styles.select}
            onChange={(event) => setStructured(event.currentTarget.value === 'scenario')}
            value={structured ? 'scenario' : 'questions'}
          >
            <option value="questions">Подборка вопросов</option>
            <option value="scenario">По этапам · 30 минут</option>
          </select>
        </label>
      )}
      {structured && onScenario ? (
        <ScenarioSetup
          initialPlan={getPlan(source) ?? plan ?? studyPlans[0]}
          onClose={onClose}
          onStart={onScenario}
        />
      ) : (
        <>
          <div className={styles.setup}>
            <label className={styles.field}>
              <span>Набор вопросов</span>
              <select
                className={styles.select}
                onChange={(event) => {
                  setSource(event.currentTarget.value);
                  setDifficulty('');
                }}
                value={source}
              >
                <option disabled={!selection.length} value="selection">
                  Текущая выборка · {formatQuestionCount(countQuestions(selection))}
                </option>
                <option value="catalog">Весь каталог</option>
                <optgroup label="Планы подготовки">
                  {studyPlans.map(({ id, title }) => (
                    <option key={id} value={id}>
                      {title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            <label className={styles.field}>
              <span>Сложность</span>
              <select
                className={styles.select}
                onChange={(event) => setDifficulty(event.currentTarget.value)}
                value={difficulty}
              >
                <option value="">Все уровни в наборе</option>
                {questionLevels.map((item) => (
                  <option key={item} value={item}>
                    {levelLabels[item]}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Лимит вопросов</span>
              <select
                className={styles.select}
                onChange={(event) => setLimit(Number(event.currentTarget.value))}
                value={limit}
              >
                {[1, 3, 5, 10, 15, 20].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            {!quiz && (
              <label className={styles.field}>
                <span>Время на вопрос</span>
                <select
                  className={styles.select}
                  onChange={(event) => setSeconds(Number(event.currentTarget.value))}
                  value={seconds}
                >
                  <option value={0}>Без таймера</option>
                  {[1, 2, 5, 10, 20].map((minutes) => (
                    <option key={minutes} value={minutes * 60}>
                      {minutes} мин
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          <p aria-live="polite" className={styles.reviewTip}>
            {size === 0
              ? `${quiz ? 'Нет заданий с проверкой' : 'Подходящих вопросов нет'}. Выберите другой уровень или набор.`
              : `В сессии: ${formatQuestionCount(size)} без повторов. Доступно: ${total}.${seconds ? ' После сигнала таймера можно дописать ответ.' : ''}`}
          </p>
          <div className={styles.reviewActions}>
            <Button color="gray" onClick={onClose} size="3" variant="soft">
              Отмена
            </Button>
            <Button
              disabled={!size}
              onClick={() => onStart(createInterviewQueue(available, size), seconds)}
              size="3"
            >
              {quiz ? 'Начать тест' : 'Начать интервью'}
            </Button>
          </div>
        </>
      )}
    </>
  );
};

const ScenarioSetup = ({
  initialPlan,
  onClose,
  onStart,
}: Readonly<{
  initialPlan: StudyPlan;
  onClose: () => void;
  onStart: (stages: readonly InterviewStage[]) => void;
}>) => {
  const [role, setRole] = useState<StudyPlan>(initialPlan);
  const [timed, setTimed] = useState(true);
  const schedule = getScenarioSchedule(role);
  return (
    <>
      <label className={styles.field}>
        <span>Профиль собеседования</span>
        <select
          className={styles.select}
          onChange={(event) => setRole(getPlan(event.currentTarget.value) ?? initialPlan)}
          value={role.id}
        >
          {studyPlans.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </label>
      <ol className={styles.schedule} aria-label="Этапы собеседования">
        {schedule.map(({ label, minutes }) => (
          <li key={label}>
            {label} <span>{minutes} мин</span>
          </li>
        ))}
      </ol>
      <label className={styles.timerChoice}>
        <input
          checked={timed}
          onChange={(event) => setTimed(event.currentTarget.checked)}
          type="checkbox"
        />
        Показывать таймер по этапам
      </label>
      <p className={styles.reviewTip}>
        Вопросы подбираются по профилю без фильтров каталога. Таймер подсказывает темп. После
        сигнала можно дописать ответ.
      </p>
      <div className={styles.reviewActions}>
        <Button color="gray" onClick={onClose} size="3" variant="soft">
          Отмена
        </Button>
        <Button onClick={() => onStart(createScenario(schedule, timed))} size="3">
          Начать интервью
        </Button>
      </div>
    </>
  );
};
