# Block Blast — Hand Control Prototype (Web)

Block Blast-inspired prototype with camera hand control:

- **Palm hover** moves the on-screen “cursor”
- **Pinch / release** (thumb + index) grabs and drops a piece
- **Mouse fallback**: hold LMB = “pinch”

## Run

You need any local HTTP server (opening `index.html` directly often prevents MediaPipe from loading correctly).

### Option 1: Python

In the project folder:

```bash
python3 -m http.server 5173
```

Then open `http://localhost:5173/` in your browser.

### Option 2: Node (if installed)

```bash
npx serve .
```

## How to play

1. Click **“Enable camera”** and allow access.
2. Hover your palm over one of the 3 pieces at the bottom (it will highlight).
3. Do a **pinch** — the piece will “stick”.
4. Move your palm over the board.
5. Release — the piece will try to place. If it can’t, it returns to the tray.

## Pinch sensitivity tuning

In `app.js`, you can tune thresholds:

- `pinchOn` (pinch activation threshold)
- `pinchOff` (release threshold)

