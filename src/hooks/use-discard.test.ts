import { act, renderHook } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import { useEditorStore } from '@/store/editor';
import { makeStroke, resetEditorStore } from '@/store/editor/test-helpers';

import { useDiscard } from './use-discard';

jest.mock('expo-router', () => ({ useRouter: jest.fn() }));

const dismissTo = jest.fn();
jest.mocked(useRouter).mockReturnValue({ dismissTo } as unknown as ReturnType<typeof useRouter>);

describe('useDiscard', () => {
  const allowLeave = jest.fn();

  beforeEach(() => {
    resetEditorStore();
    dismissTo.mockClear();
    allowLeave.mockClear();
  });

  it('asks first when there are edits, then returns to the camera', async () => {
    useEditorStore.getState().addElement(makeStroke('a'));
    const { result } = await renderHook(() => useDiscard(allowLeave));

    await act(() => result.current.requestDiscard());
    expect(result.current.isConfirming).toBe(true);
    expect(dismissTo).not.toHaveBeenCalled();

    await act(() => result.current.confirm());

    expect(result.current.isConfirming).toBe(false);
    expect(allowLeave).toHaveBeenCalled();
    expect(dismissTo).toHaveBeenCalledWith('/');
  });

  it('keeps editing on cancel', async () => {
    useEditorStore.getState().addElement(makeStroke('a'));
    const { result } = await renderHook(() => useDiscard(allowLeave));

    await act(() => result.current.requestDiscard());
    await act(() => result.current.cancel());

    expect(result.current.isConfirming).toBe(false);
    expect(dismissTo).not.toHaveBeenCalled();
  });

  it('leaves straight away without edits', async () => {
    const { result } = await renderHook(() => useDiscard(allowLeave));

    await act(() => result.current.requestDiscard());

    expect(result.current.isConfirming).toBe(false);
    expect(dismissTo).toHaveBeenCalledWith('/');
  });
});
