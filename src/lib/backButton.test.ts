import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleBack, setBackOverride } from './backButton';

const nav = () => ({ goHome: vi.fn(), exitApp: vi.fn() });

afterEach(() => setBackOverride(null));

describe('hardware back button', () => {
  it('exits from Home', () => {
    const n = nav();
    handleBack({ name: 'home' }, n);
    expect(n.exitApp).toHaveBeenCalledOnce();
    expect(n.goHome).not.toHaveBeenCalled();
  });

  it.each([{ name: 'history' }, { name: 'about' }, { name: 'workout', id: 'x' }] as const)(
    'goes Home from %o',
    (route) => {
      const n = nav();
      handleBack(route, n);
      expect(n.goHome).toHaveBeenCalledOnce();
      expect(n.exitApp).not.toHaveBeenCalled();
    },
  );

  it('Start mode override handles back (prompt) instead of leaving or exiting', () => {
    const n = nav();
    const prompt = vi.fn();
    setBackOverride(prompt);
    handleBack({ name: 'run', id: 'x' }, n);
    expect(prompt).toHaveBeenCalledOnce();
    expect(n.goHome).not.toHaveBeenCalled();
    expect(n.exitApp).not.toHaveBeenCalled();
  });

  it('after the override is cleared, back from run goes Home', () => {
    const n = nav();
    setBackOverride(vi.fn());
    setBackOverride(null);
    handleBack({ name: 'run', id: 'x' }, n);
    expect(n.goHome).toHaveBeenCalledOnce();
  });
});
