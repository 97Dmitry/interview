import { Button } from '@radix-ui/themes';
import type { FallbackProps } from 'react-error-boundary';

export const ErrorFallback = ({ resetErrorBoundary }: FallbackProps) => (
  <div className="error-fallback" role="alert">
    <strong>Интерактивная схема недоступна</strong>
    <span>Текстовое объяснение выше сохранено.</span>
    <Button color="gray" onClick={resetErrorBoundary} size="2" variant="soft">
      Попробовать снова
    </Button>
  </div>
);
