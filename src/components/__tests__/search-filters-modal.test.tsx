import { act, fireEvent, render } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { SearchFiltersModal } from '@/components/search-filters-modal';
import type { CarFilters } from '@/models/car';
import type { Location } from '@/models/location';

const locations: Location[] = [
  { id: 'loc-cph', name: 'Copenhagen', address: 'Copenhagen' },
  { id: 'loc-aarhus', name: 'Aarhus', address: 'Aarhus' },
];

describe('SearchFiltersModal', () => {
  it('shows the options with their accessibility labels and applies, deselects and clears filters', async () => {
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
    const { getByLabelText } = view;
    const press = async (label: string) => {
      await act(async () => {
        fireEvent.press(getByLabelText(label));
      });
    };

    for (const label of [
      'Search filters',
      'Pick-up location',
      'Copenhagen',
      'Aarhus',
      'Car type',
      'city',
      'suv',
      'estate',
      'van',
      'luxury',
      'Max price per day',
      'Any',
      '40',
      '60',
      '80',
      'Clear filters',
      'Done',
    ]) {
      expect(getByLabelText(label)).toBeTruthy();
    }

    await press('Aarhus');
    expect(onChange).toHaveBeenCalledWith({ locationId: 'loc-aarhus', type: 'suv', maxPricePerDay: 60 });

    await press('estate');
    expect(onChange).toHaveBeenCalledWith({ locationId: 'loc-cph', type: 'estate', maxPricePerDay: 60 });

    await press('40');
    expect(onChange).toHaveBeenCalledWith({ locationId: 'loc-cph', type: 'suv', maxPricePerDay: 40 });

    onChange.mockClear();
    await view.rerender(renderWithValue({ locationId: 'loc-cph', type: 'city', maxPricePerDay: 40 }));

    await press('Copenhagen');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ locationId: undefined }));

    await press('city');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ type: undefined }));

    await press('40');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ maxPricePerDay: undefined }));

    await press('Any');
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ maxPricePerDay: undefined }));

    await press('Clear filters');
    expect(onClear).toHaveBeenCalledWith({ locationId: undefined, type: undefined, maxPricePerDay: undefined });

    await press('Done');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
