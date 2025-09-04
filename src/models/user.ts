import { ChatMediator } from "./chatMediator";

/**
 * User Class
 *
 * Represents a chat user who communicates only through the ChatMediator.
 * Users don't talk to each other directly - all communication goes through the mediator.
 */
export class User {
  private name: string;
  private chatRoom: ChatMediator;
  private static readonly MAX_MESSAGE_LENGTH = 500;
  private static readonly MIN_NAME_LENGTH = 2;

  constructor(name: string, chatRoom: ChatMediator) {
    this.validateName(name);
    this.validateChatRoom(chatRoom);

    this.name = name.trim();
    this.chatRoom = chatRoom;
  }

  /**
   * Send message through the chat room mediator
   * Includes input validation and error handling
   */
  sendMessage(message: string): void {
    try {
      this.validateMessage(message);
      this.chatRoom.sendMessage(message.trim(), this);
    } catch (error) {
      console.error(
        `Error sending message: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      throw error;
    }
  }

  /**
   * Receive message from the chat room mediator
   * Called by the mediator when someone sends a message
   */
  receiveMessage(message: string, from: string): void {
    try {
      this.validateReceivedMessage(message, from);
      console.log(`📨 ${from}: ${message}`);
    } catch (error) {
      console.error(
        `Error receiving message: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
    }
  }

  /**
   * Get user's name
   */
  getName(): string {
    return this.name;
  }

  /**
   * Validate user name input
   */
  private validateName(name: string): void {
    if (!name) {
      throw new Error("Name is required");
    }

    if (typeof name !== "string") {
      throw new Error("Name must be a string");
    }

    const trimmedName = name.trim();
    if (trimmedName.length < User.MIN_NAME_LENGTH) {
      throw new Error(
        `Name must be at least ${User.MIN_NAME_LENGTH} characters long`
      );
    }

    if (trimmedName.length > 50) {
      throw new Error("Name cannot exceed 50 characters");
    }

    // Check for invalid characters
    const validNamePattern = /^[a-zA-Z0-9\s-_]+$/;
    if (!validNamePattern.test(trimmedName)) {
      throw new Error(
        "Name can only contain letters, numbers, spaces, hyphens, and underscores"
      );
    }
  }

  /**
   * Validate chat room mediator
   */
  private validateChatRoom(chatRoom: ChatMediator): void {
    if (!chatRoom) {
      throw new Error("Chat room mediator is required");
    }
  }

  /**
   * Validate outgoing message
   */
  private validateMessage(message: string): void {
    if (!message) {
      throw new Error("Message cannot be empty");
    }

    if (typeof message !== "string") {
      throw new Error("Message must be a string");
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length === 0) {
      throw new Error("Message cannot be empty or contain only whitespace");
    }

    if (trimmedMessage.length > User.MAX_MESSAGE_LENGTH) {
      throw new Error(
        `Message cannot exceed ${User.MAX_MESSAGE_LENGTH} characters`
      );
    }
  }

  /**
   * Validate incoming message
   */
  private validateReceivedMessage(message: string, from: string): void {
    if (!message || typeof message !== "string") {
      throw new Error("Invalid message received");
    }

    if (!from || typeof from !== "string") {
      throw new Error("Invalid sender name received");
    }
  }
}
