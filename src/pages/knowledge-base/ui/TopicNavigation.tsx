import { Link } from '@tanstack/react-router';
import {
  Atom,
  Binary,
  Boxes,
  Braces,
  BrainCircuit,
  BriefcaseBusiness,
  ChartColumn,
  CircleGauge,
  ClipboardCheck,
  Cloud,
  CodeXml,
  Container,
  Cpu,
  Database,
  DatabaseZap,
  FileType2,
  FlaskConical,
  GitBranch,
  Globe2,
  Hexagon,
  LayoutTemplate,
  Layers3,
  ListChecks,
  MessagesSquare,
  Network,
  Puzzle,
  Plug,
  RadioTower,
  Server,
  ShieldCheck,
  Smartphone,
  SquareTerminal,
  type LucideIcon,
  Users,
  Workflow,
} from 'lucide-react';
import { useEffect, useRef } from 'react';

import type { ProgressState, TopicId } from '@/entities/question';

import { catalog, countQuestions, getTopicProgress } from '../model/knowledge-base';
import { topicRoutePath } from '../model/search-params';
import { catalogSections, studyPlans, type StudyPlan } from '../model/study-plans';
import styles from './KnowledgeBasePage.module.css';

const topicIcons: Record<TopicId, LucideIcon> = {
  backend: Server,
  frontend: CodeXml,
  react: Atom,
  javascript: Braces,
  typescript: FileType2,
  go: CodeXml,
  rust: Boxes,
  csharp: Braces,
  python: SquareTerminal,
  java: CodeXml,
  nodejs: Hexagon,
  sql: Database,
  nosql: Layers3,
  'http-networking': Globe2,
  'system-design': Boxes,
  nestjs: Workflow,
  testing: FlaskConical,
  security: ShieldCheck,
  algorithms: Binary,
  interview: BriefcaseBusiness,
  behavioral: MessagesSquare,
  'live-coding': SquareTerminal,
  'sql-practice': DatabaseZap,
  'design-cases': Network,
  'software-design': Puzzle,
  'operating-systems': Cpu,
  git: GitBranch,
  devops: Container,
  messaging: RadioTower,
  sre: CircleGauge,
  'html-css': LayoutTemplate,
  'api-design': Plug,
  'qa-practice': ClipboardCheck,
  'systems-analysis': ListChecks,
  'data-engineering': Workflow,
  analytics: ChartColumn,
  'machine-learning': BrainCircuit,
  cloud: Cloud,
  mobile: Smartphone,
  leadership: Users,
};

type TopicNavigationProps = Readonly<{
  activeTopicId: TopicId;
  plan: StudyPlan | undefined;
  statuses: ProgressState['statuses'];
  onPlanChange: (planId: string) => void;
  onTopicChange: (topicId: string) => void;
}>;

export const TopicNavigation = ({
  activeTopicId,
  plan,
  statuses,
  onPlanChange,
  onTopicChange,
}: TopicNavigationProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sections = plan ? [{ title: 'Шаги плана', topics: plan.topics }] : catalogSections;
  const completed = plan?.topics.reduce(
    (sum, topic) => sum + getTopicProgress(topic, statuses).mastered,
    0,
  );

  useEffect(() => {
    const nav = scrollRef.current;
    const active = nav?.querySelector<HTMLElement>('[data-active]');
    if (!nav || !active || !nav.clientHeight) return;
    if (active.offsetTop < nav.scrollTop) {
      nav.scrollTop = active.offsetTop - 48;
    } else if (active.offsetTop + active.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = active.offsetTop + active.offsetHeight - nav.clientHeight + 8;
    }
  }, [activeTopicId, plan]);

  return (
    <nav aria-label="Темы" className={styles.topicNavigation}>
      <label className={styles.field}>
        <span>План подготовки</span>
        <select
          className={styles.select}
          onChange={(event) => onPlanChange(event.currentTarget.value)}
          value={plan?.id ?? ''}
        >
          <option value="">Все темы · {catalog.length}</option>
          {studyPlans.map(({ id, title }) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>
      </label>

      <label className={`${styles.field} ${styles.mobileTopics}`}>
        <span>Тема</span>
        <select
          className={styles.select}
          onChange={(event) => onTopicChange(event.currentTarget.value)}
          value={activeTopicId}
        >
          {sections.map((section) => (
            <optgroup key={section.title} label={section.title}>
              {section.topics.map((topic) => {
                const progress = getTopicProgress(topic, statuses);
                return (
                  <option key={topic.id} value={topic.id}>
                    {topic.title} · {progress.mastered}/{progress.total}
                  </option>
                );
              })}
            </optgroup>
          ))}
        </select>
      </label>

      <div className={styles.topicScroll} ref={scrollRef}>
        {plan && (
          <div className={styles.planInfo}>
            <p>{plan.goal}</p>
            <strong>
              Изучено по плану: {completed} из {countQuestions(plan.topics)}
            </strong>
          </div>
        )}
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className={styles.navigationHeading}>{section.title}</h2>
            <ul className={styles.topicList}>
              {section.topics.map((topic, index) => {
                const Icon = topicIcons[topic.id];
                const { mastered, total } = getTopicProgress(topic, statuses);
                const active = activeTopicId === topic.id;

                return (
                  <li key={topic.id}>
                    <Link
                      aria-current={active ? 'page' : undefined}
                      className={styles.topicButton}
                      data-active={active || undefined}
                      data-done={mastered === total || undefined}
                      params={{ topicId: topic.id }}
                      search={{ track: plan?.id }}
                      to={topicRoutePath}
                    >
                      <span aria-hidden="true" className={styles.topicIcon}>
                        {plan ? index + 1 : <Icon size={17} strokeWidth={1.7} />}
                      </span>
                      <span className={styles.topicTitle}>{topic.title}</span>
                      <span className={styles.topicCount}>
                        {mastered}/{total}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
};
