import { describe, test, expect, vi, afterEach } from 'vitest';
import { useRef } from 'preact/hooks';
import { cleanup, render, waitFor } from '@testing-library/preact';
import type { RefObject } from 'preact';
import shaka from 'shaka-player/dist/shaka-player.ui.js';
import ShakaPlayer, { type ShakaPlayerHandle } from '../src';

vi.mock('shaka-player/dist/shaka-player.ui.js');

describe('implementation', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test('supports autoPlay, width & height', async () => {
    const { asFragment, findByTestId } = render(
      <ShakaPlayer autoPlay width={16} height={9} />
    );
    await findByTestId('shaka-player-video');
    const tree = asFragment();
    expect(tree).toMatchSnapshot();
  });

  test('sets up shaka with the UI library', () => {
    const component = render(<ShakaPlayer />);
    expect(shaka.Player).toHaveBeenCalled();
    expect(shaka.ui.Overlay).toHaveBeenCalled();
  });

  test('exposes player & ui api through ref', async () => {
    let ref: RefObject<ShakaPlayerHandle | null>;
    function Wrapper() {
      ref = useRef<ShakaPlayerHandle>(null);
      return <ShakaPlayer ref={ref} />;
    }

    const { getByTestId, findByTestId } = render(<Wrapper />);

    getByTestId('shaka-player-container');
    await findByTestId('shaka-player-video');
    expect(Object.keys(ref!.current!)).toEqual(['player', 'ui', 'videoElement']);
  });

  test('configures and loads the player when props change', async () => {
    const config = { streaming: { bufferingGoal: 10 } };
    const { rerender } = render(<ShakaPlayer src="first.mpd" config={config} />);
    const player = vi.mocked(shaka.Player).mock.instances[0];
    await waitFor(() => {
      expect(player.configure).toHaveBeenCalledWith(config);
      expect(player.load).toHaveBeenCalledWith('first.mpd');
    });
    rerender(<ShakaPlayer src="second.mpd" />);
    await waitFor(() => expect(player.load).toHaveBeenCalledWith('second.mpd'));
  });

  test('destroys the player and overlay on unmount', async () => {
    const { unmount } = render(<ShakaPlayer />);
    const player = vi.mocked(shaka.Player).mock.results[0].value;
    const overlay = vi.mocked(shaka.ui.Overlay).mock.results[0].value;
    unmount();
    await waitFor(() => {
      expect(player.destroy).toHaveBeenCalled();
      expect(overlay.destroy).toHaveBeenCalled();
    });
  });

  test('does not create an overlay in chromeless mode', () => {
    const { unmount } = render(<ShakaPlayer chromeless />);
    expect(shaka.ui.Overlay).not.toHaveBeenCalled();
    unmount();
  });
});
