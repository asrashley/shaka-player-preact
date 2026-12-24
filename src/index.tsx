import type { Ref, VideoHTMLAttributes } from 'preact';
import { useRef, useState, useEffect, useImperativeHandle } from 'preact/hooks';
import shaka from 'shaka-player/dist/shaka-player.ui.js';

type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

export interface ShakaPlayerHandle {
  player: shaka.Player | null;
  ui: shaka.ui.Overlay | null;
  videoElement: HTMLVideoElement | null;
}

export interface ShakaPlayerProps extends Omit<VideoHTMLAttributes<HTMLVideoElement>, 'ref' | 'src'> {
  ref?: Ref<ShakaPlayerHandle>;
  src?: string;
  config?: DeepPartial<shaka.extern.PlayerConfiguration>;
  chromeless?: boolean;
}

export default function ShakaPlayer({ ref, src, config, chromeless, className, ...rest }: ShakaPlayerProps) {
  const uiContainerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [player, setPlayer] = useState<shaka.Player | null>(null);
  const [ui, setUi] = useState<shaka.ui.Overlay | null>(null);

  // Create the player once, independently of source changes.
  useEffect(() => {
    if (!videoRef.current || !uiContainerRef.current) {
      throw new Error('Shaka Player elements are not available');
    }
    const player = new shaka.Player(videoRef.current);
    setPlayer(player);

    let ui: shaka.ui.Overlay | undefined;
    if (!chromeless) {
      ui = new shaka.ui.Overlay(
        player,
        uiContainerRef.current,
        videoRef.current
      );
      setUi(ui);
    }

    return () => {
      player.destroy();
      if (ui) {
        ui.destroy();
      }
    };
  }, []);

  // Keep shaka.Player.configure in sync.
  useEffect(() => {
    if (player && config) {
      player.configure(config);
    }
  }, [player, config]);

  // Load the source url when we have one.
  useEffect(() => {
    if (player && src) {
      player.load(src);
    }
  }, [player, src]);

  // Define a handle for easily referencing Shaka's player & ui API's.
  useImperativeHandle(
    ref,
    () => ({
      get player() {
        return player;
      },
      get ui() {
        return ui;
      },
      get videoElement() {
        return videoRef.current;
      }
    }),
    [player, ui]
  );

  return (
    <div ref={uiContainerRef} className={className} data-testid="shaka-player-container">
      <video
        ref={videoRef}
        data-testid="shaka-player-video"
        style={{
          maxWidth: '100%',
          width: '100%'
        }}
        {...rest}
      />
    </div>
  );
}
