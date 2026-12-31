import { createClient, type TokenRequest } from '@ably/pubsub-device';
import { logger } from '@/shared/lib/monitoring';

export type RealtimeTokenRequest = TokenRequest;

export interface RealtimeHandlers {
  onEvent: (event: string, data: unknown) => void;
  // After a dropped connection comes back; events sent meanwhile were missed
  onReconnect: () => void;
}

// Listens on the user's own channel. The token comes from our server, so the app never holds the Ably key.
export const connectRealtime = (
  userId: string,
  getTokenRequest: () => Promise<RealtimeTokenRequest>,
  { onEvent, onReconnect }: RealtimeHandlers,
): (() => void) => {
  const client = createClient({
    clientId: userId,
    authCallback: (_params, callback) => {
      getTokenRequest()
        .then(tokenRequest => callback(null, tokenRequest))
        .catch(error => {
          logger.warn('[realtime] Getting a token failed', { error });
          callback(String(error), null);
        });
    },
  });

  let hasConnected = false;
  client.connection.on('connected', () => {
    if (hasConnected) onReconnect();
    hasConnected = true;
  });

  client.channels
    .get(`user:${userId}`)
    .subscribe(message => onEvent(message.name ?? '', message.data))
    .catch(error => logger.warn('[realtime] Subscribing failed', { error }));

  return () => client.close();
};
