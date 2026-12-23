export interface PushMessage {
  id?: string;
  title?: string;
  body?: string;
  data: Record<string, string>;
  channelId?: string;
}

export interface PushChannel {
  id: string;
  name: string;
}
