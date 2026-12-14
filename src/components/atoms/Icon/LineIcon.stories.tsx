import type { Meta, StoryObj } from '@storybook/react';
import { LineIcon } from './LineIcon';
import { lineIcons, lineIconNames } from './lineIcons';
import styles from './LineGallery.module.css';

const meta = {
  title: 'Atoms/LineIcon',
  component: LineIcon,
  args: { name: 'stethoscope', size: 24 },
  argTypes: { name: { control: 'select', options: lineIconNames } },
} satisfies Meta<typeof LineIcon>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Gallery: Story = {
  render: () => (
    <div className={styles.Grid}>
      {lineIconNames.map(name => (
        <div key={name} className={styles.Item}>
          <LineIcon name={name} size={28} />
          <strong>{lineIcons[name].label}</strong>
          <code>{name}</code>
        </div>
      ))}
    </div>
  ),
};
