import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RadioGroup } from './RadioGroup';

const options = [
  { value: 'self', label: 'Cho tôi' },
  { value: 'relative', label: 'Cho người thân', description: 'Ví dụ: bố mẹ' },
];

describe('RadioGroup', () => {
  it('is a labelled group of radios with descriptions linked', () => {
    render(<RadioGroup label="Bạn đặt lịch cho ai?" name="who" options={options} />);
    expect(screen.getByRole('group', { name: 'Bạn đặt lịch cho ai?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Cho người thân' })).toHaveAccessibleDescription('Ví dụ: bố mẹ');
  });

  it('selects and reports the value', async () => {
    const onValueChange = vi.fn();
    render(<RadioGroup label="Ai?" name="who" options={options} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByText('Cho người thân'));
    expect(screen.getByRole('radio', { name: 'Cho người thân' })).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith('relative');
  });

  it('renders the legend as the page h1 when asked, and links errors', () => {
    render(<RadioGroup label="Bạn đặt lịch cho ai?" name="who" options={options} legendAsHeading error="Chọn người đi khám" id="who" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Bạn đặt lịch cho ai?' })).toBeInTheDocument();
    expect(document.getElementById('who')).toHaveAttribute('value', 'self');
    expect(screen.getByRole('group')).toHaveAccessibleDescription(/Lỗi: Chọn người đi khám/);
  });
});

describe('RadioGroup v2.1', () => {
  it('reports an error once for the whole group: one message, linked to the fieldset, no per-option errors', () => {
    const { container } = render(
      <RadioGroup
        label="8. Tăng huyết áp (I10)"
        name="q8"
        layout="row"
        error="Chọn Không hoặc Có"
        options={[
          { value: 'khong', label: 'Không' },
          { value: 'co', label: 'Có' },
        ]}
      />,
    );
    const group = screen.getByRole('group', { name: '8. Tăng huyết áp (I10)' });
    expect(screen.getAllByText('Chọn Không hoặc Có')).toHaveLength(1);
    expect(group).toHaveAttribute('data-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Lỗi: Chọn Không hoặc Có');
    // The options themselves carry no error text and no error styling hook.
    expect(container.querySelectorAll('[data-invalid]')).toHaveLength(1);
    for (const radio of screen.getAllByRole('radio')) expect(radio).not.toHaveAccessibleDescription();
    // The message carries the same sign as every field error, hidden from screen readers.
    const mark = container.querySelector('[data-part="error"] [data-part="mark"]');
    expect(mark).toHaveTextContent('!');
    expect(mark).toHaveAttribute('aria-hidden', 'true');
  });

  it('marks row layout and compact density, and arrow keys still move the choice', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        label="Phân loại sức khỏe"
        name="loai"
        layout="row"
        density="compact"
        onValueChange={onValueChange}
        options={['I', 'II', 'III', 'IV', 'V'].map((v) => ({ value: v, label: v }))}
      />,
    );
    const group = screen.getByRole('group', { name: 'Phân loại sức khỏe' });
    expect(group).toHaveAttribute('data-layout', 'row');
    expect(group).toHaveAttribute('data-density', 'compact');
    await userEvent.click(screen.getByRole('radio', { name: 'I' }));
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'II' })).toBeChecked();
    expect(onValueChange).toHaveBeenLastCalledWith('II');
  });

  it('defaults to a column of comfortable tiles (the v2 look)', () => {
    render(<RadioGroup label="Bạn đặt lịch cho ai?" name="who" options={[{ value: 'self', label: 'Cho tôi' }]} />);
    const group = screen.getByRole('group');
    expect(group).toHaveAttribute('data-layout', 'column');
    expect(group).toHaveAttribute('data-density', 'comfortable');
  });
});

describe('RadioGroup v2.4 pills', () => {
  const filters = [
    { value: 'can-lam', label: 'Cần điền hoặc sửa · 1.019' },
    { value: 'xem-lai', label: 'Sẵn sàng xem lại · 412' },
    { value: 'tat-ca', label: 'Tất cả · 2.033' },
  ];

  it('defaults to tiles', () => {
    render(<RadioGroup label="Ai?" name="who" options={options} />);
    expect(screen.getByRole('group')).toHaveAttribute('data-variant', 'tiles');
  });

  it('draws a list filter as pills that are still radios, with the checked one marked', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup label="Nhóm người" name="nhom" variant="pills" layout="wrap" density="compact" defaultValue="can-lam" options={filters} onValueChange={onValueChange} />,
    );
    const group = screen.getByRole('group', { name: 'Nhóm người' });
    expect(group).toHaveAttribute('data-variant', 'pills');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    const first = screen.getByRole('radio', { name: 'Cần điền hoặc sửa · 1.019' });
    expect(first).toBeChecked();
    expect(first.closest('[data-checked]')).not.toBeNull();

    await userEvent.click(screen.getByText('Tất cả · 2.033'));
    const all = screen.getByRole('radio', { name: 'Tất cả · 2.033' });
    expect(all).toBeChecked();
    expect(first).not.toBeChecked();
    expect(first.closest('[data-checked]')).toBeNull();
    expect(all.closest('[data-checked]')).not.toBeNull();
    expect(onValueChange).toHaveBeenLastCalledWith('tat-ca');
  });

  it('keeps the keyboard: Tab lands on the chosen pill and arrow keys move the choice', async () => {
    render(
      <>
        <button type="button">Trước</button>
        <RadioGroup label="Nhóm người" name="nhom" variant="pills" layout="wrap" defaultValue="xem-lai" options={filters} />
      </>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Trước' }));
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: 'Sẵn sàng xem lại · 412' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    const all = screen.getByRole('radio', { name: 'Tất cả · 2.033' });
    expect(all).toHaveFocus();
    expect(all).toBeChecked();
  });
});


it('keeps the payer name and keyboard navigation when a line icon is selected', async () => {
  const user = userEvent.setup();
  render(
    <RadioGroup name="payer" label="Đối tượng" options={[
      { value: 'self', label: 'Viện phí', lineIcon: 'card' },
      { value: 'insured', label: 'BHYT', lineIcon: 'shield', description: 'Tra thẻ' },
    ]} />
  );
  const icon = screen.getByText('Viện phí').querySelector('svg')!;
  expect(icon).toHaveAttribute('aria-hidden', 'true');
  await user.click(icon);
  expect(screen.getByRole('radio', { name: 'Viện phí' })).toBeChecked();
  await user.keyboard('{ArrowRight}');
  const insured = screen.getByRole('radio', { name: 'BHYT' });
  expect(insured).toBeChecked();
  expect(insured).toHaveAccessibleDescription('Tra thẻ');
});
