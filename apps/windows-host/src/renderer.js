const SIGNALING_SERVER_URL =
  "wss://macky-signaling-server.onrender.com";

const statusEl = document.getElementById("status");
const codeEl = document.getElementById("code");
const previewEl = document.getElementById("preview");

/**
 * Gets the available screen from Electron and captures it as a MediaStream.
 */
async function startScreenCapture() {
  const sources =
    await window.nexaDesk.getScreenSources();

  if (sources.length === 0) {
    throw new Error("No screen sources found.");
  }

  const primaryScreen = sources[0];

  const stream =
    await navigator.mediaDevices.getUserMedia({
      audio: false,

      video: {
        mandatory: {
          chromeMediaSource: "desktop",
          chromeMediaSourceId: primaryScreen.id,
        },
      },
    });

  previewEl.srcObject = stream;
  previewEl.style.display = "block";

  return stream;
}

/**
 * Screen capture starts immediately so the NexaDesk Host
 * is ready to create a WebRTC connection when a device pairs.
 */
let screenStream = null;
let peerConnection = null;
let controlChannel = null;

const RTC_CONFIG = {
  iceServers: [
    {
      urls: "stun:stun.l.google.com:19302",
    },
  ],
};

// Servers used to find a path to the other device. Replaced by the list
// the signaling server sends (it can include a TURN relay).
let iceServers = RTC_CONFIG.iceServers;

startScreenCapture()
  .then((stream) => {
    screenStream = stream;
    console.log("Screen capture ready.");
  })
  .catch((err) => {
    console.error(
      "Screen capture failed:",
      err
    );

    statusEl.textContent =
      "Screen capture failed - see console (Ctrl+Shift+I)";
  });


/* ---------------- CONTROL COMMAND QUEUE ---------------- */

/**
 * Remote control commands are run one at a time, in the order they
 * arrived, so a click can never run before the move that came first.
 *
 * If several mouse-move commands are waiting, only the newest one
 * matters (the older positions are already out of date), so a waiting
 * move is replaced instead of queued. This stops a backlog from
 * building up, which is what made the cursor fall further and further
 * behind.
 */
const commandQueue = [];
let processingQueue = false;

// A runaway or hostile sender can't build an endless backlog.
const MAX_QUEUED_COMMANDS = 300;

// The only command types the host will run.
const KNOWN_COMMANDS = new Set([
  "mouse-move",
  "mouse-click",
  "mouse-right-click",
  "mouse-double-click",
  "mouse-scroll",
  "mouse-down",
  "mouse-up",
  "key-down",
  "key-up",
  "key-text",
]);

function enqueueCommand(command) {
  if (
    !command ||
    typeof command !== "object" ||
    !KNOWN_COMMANDS.has(command.type)
  ) {
    return;
  }

  const last =
    commandQueue[commandQueue.length - 1];

  if (
    command.type === "mouse-move" &&
    last &&
    last.type === "mouse-move"
  ) {
    commandQueue[commandQueue.length - 1] =
      command;
  } else if (commandQueue.length < MAX_QUEUED_COMMANDS) {
    commandQueue.push(command);
  } else {
    return;
  }

  if (!processingQueue) {
    processCommandQueue();
  }
}

async function processCommandQueue() {
  processingQueue = true;

  while (commandQueue.length > 0) {
    const command = commandQueue.shift();

    try {
      await runCommand(command);
    } catch (err) {
      console.error(
        `Failed to run "${command.type}":`,
        err
      );
    }
  }

  processingQueue = false;
}

async function runCommand(command) {
  switch (command.type) {
    case "mouse-move":
      await window.nexaDesk.moveMouse(
        command.x,
        command.y
      );
      break;

    case "mouse-click":
      await window.nexaDesk.clickMouse();
      break;

    case "mouse-right-click":
      await window.nexaDesk.rightClickMouse();
      break;

    case "mouse-double-click":
      await window.nexaDesk.doubleClickMouse();
      break;

    case "mouse-scroll":
      await window.nexaDesk.scrollMouse(
        command.amount
      );
      break;

    case "mouse-down":
      await window.nexaDesk.mouseDown();
      break;

    case "mouse-up":
      await window.nexaDesk.mouseUp();
      break;

    case "key-down":
      await window.nexaDesk.keyDown(command.code);
      break;

    case "key-up":
      await window.nexaDesk.keyUp(command.code);
      break;

    case "key-text":
      await window.nexaDesk.typeText(command.text);
      break;
  }
}


