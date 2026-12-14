import type { SVGAttributes } from 'react';
import { cx } from '../../../utils/cx';
import { lineIcons, type LineIconName } from './lineIcons';
import styles from './Icon.module.css';

export type LineIconProps = {
  name: LineIconName;
  size?: number;
  title?: string;
} & Omit<SVGAttributes<SVGSVGElement>, 'name' | 'children'>;

/** Decorative by default. Name the button itself when it has no visible text. */
export function LineIcon({ name, size = 20, title, className, ...rest }: LineIconProps) {
  const glyph = lineIcons[name];
  if (!glyph) return null;
  return (
    <svg
      {...rest}
      className={cx(styles.Icon, className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d={glyph.d} />
    </svg>
  );
}
