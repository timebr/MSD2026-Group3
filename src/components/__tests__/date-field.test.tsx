import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { DateField } from '@/components/date-field';

async function renderField({
  value = '',
  onChange = jest.fn(),
  disabledDate,
}: {
  value?: string;
  onChange?: (value: string) => void;
  disabledDate?: (date: Date) => boolean;
} = {}) {
  const view = await render(
    <PaperProvider>
      <DateField
        value={value}
        onChange={onChange}
        accessibilityLabel="Pick-up date"
        minimumDate={new Date(2026, 9, 1)}
        disabledDate={disabledDate}
      />
    </PaperProvider>,
  );
  return { ...view, onChange };
}

describe('DateField', () => {
  it('shows the selected value and opens the inline calendar', async () => {
    await renderField();

    expect(screen.getByText('Choose a date')).toBeTruthy();
    expect(screen.queryByLabelText('Availability calendar')).toBeNull();

    fireEvent.press(screen.getByRole('button', { name: 'Pick-up date' }));
    expect(await screen.findByLabelText('Availability calendar')).toBeTruthy();
    expect(screen.getByLabelText('Previous month')).toBeTruthy();
    expect(screen.getByLabelText('Next month')).toBeTruthy();
  });

  it('selects a date and closes the calendar', async () => {
    const onChange = jest.fn();
    await renderField({ onChange, value: '2026-10-05' });

    fireEvent.press(screen.getByRole('button', { name: 'Pick-up date' }));
    fireEvent.press(await screen.findByLabelText('2026-10-12'));

    expect(onChange).toHaveBeenCalledWith('2026-10-12');
    await waitFor(() => {
      expect(screen.queryByLabelText('Availability calendar')).toBeNull();
    });
  });

  it('does not select blocked dates', async () => {
    const onChange = jest.fn();
    await renderField({
      onChange,
      value: '2026-10-05',
      disabledDate: (date) => date.getDate() === 12 && date.getMonth() === 9,
    });

    fireEvent.press(screen.getByRole('button', { name: 'Pick-up date' }));
    const blockedDay = await screen.findByLabelText('2026-10-12');
    fireEvent.press(blockedDay);

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText('2026-10-12').props.accessibilityState.disabled).toBe(true);
  });
});
