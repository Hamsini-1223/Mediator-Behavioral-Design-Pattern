import { ChatMediator } from "./ChatMediator";
import { User } from "./User";

/**
 * Basic Chat Room (Concrete Mediator)
 *
 * This handles all communication between users.
 * Users don't talk to each other directly - they go through this chat room.
 */
export class ChatRoom implements ChatMediator {
  private users: User[] = [];

  /**
   * Add user to the chat room
   */
  addUser(user: User): void {
    this.users.push(user);
    console.log(`📢 ${user.getName()} joined the chat room`);
  }

  /**
   * Remove user from chat room
   */
  removeUser(user: User): void {
    this.users = this.users.filter((u) => u !== user);
    console.log(`📢 ${user.getName()} left the chat room`);
  }

  /**
   * Send message from one user to all others
   * This is where the "mediation" happens
   */
  sendMessage(message: string, sender: User): void {
    const senderName = sender.getName();

    // Send message to all users except the sender
    this.users.forEach((user) => {
      if (user !== sender) {
        user.receiveMessage(message, senderName);
      }
    });
  }

  /**
   * Helper method to show who's in the chat room
   */
  showUsers(): void {
    console.log(
      `👥 Users in chat: ${this.users.map((u) => u.getName()).join(", ")}`
    );
  }
}
