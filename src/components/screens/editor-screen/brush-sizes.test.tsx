import { render, screen, userEvent } from '@testing-library/react-native';

import { BRUSH_SIZES } from '@/constants/brush-sizes';

import { BrushSizes } from './brush-sizes';

describe('BrushSizes', () => {
  it('shows three sizes with the current one selected', async () => {
    await render(<BrushSizes value={BRUSH_SIZES[1].value} onChange={jest.fn()} />);

    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Medium brush' })).toBeSelected();
  });

  it('reports the chosen size', async () => {
    const onChange = jest.fn();
    await render(<BrushSizes value={BRUSH_SIZES[1].value} onChange={onChange} />);

    await userEvent.press(screen.getByRole('radio', { name: 'Large brush' }));

    expect(onChange).toHaveBeenCalledWith(BRUSH_SIZES[2].value);
  });
});
