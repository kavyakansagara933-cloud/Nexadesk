const {
  app,
  BrowserWindow,
  ipcMain,
  dialog,
  desktopCapturer,
} = require("electron");

const path = require("path");

const {
  mouse,
  keyboard,
  screen,
  Button,
  Point,
} = require("@nut-tree-fork/nut-js");

const { keyFromCode } = require("./keymap");


/* ---------------- PERFORMANCE ---------------- */

/**
 * While someone controls this PC remotely, the NexaDesk Host window is
 * almost always covered by other apps. Chromium treats covered or
 * background windows as "not visible" and slows them down (timers,
 * rendering, message handling), which makes remote control lag badly.
 * These switches tell Chromium to keep running at full speed.
 *
 * They must be set before the app is ready.
 */
app.commandLine.appendSwitch("disable-renderer-backgrounding");
app.commandLine.appendSwitch("disable-background-timer-throttling");
app.commandLine.appendSwitch("disable-backgrounding-occluded-windows");
app.commandLine.appendSwitch(
  "disable-features",
  "CalculateNativeWinOcclusion"
);

/**
 * nut-js adds a 100 ms pause after every mouse action by default,
 * which makes remote control feel slow and out of order.
 * Remote control needs every action to happen immediately.
 */
mouse.config.autoDelayMs = 0;

/**
 * Pause (in milliseconds) between key presses.
 *
 * nut-js starts with a 300 ms pause after EVERY key, which makes remote
 * typing very slow: text piles up and arrives late and out of step
 * with mouse moves. A few milliseconds is enough for Windows apps to
 * keep up, and it keeps every key reliable.
 *
 * nut-js only applies keyboard.config.autoDelayMs to its own sleep.
 * The native layer's delay was set once, at start-up, to the old 300 ms
 * and has to be set separately.
 */
const KEY_DELAY_MS = 5;

keyboard.config.autoDelayMs = KEY_DELAY_MS;

try {
  keyboard.providerRegistry
    .getKeyboard()
    .setKeyboardDelay(KEY_DELAY_MS);
} catch (err) {
  console.warn(
    "Could not shorten the native keyboard delay:",
    err.message
  );
}


/* ---------------- SAFETY ---------------- */

// Only one copy of the host may run. A second copy would register a
// second pairing code and fight over the mouse and keyboard.
const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
  app.quit();
}

let mainWindow = null;

/**
 * Registers an IPC handler that only answers our own window.
 * These handlers move the mouse and press keys, so nothing else
 * (another window, an embedded page) may call them.
 */
function handle(channel, fn) {
  ipcMain.handle(channel, (event, ...args) => {
    const frame = event.senderFrame;
    if (!mainWindow || mainWindow.isDestroyed() || event.sender !== mainWindow.webContents || !frame || frame !== mainWindow.webContents.mainFrame) {
      throw new Error("Untrusted caller");
    }

    return fn(event, ...args);
  });
}

// Largest scroll step accepted in one command.
const MAX_SCROLL_STEPS = 100;


handle(
  "get-screen-sources",
  async () => {
    // Only the id is needed, so skip building real thumbnails.
    const sources =
      await desktopCapturer.getSources({
        types: ["screen"],
        thumbnailSize: {
          width: 1,
          height: 1,
        },
      });

    return sources.map((source) => ({
      id: source.id,
      name: source.name,
    }));
  }
);


/**
 * Asks the person at this PC whether a device may connect.
 * Nobody gets to see or control the screen without a click here,
 * even if they know the pairing code.
 */
handle(
  "confirm-connection",
  async () => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return false;
    }

    mainWindow.show();
    mainWindow.focus();

    const result = await dialog.showMessageBox(mainWindow, {
      type: "question",
      title: "NexaDesk",
      message: "A device wants to control this PC.",
      detail:
        "Only allow this if you just entered the pairing code on your own device.",
      buttons: ["Reject", "Allow"],
      defaultId: 0,
      cancelId: 0,
      noLink: true,
    });

    return result.response === 1;
  }
);


/* ---------------- MOUSE MOVEMENT ---------------- */

/**
 * The client sends positions as fractions of the video:
 * x and y between 0 and 1 (0 = left/top edge, 1 = right/bottom edge).
 * Here they are converted into real pixels on THIS screen, using the
 * same screen size nut-js moves the cursor in. That makes the cursor
 * accurate regardless of the video's resolution or Windows scaling.
 */
let screenSize = null;
let screenSizeTime = 0;

// The size is cached because it rarely changes; it is re-read every
// few seconds in case the display resolution is changed.
async function getScreenSize() {
  const now = Date.now();

  if (!screenSize || now - screenSizeTime > 3000) {
    screenSize = {
      width: await screen.width(),
      height: await screen.height(),
    };
    screenSizeTime = now;
  }

  return screenSize;
}

/**
 * Jumps the cursor straight to the requested position.
 *
 * mouse.move(straightTo(...)) ANIMATES the cursor along a path, and
 * the client sends many positions per second, so many animations ran
 * at once and fought each other. setPosition moves instantly.
 */
