import { ChatRoom } from "./ChatRoom";
import { PrivateChatRoom } from "./PrivateChatRoom";
import { GroupChatRoom } from "./GroupChatRoom";
import { User } from "./User";
import { startInteractiveChat } from "./ConsoleInterface";
import * as readline from "readline";

/**
 * Basic Chat Room Demo
 * Shows how the Mediator pattern works with simple chat
 */
function basicChatDemo(): void {
  console.log("=== Basic Chat Room Demo ===\n");

  // Create the chat room (this is our mediator)
  const chatRoom = new ChatRoom();

  // Create users - they only know about the chat room, not each other
  const alice = new User("Alice", chatRoom);
  const bob = new User("Bob", chatRoom);
  const charlie = new User("Charlie", chatRoom);

  // Add users to chat room
  chatRoom.addUser(alice);
  chatRoom.addUser(bob);
  chatRoom.addUser(charlie);

  console.log("");
  chatRoom.showUsers();
  console.log("\n=== Chat Conversation ===");

  // Users send messages through the chat room (mediator)
  // They DON'T send messages directly to each other!
  alice.sendMessage("Hello everyone!");
  console.log("");

  bob.sendMessage("Hi Alice! How are you?");
  console.log("");

  charlie.sendMessage("Hey guys, what's up?");
  console.log("");

  alice.sendMessage("I'm doing great, thanks Bob!");
  console.log("");

  // Remove a user - chat room handles this
  console.log("=== User Leaving ===");
  chatRoom.removeUser(bob);
  chatRoom.showUsers();
  console.log("");

  // Continue conversation with remaining users
  alice.sendMessage("Bob left, but we can still chat!");
  console.log("");

  charlie.sendMessage("Yes, the chat room handles everything!");
  console.log("");
}

/**
 * Private Chat Room Demo
 * Shows different mediator with different rules
 */
function privateChatDemo(): void {
  console.log("=== Private Chat Room Demo ===\n");

  const privateRoom = new PrivateChatRoom("Alice & Bob Private");

  // Same User class works with different mediator!
  const alice = new User("Alice", privateRoom);
  const bob = new User("Bob", privateRoom);
  const charlie = new User("Charlie", privateRoom);

  privateRoom.addUser(alice);
  privateRoom.addUser(bob);
  privateRoom.addUser(charlie); // This should fail - only 2 users allowed

  console.log("");
  alice.sendMessage("This is private between us!");
  bob.sendMessage("Yes, nobody else can see this!");
  console.log("");
}

/**
 * Group Chat Room Demo
 * Shows advanced mediator with message history
 */
function groupChatDemo(): void {
  console.log("=== Group Chat Room Demo ===\n");

  const groupRoom = new GroupChatRoom("Dev Team");
  const sarah = new User("Sarah", groupRoom);
  const mike = new User("Mike", groupRoom);
  const lisa = new User("Lisa", groupRoom);

  // Add users one by one and see message history feature
  groupRoom.addUser(sarah);
  sarah.sendMessage("Hey team! Starting our standup.");

  console.log("");
  groupRoom.addUser(mike);
  mike.sendMessage("Hi Sarah! I finished the API yesterday.");

  console.log("");
  groupRoom.addUser(lisa); // Should see recent messages
  lisa.sendMessage("Hello everyone! Sorry I'm late.");

  console.log("");
  console.log("📊 Room Stats:", groupRoom.getRoomStats());
  console.log("");
}

/**
 * Comparison Demo
 * Shows why Mediator pattern is better than direct communication
 */
function comparisonDemo(): void {
  console.log("=== Why Mediator Pattern is Better ===\n");

  console.log("❌ WITHOUT Mediator (Bad way):");
  console.log('   alice.sendMessageTo(bob, "hello")');
  console.log('   alice.sendMessageTo(charlie, "hello")');
  console.log("   → Alice needs to know about Bob AND Charlie");
  console.log("   → Hard to manage when you have many users");
  console.log("   → Adding new users requires changing existing code");
  console.log("");

  console.log("✅ WITH Mediator (Good way):");
  console.log('   alice.sendMessage("hello")');
  console.log("   → Alice only knows about the ChatRoom");
  console.log("   → ChatRoom handles sending to everyone");
  console.log("   → Easy to add new users, no code changes needed");
  console.log("   → Same User class works in any chat room type");
  console.log("");
}

/**
 * Run all demos
 */
function runAllDemos(): void {
  basicChatDemo();
  privateChatDemo();
  groupChatDemo();
  comparisonDemo();
}

/**
 * Main application entry point
 * Let user choose between interactive chat or demos
 */
async function main(): Promise<void> {
  console.clear();
  console.log("🎉 Welcome to Mediator Pattern Chat System!");
  console.log("==========================================\n");
  console.log("Choose how you want to run the application:\n");
  console.log("1. 🎮 Interactive Chat (Real-time console chat)");
  console.log("2. 🎭 Run Demos (See pattern examples)\n");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question("Enter your choice (1 or 2): ", (choice) => {
      rl.close();

      if (choice.trim() === "1") {
        // Start interactive chat
        startInteractiveChat();
      } else if (choice.trim() === "2") {
        // Run demos
        console.log("\n🎭 Running Pattern Demos...\n");
        runAllDemos();

        setTimeout(() => {
          console.log("\n✅ Demos complete!");
          console.log(
            '💡 Run with choice "1" for interactive chat experience.\n'
          );
          process.exit(0);
        }, 1000);
      } else {
        console.log(
          "\n❌ Invalid choice. Please run again and choose 1 or 2.\n"
        );
        process.exit(1);
      }

      resolve();
    });
  });
}

// Export for use in other files or run directly
export {
  basicChatDemo,
  privateChatDemo,
  groupChatDemo,
  comparisonDemo,
  runAllDemos,
  main,
};

// Run main function if this file is executed directly
if (require.main === module) {
  main();
}
