import { IconButton, Progress, Theme } from '@radix-ui/themes';
import { BookOpenCheck, Monitor, Moon, Sun } from 'lucide-react';
import { useLayoutEffect } from 'react';

import { topics, useProgressStore } from '@/entities/question';
import { KnowledgeBasePage } from '@/pages/knowledge-base';

import styles from './App.module.css';
import { selectAppearance, useThemeStore, type ThemePreference } from './model/theme';

const totalQuestions = topics.reduce((total, topic) => total + topic.questions.length, 0);

const themeIcons: Record<ThemePreference, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

const themeLabels: Record<ThemePreference, string> = {
  light: 'светлая',
  dark: 'тёмная',
  system: 'системная',
};

const nextThemeLabels: Record<ThemePreference, string> = {
  light: 'тёмную',
  dark: 'системную',
  system: 'светлую',
};

export const App = () => {
  const statuses = useProgressStore((state) => state.statuses);
  const themePreference = useThemeStore((state) => state.theme);
  const appearance = useThemeStore(selectAppearance);
  const cycleTheme = useThemeStore((state) => state.cycleTheme);
  const masteredTotal = Object.values(statuses).filter((status) => status === 'mastered').length;
  const ThemeIcon = themeIcons[themePreference];
  const themeLabel = `Тема: ${themeLabels[themePreference]}. Переключить на ${nextThemeLabels[themePreference]}`;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = appearance;
  }, [appearance]);

  return (
    <Theme
      accentColor="blue"
      appearance={appearance}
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
              aria-label={themeLabel}
              color="gray"
              onClick={cycleTheme}
              radius="full"
              size="2"
              title={themeLabel}
              variant="soft"
            >
              <ThemeIcon aria-hidden="true" size={17} />
            </IconButton>
          </div>
        </header>

        <KnowledgeBasePage />
      </div>
    </Theme>
  );
};
