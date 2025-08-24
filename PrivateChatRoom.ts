import { ChatMediator } from "./ChatMediator";
import { User } from "./User";

/**
 * Private Chat Room (Specialized Mediator)
 *
 * Only allows 2 users - shows how different mediators can have different rules.
 * The User class doesn't change - only the mediator behavior changes.
 */
export class PrivateChatRoom implements ChatMediator {
  private users: User[] = [];
  private roomName: string;
  private readonly MAX_USERS = 2;

  constructor(roomName: string) {
    this.roomName = roomName;
  }

  addUser(user: User): void {
    if (this.users.length >= this.MAX_USERS) {
      console.log(
        `❌ ${this.roomName} is full! Only ${this.MAX_USERS} users allowed.`
      );
      return;
    }

    this.users.push(user);
    console.log(`🔒 ${user.getName()} joined private room: ${this.roomName}`);
  }

  removeUser(user: User): void {
    this.users = this.users.filter((u) => u !== user);
    console.log(`🔒 ${user.getName()} left private room: ${this.roomName}`);
  }

  sendMessage(message: string, sender: User): void {
    const senderName = sender.getName();
    console.log(`🔒 [${this.roomName}] ${senderName}: ${message}`);

    // Send to the other user (there should only be 1 other)
    this.users.forEach((user) => {
      if (user !== sender) {
        user.receiveMessage(message, senderName);
      }
    });
  }

  getRoomName(): string {
    return this.roomName;
  }

  getUserCount(): number {
    return this.users.length;
  }
}
