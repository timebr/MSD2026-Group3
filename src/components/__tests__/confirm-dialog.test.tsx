import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { ConfirmDialog } from '@/components/confirm-dialog';

describe('ConfirmDialog', () => {
  it('shows the confirmation copy and forwards both actions', async () => {
    const onConfirm = jest.fn();
    const onDismiss = jest.fn();

    await render(
      <PaperProvider>
        <ConfirmDialog
          visible
          title="Cancel booking"
          message="Are you sure you want to cancel this booking?"
          cancelLabel="Keep booking"
          confirmLabel="Yes, cancel"
          destructive
          onConfirm={onConfirm}
          onDismiss={onDismiss}
        />
      </PaperProvider>,
    );

    expect(screen.getByText('Are you sure you want to cancel this booking?')).toBeTruthy();

    fireEvent.press(screen.getByText('Keep booking'));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    fireEvent.press(screen.getByText('Yes, cancel'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
