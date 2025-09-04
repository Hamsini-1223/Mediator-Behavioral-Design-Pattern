import { ChatMediator } from "../models/chatMediator";
import { User } from "../models/user";

/**
 * Group Chat Room (Advanced Mediator)
 *
 * Supports unlimited users and keeps message history.
 * Shows how mediators can have additional features without changing User class.
 */
export class GroupChatRoom implements ChatMediator {
  private users: User[] = [];
  private roomName: string;
  private messageHistory: string[] = [];
  private readonly MAX_HISTORY = 10;
  private readonly MAX_USERS = 100;

  constructor(roomName: string) {
    this.validateRoomName(roomName);
    this.roomName = roomName.trim();
  }

  /**
   * Add user to the group chat room
   */
  addUser(user: User): void {
    try {
      this.validateUser(user);
      this.checkRoomCapacity();
      this.checkDuplicateUser(user);

      this.users.push(user);
      console.log(`👥 ${user.getName()} joined group: ${this.roomName}`);

      // Show recent messages to new user
      this.showRecentMessages(user);
    } catch (error) {
      console.error(`Failed to add user to group room: ${error.message}`);
      throw error;
    }
  }

  /**
   * Remove user from group chat room
   */
  removeUser(user: User): void {
    try {
      this.validateUser(user);

      const initialLength = this.users.length;
      this.users = this.users.filter((u) => u !== user);

      if (this.users.length === initialLength) {
        throw new Error(`User ${user.getName()} not found in group room`);
      }

      console.log(`👥 ${user.getName()} left group: ${this.roomName}`);
    } catch (error) {
      console.error(`Failed to remove user from group room: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send message in group chat room with message history
   */
  sendMessage(message: string, sender: User): void {
    try {
      this.validateMessage(message);
      this.validateUser(sender);
      this.validateSenderInRoom(sender);

      const senderName = sender.getName();
      const fullMessage = `[${this.roomName}] ${senderName}: ${message}`;

      // Save to history (keep only recent messages)
      this.addToHistory(fullMessage);

      console.log(`👥 ${fullMessage}`);

      // Send to all other users
      let successCount = 0;
      let failureCount = 0;

      this.users.forEach((user) => {
        if (user !== sender) {
          try {
            user.receiveMessage(message, senderName);
            successCount++;
          } catch (error) {
            console.error(
              `Failed to deliver group message to ${user.getName()}: ${
                error.message
              }`
            );
            failureCount++;
          }
        }
      });

      if (failureCount > 0) {
        console.warn(
          `Group message delivered to ${successCount} users, failed for ${failureCount} users`
        );
      }
    } catch (error) {
      console.error(`Failed to send group message: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get current room statistics
   */
  getRoomStats(): { name: string; users: number; messages: number } {
    try {
      return {
        name: this.roomName,
        users: this.users.length,
        messages: this.messageHistory.length,
      };
    } catch (error) {
      console.error(`Error getting room stats: ${error.message}`);
      return {
        name: this.roomName,
        users: 0,
        messages: 0,
      };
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
   * Check if room has capacity for more users
   */
  hasCapacity(): boolean {
    return this.users.length < this.MAX_USERS;
  }

  /**
   * Get message history
   */
  getMessageHistory(): string[] {
    return [...this.messageHistory]; // Return a copy to prevent external modification
  }

  /**
   * Clear message history (admin function)
   */
  clearHistory(): void {
    try {
      this.messageHistory = [];
      console.log(`📜 Message history cleared for group: ${this.roomName}`);
    } catch (error) {
      console.error(`Failed to clear history: ${error.message}`);
      throw error;
    }
  }

  /**
   * Show recent messages to a user (helpful for new joiners)
   */
  private showRecentMessages(user: User): void {
    try {
      if (this.messageHistory.length === 0) {
        return; // No messages to show
      }

      console.log(`📜 Showing recent messages to ${user.getName()}:`);
      const recentMessages = this.messageHistory.slice(-3); // Show last 3 messages

      recentMessages.forEach((msg) => {
        if (msg && typeof msg === "string") {
          console.log(`   ${msg}`);
        }
      });
    } catch (error) {
      console.error(`Error showing recent messages: ${error.message}`);
    }
  }

  /**
   * Add message to history with size management
   */
  private addToHistory(message: string): void {
    try {
      if (!message || typeof message !== "string") {
        throw new Error("Invalid message for history");
      }

      this.messageHistory.push(message);

      // Remove oldest messages if we exceed the maximum
      while (this.messageHistory.length > this.MAX_HISTORY) {
        this.messageHistory.shift();
      }
    } catch (error) {
      console.error(`Error adding message to history: ${error.message}`);
    }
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
    const validRoomNamePattern = /^[a-zA-Z0-9\s\-_]+$/;
    if (!validRoomNamePattern.test(trimmedName)) {
      throw new Error(
        "Room name can only contain letters, numbers, spaces, hyphens, and underscores"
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
   * Check room capacity before adding user
   */
  private checkRoomCapacity(): void {
    if (this.users.length >= this.MAX_USERS) {
      throw new Error(
        `Group room is full. Maximum ${this.MAX_USERS} users allowed`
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
      throw new Error(`User ${user.getName()} is already in the group room`);
    }
  }

  /**
   * Validate that sender is in the room
   */
  private validateSenderInRoom(sender: User): void {
    const isInRoom = this.users.some((user) => user === sender);
    if (!isInRoom) {
      throw new Error(`User ${sender.getName()} is not in this group room`);
    }
  }
}
