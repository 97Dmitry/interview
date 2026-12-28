import { Button, Dialog } from '@radix-ui/themes';
import { ListChecks } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import type { QuestionId } from '@/entities/question';

import styles from './KnowledgeBasePage.module.css';
import type { SessionProps } from './SessionSetup';

const QuizPanel = lazy(() =>
  import('./QuizPanel').then(({ QuizPanel }) => ({ default: QuizPanel })),
);

type QuizSource = Omit<SessionProps, 'onClose'> | Readonly<{ lessonId: QuestionId }>;

const Loading = () => (
  <>
    <Dialog.Title>Тест с проверкой</Dialog.Title>
    <Dialog.Description>
      <output>Загружаем задания…</output>
    </Dialog.Description>
    <Dialog.Close>
      <Button variant="soft">Отмена</Button>
    </Dialog.Close>
  </>
);

const QuizUnavailable = () => (
  <>
    <Dialog.Title>Тест недоступен</Dialog.Title>
    <Dialog.Description role="alert">Проверьте соединение и обновите страницу.</Dialog.Description>
    <Dialog.Close>
      <Button variant="soft">Закрыть</Button>
    </Dialog.Close>
  </>
);

export const QuizDialog = (source: QuizSource) => {
  const [open, setOpen] = useState(false);
  const single = 'lessonId' in source;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button size={single ? '2' : '3'} variant="soft">
          <ListChecks aria-hidden="true" size={18} />
          {single ? 'Проверить себя' : 'Тест с проверкой'}
        </Button>
      </Dialog.Trigger>
      <Dialog.Content className={styles.reviewDialog} maxWidth="46rem">
        <ErrorBoundary FallbackComponent={QuizUnavailable}>
          <Suspense fallback={<Loading />}>
            <QuizPanel {...source} onClose={() => setOpen(false)} />
          </Suspense>
        </ErrorBoundary>
      </Dialog.Content>
    </Dialog.Root>
  );
};
