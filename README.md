# LoginApp — Task S5

Profile screen support for a camera or gallery avatar and current GPS location.

## Run

```bash
npm install
npx expo start
```

Open the project with Expo Go on a physical device to test the camera and real GPS.

## Verification

```bash
npx tsc --noEmit
```

The Profile tab requests gallery access on mount. Camera and foreground-location permissions
are requested immediately before their respective actions. The GPS button shows a spinner and
is disabled until the coordinates and reverse-geocoded address are available.
