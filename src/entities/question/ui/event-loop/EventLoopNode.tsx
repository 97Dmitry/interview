import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { Fragment } from 'react';

import styles from './EventLoopVisualization.module.css';

type EventLoopNodeData = Readonly<{
  label: string;
  items: readonly string[];
  active: boolean;
}>;

export type EventLoopNodeType = Node<EventLoopNodeData, 'eventLoop'>;

const handleSides = [Position.Top, Position.Right, Position.Bottom, Position.Left] as const;

/**
 * Every side carries both a source and a target anchor so each edge can take the
 * shortest sensible path instead of being forced through one left-to-right pair
 * and wrapping around the node. The anchors are laid out but not painted: the
 * diagram is read-only, so connection dots would be decoration.
 */
export const eventLoopHandleId = (side: Position, type: 'source' | 'target') => `${side}-${type}`;

export const EventLoopNode = ({ data }: NodeProps<EventLoopNodeType>) => (
  <div className={styles.node} data-active={data.active || undefined}>
    {handleSides.map((side) => (
      <Fragment key={side}>
        <Handle
          className={styles.handle}
          id={eventLoopHandleId(side, 'target')}
          position={side}
          type="target"
        />
        <Handle
          className={styles.handle}
          id={eventLoopHandleId(side, 'source')}
          position={side}
          type="source"
        />
      </Fragment>
    ))}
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
  </div>
);
