import {IChat} from '@/features/chat/interfaces/IChat';

export const getUserColorMap = (chat: IChat) => {
  const chatParticipants = chat?.participants || [];

  let mapColors: {[key: string]: string} = {};

  const colors = ['#FF5733', '#33FF57', '#3357FF', '#F333FF', '#33FFF5', '#F5FF33'];

  for (let i = 0; i < chatParticipants.length; i++) {
    const participantId = chatParticipants[i];
    mapColors[participantId] = colors[i % colors.length];
  }

  return mapColors;
};
