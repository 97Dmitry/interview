import { Button } from '@radix-ui/themes';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

import styles from './StepControls.module.css';

type StepControlsProps = Readonly<{
  index: number;
  count: number;
  onChange: (index: number) => void;
}>;

export const StepControls = ({ index, count, onChange }: StepControlsProps) => (
  <div className={styles.controls}>
    <Button
      aria-label="Назад"
      color="gray"
      disabled={index === 0}
      onClick={() => onChange(index - 1)}
      title="Назад"
      variant="soft"
    >
      <ChevronLeft aria-hidden="true" size={17} />
      <span>Назад</span>
    </Button>
    <Button
      aria-label="Сначала"
      color="gray"
      disabled={index === 0}
      onClick={() => onChange(0)}
      title="Сначала"
      variant="ghost"
    >
      <RotateCcw aria-hidden="true" size={16} />
      <span>Сначала</span>
    </Button>
    <Button
      aria-label="Следующий шаг"
      disabled={index === count - 1}
      onClick={() => onChange(index + 1)}
      title="Следующий шаг"
    >
      <span>Следующий шаг</span>
      <ChevronRight aria-hidden="true" size={17} />
    </Button>
  </div>
);
