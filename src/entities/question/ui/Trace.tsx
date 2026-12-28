import { useState } from 'react';

import type { TraceBlock } from '../model/question';
import { StepControls } from './StepControls';
import styles from './Trace.module.css';

export const Trace = ({ block }: Readonly<{ block: TraceBlock }>) => {
  const [index, setIndex] = useState(0);
  const [operation, state, explanation] = block.steps[index] ?? block.steps[0];
  return (
    <section aria-label={block.title} className={styles.trace}>
      <h4>{block.title}</h4>
      <div aria-atomic="true" aria-live="polite" className={styles.step}>
        <span>
          Шаг {index + 1} из {block.steps.length}
        </span>
        <div className={styles.snapshot}>
          <code>{operation}</code>
          <samp>{state}</samp>
        </div>
        <p>{explanation}</p>
      </div>
      <StepControls count={block.steps.length} index={index} onChange={setIndex} />
    </section>
  );
};
