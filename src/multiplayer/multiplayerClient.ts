import type { NodeId, Team } from '../game/types';

export type ServerMessage =
  | { type: 'searching_public' }
  | { type: 'search_cancelled' }
  | { type: 'room_created'; roomCode: string }
  | {
      type: 'match_started';
      roomCode: string;
      yourTeam: Team;
      redName: string;
      blueName: string;
    }
  | { type: 'move'; from: NodeId; to: NodeId }
  | { type: 'end_turn' }
  | { type: 'restart' }
  | { type: 'opponent_left' }
  | { type: 'error'; message: string };

function getWebSocketUrl(): string {
  const custom = import.meta.env.VITE_WS_URL as string | undefined;
  if (custom) return custom;
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private onMessageCb: ((msg: ServerMessage) => void) | null = null;
  private onCloseCb: (() => void) | null = null;

  public connect(
    onMessage: (msg: ServerMessage) => void,
    onClose?: () => void
  ): Promise<void> {
    this.onMessageCb = onMessage;
    this.onCloseCb = onClose ?? null;

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }

    this.disconnect();

    return new Promise((resolve, reject) => {
      const ws = new WebSocket(getWebSocketUrl());
      this.ws = ws;

      const timeout = window.setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
          ws.close();
          reject(new Error('Could not connect to multiplayer server.'));
        }
      }, 5000);

      ws.onopen = () => {
        clearTimeout(timeout);
        resolve();
      };

      ws.onerror = () => {
        clearTimeout(timeout);
        reject(new Error('Multiplayer server is offline. Start it with "npm run server".'));
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(String(event.data)) as ServerMessage;
          this.onMessageCb?.(parsed);
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        this.onCloseCb?.();
      };
    });
  }

  public send(payload: Record<string, unknown>): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  public disconnect(): void {
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
  }
}
