import '@xyflow/react/dist/style.css';

import {
  Background,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type NodeTypes,
} from '@xyflow/react';

import { EventLoopNode, eventLoopHandleId, type EventLoopNodeType } from './EventLoopNode';
import styles from './EventLoopVisualization.module.css';
import type { AreaState, EventLoopArea } from './event-loop-scenario';

const nodeTypes = { eventLoop: EventLoopNode } satisfies NodeTypes;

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

export const EventLoopCanvas = ({ areas }: Readonly<{ areas: readonly AreaState[] }>) => {
  const nodes = areas.map<EventLoopNodeType>(({ id, label, items, active }) => ({
    id,
    type: 'eventLoop',
    position: positions[id],
    selectable: false,
    focusable: false,
    ariaLabel: `${label}: ${items.join(', ') || 'пусто'}`,
    data: { label, items: id === 'output' && items.length ? [items.join(', ')] : items, active },
  }));

  return (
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
  );
};
