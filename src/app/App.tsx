import { Progress, Theme } from '@radix-ui/themes';
import { BookOpenCheck } from 'lucide-react';

import { topics, useProgressStore } from '@/entities/question';
import { KnowledgeBasePage } from '@/pages/knowledge-base';

import styles from './App.module.css';

const totalQuestions = topics.reduce((total, topic) => total + topic.questions.length, 0);

export const App = () => {
  const statuses = useProgressStore((state) => state.statuses);
  const masteredTotal = Object.values(statuses).filter((status) => status === 'mastered').length;

  return (
    <Theme accentColor="blue" grayColor="slate" panelBackground="solid" radius="large">
      <div className={styles.shell}>
        <header className={styles.topBar}>
          <div className={styles.brand}>
            <span aria-hidden="true" className={styles.brandMark}>
              <BookOpenCheck size={21} strokeWidth={1.7} />
            </span>
            <div>
              <span className={styles.eyebrow}>Interview // KB</span>
              <h1>База знаний</h1>
            </div>
          </div>

          <div className={styles.overallProgress}>
            <div className={styles.progressCopy}>
              <span>Общий прогресс</span>
              <strong>
                {masteredTotal} из {totalQuestions} изучено
              </strong>
            </div>
            <Progress
              aria-label="Общий прогресс"
              max={totalQuestions}
              size="2"
              value={masteredTotal}
            />
          </div>
        </header>

        <KnowledgeBasePage />
      </div>
    </Theme>
  );
};
