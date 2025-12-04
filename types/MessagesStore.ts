import {MessageActions} from '@/enums';
import {IMessage} from '@/interfaces';

export type MessagesStore = {
  chatId: string;
  setChatId: (chatId: string) => void;

  selectedMessage: IMessage | null;
  setSelectedMessage: (message: IMessage | null) => void;

  showMessageActions: boolean;

  actionSelected: MessageActions | null;

  editMessage: () => void;
  deleteMessage: () => void;

  closeMessageActions: () => void;
};
