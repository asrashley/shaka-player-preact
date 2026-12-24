import { render } from 'preact';
import { useState, useRef, useEffect } from 'preact/hooks';
import ShakaPlayer, { type ShakaPlayerHandle } from '../src';
import 'shaka-player/dist/controls.css';

const STREAMS = [
  {
    name: 'Angel One MPEG-DASH',
    src: 'https://storage.googleapis.com/shaka-demo-assets/angel-one/dash.mpd'
  },
  {
    name: 'Big Buck Bunny HLS',
    src:
      'https://storage.googleapis.com/shaka-demo-assets/bbb-dark-truths-hls/hls.m3u8'
  }
];

function App() {
  const [show, setShow] = useState(false);
  const [chromeless, setChromeless] = useState(false);
  const ref = useRef<ShakaPlayerHandle>(null);

  useEffect(() => {
    window.getShakaInst = () => ref.current;
  }, []);

  function onToggle() {
    setShow(!show);
  }

  function onChromeless() {
    setChromeless(!chromeless);
  }

  const [src, setSrc] = useState(STREAMS[0].src);

  function onSelectSrc(event: Event) {
    setSrc((event.currentTarget as HTMLSelectElement).value);
  }

  return (
    <div>
      <div>
        <button onClick={onToggle}>{show ? 'Hide' : 'Show'}</button>
      </div>
      <div>
        <input type="checkbox" onChange={onChromeless} /> Chromeless
      </div>
      <div>
        <select value={src} onChange={onSelectSrc}>
          {STREAMS.map(stream => (
            <option value={stream.src}>{stream.name}</option>
          ))}
        </select>
      </div>
      {show && (
        <ShakaPlayer ref={ref} autoPlay src={src} chromeless={chromeless} />
      )}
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
