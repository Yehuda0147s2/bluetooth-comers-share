# Comers Bluetooth Share (Samsung Edition)

A production-ready React application designed for sharing account credentials between Samsung devices using the Web Bluetooth API.

## Technical Stack
- **React 18** + **TypeScript**
- **Tailwind CSS** for One UI 5 styling
- **Lucide React** for iconography
- **Vite** for build optimization

## How to Use
1. Ensure you are on a **Samsung Device** using **Samsung Internet** or **Chrome**.
2. Both devices must have Bluetooth enabled.
3. One device clicks **Receive** (to listen), the other clicks **Share**.
4. Accept the pairing prompt.

## Important Notes
- Web Bluetooth requires an **HTTPS** connection or `localhost`.
- Designed specifically for Nordic UART and HM-10 style BLE profiles commonly found in cross-device communication.

## Setup
```bash
npm install
npm run dev
```