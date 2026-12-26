import { render } from 'preact';
import { useComputed, useSignal } from '@preact/signals';
import { Show } from '@preact/signals/utils';
import { useState, useRef, useEffect } from 'preact/hooks';
import ShakaPlayer, { type ShakaPlayerHandle } from '../src';

import 'shaka-player/dist/controls.css';

type Stream = {
  name: string;
  src: string;
  transportStream?: boolean;
};

const STREAMS: Stream[] = [
  {
    name: 'Angel One MPEG-DASH',
    src: 'https://storage.googleapis.com/shaka-demo-assets/angel-one/dash.mpd'
  },
  {
    name: 'Big Buck Bunny HLS',
    src:
      'https://storage.googleapis.com/shaka-demo-assets/bbb-dark-truths-hls/hls.m3u8'
  },
  {
    name: 'Transport stream HLS',
    src: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
    transportStream: true
  }
];

function App() {
  const show = useSignal<boolean>(false);
  const [chromeless, setChromeless] = useState(false);
  const ref = useRef<ShakaPlayerHandle>(null);
  const buttonTitle = useComputed(() => (show.value ? 'Stop stream' : 'Play stream'));
  const src = useSignal<string>(STREAMS[0].src);
  const [config, setConfig] = useState({});

  useEffect(() => {
    window.getShakaInst = () => ref.current;
  }, []);

  function onToggle() {
    show.value = !show.value;
  }

  function onChromeless() {
    setChromeless(!chromeless);
  }

  function onSelectSrc(event: Event) {
    const workerUrl = new URL(
      'shaka-player/dist/shaka-player.transmuxer-worker.js',
      import.meta.url,
    ).toString();

    src.value = (event.currentTarget as HTMLSelectElement).value;
    const selectedStream = STREAMS.find(stream => stream.src === src.value);
    setConfig(selectedStream?.transportStream ? {
      mediaSource: {
        transmuxWorkerUrl: workerUrl,
      }
    } : {});
  }

  return (
    <div>
      <div>
        <input type="checkbox" style="margin: 1em 2em" onChange={onChromeless} /> Chromeless
      </div>
      <div>
        <select value={src} style="margin: 0 2em" onChange={onSelectSrc}>
          {STREAMS.map(stream => (
            <option value={stream.src}>{stream.name}</option>
          ))}
        </select>
      </div>
      <div>
        <button onClick={onToggle} style="margin: 1em 2em">{buttonTitle}</button>
      </div>
      <Show when={show}>
        <ShakaPlayer ref={ref} autoPlay src={src} config={config}chromeless={chromeless} />
      </Show>
    </div>
  );
}

const app = document.getElementById('app');
if (!app) throw new Error('Example app element not found');
render(<App />, app);

declare global {
  interface Window {
    getShakaInst: () => ShakaPlayerHandle | null;
  }
}
