# VibeCoding

A collection of four local web applications that run completely offline — with zero npm dependencies, external CDNs, or trackers.

## Applications

| Application | Path | Highlights |
| --- | --- | --- |
| **GameHub** | `/games/` | 8 games (1v1 / CPU): Tic-Tac-Toe, Pong, Connect 4, Snake, Battleship, Checkers, Air Hockey, Memo · pause (`P`), random game, profiles, achievements, `PL / EN`. |
| **Lottery Hub** | `/lottery/` | Wheel of Fortune, Spin the Bottle, Lottery Machine, Coin Flip · templates, JSON import/export, history, `PL / EN`. |
| **Catch My CV** | `/fishing_cv/` | Interactive portfolio built as a fishing game with catchable CV items, Web Audio API sound effects, and `PL / EN`. |
| **Date Invite** | `/date_invitation/` | Interactive invitation with date selection, local confetti, copyable plan summary, and `PL / EN`. |

## Getting Started

Requires only **Node.js** (no `npm install` needed):

```bash
npm start
```

The server starts locally at `http://127.0.0.1:3000` (if the port is already in use, it automatically picks the next available one).

## Security

- **Zero npm dependencies** – no `node_modules`; pure HTML, CSS, JavaScript, and the built-in Node.js `http` module.
- **100% offline** – every page enforces a `Content-Security-Policy` with `connect-src 'none'` and `Referrer-Policy: no-referrer`.
- **Hardened local server** (`scripts/dev.js`) – binds only to `127.0.0.1`, with path traversal protection, directory allowlisting, blocked internal files, and escaped HTTP error responses (XSS protection).

## Structure

```text
VibeCoding/
├── index.html          # Main hub menu
├── package.json        # start / dev scripts
├── scripts/dev.js      # Local HTTP server
├── games/              # GameHub
├── lottery/            # Lottery Hub
├── fishing_cv/         # Catch My CV
├── date_invitation/    # Date Invite
└── LICENSE             # MIT License
```

## License

This project is licensed under the [MIT License](./LICENSE).
