import { useToastStore } from './index';

describe('toast store', () => {
  beforeEach(() => {
    useToastStore.setState({ toast: null });
  });

  it('shows a toast with the info variant by default', () => {
    const id = useToastStore.getState().show('Hello');

    expect(useToastStore.getState().toast).toEqual({ id, message: 'Hello', variant: 'info' });
  });

  it('replaces the current toast with a new one', () => {
    useToastStore.getState().show('First', 'success');
    const second = useToastStore.getState().show('Second', 'error');

    expect(useToastStore.getState().toast).toEqual({
      id: second,
      message: 'Second',
      variant: 'error',
    });
  });

  it('hides the toast with the matching id', () => {
    const id = useToastStore.getState().show('Saved to gallery', 'success');
    useToastStore.getState().hide(id);

    expect(useToastStore.getState().toast).toBeNull();
  });

  it('ignores hide for a toast that was already replaced', () => {
    const first = useToastStore.getState().show('First');
    const second = useToastStore.getState().show('Second');

    useToastStore.getState().hide(first);

    expect(useToastStore.getState().toast?.id).toBe(second);
  });
});
