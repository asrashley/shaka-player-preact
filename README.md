# Shaka Player Preact

A Preact component for [Shaka Player](https://github.com/google/shaka-player), an open-source JavaScript library for adaptive media. It is highly recommended to check the official shaka documentation first.

## Installation

`npm install shaka-player-preact`

`yarn add shaka-player-preact`

## Usage

Import the CSS separately so you can control the styling.

```javascript
import ShakaPlayer from 'shaka-player-preact';
import 'shaka-player-preact/dist/controls.css';

function App() {
  return <ShakaPlayer autoPlay src="https://streams.com/example.mpd" />;
}
```

The following `ShakaPlayer` properties are supported:

| Property     | Description                                                                                 | Type    |
| ------------ | ------------------------------------------------------------------------------------------- | ------- |
| src          | The MPEG-DASH, or HLS media asset. Is provided to `shaka.Player.load` on mount or change.   | String  |
| autoPlay     | Whether the asset should autoplay or not, directly bound to the `HTMLVideoElement` element. | Boolean |
| width        | Width of the player.                                                                        | Number  |
| height       | Height of the player.                                                                       | Number  |
| playbackRate | Sets the speed of the audio/video playback.                                                 | Number  |
| muted        | Sets whether the video is muted or not                                                      | Boolean |
| loop         | Sets whether teh audio/video should start over again when finished                          | Boolean |
| volume       | Sets the volume of the audio/video                                                          | Number  |
| className    | Adds a class to the root element, which is a div.                                           | String  |
| chromeless   | Disables Shaka's built-in UI overlay.                                                       | Boolean |
| config       | Partial Shaka Player configuration, applied to the player.                                  | Object  |

### Access shaka's player object.

The following is a more advanced setup to illustrate how you can integrate shaka's features in Preact.

```javascript
import { useRef } from 'preact/hooks';
import ShakaPlayer from 'shaka-player-preact';

function App() {
  const controllerRef = useRef(null);

  async function loadAsset() {
    const handle = controllerRef.current;
    if (!handle?.player || !handle.videoElement) return;
    await handle.player.load('https://streams.com/example.mpd');
    await handle.videoElement.play();
  }

  return (
    <div>
      <ShakaPlayer ref={controllerRef} />
      <button onClick={loadAsset}>Load asset</button>
    </div>
  );
}
```

TypeScript users can import the `ShakaPlayerProps` and `ShakaPlayerHandle` types. The handle's `player`, `ui`, and `videoElement` properties may be null before initialization; `ui` is also null in chromeless mode.
Shaka Player requires browser APIs, so load this component on the client rather than during server-side rendering.

## Development

Use Node.js 20.19+ or 22.12+. Run `npm install`, then `npm start` for the example, `npm run typecheck` and `npm run test:run` for checks, and `npm run build` for the library. `npm run build:example` builds the example separately in `dist-example`.
