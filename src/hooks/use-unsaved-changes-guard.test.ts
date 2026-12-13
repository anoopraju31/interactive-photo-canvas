import { act, renderHook } from '@testing-library/react-native';
import { usePreventRemove } from 'expo-router';

import { useUnsavedChangesGuard } from './use-unsaved-changes-guard';

jest.mock('expo-router', () => ({ usePreventRemove: jest.fn() }));

type BlockedCallback = (options: { data: { action: never }; repeat: () => void }) => void;

const mockPreventRemove = jest.mocked(usePreventRemove);
const disablePrevention = jest.fn();

/** Whether leaving is blocked on the latest render, and simulates a blocked back gesture. */
const lastPrevent = () => mockPreventRemove.mock.lastCall?.[0];
async function blockBack(repeat = jest.fn()) {
  const callback = mockPreventRemove.mock.lastCall?.[1] as BlockedCallback;
  await act(() => callback({ data: { action: undefined as never }, repeat }));
  return repeat;
}

describe('useUnsavedChangesGuard', () => {
  beforeEach(() => {
    mockPreventRemove.mockReset().mockReturnValue(disablePrevention);
    disablePrevention.mockClear();
  });

  it('only blocks leaving while there are edits', async () => {
    const { rerender } = await renderHook(
      ({ edits }: { edits: boolean }) => useUnsavedChangesGuard(edits),
      {
        initialProps: { edits: false },
      },
    );
    expect(lastPrevent()).toBe(false);

    await rerender({ edits: true });
    expect(lastPrevent()).toBe(true);
  });

  it('asks when leaving is blocked, and continues the navigation on confirm', async () => {
    const { result } = await renderHook(() => useUnsavedChangesGuard(true));

    const repeat = await blockBack();
    expect(result.current.isAsking).toBe(true);

    await act(() => result.current.confirm());

    expect(repeat).toHaveBeenCalled();
    expect(disablePrevention).toHaveBeenCalled();
    expect(result.current.isAsking).toBe(false);
    expect(lastPrevent()).toBe(false);
  });

  it('stays on cancel', async () => {
    const { result } = await renderHook(() => useUnsavedChangesGuard(true));

    const repeat = await blockBack();
    await act(() => result.current.cancel());

    expect(repeat).not.toHaveBeenCalled();
    expect(result.current.isAsking).toBe(false);
    expect(lastPrevent()).toBe(true);
  });

  it('lets the app leave on its own without asking', async () => {
    const { result } = await renderHook(() => useUnsavedChangesGuard(true));

    await act(() => result.current.allowLeave());

    expect(disablePrevention).toHaveBeenCalled();
    expect(lastPrevent()).toBe(false);
    expect(result.current.isAsking).toBe(false);
  });
});
