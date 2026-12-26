import type { Ref, VideoHTMLAttributes } from 'preact';
import { useEffect, useImperativeHandle } from 'preact/hooks';
import { batch, type Signal, useSignal, useSignalEffect, type ReadonlySignal } from '@preact/signals';
import { useSignalRef } from '@preact/signals/utils';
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
  src?: string | ReadonlySignal<string>;
  config?: DeepPartial<shaka.extern.PlayerConfiguration>;
  chromeless?: boolean;
}

export default function ShakaPlayer({ ref, src, config, chromeless, className, ...rest }: ShakaPlayerProps) {
  const uiContainerRef = useSignalRef<HTMLDivElement|null>(null);
  const videoRef = useSignalRef<HTMLVideoElement|null>(null);
  const player = useSignal<shaka.Player | null>(null);
  const ui = useSignal<shaka.ui.Overlay | null>(null);
  const liveSrc = useLiveSignalish(src);

  // Create the player once, independently of source changes.
  useSignalEffect(() => {
    const video = videoRef.current;
    if (!video || !uiContainerRef.current) {
      // Shaka Player elements are not available
      return;
    }
    const newPlayer = new shaka.Player();
    newPlayer.attach(video);
    let newUi: shaka.ui.Overlay | null = null;
    if (!chromeless) {
      newUi = new shaka.ui.Overlay(
        newPlayer,
        uiContainerRef.current,
        video
      );
    }
    // Keep shaka.Player.configure in sync.
    if (config) {
      newPlayer.configure(config);
    }

    batch(() => {
      player.value = newPlayer;
      ui.value = newUi;
    });

    return () => {
      newPlayer.destroy();
      newUi?.destroy();
    };
  });

  // Load the source url when player is available and when src changes
  useSignalEffect(() => {
    const thePlayer = player.value;
    const href = liveSrc.value;
    if (thePlayer && href) {
      thePlayer.load(href);
    }
  });

  useEffect(() => {
    return () => {
      player.value?.destroy();
      ui.value?.destroy();
    };
  }, [player, ui]);

  // Define a handle for easily referencing Shaka's player & ui API's.
  useImperativeHandle(
    ref,
    () => ({
      get player() {
        return player.value;
      },
      get ui() {
        return ui.value;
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


function useLiveSignalish<T>(value: T | ReadonlySignal<T>): Signal<T> {
  const sig = useSignal(typeof value === 'object' ? (value as ReadonlySignal<T>).value : value);
  if (typeof value === 'object') {
    if (sig.peek() !== (value as ReadonlySignal<T>).value) {
      sig.value = (value as ReadonlySignal<T>).value;
    }
  } else {
    if (sig.peek() !== value) {
      sig.value = value;
    }
  }
  return sig;
}