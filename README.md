# Abfrage3Web

Abfrage3 is an online vocabulary trainer with functionality to create, share and organize word
lists. Its purpose is to make learning vocabulary of a foreign language more efficient.

The website can be found at https://abfrage3.timodenk.com

Originally written in PHP, rewritten as a stateless Node.js/Express backend (`server/`) backed by
Firestore, with a React/Vite frontend (`web/`), deployed on Cloud Run.

## Development

```
npm install
npm run dev
```

Runs the Firebase emulators (Firestore + Auth), the backend, and the frontend together. See
`server/` and `web/` for their respective source.

## Deployment

```
gcloud run deploy abfrage3 --source . --project=abfrage3 --region=us-central1
```
