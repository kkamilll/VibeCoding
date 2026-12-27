# VibeCoding

Four small web applications in one place: games, lotteries, an interactive CV and a date invitation. They work offline and have no dependencies.

## Features

- **GameHub (`/games/`):** Tic-Tac-Toe, Pong, Connect 4, Snake, Battleship, Checkers, Air Hockey and Memo, for two players or against the computer, with profiles and achievements
- **Lottery Hub (`/lottery/`):** Wheel of Fortune, Spin the Bottle, Lottery Machine and Coin Flip, with templates, history, JSON import and export
- **Catch My CV (`/fishing_cv/`):** a portfolio in the form of a fishing game
- **Date Invite (`/date_invitation/`):** an invitation with date selection, confetti and a plan to copy
- **Languages:** Polish and English in every application

## Getting started

Requires Node.js. There is nothing to install.

```bash
npm start    # http://127.0.0.1:3000 or the next free port
```

## Security

Every page has a Content Security Policy that blocks network connections. The local server listens only on `127.0.0.1`, serves only allowed folders and is protected against path traversal.

## Architecture

HTML, CSS, JavaScript and the built-in Node.js `http` module.

```
index.html         main menu
games/             GameHub
lottery/           Lottery Hub
fishing_cv/        Catch My CV
date_invitation/   Date Invite
scripts/dev.js     local server
```

## Author and license

[Kamil](https://github.com/kkamilll). Released under the [MIT](LICENSE) license.
