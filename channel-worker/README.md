# Operator WhatsApp Channel Publisher Worker

This standalone service is **isolated from the Next.js frontend** because serverless platforms (like Vercel) cannot hold persistent WhatsApp WebSocket sessions.

## Important Disclaimers & Risks
- **WhatsApp Terms of Service Risk:** Automating a WhatsApp account with `@whiskeysockets/baileys` is unofficial and may result in account or Channel restrictions if abused or rate-limited.
- **Dedicated Operator Account Only:** End-users never log in or scan QR codes. Only **you (the site operator)** connect a dedicated account that owns your public WhatsApp Channel (`@newsletter`).
- **Sound Sticker Channel Support:** The Next.js frontend sends the EXIF-tagged animated `sticker.webp` (including `sound-sha256`) and `audio.ogg` metadata to this worker. Whether WhatsApp's mobile clients play audio on forwarded Channel stickers depends on WhatsApp's server-side Channel/newsletter support and client rollout.

## Setup (VPS / Railway / Fly.io / Render)
1. `cd channel-worker`
2. `npm install`
3. Copy `.env.example` to `.env` and fill in:
   - `CHANNEL_WORKER_SECRET` (must match Next.js `CHANNEL_WORKER_SECRET`)
   - `WHATSAPP_CHANNEL_JID` (`<id>@newsletter`)
   - `WHATSAPP_CHANNEL_URL` (`https://whatsapp.com/channel/...`)
4. Run `npm start` and scan the QR code shown in the server terminal using your dedicated operator WhatsApp account.
5. In your Next.js `.env.local` / Vercel env vars, set:
   - `CHANNEL_WORKER_URL=https://your-worker-host`
   - `CHANNEL_WORKER_SECRET=<same-secret>`
   - `WHATSAPP_CHANNEL_URL=https://whatsapp.com/channel/...`
   - `WHATSAPP_CHANNEL_NAME=WhatsApp Sound Stickers`
