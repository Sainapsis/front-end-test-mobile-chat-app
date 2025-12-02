import { IMessage } from "@/interfaces";

export type FetchMessages = { messages: IMessage[]; nextCursor?: number };
