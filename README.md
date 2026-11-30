# COMP3123 Lab 10 — React Redux and JWT

This app demonstrates a login flow and a JWT-protected profile endpoint.

## Run

Install Node.js 22 or later, then run `npm install`. In two terminals, run `npm run api` and `npm run dev`. Open the localhost URL printed by Vite.

1. Click **Request protected profile** while signed out. The API returns HTTP 401.
2. Sign in with username `student` and password `demo-password`.
3. Click **Request protected profile** again. The verified profile appears.
4. Sign out and request the profile again to verify access is denied.

## How Redux works here

| Concept | Example |
|---|---|
| State | The session token and profile |
| Store | `configureStore` holds the single session state |
| Reducer | The slice changes session state in response to actions |
| Action | `signedIn`, `profileLoaded`, and `signedOut` |
| Dispatch | React sends actions with `useDispatch` |
| Subscribe | `useSelector` updates the UI, and `store.subscribe` logs status changes without printing tokens |

## How JWT works here

The server signs a five-minute token after checking demo credentials. React sends it in the Authorization header. The protected endpoint verifies the signature, allowed algorithm, issuer, and expiry before returning the profile. The token stays in memory and a page refresh clears it. The API regenerates its signing key on restart. Signing protects token integrity. The payload can still be read, so it carries no password. Sign-out clears client state, while an already issued token expires on its original schedule.

The demo uses fixed credentials for local classroom use.