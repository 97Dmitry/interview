import { ScrollArea } from '@radix-ui/themes';
import { Link } from '@tanstack/react-router';
import {
  Atom,
  Binary,
  Boxes,
  Braces,
  CodeXml,
  Database,
  FileType2,
  FlaskConical,
  Globe2,
  Hexagon,
  Layers3,
  Server,
  ShieldCheck,
  type LucideIcon,
  Workflow,
} from 'lucide-react';

import type { TopicId } from '@/entities/question';

import type { CatalogTopic } from '../model/knowledge-base';
import { topicRoutePath } from '../model/search-params';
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
  nestjs: Workflow,
  testing: FlaskConical,
  security: ShieldCheck,
  algorithms: Binary,
};

type TopicNavigationProps = Readonly<{
  items: readonly CatalogTopic[];
  activeTopicId: TopicId;
  getProgress: (topic: CatalogTopic) => Readonly<{ mastered: number; total: number }>;
}>;

export const TopicNavigation = ({ items, activeTopicId, getProgress }: TopicNavigationProps) => (
  <nav aria-label="Темы" className={styles.topicNavigation}>
    <div className={styles.navigationHeading}>
      <span>Темы</span>
      <span>{items.length}</span>
    </div>
    <ScrollArea className={styles.topicScroll} scrollbars="both" type="hover">
      <ul className={styles.topicList}>
        {items.map((topic) => {
          const Icon = topicIcons[topic.id];
          const progress = getProgress(topic);
          const active = activeTopicId === topic.id;

          return (
            <li key={topic.id}>
              {/* The topic lives in the path, so this is a real link: middle
                  click, "open in new tab" and browser history all work. */}
              <Link
                aria-current={active ? 'page' : undefined}
                className={styles.topicButton}
                data-active={active || undefined}
                params={{ topicId: topic.id }}
                to={topicRoutePath}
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
              </Link>
            </li>
          );
        })}
      </ul>
    </ScrollArea>
  </nav>
);