/* ---------------- WEBRTC ---------------- */

let disconnectTimer = null;

// ICE candidates that arrive before the answer are kept until it is applied.
let pendingCandidates = [];

/**
 * Lets go of every key and the mouse button, and forgets waiting
 * commands. Called whenever a remote session ends, however it ends,
 * so nothing is left stuck down on this PC.
 */
function releaseRemoteInput() {
  commandQueue.length = 0;

  window.nexaDesk.mouseUp().catch((err) => {
    console.error("Failed to release mouse button:", err);
  });

  window.nexaDesk.releaseAllKeys().catch((err) => {
    console.error("Failed to release keys:", err);
  });
}

/**
 * Ends the current WebRTC session completely.
 */
function closeConnection() {
  clearTimeout(disconnectTimer);
  disconnectTimer = null;

  const channel = controlChannel;
  const pc = peerConnection;

  // Cleared first so the channel's own "close" event is ignored.
  controlChannel = null;
  peerConnection = null;
  pendingCandidates = [];

  if (channel) {
    try {
      channel.close();
    } catch (err) {
      // Already closed.
    }
  }

  if (pc) {
    pc.close();
  }

  releaseRemoteInput();
}

async function createPeerConnection() {
  if (!screenStream) {
    throw new Error(
      "Screen capture is not ready yet."
    );
  }

  // Close any previous connection before creating a new one.
  closeConnection();

  const pc = new RTCPeerConnection({ iceServers });
  const channel = pc.createDataChannel("control");

  peerConnection = pc;
  controlChannel = channel;

  channel.addEventListener(
    "open",
    () => {
      console.log(
        "Control DataChannel opened."
      );
    }
  );

  channel.addEventListener(
    "message",
    (event) => {
      // Ignore anything that is not text or not valid JSON.
      if (typeof event.data !== "string") {
        return;
      }

      try {
        enqueueCommand(
          JSON.parse(event.data)
        );
      } catch (err) {
        console.error(
          "Invalid control command:",
          err
        );
      }
    }
  );

  channel.addEventListener(
    "close",
    () => {
      // A channel from an older session closing is not our concern.
      if (channel !== controlChannel) {
        return;
      }

      console.log(
        "Control DataChannel closed."
      );

      releaseRemoteInput();
    }
  );

  // Add the captured screen tracks to the WebRTC connection.
  screenStream
    .getTracks()
    .forEach((track) => {
      pc.addTrack(
        track,
        screenStream
      );
    });

  pc.addEventListener(
    "connectionstatechange",
    () => {
      if (pc !== peerConnection) {
        return;
      }

      const state = pc.connectionState;

      console.log("WebRTC connection state:", state);

      clearTimeout(disconnectTimer);

      if (state === "connected") {
        statusEl.textContent = "Connected. Your screen is being shared.";
      }

      // "disconnected" often fixes itself, so give it a few seconds.
      if (state === "disconnected") {
        statusEl.textContent = "Connection unstable...";

        disconnectTimer = setTimeout(() => {
          if (pc === peerConnection) {
            closeConnection();
            statusEl.textContent = "Connection lost. Waiting again...";
          }
        }, 10000);
      }

      if (state === "failed" || state === "closed") {
        closeConnection();
        statusEl.textContent = "Connection lost. Waiting again...";
      }
    }
  );

  // Forward ICE candidates to the paired client through signaling.
  pc.addEventListener(
    "icecandidate",
    (event) => {
      if (event.candidate) {
        sendSignal({
          type: "ice-candidate",
          candidate: event.candidate,
        });
      }
    }
  );

  return pc;
}

