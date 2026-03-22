import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Message {
    id: bigint;
    content: string;
    role: Role;
    timestamp: Time;
}
export interface Chat {
    id: bigint;
    title: string;
    messages: Array<Message>;
    createdAt: Time;
}
export type Time = bigint;
export enum Role {
    user = "user",
    assistant = "assistant"
}
export interface backendInterface {
    addMessage(chatId: bigint, role: Role, content: string): Promise<void>;
    createChat(title: string): Promise<bigint>;
    deleteChat(chatId: bigint): Promise<void>;
    getChatMessages(chatId: bigint): Promise<Array<Message>>;
    listChats(): Promise<Array<Chat>>;
}
