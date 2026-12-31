import { BUBBLE_POSITIONS, BubblePosition, MESSAGE_ROW_KINDS, MESSAGES_CONFIG } from '../model/constants';
import { Message, MessageListRow } from '../model/types';

const timeOf = (message: Message) => new Date(message.createdAt).getTime();

const isNewBlock = (message: Message, previous: Message | undefined) =>
  !previous || timeOf(message) - timeOf(previous) > MESSAGES_CONFIG.TIME_GAP_MS;

const positionOf = (joinsPrevious: boolean, joinsNext: boolean): BubblePosition => {
  if (joinsPrevious && joinsNext) return BUBBLE_POSITIONS.MIDDLE;
  if (joinsPrevious) return BUBBLE_POSITIONS.LAST;
  if (joinsNext) return BUBBLE_POSITIONS.FIRST;
  return BUBBLE_POSITIONS.SINGLE;
};

// A stable key, so a sent bubble isn't redrawn when the saved copy replaces the pending one
export const messageKey = (message: Message): string => message.clientRequestId ?? message.id;

// Chat rows oldest to newest: a time label before each block, and each bubble's place in its run
export const groupMessages = (newestFirst: Message[]): MessageListRow[] => {
  const messages = [...newestFirst].reverse();
  const rows: MessageListRow[] = [];

  messages.forEach((message, index) => {
    const previous = messages[index - 1];
    const next = messages[index + 1];
    const startsBlock = isNewBlock(message, previous);

    if (startsBlock) {
      rows.push({ kind: MESSAGE_ROW_KINDS.TIME, id: `time-${messageKey(message)}`, createdAt: message.createdAt });
    }

    const joinsPrevious = !startsBlock && previous?.senderId === message.senderId;
    const joinsNext = Boolean(next) && !isNewBlock(next, message) && next.senderId === message.senderId;

    rows.push({
      kind: MESSAGE_ROW_KINDS.MESSAGE,
      id: messageKey(message),
      message,
      position: positionOf(joinsPrevious, joinsNext),
    });
  });

  return rows;
};