/**
 * Video quality limits.
 *
 * The browser's congestion control keeps raising the bitrate until the
 * Wi-Fi link is full. A phone on Wi-Fi then builds up a queue of video
 * and the picture falls further and further behind. Capping the
 * bitrate, frame rate and size keeps the stream light enough to stay
 * real-time. Raise these for a sharper picture on a fast connection,
 * lower them if the picture still lags.
 *
 * Shrinking the picture is safe because mouse positions are sent as
 * fractions of the screen, not as pixels.
 */
const VIDEO_MAX_BITRATE = 3000000; // bits per second (3 Mbps)
const VIDEO_MAX_FRAMERATE = 30; // frames per second
const VIDEO_MAX_WIDTH = 1280; // pixels; larger screens are scaled down

async function applyVideoLimits() {
  for (const sender of peerConnection.getSenders()) {
    if (
      !sender.track ||
      sender.track.kind !== "video"
    ) {
      continue;
    }

    const params = sender.getParameters();

    if (
      !params.encodings ||
      params.encodings.length === 0
    ) {
      params.encodings = [{}];
    }

    const encoding = params.encodings[0];

    encoding.maxBitrate = VIDEO_MAX_BITRATE;
    encoding.maxFramerate = VIDEO_MAX_FRAMERATE;

    // Scale big screens down (e.g. 1920 wide -> 1280 wide).
    const captureWidth = sender.track.getSettings().width;

    if (captureWidth && captureWidth > VIDEO_MAX_WIDTH) {
      encoding.scaleResolutionDownBy =
        captureWidth / VIDEO_MAX_WIDTH;
    }

    await sender.setParameters(params);

    console.log(
      "Video limits applied:",
      VIDEO_MAX_BITRATE / 1000000 + " Mbps,",
      VIDEO_MAX_FRAMERATE + " fps,",
      "capture width " + captureWidth
    );
  }
}

/**
 * Creates an SDP offer describing the captured screen,
 * then sends it to the paired NexaDesk client.
 */
async function createAndSendOffer() {
  const offer =
    await peerConnection.createOffer();

  await peerConnection.setLocalDescription(
    offer
  );

  if (sendSignal({ type: "offer", offer })) {
    console.log("Offer sent.");
  } else {
    console.warn(
      "Cannot send offer - signaling socket is not open."
    );
  }
}


/* ---------------- SIGNALING SERVER ---------------- */

let socket = null;
let reconnectDelay = 1000;
let reconnectTimer = null;

// Increases with every new device that asks to join, so an answer to an
// old approval prompt can be told apart from the current one.
let joinSequence = 0;

/**
 * Sends a message to the signaling server if the connection is open.
 * Returns true if it was sent.
 */
function sendSignal(message) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
    return true;
  }

  return false;
}

function registerAsHost() {
  codeEl.textContent = "------";
  sendSignal({ type: "host-register" });
}

function connectSignaling() {
  clearTimeout(reconnectTimer);

  const ws = new WebSocket(SIGNALING_SERVER_URL);
  socket = ws;

  ws.addEventListener("open", () => {
    reconnectDelay = 1000;

    statusEl.textContent =
      "Connected. Registering as host...";

    registerAsHost();
  });

  ws.addEventListener("message", (event) => {
    let msg;

    try {
      msg = JSON.parse(event.data);
    } catch (err) {
      return;
    }

    if (!msg || typeof msg.type !== "string") {
      return;
    }

    // Handled strictly one after another. Otherwise an ICE candidate
    // could be applied before the answer it belongs to, and be lost.
    signalChain = signalChain
      .then(() => handleSignal(msg))
      .catch((err) => {
        console.error("Signaling handler failed:", err);
      });
  });

  ws.addEventListener("close", () => {
    if (ws !== socket) {
      return;
    }

    joinSequence++;

    // The server drops the room when we disconnect, so the session
    // is over as well.
    closeConnection();
    codeEl.textContent = "------";

    statusEl.textContent =
      "Disconnected. Reconnecting...";

    // Try again, waiting a little longer each time (up to 15 s).
    reconnectTimer = setTimeout(connectSignaling, reconnectDelay);
    reconnectDelay = Math.min(reconnectDelay * 2, 15000);
  });

  ws.addEventListener("error", () => {
    // The "close" event that follows handles the retry.
    statusEl.textContent =
      "Connection error - check your internet. Retrying...";
  });
}

