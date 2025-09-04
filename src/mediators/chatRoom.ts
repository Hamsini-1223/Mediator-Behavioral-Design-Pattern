import { ChatMediator } from "../models/chatMediator";
import { User } from "../models/user";
import { getErrorMessage } from "../utils/errorHandler";

/**
 * Basic Chat Room (Concrete Mediator)
 *
 * Handles all communication between users in a basic chat room.
 * Users don't communicate directly - all messages go through this mediator.
 */
export class ChatRoom implements ChatMediator {
  private users: User[] = [];
  private static readonly MAX_USERS = 50;

  /**
   * Add user to the chat room with validation
   */
  addUser(user: User): void {
    try {
      this.validateUser(user);
      this.checkRoomCapacity();
      this.checkDuplicateUser(user);

      this.users.push(user);
      console.log(`📢 ${user.getName()} joined the chat room`);
    } catch (error) {
      console.error(`Failed to add user: ${error.message}`);
      throw error;
    }
  }

  /**
   * Remove user from chat room with validation
   */
  removeUser(user: User): void {
    try {
      this.validateUser(user);

      const initialLength = this.users.length;
      this.users = this.users.filter((u) => u !== user);

      if (this.users.length === initialLength) {
        throw new Error(`User ${user.getName()} not found in chat room`);
      }

      console.log(`📢 ${user.getName()} left the chat room`);
    } catch (error) {
      console.error(`Failed to remove user: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send message from one user to all others with error handling
   */
  sendMessage(message: string, sender: User): void {
    try {
      this.validateMessage(message);
      this.validateUser(sender);
      this.validateSenderInRoom(sender);

      const senderName = sender.getName();
      let successCount = 0;
      let failureCount = 0;

      this.users.forEach((user) => {
        if (user !== sender) {
          try {
            user.receiveMessage(message, senderName);
            successCount++;
          } catch (error) {
            console.error(
              `Failed to deliver message to ${user.getName()}: ${error.message}`
            );
            failureCount++;
          }
        }
      });

      if (failureCount > 0) {
        console.warn(
          `Message delivered to ${successCount} users, failed for ${failureCount} users`
        );
      }
    } catch (error) {
      console.error(`Failed to send message: ${error.message}`);
      throw error;
    }
  }

  /**
   * Show users currently in the chat room
   */
  showUsers(): void {
    try {
      if (this.users.length === 0) {
        console.log("👥 No users currently in the chat room");
        return;
      }

      const userNames = this.users.map((u) => {
        try {
          return u.getName();
        } catch (error) {
          console.error(`Error getting user name: ${error.message}`);
          return "[Invalid User]";
        }
      });

      console.log(`👥 Users in chat: ${userNames.join(", ")}`);
    } catch (error) {
      console.error(`Error displaying users: ${error.message}`);
    }
  }

  /**
   * Get current user count
   */
  getUserCount(): number {
    return this.users.length;
  }

  /**
   * Check if room has space for more users
   */
  hasCapacity(): boolean {
    return this.users.length < ChatRoom.MAX_USERS;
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
    if (this.users.length >= ChatRoom.MAX_USERS) {
      throw new Error(
        `Chat room is full. Maximum ${ChatRoom.MAX_USERS} users allowed`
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
      throw new Error(`User ${user.getName()} is already in the chat room`);
    }
  }

  /**
   * Validate that sender is in the room
   */
  private validateSenderInRoom(sender: User): void {
    const isInRoom = this.users.some((user) => user === sender);
    if (!isInRoom) {
      throw new Error(`User ${sender.getName()} is not in this chat room`);
    }
  }
}
