# FindBack — Virtual Lost & Found Board

A mobile-first (`max-w-md` centered container) Virtual Lost & Found Board built with **React**, **Vite**, **TypeScript**, and **Tailwind CSS v4** for school campuses and residential colonies.

## Features
- **Post Lost or Found Items:** Report items with title, category, location landmark, date/time, short description, and optional photo upload compressed client-side to JPEG base64 so `localStorage` stays compact.
- **Browse, Filter & Archive:** Instant search bar, `All` / `Lost` / `Found` / `Returned` tabs with live tabular counts, and horizontal category filter pills.
- **Privacy-Safe Connect:** Click `This is mine` or `I found this` to open an in-app verification drawer with per-item saved notes—no personal phone numbers or email addresses displayed publicly.
- **One-Tap Return Archive:** Mark items as returned to move them into the `Returned` archive with undo support.
- **Auto-Suggest Matches & Pre-Loaded Sample Board:** Automatically pairs active Lost and Found items by category and keyword overlap (`Possible Match!` banner) and loads realistic Indian school/colony sample items immediately.

## Development
```bash
npm install
npm test
npm run build
npm run dev
```
