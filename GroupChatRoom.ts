import { ChatMediator } from "./ChatMediator";
import { User } from "./User";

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

  constructor(roomName: string) {
    this.roomName = roomName;
  }

  addUser(user: User): void {
    this.users.push(user);
    console.log(`👥 ${user.getName()} joined group: ${this.roomName}`);

    // Show recent messages to new user
    this.showRecentMessages(user);
  }

  removeUser(user: User): void {
    this.users = this.users.filter((u) => u !== user);
    console.log(`👥 ${user.getName()} left group: ${this.roomName}`);
  }

  sendMessage(message: string, sender: User): void {
    const senderName = sender.getName();
    const fullMessage = `[${this.roomName}] ${senderName}: ${message}`;

    // Save to history (keep only recent messages)
    this.messageHistory.push(fullMessage);
    if (this.messageHistory.length > this.MAX_HISTORY) {
      this.messageHistory.shift(); // Remove oldest message
    }

    console.log(`👥 ${fullMessage}`);

    // Send to all other users
    this.users.forEach((user) => {
      if (user !== sender) {
        user.receiveMessage(message, senderName);
      }
    });
  }

  /**
   * Show recent messages to a user (helpful for new joiners)
   */
  private showRecentMessages(user: User): void {
    if (this.messageHistory.length > 0) {
      console.log(`📜 Showing recent messages to ${user.getName()}:`);
      this.messageHistory.slice(-3).forEach((msg) => {
        console.log(`   ${msg}`);
      });
    }
  }

  /**
   * Get current room stats
   */
  getRoomStats(): { name: string; users: number; messages: number } {
    return {
      name: this.roomName,
      users: this.users.length,
      messages: this.messageHistory.length,
    };
  }
}
