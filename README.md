## DID / VC Registration Demo (React Native + Node.js)

This project is a mock implementation of a **user registration + DID/VC issuance + simple wallet display** flow, built with:

- Backend: **Node.js**, **TypeScript**, **Express**, **Faker.js**
- Mobile app: **React Native (CLI, non‑Expo)**, **TypeScript**

The end‑to‑end flow:

1. User registers in the mobile app with name, email, and two images (passport + selfie)
2. Backend issues a mock **DID** and **Verifiable Credential (VC)**, plus a SHA‑256 audit entry
3. Wallet screen shows holder info, DID, VC metadata, and a **QR code badge**
4. Audit log screen shows the list of issuance events and hashes

---

## Repository Structure

- `backend/` – Node.js + TypeScript mock DID/VC backend (Express)
  - `/api/auth/login` – mock login issuing a JWT
  - `/api/register` – issues DID + VC and writes an issuance audit event
  - `/api/audit` – returns all issuance audit events (in memory)
- `mobile/` – React Native (CLI) mobile app
  - Registration screen (name, email, passport image, selfie image)
  - Wallet screen (DID, VC details, QR badge)
  - Audit log screen (list of issuance events with hashes)

---

## Backend – Setup & Run

From the project root:

```bash
cd backend
npm install
npm run dev
```

The backend listens on **http://localhost:3000** and exposes:

- `POST /api/auth/login`
  - Request body: `{ "name": string, "email": string }`
  - Response: `{ "user": { id, name, email }, "token": string }`
- `POST /api/register` (requires `Authorization: Bearer <token>`)
  - Request body: `{ name, email, passportImage, selfieImage }`
  - Response: `{ did, vc, audit }`
- `GET /api/audit`
  - Response: `{ events: AuditEvent[] }`

All data is mock / in‑memory and resets when the server restarts.

---

## Mobile App – Setup & Run

From the project root:

```bash
cd mobile
npm install
```

Make sure the backend is running on **http://localhost:3000**.

### iOS (Simulator)

```bash
cd mobile
npx pod-install ios
npm run ios
```

The app uses:

- `react-native-image-picker` for selecting passport + selfie images
- `react-native-qrcode-svg` + `react-native-svg` for QR code display
- `react-native-safe-area-context` for safe area handling

The mobile app expects the backend at:

- iOS: `http://localhost:3000`
- Android emulator: `http://10.0.2.2:3000`

---

## App Flow (Register → DID/VC → Wallet → QR/Audit)

1. **Registration**
   - Screen: “DID / VC Registration”
   - Fields:
     - Full name
     - Email
     - Passport image (photo picker)
     - Selfie image (photo picker)
   - Action: **“Register & Issue VC”**  
   - The app:
     - Calls `/api/auth/login` to get a JWT
     - Calls `/api/register` with the JWT and form data

2. **Issuance (Backend)**
   - Generates a mock DID: `did:example:...`
   - Generates a mock Verifiable Credential:
     - `id`, `issuer`, `type`, `issuanceDate`, `expirationDate`, `credentialSubject`, `status`
   - Creates a SHA‑256 hash over the issuance payload and stores an `IssuanceAuditEvent` in memory

3. **Wallet Screen & QR Badge**
   - After successful registration, the app navigates to **Wallet**
   - Shows:
     - Holder: name + email
     - DID
     - VC type(s)
     - Issuer DID
     - Status (e.g. `issued`)
   - **QR Badge:**
     - Uses `react-native-qrcode-svg`
     - Encodes a JSON payload: `{ did, vcId }`
     - Renders inside a “KYC Credential” card, along with a text badge:
       - DID: `did:example:...`
       - VC ID: `urn:uuid:...`

4. **Audit Log Screen**
   - Fetches `/api/audit` and displays each issuance event:
     - Operation (e.g. `CREDENTIAL_ISSUED`)
     - Hash (SHA‑256)
     - DID
     - VC ID
     - Timestamp
   - Includes a **“Refresh log”** button to reload from the backend
   - Navigation buttons:
     - Back to wallet
     - Register again

---

## Demo Media

The repository includes a short video and three screenshots of the running app.

### Video

- App walkthrough video:  
  `[./mobile app.mp4]`  
  (Open this file locally or upload to your preferred hosting/platform.)

### Screenshots

- Registration screen  
  `![Registration](</Simulator Screenshot - iPhone 16 Pro - 2026-02-19 at 10.05.40.png>)`

- Wallet screen with DID/VC and QR badge  
  `![Wallet & QR](</Simulator Screenshot - iPhone 16 Pro - 2026-02-19 at 10.05.45.png>)`

- Audit log screen with hashed issuance events  
  `![Audit log](</Simulator Screenshot - iPhone 16 Pro - 2026-02-19 at 10.05.48.png>)`

If you push this project to GitHub, these relative paths will render as embedded media, as long as the files are kept in the repository root.

---

## How to Use This for Submission

1. Push this repository (including the video and screenshots) to your Git host.
2. Update any references (if needed) to match your final structure.
3. In your submission:
   - Link to the Git repository
   - Mention the demo video file (`mobile app.mp4`)
   - Optionally include direct links to the screenshot images

