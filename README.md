# LeoTrack

Club management web app for Leo clubs: attendance with QR check-in, cotisations, commissions, tasks, announcements, budget and yellow vest sales. French, English and Arabic.

## How it is built
- **Front end**: plain JavaScript + Vite, installable as an app (PWA). Code in `src/`.
- **Back end**: Supabase (email sign-in, Postgres database, row-level security). Full database in `supabase/schema.sql`.
- **Hosting**: Netlify. The `dist/` folder is the ready-to-publish website.

## Who sees what (enforced by the database, not just the screen)
| Role | Can see / do |
|---|---|
| Member | Events, commissions, tasks, announcements, their own attendance, dues and vest purchases |
| Commission head | + create and manage tasks of their commission |
| Secretary / VP | + all attendance, members, events, QR check-in |
| Treasurer | + dues, budget, vests |
| President | Everything, club settings |

## Work on the code
1. Install Node.js (https://nodejs.org).
2. In this folder: `npm install`
3. Copy `.env.example` to `.env` and fill in the Supabase URL and publishable key.
4. `npm run dev` to try it locally, `npm run build` to make `dist/`.

## Publish an update
Drag the `dist` folder onto the Deploys page of the project on app.netlify.com.

## Demo version (fictional data)
`npx vite build -c vite.demo.config.js` makes `dist-demo/index.html`: one self-contained page with a fictional club, a role picker instead of email sign-in, and no connection to Supabase. Handy for presentations.
