import { Button } from '@radix-ui/themes';
import { Link } from '@tanstack/react-router';

import { topics } from '@/entities/question';
import { topicRoutePath } from '@/pages/knowledge-base';
import { EmptyState } from '@/shared/ui';

import styles from './App.module.css';

export const TopicNotFound = () => (
  <div className={styles.notFound}>
    <EmptyState description="Проверьте адрес: такой темы в каталоге нет." title="Тема не найдена" />
    <Button asChild size="3">
      <Link params={{ topicId: topics[0].id }} to={topicRoutePath}>
        Открыть первую тему
      </Link>
    </Button>
  </div>
);
