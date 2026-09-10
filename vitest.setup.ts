import '@testing-library/jest-dom/vitest';

class ResizeObserverMock implements ResizeObserver {
  observe(): void {}

  unobserve(): void {}

  disconnect(): void {}
}

globalThis.ResizeObserver = ResizeObserverMock;

// jsdom has no window scrolling, and the router resets it on topic navigation.
globalThis.scrollTo = () => {};

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});
