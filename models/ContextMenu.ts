import { Message } from './Message';

export interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  message: Message | null;
}
