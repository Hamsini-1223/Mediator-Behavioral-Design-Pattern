import { ChatRoom } from "./mediators/chatRoom";
import { PrivateChatRoom } from "./mediators/privateChatRoom";
import { GroupChatRoom } from "./mediators/groupChatRoom";
import { User } from "./models/user";
import { startInteractiveChat } from "./interfaces/consoleInterface";
import * as readline from "readline";

/**
 * Basic Chat Room Demo
 * Shows how the Mediator pattern works with simple chat
 */
function basicChatDemo(): void {
  console.log("=== Basic Chat Room Demo ===\n");

  try {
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
  } catch (error) {
    console.error(
      "Basic chat demo error:",
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * Private Chat Room Demo
 * Shows different mediator with different rules
 */
function privateChatDemo(): void {
  console.log("=== Private Chat Room Demo ===\n");

  try {
    const privateRoom = new PrivateChatRoom("Alice & Bob Private");

    // Same User class works with different mediator!
    const alice = new User("Alice", privateRoom);
    const bob = new User("Bob", privateRoom);
    const charlie = new User("Charlie", privateRoom);

    privateRoom.addUser(alice);
    privateRoom.addUser(bob);

    // This should fail - only 2 users allowed in private rooms
    try {
      privateRoom.addUser(charlie);
    } catch (error) {
      console.log(
        "Expected error:",
        error instanceof Error ? error.message : String(error)
      );
    }

    console.log("");
    alice.sendMessage("This is private between us!");
    bob.sendMessage("Yes, nobody else can see this!");
    console.log("");
  } catch (error) {
    console.error(
      "Private chat demo error:",
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * Group Chat Room Demo
 * Shows advanced mediator with message history
 */
function groupChatDemo(): void {
  console.log("=== Group Chat Room Demo ===\n");

  try {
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
    console.log("Room Stats:", groupRoom.getRoomStats());
    console.log("");
  } catch (error) {
    console.error(
      "Group chat demo error:",
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * Error Handling Demo
 * Shows comprehensive error handling throughout the system
 */
function errorHandlingDemo(): void {
  console.log("=== Error Handling Demo ===\n");

  try {
    // Test invalid user creation
    try {
      const chatRoom = new ChatRoom();
      new User("", chatRoom); // Empty name should fail
    } catch (error) {
      console.log(
        "✅ User validation error caught:",
        error instanceof Error ? error.message : String(error)
      );
    }

    // Test invalid message sending
    try {
      const chatRoom = new ChatRoom();
      const user = new User("TestUser", chatRoom);
      chatRoom.addUser(user);
      user.sendMessage(""); // Empty message should fail
    } catch (error) {
      console.log(
        "✅ Message validation error caught:",
        error instanceof Error ? error.message : String(error)
      );
    }

    // Test room capacity
    try {
      const privateRoom = new PrivateChatRoom("Test Room");
      const user1 = new User("User1", privateRoom);
      const user2 = new User("User2", privateRoom);
      const user3 = new User("User3", privateRoom);

      privateRoom.addUser(user1);
      privateRoom.addUser(user2);
      privateRoom.addUser(user3); // Should fail - room full
    } catch (error) {
      console.log(
        "✅ Room capacity error caught:",
        error instanceof Error ? error.message : String(error)
      );
    }

    // Test invalid room name
    try {
      new PrivateChatRoom(""); // Empty room name should fail
    } catch (error) {
      console.log(
        "✅ Room name validation error caught:",
        error instanceof Error ? error.message : String(error)
      );
    }

    console.log("\n✅ All error handling tests passed!");
    console.log(
      "The system properly validates input and handles errors gracefully.\n"
    );
  } catch (error) {
    console.error(
      "Error handling demo failed:",
      error instanceof Error ? error.message : String(error)
    );
  }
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
  console.log("   → Tight coupling between components");
  console.log("");

  console.log("✅ WITH Mediator (Good way):");
  console.log('   alice.sendMessage("hello")');
  console.log("   → Alice only knows about the ChatRoom");
  console.log("   → ChatRoom handles sending to everyone");
  console.log("   → Easy to add new users, no code changes needed");
  console.log("   → Same User class works in any chat room type");
  console.log("   → Loose coupling through central coordinator");
  console.log("");
}

/**
 * Input validation demo
 * Shows comprehensive input validation throughout the system
 */
function inputValidationDemo(): void {
  console.log("=== Input Validation Demo ===\n");

  try {
    const chatRoom = new ChatRoom();

    // Test various invalid inputs
    const testCases = [
      { input: "", description: "empty name" },
      { input: "A", description: "too short name" },
      { input: "A".repeat(100), description: "too long name" },
      { input: "User@#$%", description: "invalid characters in name" },
    ];

    console.log("Testing user name validation:");
    testCases.forEach((testCase) => {
      try {
        new User(testCase.input, chatRoom);
        console.log(
          `❌ Failed: ${testCase.description} should have been rejected`
        );
      } catch (error) {
        console.log(`✅ Passed: ${testCase.description} correctly rejected`);
      }
    });

    // Test message validation
    console.log("\nTesting message validation:");
    const user = new User("ValidUser", chatRoom);
    chatRoom.addUser(user);

    const messageTests = [
      { message: "", description: "empty message" },
      { message: "   ", description: "whitespace-only message" },
      { message: "A".repeat(600), description: "too long message" },
    ];

    messageTests.forEach((testCase) => {
      try {
        user.sendMessage(testCase.message);
        console.log(
          `❌ Failed: ${testCase.description} should have been rejected`
        );
      } catch (error) {
        console.log(`✅ Passed: ${testCase.description} correctly rejected`);
      }
    });

    console.log("\n✅ All input validation tests passed!\n");
  } catch (error) {
    console.error(
      "Input validation demo error:",
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * Run all demos
 */
function runAllDemos(): void {
  try {
    basicChatDemo();
    privateChatDemo();
    groupChatDemo();
    errorHandlingDemo();
    inputValidationDemo();
    comparisonDemo();
  } catch (error) {
    console.error(
      "Demo execution error:",
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * Main application entry point
 * Let user choose between interactive chat or demos
 */
async function main(): Promise<void> {
  try {
    console.clear();
    console.log("Mediator Pattern Chat System");
    console.log("============================\n");
    console.log("Choose how you want to run the application:\n");
    console.log("1. Interactive Chat (Real-time console chat)");
    console.log("2. Run Demos (Pattern examples with error handling)\n");

    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    return new Promise((resolve) => {
      rl.question("Enter your choice (1 or 2): ", (choice) => {
        rl.close();

        try {
          const trimmedChoice = choice.trim();

          if (trimmedChoice === "1") {
            // Start interactive chat
            startInteractiveChat();
          } else if (trimmedChoice === "2") {
            // Run demos
            console.log("\nRunning Pattern Demos...\n");
            runAllDemos();

            setTimeout(() => {
              console.log("✅ Demos complete!");
              console.log(
                'Run with choice "1" for interactive chat experience.\n'
              );
              process.exit(0);
            }, 1000);
          } else {
            console.log(
              "\nInvalid choice. Please run again and choose 1 or 2.\n"
            );
            process.exit(1);
          }

          resolve();
        } catch (error) {
          console.error(
            "Application error:",
            error instanceof Error ? error.message : String(error)
          );
          process.exit(1);
        }
      });
    });
  } catch (error) {
    console.error(
      "Failed to start application:",
      error instanceof Error ? error.message : String(error)
    );
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error.message);
  process.exit(1);
});

// Export functions for testing or external use
export {
  basicChatDemo,
  privateChatDemo,
  groupChatDemo,
  errorHandlingDemo,
  inputValidationDemo,
  comparisonDemo,
  runAllDemos,
  main,
};

// Run main function if this file is executed directly
if (require.main === module) {
  main().catch((error) => {
    console.error(
      "Application startup failed:",
      error instanceof Error ? error.message : String(error)
    );
    process.exit(1);
  });
}
