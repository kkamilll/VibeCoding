# mini-apps

Cztery małe aplikacje w jednym miejscu: gry, losowania, interaktywne CV i zaproszenie na randkę. Działają bez internetu.

**[Otwórz aplikację](https://kkamilll.github.io/mini-apps/)**

![Strona główna](docs/screenshot.png)

## Funkcje

- **GameHub:** kółko i krzyżyk, Pong, Connect 4, Snake, statki, warcaby, Air Hockey i Memo, we dwoje lub z komputerem na trzech poziomach, z profilami i trofeami
- **Lottery Hub:** koło fortuny, butelka, maszyna losująca i rzut monetą, z szablonami, historią, importem i eksportem listy
- **Catch My CV:** portfolio w formie gry w łowienie ryb, z zapisem do PDF
- **Date Invite:** zaproszenie z wyborem miejsca, dnia i godziny, plan do skopiowania lub wysłania SMS-em
- **Wygoda:** wersja polska i angielska, obsługa telefonu

## Uruchomienie

Wymaga Node.js 18 lub nowszego. Niczego więcej nie trzeba instalować.

```bash
npm start    # http://127.0.0.1:3000 lub następny wolny port
```

## Hosting

Same pliki statyczne: działa na GitHub Pages i na każdym innym hostingu plików. Baza i serwer nie są potrzebne.

## Bezpieczeństwo

Nagłówki CSP blokują połączenia sieciowe i skrypty inline. Serwer działa tylko na tym komputerze, udostępnia wyłącznie foldery aplikacji i jest chroniony przed path traversal. Wyniki i ustawienia zostają w przeglądarce.

## Budowa

HTML, CSS i JavaScript bez zewnętrznych bibliotek, serwer w Node.js.

```
index.html         strona główna
games/             GameHub
lottery/           Lottery Hub
fishing_cv/        Catch My CV
date_invitation/   Date Invite
shared/            wspólny motyw, zmiana języka, podglądy
scripts/dev.js     serwer lokalny
```

## Autor i licencja

[Kamil](https://github.com/kkamilll). Licencja [MIT](LICENSE).
