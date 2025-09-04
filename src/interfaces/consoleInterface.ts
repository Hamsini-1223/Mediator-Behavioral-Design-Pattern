import * as readline from "readline";
import { ChatRoom } from "../mediators/chatRoom";
import { PrivateChatRoom } from "../mediators/privateChatRoom";
import { GroupChatRoom } from "../mediators/groupChatRoom";
import { User } from "../models/user";
import { ChatMediator } from "../models/chatMediator";

/**
 * Interactive Console Interface for Chat Rooms
 * Allows users to chat in real-time through the console with comprehensive error handling
 */
export class ConsoleInterface {
  private rl: readline.Interface;
  private chatRooms: Map<string, ChatMediator> = new Map();
  private currentUser: User | null = null;
  private currentRoom: string | null = null;
  private readonly MAX_INPUT_LENGTH = 1000;

  constructor() {
    try {
      this.rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      // Handle process termination gracefully
      this.setupExitHandlers();

      // Create default chat rooms
      this.createDefaultRooms();
    } catch (error) {
      console.error("Failed to initialize console interface:", error.message);
      process.exit(1);
    }
  }

  /**
   * Start the interactive chat application
   */
  async start(): Promise<void> {
    try {
      console.clear();
      console.log("Welcome to Interactive Chat Rooms!");
      console.log("=====================================\n");

      await this.getUserName();
      await this.mainMenu();
    } catch (error) {
      console.error("Application error:", error.message);
      this.exitGracefully();
    }
  }

