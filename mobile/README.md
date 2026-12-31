# Dynamics Gym Mobile App (Expo / React Native)

A native mobile app for Dynamics Gym connected directly to the Express + MongoDB backend.

## Features
- **Home:** Live open/closed status, greeting, active membership card (or admin snapshot), quick-launch tools, and today's classes.
- **Classes:** Weekly day selector, category filters, bookmark/save classes (persisted locally), spot availability bars, and coaches carousel.
- **Workouts & Tools:**
  - Curated workout plans with check-off tracking
  - Live rest timer with SVG ring, presets, `+15s`, and haptic feedback
  - BMI & daily calorie/macro calculator (Male / Female)
- **Plans:** Live membership plans from `/api/membership-plans` (with showcase fallback for guests).
- **Account:** Sign in / Register, Digital Member Pass, active subscription, and recent check-ins.

## Run Locally

1. Start the backend (`dynamics-gym/backend`):
   ```bash
   npm run dev
   ```

2. Configure your backend URL for a real phone (create `mobile/.env`):
   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_COMPUTER_LAN_IP>:5000/api
   ```
   *(Android emulator defaults to `http://10.0.2.2:5000/api`; iOS simulator defaults to `http://localhost:5000/api`.)*

3. Start Expo:
   ```bash
   cd dynamics-gym/mobile
   npx expo start
   ```
   Scan the QR code with **Expo Go** on Android or iOS, or press `a` / `i` / `w` for emulator/simulator/web.

## Build APK / IPA (Cloud)
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
