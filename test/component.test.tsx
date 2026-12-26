import { describe, test, expect, vi, afterEach, beforeEach } from 'vitest';
import { useRef } from 'preact/hooks';
import { signal } from '@preact/signals';
import { act, cleanup, render, waitFor } from '@testing-library/preact';
import type { RefObject } from 'preact';
import shaka from 'shaka-player/dist/shaka-player.ui.js';
import ShakaPlayer, { type ShakaPlayerHandle } from '../src';

vi.mock('shaka-player/dist/shaka-player.ui.js');

describe('implementation', () => {
  const configure = vi.fn();
  const load = vi.fn();
  const destroy = vi.fn();
  const attach = vi.fn();
  const mockShaka = vi.mocked(shaka);
  const mockPlayer = class {
    configure = configure;
    load = load;
    destroy = destroy;
    attach = attach;
  };

  beforeEach(() => {
    vi.mocked(mockShaka.Player).mockImplementation(mockPlayer as any);
    vi.mocked(mockShaka.ui.Overlay).mockImplementation(class {
      destroy = vi.fn();
    } as any);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  test('supports autoPlay, width & height', async () => {
    const { asFragment, findByTestId } = render(
      <ShakaPlayer autoPlay width={16} height={9} src="first.mpd" />
    );
    await findByTestId('shaka-player-video');
    expect(mockShaka.Player).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
    expect(load).toHaveBeenCalledWith('first.mpd');
    const tree = asFragment();
    expect(tree).toMatchSnapshot();
  });

  test('supports a signal as a source', async () => {
    const url = signal<string>('first.mpd');
    const { asFragment, findByTestId } = render(
      <ShakaPlayer autoPlay width={16} height={9} style="aspect-ratio: 16/9; width: 100%" src={url} />
    );
    const vid = await findByTestId('shaka-player-video');
    expect(vid.style.aspectRatio.replace(/\s/g, "")).toEqual("16/9");
    expect(mockShaka.Player).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith('first.mpd');
    const tree = asFragment();
    expect(tree).toMatchSnapshot();
  });

  test('can set configuration', async () => {
    const url = signal<string>('first.mpd');
    const config = { streaming: { bufferingGoal: 10 } };
    const { findByTestId } = render(
      <ShakaPlayer autoPlay width={16} height={9} src={url} config={config} />
    );
    const vid = await findByTestId('shaka-player-video');
    expect(mockShaka.Player).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledWith('first.mpd');
    expect(mockShaka.Player).toHaveBeenCalledTimes(1);
    expect(mockShaka.Player).toHaveBeenCalledWith();
    expect(attach).toHaveBeenCalledTimes(1);
    expect(attach).toHaveBeenCalledWith(expect.any(HTMLVideoElement));
    expect(configure).toHaveBeenCalledWith(config);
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
    await waitFor(() => {
      expect(configure).toHaveBeenCalledWith(config);
      expect(load).toHaveBeenCalledWith('first.mpd');
    });
    rerender(<ShakaPlayer src="second.mpd" />);
    await waitFor(() => expect(load).toHaveBeenCalledWith('second.mpd'));
  });

  test('configures and loads the player when src signal changes', async () => {
    const config = { streaming: { bufferingGoal: 10 } };
    const src = signal('first.mpd');
    render(<ShakaPlayer src={src} config={config} />);
    const player = vi.mocked(shaka.Player).mock.instances[0];
    await waitFor(() => {
      expect(configure).toHaveBeenCalledWith(config);
      expect(load).toHaveBeenCalledWith('first.mpd');
    });
    act(() => {
      src.value = 'second.mpd';
    });
    await waitFor(() => expect(load).toHaveBeenCalledWith('second.mpd'));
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
