import { User } from "./User";

/**
 * ChatMediator Interface
 *
 * This defines how any chat room should work.
 * Users will communicate through this mediator, not directly with each other.
 */
export interface ChatMediator {
  sendMessage(message: string, sender: User): void;
  addUser(user: User): void;
  removeUser(user: User): void;
}
