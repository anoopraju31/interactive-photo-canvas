import { act, renderHook } from '@testing-library/react-native';
import type { LayoutChangeEvent } from 'react-native';

import type { Size } from '@/types/editor';

import { useCanvasLayout } from './use-canvas-layout';

function layoutEvent(width: number, height: number) {
  return { nativeEvent: { layout: { x: 0, y: 0, width, height } } } as LayoutChangeEvent;
}

describe('useCanvasLayout', () => {
  it('is null until the container is measured', async () => {
    const { result } = await renderHook(() => useCanvasLayout({ width: 1536, height: 2048 }));

    expect(result.current.canvasSize).toBeNull();
  });

  it('fits a portrait photo to the container', async () => {
    const { result } = await renderHook(() => useCanvasLayout({ width: 1536, height: 2048 }));

    await act(async () => result.current.onLayout(layoutEvent(390, 600)));

    // Width-limited: 390 wide, 520 tall.
    expect(result.current.canvasSize).toEqual({ width: 390, height: 520 });
  });

  it('fits a landscape photo to the container', async () => {
    const { result } = await renderHook(() => useCanvasLayout({ width: 2048, height: 1536 }));

    await act(async () => result.current.onLayout(layoutEvent(390, 600)));

    expect(result.current.canvasSize).toEqual({ width: 390, height: 292 });
  });

  it('is null without a photo', async () => {
    const { result } = await renderHook(() => useCanvasLayout(null));

    await act(async () => result.current.onLayout(layoutEvent(390, 600)));

    expect(result.current.canvasSize).toBeNull();
  });

  it('is null for an empty container', async () => {
    const { result } = await renderHook(() => useCanvasLayout({ width: 100, height: 100 }));

    await act(async () => result.current.onLayout(layoutEvent(0, 0)));

    expect(result.current.canvasSize).toBeNull();
  });

  it('updates when the container or photo changes', async () => {
    const { result, rerender } = await renderHook(
      ({ photo }: { photo: Size }) => useCanvasLayout(photo),
      { initialProps: { photo: { width: 100, height: 100 } } },
    );

    await act(async () => result.current.onLayout(layoutEvent(300, 500)));
    expect(result.current.canvasSize).toEqual({ width: 300, height: 300 });

    await rerender({ photo: { width: 200, height: 100 } });
    expect(result.current.canvasSize).toEqual({ width: 300, height: 150 });
  });
});
