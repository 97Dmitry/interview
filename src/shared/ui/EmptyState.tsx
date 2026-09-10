import { SearchX } from 'lucide-react';

type EmptyStateProps = Readonly<{
  title: string;
  description: string;
}>;

export const EmptyState = ({ title, description }: EmptyStateProps) => (
  <section aria-live="polite" className="empty-state">
    <SearchX aria-hidden="true" size={28} strokeWidth={1.6} />
    <div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  </section>
);
