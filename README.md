# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Google sign-in configuration

Create a Google OAuth **Web application** client in Google Cloud Console and add the website's development and production origins to its authorized JavaScript origins. Set the same client ID in both environments:

- Website `.env`: `VITE_GOOGLE_CLIENT_ID=<Google Web client ID>`
- Backend `Wearaah_Backend/.env`: `GOOGLE_CLIENT_ID=<Google Web client ID>`

The client ID is public configuration; do not put a client secret in the website environment. First-time Google users are asked to verify a mobile number by OTP because mobile is required for Wearaah accounts. Existing accounts with the same verified email are linked to the Google identity.

First-time account verification uses the existing MSG91 SMS integration. Configure `MSG91_AUTH_KEY` and `MSG91_TEMPLATE_ID_N_REG` in `Wearaah_Backend/.env` (or the existing `MSG91_TEMPLATE_ID` fallback) for OTP delivery.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