let signalChain = Promise.resolve();

async function requestConnectionApproval(myJoin) {
  let allowed = false;

  try {
    allowed = await window.nexaDesk.confirmConnection();
  } catch (err) {
    console.error("Approval prompt failed:", err);
  }

  // A disconnect or a newer join invalidates an approval still on screen.
  if (myJoin !== joinSequence) return;

  if (!allowed) {
    sendSignal({ type: "host-reject" });
    statusEl.textContent = "Connection rejected. Waiting again...";
    return;
  }

  statusEl.textContent = "Device connected. Preparing screen stream...";

  try {
    await createPeerConnection();
    if (myJoin !== joinSequence) {
      closeConnection();
      return;
    }

    await createAndSendOffer();
    if (myJoin !== joinSequence) {
      closeConnection();
      return;
    }

    statusEl.textContent = "Device connected. Establishing secure connection...";
  } catch (err) {
    console.error("Failed to create WebRTC connection:", err);
    closeConnection();
    sendSignal({ type: "host-reject" });
    statusEl.textContent = "Failed to prepare WebRTC connection.";
  }
}

async function handleSignal(msg) {
  console.log("[received]", msg.type);

  if (msg.type === "host-registered") {
    if (typeof msg.code !== "string") {
      return;
    }

    statusEl.textContent =
      "Waiting for a device to connect...";

    codeEl.textContent = msg.code;

    if (
      Array.isArray(msg.iceServers) &&
      msg.iceServers.length > 0
    ) {
      iceServers = msg.iceServers;
    }

    return;
  }

  if (msg.type === "peer-joined") {
    const myJoin = ++joinSequence;
    statusEl.textContent = "A device wants to connect. Waiting for your approval...";

    // Do not await a human decision inside the serialized signaling queue.
    // This lets peer-disconnected invalidate the request while the dialog is open.
    void requestConnectionApproval(myJoin);
    return;
  }

  if (msg.type === "answer") {
    // Only a connection that sent an offer and is waiting for the
    // answer can accept one.
    if (
      peerConnection &&
      peerConnection.signalingState === "have-local-offer"
    ) {
      try {
        await peerConnection.setRemoteDescription(
          msg.answer
        );

        console.log("Remote description (answer) set.");

        for (const candidate of pendingCandidates) {
          await peerConnection
            .addIceCandidate(candidate)
            .catch((err) =>
              console.error("Failed to add ICE candidate:", err)
            );
        }

        pendingCandidates = [];

        await applyVideoLimits();
      } catch (err) {
        console.error(
          "Failed to set remote description:",
          err
        );
      }
    }

    return;
  }

  if (msg.type === "ice-candidate") {
    if (!peerConnection) {
      return;
    }

    if (!peerConnection.remoteDescription) {
      if (pendingCandidates.length < 100) {
        pendingCandidates.push(msg.candidate);
      }

      return;
    }

    try {
      await peerConnection.addIceCandidate(
        msg.candidate
      );
    } catch (err) {
      console.error(
        "Failed to add ICE candidate:",
        err
      );
    }

    return;
  }

  if (msg.type === "peer-disconnected") {
    // Invalidates any approval prompt that is still open.
    joinSequence++;

    closeConnection();

    statusEl.textContent =
      "Device disconnected. Waiting again...";

    return;
  }

  if (msg.type === "error") {
    // The unused pairing code timed out: ask for a fresh one.
    if (msg.reason === "expired") {
      statusEl.textContent = "Code expired. Getting a new one...";
      registerAsHost();
      return;
    }

    statusEl.textContent = `Server: ${msg.message}`;
  }
}

connectSignaling();

// Make sure nothing is left stuck if the window is closed mid-session.
window.addEventListener("beforeunload", () => {
  closeConnection();
});