  /**
   * Get and validate user's name
   */
  private async getUserName(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.rl.question("Enter your name: ", (name) => {
        try {
          this.validateInput(name);
          const trimmedName = name.trim();

          if (trimmedName.length < 2) {
            console.log("Name must be at least 2 characters long.\n");
            this.getUserName().then(resolve).catch(reject);
            return;
          }

          if (trimmedName.length > 50) {
            console.log("Name cannot exceed 50 characters.\n");
            this.getUserName().then(resolve).catch(reject);
            return;
          }

          const validNamePattern = /^[a-zA-Z0-9\s-_]+$/;
          if (!validNamePattern.test(trimmedName)) {
            console.log(
              "Name can only contain letters, numbers, spaces, hyphens, and underscores.\n"
            );
            this.getUserName().then(resolve).catch(reject);
            return;
          }

          console.log(`\nHello ${trimmedName}! Welcome to the chat system.\n`);
          resolve();
        } catch (error) {
          console.error("Invalid input:", error.message);
          this.getUserName().then(resolve).catch(reject);
        }
      });
    });
  }

  /**
   * Display and handle main menu
   */
  private async mainMenu(): Promise<void> {
    try {
      console.log("Main Menu:");
      console.log("1. Join Basic Chat Room");
      console.log("2. Create/Join Private Chat (2 users max)");
      console.log("3. Join Group Chat Room");
      console.log("4. View Room Status");
      console.log("5. Exit");
      console.log("");

      return new Promise((resolve, reject) => {
        this.rl.question("Choose an option (1-5): ", async (choice) => {
          try {
            this.validateInput(choice);

            switch (choice.trim()) {
              case "1":
                await this.joinBasicRoom();
                break;
              case "2":
                await this.createPrivateRoom();
                break;
              case "3":
                await this.joinGroupRoom();
                break;
              case "4":
                this.showRoomStatus();
                break;
              case "5":
                this.exitGracefully();
                return;
              default:
                console.log("Invalid choice. Please select 1-5.\n");
            }

            await this.mainMenu();
            resolve();
          } catch (error) {
            console.error("Menu error:", error.message);
            await this.mainMenu();
            resolve();
          }
        });
      });
    } catch (error) {
      console.error("Main menu error:", error.message);
      throw error;
    }
  }

  /**
   * Join basic chat room
   */
  private async joinBasicRoom(): Promise<void> {
    try {
      const roomName = "basic-chat";
      const room = this.chatRooms.get(roomName) as ChatRoom;

      if (!room) {
        throw new Error("Basic chat room not available");
      }

      console.log("\nJoining Basic Chat Room...");
      await this.joinRoom(roomName, room);
    } catch (error) {
      console.error("Failed to join basic room:", error.message);
    }
  }

  /**
   * Create or join private room
   */
  private async createPrivateRoom(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.rl.question("\nEnter private room name: ", async (roomName) => {
        try {
          this.validateInput(roomName);
          const trimmedRoomName = roomName.trim();

          if (trimmedRoomName.length === 0) {
            console.log("Room name cannot be empty.\n");
            resolve();
            return;
          }

          if (trimmedRoomName.length > 100) {
            console.log("Room name cannot exceed 100 characters.\n");
            resolve();
            return;
          }

          let room = this.chatRooms.get(trimmedRoomName);
          if (!room) {
            room = new PrivateChatRoom(trimmedRoomName);
            this.chatRooms.set(trimmedRoomName, room);
            console.log(`Created private room: ${trimmedRoomName}`);
          }

          await this.joinRoom(trimmedRoomName, room);
          resolve();
        } catch (error) {
          console.error("Private room error:", error.message);
          resolve();
        }
      });
    });
  }

  /**
   * Join group chat room
   */
  private async joinGroupRoom(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        console.log("\nAvailable Group Rooms:");
        const groupRooms = Array.from(this.chatRooms.entries()).filter(
          ([_, room]) => room instanceof GroupChatRoom
        );

        if (groupRooms.length === 0) {
          console.log("No group rooms available.");
          console.log("1. Create new group room");
        } else {
          groupRooms.forEach(([name], index) => {
            console.log(`${index + 1}. ${name}`);
          });
          console.log(`${groupRooms.length + 1}. Create new group room`);
        }

        this.rl.question("Choose a room or create new: ", async (choice) => {
          try {
            this.validateInput(choice);
            const choiceNum = parseInt(choice.trim());

            if (isNaN(choiceNum) || choiceNum < 1) {
              console.log("Invalid choice.\n");
              resolve();
              return;
            }

            if (choiceNum > 0 && choiceNum <= groupRooms.length) {
              const [roomName, room] = groupRooms[choiceNum - 1];
              await this.joinRoom(roomName, room);
            } else if (choiceNum === groupRooms.length + 1) {
              await this.createNewGroupRoom();
            } else {
              console.log("Invalid choice.\n");
            }

            resolve();
          } catch (error) {
            console.error("Group room selection error:", error.message);
            resolve();
          }
        });
      } catch (error) {
        console.error("Group room menu error:", error.message);
        resolve();
      }
    });
  }

  /**
   * Create new group room
   */
  private async createNewGroupRoom(): Promise<void> {
    return new Promise((resolve) => {
      this.rl.question("Enter group room name: ", async (roomName) => {
        try {
          this.validateInput(roomName);
          const trimmedRoomName = roomName.trim();

          if (trimmedRoomName.length === 0) {
            console.log("Room name cannot be empty.\n");
            resolve();
            return;
          }

          if (this.chatRooms.has(trimmedRoomName)) {
            console.log("Room with this name already exists.\n");
            resolve();
            return;
          }

          const room = new GroupChatRoom(trimmedRoomName);
          this.chatRooms.set(trimmedRoomName, room);
          console.log(`Created group room: ${trimmedRoomName}`);
          await this.joinRoom(trimmedRoomName, room);
          resolve();
        } catch (error) {
          console.error("Failed to create group room:", error.message);
          resolve();
        }
      });
    });
  }

  /**
   * Join a specific room and start chatting
   */
  private async joinRoom(roomName: string, room: ChatMediator): Promise<void> {
    return new Promise((resolve) => {
      this.rl.question("Confirm your username: ", async (username) => {
        try {
          this.validateInput(username);
          const trimmedUsername = username.trim();

          if (trimmedUsername.length === 0) {
            console.log("Username cannot be empty.\n");
            resolve();
            return;
          }

          // Create user and join room
          this.currentUser = new User(trimmedUsername, room);
          this.currentRoom = roomName;

          room.addUser(this.currentUser);

          console.log(`\nJoined room: ${roomName}`);
          console.log("You can now start chatting!");
          console.log("Commands: /help, /users, /leave\n");

          await this.startChatting();
          resolve();
        } catch (error) {
          console.error("Failed to join room:", error.message);
          resolve();
        }
      });
    });
  }

  /**
   * Main chatting interface
   */
  private async startChatting(): Promise<void> {
    return new Promise((resolve) => {
      const promptForMessage = () => {
        this.rl.question("💬 ", (input) => {
          try {
            this.validateInput(input);
            const trimmedInput = input.trim();

            if (trimmedInput.length === 0) {
              promptForMessage();
              return;
            }

            // Handle commands
            if (trimmedInput.startsWith("/")) {
              this.handleCommand(trimmedInput, promptForMessage, resolve);
              return;
            }

            // Send regular message
            if (this.currentUser) {
              this.currentUser.sendMessage(trimmedInput);
            }

            promptForMessage();
          } catch (error) {
            console.error("Chat error:", error.message);
            promptForMessage();
          }
        });
      };

      promptForMessage();
    });
  }

  /**
   * Handle chat commands
   */
  private handleCommand(
    command: string,
    promptCallback: () => void,
    resolveCallback: () => void
  ): void {
    try {
      const [cmd, ...args] = command.split(" ");

      switch (cmd.toLowerCase()) {
        case "/help":
          this.showHelp();
          promptCallback();
          break;

        case "/users":
          this.showCurrentRoomUsers();
          promptCallback();
          break;

        case "/leave":
          this.leaveCurrentRoom();
          resolveCallback();
          break;

        case "/rooms":
          this.showAllRooms();
          promptCallback();
          break;

        default:
          console.log(
            `Unknown command: ${cmd}. Type /help for available commands.\n`
          );
          promptCallback();
      }
    } catch (error) {
      console.error("Command error:", error.message);
      promptCallback();
    }
  }

  /**
   * Show help information
   */
  private showHelp(): void {
    console.log("\nAvailable Commands:");
    console.log("/help - Show this help");
    console.log("/users - Show users in current room");
    console.log("/leave - Leave current room");
    console.log("/rooms - Show all available rooms");
    console.log("");
  }

  /**
   * Show users in current room
   */
  private showCurrentRoomUsers(): void {
    try {
      if (!this.currentRoom) {
        console.log("Not currently in a room.\n");
        return;
      }

      console.log(`\nUsers in ${this.currentRoom}:`);
      const room = this.chatRooms.get(this.currentRoom);

      if (room instanceof ChatRoom) {
        room.showUsers();
      } else {
        console.log("User list not available for this room type");
      }
      console.log("");
    } catch (error) {
      console.error("Error showing users:", error.message);
    }
  }

  /**
   * Leave current room
   */
  private leaveCurrentRoom(): void {
    try {
      if (this.currentUser && this.currentRoom) {
        const room = this.chatRooms.get(this.currentRoom);
        if (room) {
          room.removeUser(this.currentUser);
        }
        console.log(`\nLeft room: ${this.currentRoom}\n`);
        this.currentUser = null;
        this.currentRoom = null;
      }
    } catch (error) {
      console.error("Error leaving room:", error.message);
    }
  }

  /**
   * Show all available rooms
   */
  private showAllRooms(): void {
    try {
      console.log("\nAll Available Rooms:");
      if (this.chatRooms.size === 0) {
        console.log("No rooms available");
      } else {
        this.chatRooms.forEach((room, name) => {
          let roomType = "Basic";
          if (room instanceof PrivateChatRoom) roomType = "Private";
          if (room instanceof GroupChatRoom) roomType = "Group";

          console.log(`${roomType}: ${name}`);
        });
      }
      console.log("");
    } catch (error) {
      console.error("Error showing rooms:", error.message);
    }
  }

  /**
   * Show room status information
   */
  private showRoomStatus(): void {
    try {
      console.log("\nRoom Status:");

      if (this.chatRooms.size === 0) {
        console.log("No rooms available\n");
        return;
      }

      this.chatRooms.forEach((room, name) => {
        console.log(`\nRoom: ${name}`);

        if (room instanceof GroupChatRoom) {
          const stats = room.getRoomStats();
          console.log(`   Users: ${stats.users}`);
          console.log(`   Messages: ${stats.messages}`);
          console.log(`   Type: Group`);
        } else if (room instanceof PrivateChatRoom) {
          console.log(`   Users: ${room.getUserCount()}/${room.getMaxUsers()}`);
          console.log(`   Type: Private`);
        } else if (room instanceof ChatRoom) {
          console.log(`   Users: ${room.getUserCount()}`);
          console.log(`   Type: Basic`);
        }
      });
      console.log("");
    } catch (error) {
      console.error("Error showing room status:", error.message);
    }
  }

  /**
   * Create default rooms with error handling
   */
  private createDefaultRooms(): void {
    try {
      this.chatRooms.set("basic-chat", new ChatRoom());
      this.chatRooms.set("general", new GroupChatRoom("General"));
      this.chatRooms.set("developers", new GroupChatRoom("Developers"));
      this.chatRooms.set("random", new GroupChatRoom("Random"));
    } catch (error) {
      console.error("Failed to create default rooms:", error.message);
    }
  }

  /**
   * Validate user input
   */
  private validateInput(input: string): void {
    if (typeof input !== "string") {
      throw new Error("Input must be a string");
    }

    if (input.length > this.MAX_INPUT_LENGTH) {
      throw new Error(
        `Input cannot exceed ${this.MAX_INPUT_LENGTH} characters`
      );
    }
  }

  /**
   * Setup graceful exit handlers
   */
  private setupExitHandlers(): void {
    process.on("SIGINT", () => {
      this.exitGracefully();
    });

    process.on("SIGTERM", () => {
      this.exitGracefully();
    });
  }

  /**
   * Exit the application gracefully
   */
  private exitGracefully(): void {
    try {
      if (this.currentUser && this.currentRoom) {
        this.leaveCurrentRoom();
      }

      console.log("\nThanks for using Interactive Chat Rooms!");
      console.log("Goodbye!\n");

      if (this.rl) {
        this.rl.close();
      }

      process.exit(0);
    } catch (error) {
      console.error("Error during exit:", error.message);
      process.exit(1);
    }
  }
}

/**
 * Export function to start the interactive interface
 */
export function startInteractiveChat(): void {
  try {
    const consoleInterface = new ConsoleInterface();
    consoleInterface.start().catch((error) => {
      console.error("Application failed to start:", error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to initialize application:", error.message);
    process.exit(1);
  }
}
