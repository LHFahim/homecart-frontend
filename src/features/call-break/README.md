# Call Break

The game's screens. The rules and the computer players run on the server, in
`src/call-break` in homeCart-backend.

To move the game to its own app, copy this folder plus the thin files that point
at it: `src/app/(dashboard)/games/call-break` and `src/app/api/call-break`. It
uses these shared pieces: `components/ui`, `lib/utils` and `lib/session`.
