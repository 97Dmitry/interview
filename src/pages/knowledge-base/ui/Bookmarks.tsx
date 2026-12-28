import { Button } from '@radix-ui/themes';
import { Bookmark } from 'lucide-react';

import { getQuestionById, useProgressStore, type QuestionId } from '@/entities/question';

import styles from './Bookmarks.module.css';

export const BookmarkButton = ({ id }: Readonly<{ id: QuestionId }>) => {
  const saved = useProgressStore((state) => state.bookmarks.includes(id));
  const setBookmarked = useProgressStore((state) => state.setBookmarked);

  return (
    <button
      aria-label={`Закладка: ${getQuestionById(id)?.title ?? id}`}
      aria-pressed={saved}
      className={styles.bookmark}
      onClick={() => setBookmarked([id], !saved)}
      title={saved ? 'Убрать из закладок' : 'Добавить в закладки'}
      type="button"
    >
      <Bookmark aria-hidden="true" fill={saved ? 'currentColor' : 'none'} size={18} />
    </button>
  );
};

export const SaveForLater = ({ ids }: Readonly<{ ids: readonly QuestionId[] }>) => {
  const bookmarks = useProgressStore((state) => state.bookmarks);
  const setBookmarked = useProgressStore((state) => state.setBookmarked);
  const saved = ids.every((id) => bookmarks.includes(id));

  return (
    <div className={styles.group}>
      <Button disabled={saved} onClick={() => setBookmarked(ids, true)} variant="soft">
        <Bookmark aria-hidden="true" size={16} />
        {saved ? 'В закладках' : 'Добавить в закладки'}
      </Button>
      <span aria-live="polite">
        {saved && 'Для новой тренировки выберите «Закладки» в области поиска.'}
      </span>
    </div>
  );
};
