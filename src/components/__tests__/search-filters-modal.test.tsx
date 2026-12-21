import { act, fireEvent, render, within } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { SearchFiltersModal } from '@/components/search-filters-modal';
import type { CarFilters } from '@/models/car';
import type { Location } from '@/models/location';

const locations: Location[] = [
  { id: 'loc-cph', name: 'Copenhagen Airport', address: 'Copenhagen' },
  { id: 'loc-aarhus', name: 'Aarhus Central Station', address: 'Aarhus' },
];

describe('SearchFiltersModal', () => {
  it('filters locations by text and applies typed filters', async () => {
    const onChange = jest.fn();
    const onClose = jest.fn();
    const onClear = jest.fn();

    const renderWithValue = (value: CarFilters) => (
      <PaperProvider>
        <SearchFiltersModal
          visible
          locations={locations}
          value={value}
          onChange={onChange}
          onClose={onClose}
          onClear={onClear}
        />
      </PaperProvider>
    );

    const view = await render(renderWithValue({ locationId: 'loc-cph', type: 'suv', maxPricePerDay: 60 }));
    const { getByLabelText, queryByLabelText } = view;
    const press = async (label: string) => {
      await act(async () => {
        fireEvent.press(getByLabelText(label));
      });
    };

    for (const label of [
      'Search filters',
      'Search pick-up location',
      'Pick-up location options',
      'Search drop-off location',
      'Drop-off location options',
      'Car type',
      'Max price per day',
      'Clear filters',
      'Done',
    ]) {
      expect(getByLabelText(label)).toBeTruthy();
    }
    expect(queryByLabelText('Any')).toBeNull();

    await act(async () => {
      fireEvent.changeText(getByLabelText('Search pick-up location'), 'Aar');
    });

    const pickupGroup = within(view.getByLabelText('Pick-up location options'));
    await act(async () => {
      fireEvent.press(pickupGroup.getByLabelText('Aarhus Central Station'));
    });
    expect(onChange).toHaveBeenCalledWith({
      locationId: 'loc-aarhus',
      dropoffLocationId: undefined,
      type: 'suv',
      maxPricePerDay: 60,
    });

    onChange.mockClear();
    await view.rerender(renderWithValue({ locationId: 'loc-aarhus', type: 'suv', maxPricePerDay: 60 }));
    await act(async () => {
      fireEvent.press(within(view.getByLabelText('Pick-up location options')).getByLabelText('Aarhus Central Station'));
    });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ locationId: undefined }));

    onChange.mockClear();
    await act(async () => {
      fireEvent.changeText(getByLabelText('Max price per day'), '40');
    });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ maxPricePerDay: 40 }));

    onChange.mockClear();
    await act(async () => {
      fireEvent.changeText(getByLabelText('Max price per day'), '');
    });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ maxPricePerDay: undefined }));

    await act(async () => {
      fireEvent.changeText(getByLabelText('Search drop-off location'), 'Copen');
    });
    const dropoffGroup = within(view.getByLabelText('Drop-off location options'));
    await act(async () => {
      fireEvent.press(dropoffGroup.getByLabelText('Copenhagen Airport'));
    });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ dropoffLocationId: 'loc-cph' }));

    await press('Clear filters');
    expect(onClear).toHaveBeenCalledWith({
      locationId: undefined,
      dropoffLocationId: undefined,
      type: undefined,
      maxPricePerDay: undefined,
    });

    await press('Done');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
