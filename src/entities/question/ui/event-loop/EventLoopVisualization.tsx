import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import { StepControls } from '../StepControls';
import styles from './EventLoopVisualization.module.css';
import { eventLoopSteps, getAreaStates } from './event-loop-scenario';

const EventLoopCanvas = lazy(() =>
  import('./EventLoopCanvas').then(({ EventLoopCanvas }) => ({
    default: EventLoopCanvas,
  })),
);

export const EventLoopVisualization = () => {
  const [index, setIndex] = useState(0);
  const step = eventLoopSteps[index] ?? eventLoopSteps[0];
  const areas = getAreaStates(step);
  const container = useRef<HTMLElement>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    if (!container.current || typeof ResizeObserver === 'undefined') return;
    // A desktop dialog can be narrower than a tablet's full-width lesson.
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWide(entry.contentRect.width >= 850);
    });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  const compact = (
    <dl aria-label="Состояние event loop" className={styles.compact}>
      {areas.map(({ id, label, items, active }) => (
        <div data-active={active || undefined} key={id}>
          <dt>{label}</dt>
          <dd>{items.length ? items.join(id === 'output' ? ', ' : '\n') : 'пусто'}</dd>
        </div>
      ))}
    </dl>
  );

  return (
    <section aria-label="Визуализация event loop" className={styles.visualization} ref={container}>
      <div aria-atomic="true" aria-live="polite" className={styles.stepHeader}>
        <span className={styles.stepCount}>
          Шаг {index + 1} из {eventLoopSteps.length}
        </span>
        <h4>{step.title}</h4>
        <p>{step.explanation}</p>
      </div>
      {wide ? (
        <ErrorBoundary fallback={compact}>
          <Suspense fallback={compact}>
            <EventLoopCanvas areas={areas} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        compact
      )}
      <StepControls count={eventLoopSteps.length} index={index} onChange={setIndex} />
    </section>
  );
};
