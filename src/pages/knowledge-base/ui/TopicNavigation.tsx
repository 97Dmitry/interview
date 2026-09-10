import { ScrollArea } from '@radix-ui/themes';
import {
  Atom,
  Boxes,
  Braces,
  CodeXml,
  Database,
  FileType2,
  Globe2,
  Hexagon,
  Layers3,
  Server,
  type LucideIcon,
} from 'lucide-react';

import type { TopicId } from '@/entities/question';

import type { CatalogTopic } from '../model/knowledge-base';
import styles from './KnowledgeBasePage.module.css';

const topicIcons: Record<TopicId, LucideIcon> = {
  backend: Server,
  frontend: CodeXml,
  react: Atom,
  javascript: Braces,
  typescript: FileType2,
  nodejs: Hexagon,
  sql: Database,
  nosql: Layers3,
  'http-networking': Globe2,
  'system-design': Boxes,
};

type TopicNavigationProps = Readonly<{
  items: readonly CatalogTopic[];
  activeTopicId: TopicId;
  onSelect: (topicId: TopicId) => void;
  getProgress: (topic: CatalogTopic) => Readonly<{ mastered: number; total: number }>;
}>;

export const TopicNavigation = ({
  items,
  activeTopicId,
  onSelect,
  getProgress,
}: TopicNavigationProps) => (
  <nav aria-label="Темы" className={styles.topicNavigation}>
    <div className={styles.navigationHeading}>
      <span>Темы</span>
      <span>{items.length}</span>
    </div>
    <ScrollArea className={styles.topicScroll} scrollbars="vertical" type="hover">
      <ul className={styles.topicList}>
        {items.map((topic) => {
          const Icon = topicIcons[topic.id];
          const progress = getProgress(topic);

          return (
            <li key={topic.id}>
              <button
                aria-pressed={activeTopicId === topic.id}
                className={styles.topicButton}
                data-active={activeTopicId === topic.id || undefined}
                onClick={() => onSelect(topic.id)}
                type="button"
              >
                <span className={styles.topicIcon}>
                  <Icon aria-hidden="true" size={18} strokeWidth={1.7} />
                </span>
                <span className={styles.topicCopy}>
                  <span className={styles.topicTitle}>{topic.title}</span>
                  <span className={styles.topicCount}>
                    {progress.mastered}/{progress.total}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </ScrollArea>
  </nav>
);
