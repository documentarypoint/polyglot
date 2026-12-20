# Polyglot

A lightweight, multilingual learning platform focused on Indian languages.

## Current foundation
- Static frontend hosted on GitHub Pages.
- Firebase Authentication: anonymous guest sessions and email/password accounts.
- Firestore: per-user profiles, learning progress, and lesson history.
- Cloudflare Worker directory reserved for a later AI tutor / lesson workflow.

## Local preview
Run a static server from the project root, for example:

```powershell
py -m http.server 8000
```

Then open http://127.0.0.1:8000.

## Firebase setup
1. Create or select the Polyglot Firebase project.
2. Enable Anonymous and Email/Password providers in Authentication.
3. Ensure `localhost` and `127.0.0.1` are listed under Authentication > Settings > Authorized domains when testing locally.
4. Publish `database/firestore.rules` in the Firestore Rules tab.

The web Firebase config is included in `js/firebase-config.js`; it identifies the Firebase project and is not a service-account credential. Never commit service-account JSON, private keys, or `.env` secrets.

## Current scope
Punjabi is the playable demo lesson. Other language cards are currently course placeholders. AI features are intentionally not enabled until account, onboarding, and progress flows are verified.

## Cost policy
The project is designed around free tiers. Do not enable billing or deploy paid services without an explicit decision.
