import * as readline from "readline";
import { ChatRoom } from "./ChatRoom";
import { PrivateChatRoom } from "./PrivateChatRoom";
import { GroupChatRoom } from "./GroupChatRoom";
import { User } from "./User";
import { ChatMediator } from "./ChatMediator";

/**
 * Interactive Console Interface for Chat Rooms
 * Allows users to chat in real-time through the console
 */
export class ConsoleInterface {
  private rl: readline.Interface;
  private chatRooms: Map<string, ChatMediator> = new Map();
  private currentUser: User | null = null;
  private currentRoom: string | null = null;

  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    // Create some default chat rooms
    this.createDefaultRooms();
  }

  /**
   * Start the interactive chat application
   */
  async start(): Promise<void> {
    console.clear();
    console.log("🎉 Welcome to Interactive Chat Rooms!");
    console.log("=====================================\n");

    await this.getUserName();
    await this.mainMenu();
  }

  /**
   * Get user's name
   */
  private async getUserName(): Promise<void> {
    return new Promise((resolve) => {
      this.rl.question("👤 Enter your name: ", (name) => {
        if (name.trim()) {
          console.log(`\n✅ Hello ${name}! Welcome to the chat system.\n`);
          resolve();
        } else {
          console.log("❌ Please enter a valid name.\n");
          this.getUserName().then(resolve);
        }
      });
    });
  }

  /**
   * Main menu
   */
  private async mainMenu(): Promise<void> {
    console.log("📋 Main Menu:");
    console.log("1. 💬 Join Basic Chat Room");
    console.log("2. 🔒 Create/Join Private Chat (2 users max)");
    console.log("3. 👥 Join Group Chat Room");
    console.log("4. 📊 View Room Status");
    console.log("5. 🚪 Exit");
    console.log("");

    return new Promise((resolve) => {
      this.rl.question("Choose an option (1-5): ", async (choice) => {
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
            this.exit();
            return;
          default:
            console.log("❌ Invalid choice. Please try again.\n");
        }
        await this.mainMenu();
        resolve();
      });
    });
  }

  /**
   * Join basic chat room
   */
  private async joinBasicRoom(): Promise<void> {
    const roomName = "basic-chat";
    const room = this.chatRooms.get(roomName) as ChatRoom;

    console.log("\n💬 Joining Basic Chat Room...");
    await this.joinRoom(roomName, room);
  }

  /**
   * Create or join private room
   */
  private async createPrivateRoom(): Promise<void> {
    return new Promise((resolve) => {
      this.rl.question("\n🔒 Enter private room name: ", async (roomName) => {
        roomName = roomName.trim();
        if (!roomName) {
          console.log("❌ Please enter a valid room name.\n");
          resolve();
          return;
        }

        let room = this.chatRooms.get(roomName);
        if (!room) {
          room = new PrivateChatRoom(roomName);
          this.chatRooms.set(roomName, room);
          console.log(`✅ Created private room: ${roomName}`);
        }

        await this.joinRoom(roomName, room);
        resolve();
      });
    });
  }

  /**
   * Join group chat room
   */
  private async joinGroupRoom(): Promise<void> {
    return new Promise((resolve) => {
      console.log("\n👥 Available Group Rooms:");
      const groupRooms = Array.from(this.chatRooms.entries()).filter(
        ([_, room]) => room instanceof GroupChatRoom
      );

      groupRooms.forEach(([name], index) => {
        console.log(`${index + 1}. ${name}`);
      });
      console.log(`${groupRooms.length + 1}. Create new group room`);

      this.rl.question("Choose a room or create new: ", async (choice) => {
        const choiceNum = parseInt(choice.trim());

        if (choiceNum > 0 && choiceNum <= groupRooms.length) {
          const [roomName, room] = groupRooms[choiceNum - 1];
          await this.joinRoom(roomName, room);
        } else if (choiceNum === groupRooms.length + 1) {
          await this.createNewGroupRoom();
        } else {
          console.log("❌ Invalid choice.\n");
        }
        resolve();
      });
    });
  }

  /**
   * Create new group room
   */
  private async createNewGroupRoom(): Promise<void> {
    return new Promise((resolve) => {
      this.rl.question("Enter group room name: ", async (roomName) => {
        roomName = roomName.trim();
        if (roomName && !this.chatRooms.has(roomName)) {
          const room = new GroupChatRoom(roomName);
          this.chatRooms.set(roomName, room);
          console.log(`✅ Created group room: ${roomName}`);
          await this.joinRoom(roomName, room);
        } else {
          console.log("❌ Invalid name or room already exists.\n");
        }
        resolve();
      });
    });
  }

  /**
   * Join a specific room and start chatting
   */
  private async joinRoom(roomName: string, room: ChatMediator): Promise<void> {
    // Get current username from previous input
    return new Promise((resolve) => {
      this.rl.question("Confirm your username: ", async (username) => {
        username = username.trim();
        if (!username) {
          console.log("❌ Invalid username.\n");
          resolve();
          return;
        }

        // Create user and join room
        this.currentUser = new User(username, room);
        this.currentRoom = roomName;

        room.addUser(this.currentUser);

        console.log(`\n✅ Joined room: ${roomName}`);
        console.log("📝 You can now start chatting!");
        console.log("💡 Commands: /help, /users, /leave\n");

        await this.startChatting();
        resolve();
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
          input = input.trim();

          if (!input) {
            promptForMessage();
            return;
          }

          // Handle commands
          if (input.startsWith("/")) {
            this.handleCommand(input, promptForMessage, resolve);
            return;
          }

          // Send regular message
          if (this.currentUser) {
            this.currentUser.sendMessage(input);
          }

          promptForMessage();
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
    const [cmd, ...args] = command.split(" ");

    switch (cmd) {
      case "/help":
        console.log("\n📚 Available Commands:");
        console.log("/help - Show this help");
        console.log("/users - Show users in current room");
        console.log("/leave - Leave current room");
        console.log("/rooms - Show all available rooms");
        console.log("");
        promptCallback();
        break;

      case "/users":
        console.log(`\n👥 Users in ${this.currentRoom}:`);
        if (this.currentRoom && this.chatRooms.has(this.currentRoom)) {
          const room = this.chatRooms.get(this.currentRoom);
          if (room instanceof ChatRoom) {
            room.showUsers();
          } else {
            console.log("   (User list not available for this room type)");
          }
        }
        console.log("");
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
          `❌ Unknown command: ${cmd}. Type /help for available commands.\n`
        );
        promptCallback();
    }
  }

  /**
   * Leave current room
   */
  private leaveCurrentRoom(): void {
    if (this.currentUser && this.currentRoom) {
      const room = this.chatRooms.get(this.currentRoom);
      if (room) {
        room.removeUser(this.currentUser);
      }
      console.log(`\n👋 Left room: ${this.currentRoom}\n`);
      this.currentUser = null;
      this.currentRoom = null;
    }
  }

  /**
   * Show all available rooms
   */
  private showAllRooms(): void {
    console.log("\n🏠 All Available Rooms:");
    this.chatRooms.forEach((room, name) => {
      let roomType = "💬";
      if (room instanceof PrivateChatRoom) roomType = "🔒";
      if (room instanceof GroupChatRoom) roomType = "👥";

      console.log(`${roomType} ${name}`);
    });
    console.log("");
  }

  /**
   * Show room status
   */
  private showRoomStatus(): void {
    console.log("\n📊 Room Status:");
    this.chatRooms.forEach((room, name) => {
      console.log(`\n🏠 ${name}:`);

      if (room instanceof GroupChatRoom) {
        const stats = room.getRoomStats();
        console.log(`   👥 Users: ${stats.users}`);
        console.log(`   💬 Messages: ${stats.messages}`);
      } else if (room instanceof PrivateChatRoom) {
        console.log(`   👥 Users: ${room.getUserCount()}/2`);
        console.log(`   🔒 Type: Private`);
      } else {
        console.log(`   💬 Type: Basic Chat`);
      }
    });
    console.log("");
  }

  /**
   * Create default rooms
   */
  private createDefaultRooms(): void {
    this.chatRooms.set("basic-chat", new ChatRoom());
    this.chatRooms.set("general", new GroupChatRoom("General"));
    this.chatRooms.set("developers", new GroupChatRoom("Developers"));
    this.chatRooms.set("random", new GroupChatRoom("Random"));
  }

  /**
   * Exit the application
   */
  private exit(): void {
    if (this.currentUser && this.currentRoom) {
      this.leaveCurrentRoom();
    }

    console.log("\n👋 Thanks for using Interactive Chat Rooms!");
    console.log("Goodbye! 🎉\n");
    this.rl.close();
    process.exit(0);
  }
}

// Export function to start the interactive interface
export function startInteractiveChat(): void {
  const interface = new ConsoleInterface();
  interface.start();
}
