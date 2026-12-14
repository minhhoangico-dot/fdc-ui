import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LineIcon, lineIconNames, lineIcons, iconNames } from './index';

describe('LineIcon', () => {
  it('keeps both catalogues independent', () => {
    expect(iconNames.length).toBeGreaterThanOrEqual(24);
    expect(lineIconNames).toHaveLength(72);
    expect(new Set(lineIconNames.map(name => lineIcons[name].d)).size).toBe(72);
  });

  it('uses the current color and hides a decorative glyph', () => {
    const { container } = render(<LineIcon name="vitals" />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('stroke')).toBe('currentColor');
    expect(svg?.getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('names an informative glyph', () => {
    render(<LineIcon name="printer" title="In phiếu" size={24} />);
    expect(screen.getByRole('img', { name: 'In phiếu' }).getAttribute('width')).toBe('24');
  });
});
