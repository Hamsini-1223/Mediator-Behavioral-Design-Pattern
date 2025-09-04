import { User } from "./user";

/**
 * ChatMediator Interface
 *
 * Defines the contract for all chat room mediators.
 * Users communicate through this interface, not directly with each other.
 */
export interface ChatMediator {
  sendMessage(message: string, sender: User): void;
  addUser(user: User): void;
  removeUser(user: User): void;
}
