# VibeCoding

Zestaw czterech lokalnych aplikacji webowych działających w pełni offline — bez zależności npm, zewnętrznych CDN-ów i trackerów.

## Aplikacje

| Aplikacja | Ścieżka | Zawartość |
| --- | --- | --- |
| **GameHub** | `/games/` | 8 gier (1v1 / CPU): Tic-Tac-Toe, Pong, Connect 4, Snake, Battleship, Checkers, Air Hockey, Memo · pauza (`P`), losowa gra, profile, osiągnięcia, `PL / EN`. |
| **Lottery Hub** | `/lottery/` | Koło Fortuny, Zakręć Butelką, Maszyna Loterii, Rzut Monetą · szablony, import/eksport JSON, historia, `PL / EN`. |
| **Catch My CV** | `/fishing_cv/` | Interaktywne portfolio w formie gry wędkarskiej z wyławianym CV, dźwiękiem Web Audio API i `PL / EN`. |
| **Date Invite** | `/date_invitation/` | Interaktywne zaproszenie z wyborem terminu, lokalnym konfetti, kopiowaniem planu i `PL / EN`. |

## Uruchomienie

Wymagany wyłącznie **Node.js** (bez `npm install`):

```bash
npm start
```

Serwer uruchamia się lokalnie pod adresem `http://127.0.0.1:3000` (w razie zajętego portu automatycznie wybiera kolejny wolny).

## Bezpieczeństwo

- **0 zależności npm** – brak `node_modules`, wyłącznie czysty HTML, CSS, JavaScript i wbudowany moduł `http` z Node.js.
- **100% offline** – każda strona wymusza `Content-Security-Policy` z `connect-src 'none'` i `Referrer-Policy: no-referrer`.
- **Utwardzony serwer lokalny** (`scripts/dev.js`) – nasłuch tylko na `127.0.0.1`, ochrona przed Path Traversal, biała lista katalogów, blokada plików wewnętrznych, escapowanie błędów HTTP (ochrona przed XSS).

## Struktura

```text
VibeCoding/
├── index.html          # Menu główne
├── package.json        # Skrypt start / dev
├── scripts/dev.js      # Lokalny serwer HTTP
├── games/              # GameHub
├── lottery/            # Lottery Hub
├── fishing_cv/         # Catch My CV
├── date_invitation/    # Date Invite
└── LICENSE             # Licencja MIT
```

## Licencja

Projekt udostępniany na licencji [MIT](./LICENSE).
