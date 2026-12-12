import type { ComponentPropsWithoutRef } from 'react';

export type CalenderProps = ComponentPropsWithoutRef<'div'>;

// Starter component: replace this content with your calendar UI.
export function Calender({ children = 'Calender', ...props }: CalenderProps) {
  return <div {...props}>{children}</div>;
}
