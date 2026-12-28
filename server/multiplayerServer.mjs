import http from 'node:http';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT || 8080);

const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size, waitingPublic: publicQueue.length }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Goti Yudh Multiplayer Server');
});

const wss = new WebSocketServer({ server });

/** @type {Array<{ ws: import('ws').WebSocket; playerName: string }>} */
const publicQueue = [];

/**
 * @type {Map<string, {
 *   code: string;
 *   isPublic: boolean;
 *   red: { ws: import('ws').WebSocket; name: string } | null;
 *   blue: { ws: import('ws').WebSocket; name: string } | null;
 * }>}
 */
const rooms = new Map();

/** @type {Map<import('ws').WebSocket, { roomCode?: string; team?: 'red' | 'blue' }>} */
const clientMeta = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (rooms.has(code));
  return code;
}

function send(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function removeFromQueue(ws) {
  const idx = publicQueue.findIndex((entry) => entry.ws === ws);
  if (idx !== -1) {
    publicQueue.splice(idx, 1);
  }
}

function cleanupClientRoom(ws) {
  removeFromQueue(ws);
  const meta = clientMeta.get(ws);
  if (!meta?.roomCode) return;

  const room = rooms.get(meta.roomCode);
  if (room) {
    const other = meta.team === 'red' ? room.blue : room.red;
    if (other) {
      send(other.ws, { type: 'opponent_left' });
      const otherMeta = clientMeta.get(other.ws);
      if (otherMeta) delete otherMeta.roomCode;
    }
    rooms.delete(meta.roomCode);
  }
  clientMeta.set(ws, {});
}

function startRoomMatch(room) {
  if (!room.red || !room.blue) return;
  send(room.red.ws, {
    type: 'match_started',
    roomCode: room.code,
    yourTeam: 'red',
    redName: room.red.name,
    blueName: room.blue.name,
  });
  send(room.blue.ws, {
    type: 'match_started',
    roomCode: room.code,
    yourTeam: 'blue',
    redName: room.red.name,
    blueName: room.blue.name,
  });
}

wss.on('connection', (ws) => {
  clientMeta.set(ws, {});

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }

    const playerName = String(msg.playerName || 'Villager').trim().slice(0, 20) || 'Villager';

    if (msg.type === 'find_public') {
      cleanupClientRoom(ws);
      // Remove closed sockets from queue
      while (publicQueue.length > 0 && publicQueue[0].ws.readyState !== 1) {
        publicQueue.shift();
      }
      if (publicQueue.length > 0) {
        const waiting = publicQueue.shift();
        if (waiting && waiting.ws !== ws) {
          const code = generateRoomCode();
          const room = {
            code,
            isPublic: true,
            red: { ws: waiting.ws, name: waiting.playerName },
            blue: { ws, name: playerName },
          };
          rooms.set(code, room);
          clientMeta.set(waiting.ws, { roomCode: code, team: 'red' });
          clientMeta.set(ws, { roomCode: code, team: 'blue' });
          startRoomMatch(room);
          return;
        }
      }
      publicQueue.push({ ws, playerName });
      send(ws, { type: 'searching_public' });
      return;
    }

    if (msg.type === 'cancel_public') {
      removeFromQueue(ws);
      send(ws, { type: 'search_cancelled' });
      return;
    }

    if (msg.type === 'create_private') {
      cleanupClientRoom(ws);
      const code = generateRoomCode();
      const room = {
        code,
        isPublic: false,
        red: { ws, name: playerName },
        blue: null,
      };
      rooms.set(code, room);
      clientMeta.set(ws, { roomCode: code, team: 'red' });
      send(ws, { type: 'room_created', roomCode: code });
      return;
    }

    if (msg.type === 'join_private') {
      cleanupClientRoom(ws);
      const code = String(msg.roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        send(ws, { type: 'error', message: `Room "${code}" not found.` });
        return;
      }
      if (room.blue !== null) {
        send(ws, { type: 'error', message: `Room "${code}" is already full.` });
        return;
      }
      room.blue = { ws, name: playerName };
      clientMeta.set(ws, { roomCode: code, team: 'blue' });
      startRoomMatch(room);
      return;
    }

    if (msg.type === 'move' || msg.type === 'end_turn' || msg.type === 'restart') {
      const meta = clientMeta.get(ws);
      if (!meta?.roomCode) return;
      const room = rooms.get(meta.roomCode);
      if (!room) return;
      const opponent = meta.team === 'red' ? room.blue : room.red;
      if (opponent) {
        send(opponent.ws, msg);
      }
      return;
    }

    if (msg.type === 'leave_room') {
      cleanupClientRoom(ws);
    }
  });

  ws.on('close', () => {
    cleanupClientRoom(ws);
    clientMeta.delete(ws);
  });
});

server.listen(PORT, () => {
  console.log(`Goti Yudh multiplayer server listening on ws://localhost:${PORT}`);
});
