import { describe, test, expect, vi, afterEach } from 'vitest';
import { useRef } from 'preact/hooks';
import { cleanup, render, waitFor } from '@testing-library/preact';
import shaka from 'shaka-player/dist/shaka-player.ui';
import ShakaPlayer from '../src';

vi.mock('shaka-player/dist/shaka-player.ui');

describe('implementation', () => {
  afterEach(() => {
    vi.clearAllMocks();
    cleanup();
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
    let ref;
    function Wrapper() {
      ref = useRef();
      return <ShakaPlayer ref={ref} />;
    }

    const { getByTestId, findByTestId } = render(<Wrapper />);

    getByTestId('shaka-player-container');
    await findByTestId('shaka-player-video');
    expect(Object.keys(ref.current)).toEqual(['player', 'ui', 'videoElement']);
  });
});
