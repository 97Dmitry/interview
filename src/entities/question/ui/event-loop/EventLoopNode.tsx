import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';

import styles from './EventLoopVisualization.module.css';

type EventLoopNodeData = Readonly<{
  label: string;
  items: readonly string[];
  active: boolean;
}>;

export type EventLoopNodeType = Node<EventLoopNodeData, 'eventLoop'>;

export const EventLoopNode = ({ data }: NodeProps<EventLoopNodeType>) => (
  <div className={styles.node} data-active={data.active || undefined}>
    <Handle className={styles.handle} position={Position.Left} type="target" />
    <span className={styles.nodeLabel}>{data.label}</span>
    {data.items.length === 0 ? (
      <span className={styles.emptyNode}>пусто</span>
    ) : (
      <ul className={styles.nodeItems}>
        {data.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    )}
    <Handle className={styles.handle} position={Position.Right} type="source" />
  </div>
);
