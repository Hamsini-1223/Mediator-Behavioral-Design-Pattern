import { ChatMediator } from "../models/chatMediator";
import { User } from "../models/user";
import { getErrorMessage } from "../utils/errorHandler";

/**
 * Private Chat Room (Specialized Mediator)
 *
 * Only allows 2 users maximum - shows how different mediators can have different rules.
 * The User class doesn't change - only the mediator behavior changes.
 */
export class PrivateChatRoom implements ChatMediator {
  private users: User[] = [];
  private roomName: string;
  private readonly MAX_USERS = 2;

  constructor(roomName: string) {
    this.validateRoomName(roomName);
    this.roomName = roomName.trim();
  }

  /**
   * Add user to the private chat room with strict capacity validation
   */
  addUser(user: User): void {
    try {
      this.validateUser(user);
      this.checkRoomCapacity();
      this.checkDuplicateUser(user);

      this.users.push(user);
      console.log(`🔒 ${user.getName()} joined private room: ${this.roomName}`);
    } catch (error) {
      console.error(`Failed to add user to private room: ${error.message}`);
      throw error;
    }
  }

  /**
   * Remove user from private chat room
   */
  removeUser(user: User): void {
    try {
      this.validateUser(user);

      const initialLength = this.users.length;
      this.users = this.users.filter((u) => u !== user);

      if (this.users.length === initialLength) {
        throw new Error(`User ${user.getName()} not found in private room`);
      }

      console.log(`🔒 ${user.getName()} left private room: ${this.roomName}`);
    } catch (error) {
      console.error(
        `Failed to remove user from private room: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Send message in private chat room
   */
  sendMessage(message: string, sender: User): void {
    try {
      this.validateMessage(message);
      this.validateUser(sender);
      this.validateSenderInRoom(sender);

      const senderName = sender.getName();
      console.log(`🔒 [${this.roomName}] ${senderName}: ${message}`);

      // Send to the other user (there should only be 1 other in private room)
      let deliverySuccessful = false;

      this.users.forEach((user) => {
        if (user !== sender) {
          try {
            user.receiveMessage(message, senderName);
            deliverySuccessful = true;
          } catch (error) {
            console.error(
              `Failed to deliver private message to ${user.getName()}: ${
                error.message
              }`
            );
            throw new Error(`Message delivery failed in private room`);
          }
        }
      });

      if (!deliverySuccessful && this.users.length > 1) {
        console.warn("No other users to receive the message in private room");
      }
    } catch (error) {
      console.error(`Failed to send private message: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get room name
   */
  getRoomName(): string {
    return this.roomName;
  }

  /**
   * Get current user count
   */
  getUserCount(): number {
    return this.users.length;
  }

  /**
   * Check if room is full
   */
  isFull(): boolean {
    return this.users.length >= this.MAX_USERS;
  }

  /**
   * Check if room has capacity for more users
   */
  hasCapacity(): boolean {
    return this.users.length < this.MAX_USERS;
  }

  /**
   * Get maximum allowed users
   */
  getMaxUsers(): number {
    return this.MAX_USERS;
  }

  /**
   * Validate room name input
   */
  private validateRoomName(roomName: string): void {
    if (!roomName) {
      throw new Error("Room name is required");
    }

    if (typeof roomName !== "string") {
      throw new Error("Room name must be a string");
    }

    const trimmedName = roomName.trim();
    if (trimmedName.length === 0) {
      throw new Error("Room name cannot be empty");
    }

    if (trimmedName.length > 100) {
      throw new Error("Room name cannot exceed 100 characters");
    }

    // Check for invalid characters
    const validRoomNamePattern = /^[a-zA-Z0-9\s\-_&]+$/;
    if (!validRoomNamePattern.test(trimmedName)) {
      throw new Error(
        "Room name can only contain letters, numbers, spaces, hyphens, underscores, and ampersands"
      );
    }
  }

  /**
   * Validate user object
   */
  private validateUser(user: User): void {
    if (!user) {
      throw new Error("User cannot be null or undefined");
    }

    if (!(user instanceof User)) {
      throw new Error("Invalid user object provided");
    }
  }

  /**
   * Validate message content
   */
  private validateMessage(message: string): void {
    if (!message) {
      throw new Error("Message cannot be null or undefined");
    }

    if (typeof message !== "string") {
      throw new Error("Message must be a string");
    }

    if (message.trim().length === 0) {
      throw new Error("Message cannot be empty");
    }
  }

  /**
   * Check room capacity before adding user (strict 2-user limit)
   */
  private checkRoomCapacity(): void {
    if (this.users.length >= this.MAX_USERS) {
      throw new Error(
        `${this.roomName} is full! Only ${this.MAX_USERS} users allowed in private rooms`
      );
    }
  }

  /**
   * Check if user is already in the room
   */
  private checkDuplicateUser(user: User): void {
    const existingUser = this.users.find((u) => {
      try {
        return u.getName() === user.getName();
      } catch (error) {
        console.error(`Error checking duplicate user: ${error.message}`);
        return false;
      }
    });

    if (existingUser) {
      throw new Error(`User ${user.getName()} is already in the private room`);
    }
  }

  /**
   * Validate that sender is in the room
   */
  private validateSenderInRoom(sender: User): void {
    const isInRoom = this.users.some((user) => user === sender);
    if (!isInRoom) {
      throw new Error(`User ${sender.getName()} is not in this private room`);
    }
  }
}
