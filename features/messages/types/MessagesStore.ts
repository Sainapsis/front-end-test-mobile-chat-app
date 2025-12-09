import {MessageActions} from '@/features/messages/enums';
import {IMessage} from '@/features/messages/interfaces/IMessage';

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

  userMessagesColorMap: {[key: string]: string};
  setUserMessagesColorMap: (map: {[key: string]: string}) => void;
};
