import {
  Background,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type NodeTypes,
} from '@xyflow/react';
import { Button } from '@radix-ui/themes';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';

import { EventLoopNode, eventLoopHandleId, type EventLoopNodeType } from './EventLoopNode';
import styles from './EventLoopVisualization.module.css';
import { eventLoopSteps, type EventLoopArea, type EventLoopStep } from './event-loop-scenario';

const nodeTypes = { eventLoop: EventLoopNode } satisfies NodeTypes;

const areaLabels: Record<EventLoopArea, string> = {
  'call-stack': 'Call stack',
  'web-apis': 'Host APIs',
  microtasks: 'Microtask queue',
  tasks: 'Task queue',
  output: 'Console output',
};

const positions: Record<EventLoopArea, Readonly<{ x: number; y: number }>> = {
  'call-stack': { x: 20, y: 25 },
  'web-apis': { x: 300, y: 25 },
  microtasks: { x: 580, y: 25 },
  tasks: { x: 580, y: 205 },
  output: { x: 20, y: 205 },
};

/**
 * Each edge names the sides it leaves from and arrives at. Left as the default
 * right-to-left pair, the two return paths to the call stack and the drop to the
 * console output would loop back around their own nodes.
 */
const connect = (
  id: string,
  [source, sourceSide]: readonly [EventLoopArea, Position],
  [target, targetSide]: readonly [EventLoopArea, Position],
): Edge => ({
  id,
  source,
  sourceHandle: eventLoopHandleId(sourceSide, 'source'),
  target,
  targetHandle: eventLoopHandleId(targetSide, 'target'),
  type: 'smoothstep',
  markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--xy-edge-stroke)' },
});

const edges: Edge[] = [
  connect('stack-host', ['call-stack', Position.Right], ['web-apis', Position.Left]),
  connect('host-tasks', ['web-apis', Position.Bottom], ['tasks', Position.Left]),
  connect('microtasks-stack', ['microtasks', Position.Top], ['call-stack', Position.Top]),
  connect('tasks-stack', ['tasks', Position.Bottom], ['call-stack', Position.Left]),
  connect('stack-output', ['call-stack', Position.Bottom], ['output', Position.Top]),
];

const getAreaItems = (step: EventLoopStep, area: EventLoopArea): readonly string[] => {
  switch (area) {
    case 'call-stack':
      return step.callStack;
    case 'web-apis':
      return step.webApis;
    case 'microtasks':
      return step.microtasks;
    case 'tasks':
      return step.tasks;
    case 'output':
      return step.output;
  }
};

const areas = [
  'call-stack',
  'web-apis',
  'microtasks',
  'tasks',
  'output',
] as const satisfies readonly EventLoopArea[];
const firstStep: EventLoopStep = eventLoopSteps[0];

export const EventLoopVisualization = () => {
  const [stepIndex, setStepIndex] = useState(0);
  const currentStep: EventLoopStep = eventLoopSteps[stepIndex] ?? firstStep;
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === eventLoopSteps.length - 1;
  const nodes = useMemo<EventLoopNodeType[]>(
    () =>
      areas.map((area) => ({
        id: area,
        type: 'eventLoop',
        position: positions[area],
        selectable: false,
        focusable: false,
        ariaLabel: `${areaLabels[area]}: ${getAreaItems(currentStep, area).join(', ') || 'пусто'}`,
        data: {
          label: areaLabels[area],
          items: getAreaItems(currentStep, area),
          active: currentStep.activeAreas.includes(area),
        },
      })),
    [currentStep],
  );

  return (
    <section aria-label="Визуализация event loop" className={styles.visualization}>
      <div className={styles.stepHeader}>
        <span className={styles.stepCount}>
          Шаг {stepIndex + 1} из {eventLoopSteps.length}
        </span>
        <h4>{currentStep.title}</h4>
        <p>{currentStep.explanation}</p>
      </div>

      <div className={styles.canvas}>
        <ReactFlow
          aria-label="Схема выполнения event loop"
          edges={edges}
          elementsSelectable={false}
          fitView
          fitViewOptions={{ padding: 0.28 }}
          maxZoom={1.35}
          minZoom={0.65}
          nodeTypes={nodeTypes}
          nodes={nodes}
          nodesConnectable={false}
          nodesDraggable={false}
          nodesFocusable={false}
          panOnDrag
          zoomOnDoubleClick={false}
          zoomOnScroll={false}
        >
          <Background color="var(--gray-a5)" gap={20} size={1} />
        </ReactFlow>
      </div>

      <div className={styles.stepControls}>
        <Button
          color="gray"
          disabled={isFirstStep}
          onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
          variant="soft"
        >
          <ChevronLeft aria-hidden="true" size={17} />
          Назад
        </Button>
        <Button
          aria-label="Сначала"
          color="gray"
          disabled={isFirstStep}
          onClick={() => setStepIndex(0)}
          variant="ghost"
        >
          <RotateCcw aria-hidden="true" size={16} />
          Сначала
        </Button>
        <Button
          disabled={isLastStep}
          onClick={() => setStepIndex((index) => Math.min(eventLoopSteps.length - 1, index + 1))}
        >
          Следующий шаг
          <ChevronRight aria-hidden="true" size={17} />
        </Button>
      </div>
    </section>
  );
};