handle(
  "move-mouse",
  async (event, x, y) => {
    const nx = Number(x);
    const ny = Number(y);

    if (!Number.isFinite(nx) || !Number.isFinite(ny)) {
      return false;
    }

    const { width, height } = await getScreenSize();

    // Fraction -> pixel, kept inside the screen (last pixel is width - 1).
    const px = Math.min(
      width - 1,
      Math.max(0, Math.round(nx * (width - 1)))
    );
    const py = Math.min(
      height - 1,
      Math.max(0, Math.round(ny * (height - 1)))
    );

    await mouse.setPosition(new Point(px, py));

    return true;
  }
);


/* ---------------- MOUSE CLICKS ---------------- */

handle(
  "click-mouse",
  async () => {
    await mouse.click(
      Button.LEFT
    );

    return true;
  }
);


handle(
  "right-click-mouse",
  async () => {
    await mouse.click(
      Button.RIGHT
    );

    return true;
  }
);


handle(
  "double-click-mouse",
  async () => {
    await mouse.doubleClick(
      Button.LEFT
    );

    return true;
  }
);


/* ---------------- MOUSE DRAG ---------------- */

handle(
  "mouse-down",
  async () => {
    await mouse.pressButton(
      Button.LEFT
    );

    return true;
  }
);


handle(
  "mouse-up",
  async () => {
    await mouse.releaseButton(
      Button.LEFT
    );

    return true;
  }
);


/* ---------------- MOUSE SCROLL ---------------- */

/**
 * The amount is signed:
 *   positive -> scroll down
 *   negative -> scroll up
 */
handle(
  "scroll-mouse",
  async (event, amount) => {
    const steps = Math.max(
      -MAX_SCROLL_STEPS,
      Math.min(MAX_SCROLL_STEPS, Math.round(Number(amount)))
    );

    if (!Number.isFinite(steps) || steps === 0) {
      return false;
    }

    if (steps > 0) {
      await mouse.scrollDown(steps);
    } else {
      await mouse.scrollUp(Math.abs(steps));
    }

    return true;
  }
);


/* ---------------- KEYBOARD ---------------- */

/**
 * Keys currently held down on this PC by the remote user.
 * Tracked so they can all be released if the connection drops,
 * otherwise a key like Shift or Ctrl could stay stuck down.
 */
const heldKeys = new Set();

handle(
  "key-down",
  async (event, code) => {
    const key =
      typeof code === "string" && code.length < 32
        ? keyFromCode(code)
        : undefined;

    // Ignore keys we don't know how to press.
    if (key === undefined) {
      return false;
    }

    heldKeys.add(key);
    await keyboard.pressKey(key);

    return true;
  }
);


handle(
  "key-up",
  async (event, code) => {
    const key =
      typeof code === "string" && code.length < 32
        ? keyFromCode(code)
        : undefined;

    if (key === undefined) {
      return false;
    }

    heldKeys.delete(key);
    await keyboard.releaseKey(key);

    return true;
  }
);


/**
 * Types a piece of text exactly as written (letters, capitals,
 * numbers, symbols). Used by the phone's on-screen keyboard.
 * Unlike key-down / key-up this doesn't need to know which physical
 * key makes each character.
 */
handle(
  "type-text",
  async (event, text) => {
    if (typeof text !== "string" || text.length === 0) {
      return false;
    }

    // Keep one message from typing forever.
    const safeText = text.slice(0, 200);


    try {
      await keyboard.type(safeText);
    } catch (err) {
      // A character that can't be typed shouldn't stop the rest.
      console.error("Could not type text:", err.message);
      return false;
    }

    return true;
  }
);


handle(
  "release-all-keys",
  async () => {
    const keys = [...heldKeys];
    heldKeys.clear();

    for (const key of keys) {
      await keyboard.releaseKey(key);
    }

    return true;
  }
);


/* ---------------- ELECTRON WINDOW ---------------- */

function createWindow() {
  const win = mainWindow =
    new BrowserWindow({
      width: 420,
      height: 560,
      resizable: false,
      icon: path.join(__dirname, "..", "build", "icon.png"),

      webPreferences: {
        preload:
          path.join(
            __dirname,
            "preload.js"
          ),

        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,

        // Keep the window running at full speed even when it is
        // covered or minimized (see the PERFORMANCE section above).
        backgroundThrottling: false,
      },
    });

  // This window only ever shows our own page: no pop-ups, no navigating away.
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.webContents.on("will-navigate", (event) => event.preventDefault());

  win.on("closed", () => {
    mainWindow = null;
  });

  win.loadFile(
    path.join(
      __dirname,
      "index.html"
    )
  );
}


if (gotLock) {
  app.whenReady().then(
    createWindow
  );
}

// A second launch brings the existing window forward instead.
app.on("second-instance", () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// Never leave a key or the mouse button stuck down after quitting.
app.on("before-quit", () => {
  for (const key of heldKeys) {
    keyboard.releaseKey(key).catch(() => {});
  }

  mouse.releaseButton(Button.LEFT).catch(() => {});
});


app.on(
  "window-all-closed",
  () => {
    if (
      process.platform !== "darwin"
    ) {
      app.quit();
    }
  }
);
