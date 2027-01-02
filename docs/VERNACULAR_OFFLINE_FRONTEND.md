# Vernacular, Voice and Offline Frontend

- Supported codes are `en`, `hi`, `gu`, `mr`, `ta`, and `kn`. The device preference is stored locally under `assetify-language`; translated quick-navigation labels and browser speech locale use it.
- `/language` exposes language selection and browser voice input. Browser `SpeechRecognition`/`webkitSpeechRecognition` is capability-detected, microphone errors are surfaced, transcripts are editable, and device speech synthesis can play the transcript. No audio or transcript is sent to a backend from this page.
- `/offline` shows online state and approximate browser storage usage. Learning pack download, authenticated queue sync and conflict resolution remain unavailable without first-party APIs and account-bound encryption/ownership controls.
- `frontend/src/app/manifest.ts`, `frontend/public/icon.svg`, and `frontend/public/sw.js` provide a PWA manifest and conservative public-shell service worker. It does not cache API, account, vault or AI routes. Lesson packs are not cached by the service worker.

MongoDB v2 collections are `voice_queries`, `offline_packs`, `user_offline_downloads`, and `sync_queue_conflicts`. Persisted voice, protected pack delivery, device registration, sync validation, idempotency and conflict resolution require backend implementation.
