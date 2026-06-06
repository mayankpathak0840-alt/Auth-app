// Load Socket.IO client from backend server (must be served; using CDN would be allowed but we keep local simple).
// We'll use CDN for Socket.IO client.

let localStream;
let pc;
let socket;

const startBtn = document.getElementById('startBtn');
const endBtn = document.getElementById('endBtn');
const toUserIdInput = document.getElementById('toUserId');
const callStatusEl = document.getElementById('callStatus');
const alertEl = document.getElementById('alert');

const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');

function setStatus(text) {
  callStatusEl.textContent = `Status: ${text}`;
}

function showAlert(type, msg) {
  alertEl.style.display = 'block';
  alertEl.className = `alert ${type}`;
  alertEl.textContent = msg;
}

function hideAlert() {
  alertEl.style.display = 'none';
  alertEl.textContent = '';
}

function getToken() {
  return localStorage.getItem('token');
}

function randomRoomId() {
  return 'room_' + Math.random().toString(16).slice(2) + '_' + Date.now();
}

async function ensureMedia() {
  if (localStream) return localStream;
  localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  localVideo.srcObject = localStream;
  return localStream;
}

function createPeerConnection() {
  pc = new RTCPeerConnection({
    iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
  });

  // local tracks
  for (const track of localStream.getTracks()) {
    pc.addTrack(track, localStream);
  }

  pc.ontrack = (event) => {
    const [stream] = event.streams;
    if (stream) remoteVideo.srcObject = stream;
  };

  pc.onicecandidate = (event) => {
    if (!event.candidate) return;
    // candidate is sent to the peer via socket
    // stored in closure variables when starting call
  };

  return pc;
}

async function startCall() {
  hideAlert();

  const token = getToken();
  if (!token) {
    window.location.href = '/login.html';
    return;
  }

  const toUserId = toUserIdInput.value.trim();
  if (!toUserId) {
    return showAlert('error', 'Enter a target User ID to start the call');
  }

  // Connect socket
  if (!socket) {
    const socketUrl = window.location.origin;
    socket = io(socketUrl, { auth: { token } });

    socket.on('connect', () => {
      setStatus('Socket connected');
    });

    socket.on('call:error', (payload) => {
      showAlert('error', payload.message || 'Call error');
      setStatus('Idle');
    });

    socket.on('webrtc:offer', async ({ offer, fromUserId }) => {
      try {
        // If we are the callee, create pc if missing
        if (!pc) {
          await ensureMedia();
          createPeerConnection();
        }

        pc.onicecandidate = (event) => {
          if (!event.candidate) return;
          socket.emit('webrtc:ice-candidate', {
            roomId: roomId,
            candidate: event.candidate,
            toUserId: fromUserId
          });
        };

        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.emit('webrtc:answer', { roomId, answer, toUserId: fromUserId });
        setStatus('Answer sent / Waiting for ICE');
      } catch (err) {
        showAlert('error', err.message);
      }
    });

    socket.on('webrtc:answer', async ({ answer, fromUserId }) => {
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        setStatus('Remote description set');
      } catch (err) {
        showAlert('error', err.message);
      }
    });

    socket.on('webrtc:ice-candidate', async ({ candidate }) => {
      try {
        if (!candidate) return;
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
        setStatus('ICE candidate received');
      } catch (err) {
        // ignore if already added
      }
    });
  }

  await ensureMedia();
  if (!pc) createPeerConnection();

  // room id for this call
  roomId = randomRoomId();

  // set onicecandidate properly with known target
  pc.onicecandidate = (event) => {
    if (!event.candidate) return;
    socket.emit('webrtc:ice-candidate', {
      roomId,
      candidate: event.candidate,
      toUserId
    });
  };

  // Join room and notify peer
  socket.emit('call:connect', { toUserId, roomId });

  // Create offer
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  socket.emit('webrtc:offer', { roomId, offer, toUserId });
  setStatus('Offer sent');
}

let roomId = null;

function endCall() {
  setStatus('Ending call...');

  try {
    if (socket && roomId && toUserIdInput.value.trim()) {
      // No explicit 'end' signaling for academic simplicity
    }
  } catch {}

  if (pc) {
    pc.close();
    pc = null;
  }

  // stop tracks
  if (localStream) {
    localStream.getTracks().forEach((t) => t.stop());
    localStream = null;
  }

  localVideo.srcObject = null;
  remoteVideo.srcObject = null;

  roomId = null;
  setStatus('Idle');
  hideAlert();
}

startBtn.addEventListener('click', startCall);
endBtn.addEventListener('click', endCall);

// Socket.IO client via CDN
const script = document.createElement('script');
script.src = 'https://cdn.socket.io/4.7.5/socket.io.min.js';
script.onload = () => {
  // no-op; we connect on start
};
document.head.appendChild(script);

