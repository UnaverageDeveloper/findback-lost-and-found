# FindBack — Lost & Found, reunited

## Problem & solution

Lost belongings on school campuses and in residential communities are hard to reunite with their owners: reports get scattered, and sharing personal contact details can put privacy at risk. FindBack brings lost and found reports onto one searchable board, suggests likely matches, and provides a contact-detail-free way to leave item-specific verification notes.

## Live demo

[Open FindBack](https://unaveragedeveloper.github.io/findback-lost-and-found/)

## 30-second judge test

1. **See the automatic match:** On the home board, look for the **Possible Match!** banner pairing **Blue Milton Thermosteel Bottle (750ml)** (lost) with **Blue Milton Steel Water Bottle** (found). Tap **Review** to compare the reports and see the matched keywords.
2. **Try a privacy-safe claim:** Close the review, find the blue bottle marked **Found**, and tap **This is mine**. Add an optional alias and a short verification note, then tap **Send in-app message**. The note appears under that item; no phone number or email is displayed. The app warns if contact details are entered.
3. **Mark it returned:** Tap **Mark returned** on the found bottle card. Open the **Returned** tab to see it in the archive. Use **Undo** in the confirmation toast to restore it, or **Reset sample data** in the footer to start over.

> **Prototype note:** The demo runs entirely in your browser. Board changes and messages are saved to that browser's local storage; messages are not delivered to another user or synced across devices.

## Tech stack & architecture

- **React 19 + TypeScript**, bundled with **Vite**; responsive styling with **Tailwind CSS v4**.
- **Motion for React** powers interface animations; **Lucide React** supplies icons.
- The UI is organized into board, item-card, match-review, message, and posting components. A matching utility tokenizes item descriptions and locations, accounts for category and common synonyms, and surfaces likely Lost/Found pairs for human review.
- Sample reports seed the board on first visit. App state and per-item notes persist in **browser `localStorage`**; uploaded photos are compressed client-side. There is no backend or account system.

## Run locally

```bash
npm install
npm run dev
npm test
npm run build
```
