import { IconButton, Progress, Theme } from '@radix-ui/themes';
import { BookOpenCheck, Moon, Sun } from 'lucide-react';
import { useLayoutEffect } from 'react';

import { topics, useProgressStore } from '@/entities/question';
import { KnowledgeBasePage } from '@/pages/knowledge-base';

import styles from './App.module.css';
import { useThemeStore } from './model/theme';

const totalQuestions = topics.reduce((total, topic) => total + topic.questions.length, 0);

export const App = () => {
  const statuses = useProgressStore((state) => state.statuses);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const masteredTotal = Object.values(statuses).filter((status) => status === 'mastered').length;
  const nextThemeLabel = theme === 'light' ? 'Включить тёмную тему' : 'Включить светлую тему';

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <Theme
      accentColor="blue"
      appearance={theme}
      grayColor="slate"
      panelBackground="solid"
      radius="large"
    >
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

          <div className={styles.headerTools}>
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

            <IconButton
              aria-label={nextThemeLabel}
              color="gray"
              onClick={toggleTheme}
              radius="full"
              size="2"
              title={nextThemeLabel}
              variant="soft"
            >
              {theme === 'light' ? (
                <Moon aria-hidden="true" size={17} />
              ) : (
                <Sun aria-hidden="true" size={17} />
              )}
            </IconButton>
          </div>
        </header>

        <KnowledgeBasePage />
      </div>
    </Theme>
  );
};
