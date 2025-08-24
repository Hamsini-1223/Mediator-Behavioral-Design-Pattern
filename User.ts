import { ChatMediator } from "./ChatMediator";

/**
 * User Class
 *
 * Users don't talk to each other directly.
 * They only communicate through the ChatMediator (chat room).
 */
export class User {
  private name: string;
  private chatRoom: ChatMediator;

  constructor(name: string, chatRoom: ChatMediator) {
    this.name = name;
    this.chatRoom = chatRoom;
  }

  /**
   * Send message through the chat room (mediator)
   * User doesn't know who will receive it - that's the mediator's job
   */
  sendMessage(message: string): void {
    // In interactive mode, we don't show "typing" to avoid cluttering console
    this.chatRoom.sendMessage(message, this);
  }

  /**
   * Receive message from the chat room
   * Called by the mediator when someone sends a message
   */
  receiveMessage(message: string, from: string): void {
    // Show received message in a clean format for interactive chat
    console.log(`📨 ${from}: ${message}`);
  }

  getName(): string {
    return this.name;
  }
}
