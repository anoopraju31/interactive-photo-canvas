import { render, screen, userEvent } from '@testing-library/react-native';

import { PEN_COLORS } from '@/constants/colors';

import { ColorSwatches } from './color-swatches';

describe('ColorSwatches', () => {
  it('shows every preset with the current one selected', async () => {
    await render(<ColorSwatches value={PEN_COLORS[2].value} onChange={jest.fn()} />);

    expect(screen.getAllByRole('radio')).toHaveLength(PEN_COLORS.length);
    expect(screen.getByRole('radio', { name: PEN_COLORS[2].label })).toBeSelected();
    expect(screen.getByRole('radio', { name: PEN_COLORS[0].label })).not.toBeSelected();
  });

  it('reports the chosen colour', async () => {
    const onChange = jest.fn();
    await render(<ColorSwatches value={PEN_COLORS[0].value} onChange={onChange} />);

    await userEvent.press(screen.getByRole('radio', { name: 'Lime' }));

    expect(onChange).toHaveBeenCalledWith(PEN_COLORS.find((c) => c.id === 'lime')!.value);
  });
});
