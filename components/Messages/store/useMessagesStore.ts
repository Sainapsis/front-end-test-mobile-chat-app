// Libs
import { create } from "zustand";

// Interfaces, types, enums
import { IMessage } from "@/interfaces";
import { MessagesStore } from "@/types";
import { MessageActions } from "@/enums";

export const useMessagesStore = create<MessagesStore>((set) => ({
    chatId: "",
    setChatId: (chatId: string) => set({ chatId }),

    selectedMessage: null,
    setSelectedMessage: (message: IMessage | null) => set({ selectedMessage: message, showMessageActions: true }),

    showMessageActions: false,
    actionSelected: null,

    editMessage: () => set({ actionSelected: MessageActions.EDIT, showMessageActions: false }),
    deleteMessage: () => set({ actionSelected: MessageActions.DELETE, showMessageActions: false }),

    closeMessageActions: () => set({ selectedMessage: null, showMessageActions: false, actionSelected: null })
}));
