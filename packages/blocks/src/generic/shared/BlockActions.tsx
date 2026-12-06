import { Button } from '@ds/react';
import { cx } from '../../shared/cx';
import type { Alignment, BlockAction, LinkComponent } from '../../shared/section.props';
import * as styles from './BlockActions.css';

export interface BlockActionsProps {
  actions?: readonly BlockAction[] | undefined;
  align?: Alignment | undefined;
  linkComponent?: LinkComponent | undefined;
  /**
   * Style of the second action. `solid` (neutral) on surfaces whose colours an outline button is
   * not checked against, such as a hero scrim.
   */
  secondary?: 'outline' | 'solid' | undefined;
  className?: string;
}

/** Up to two link buttons: the first solid primary, the second an outline (or solid neutral). */
export function BlockActions({
  actions,
  align = 'start',
  linkComponent,
  secondary = 'outline',
  className,
}: BlockActionsProps) {
  if (!actions || actions.length === 0) return null;
  const Anchor = linkComponent ?? 'a';
  return (
    <div className={cx(styles.actions, styles.align[align], className)}>
      {actions.slice(0, 2).map((action, index) => (
        <Button
          key={`${action.href}-${action.label}`}
          asChild
          size="lg"
          variant={index === 0 ? 'solid' : secondary}
          tone={index === 0 ? 'primary' : 'neutral'}
        >
          <Anchor href={action.href}>{action.label}</Anchor>
        </Button>
      ))}
    </div>
  );
}
