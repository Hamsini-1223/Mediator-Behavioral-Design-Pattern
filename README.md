# Mediator Design Pattern - TypeScript Implementation

A console-based chat application demonstrating the **Mediator Behavioral Design Pattern** in TypeScript with interactive features and multiple room types.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![Built by](https://img.shields.io/badge/Built%20by-Ms%20Hamsini%20S-purple?style=flat-square)

## Overview

The **Mediator Pattern** defines how objects interact with each other through a central coordinator instead of communicating directly. This implementation uses a chat room system where users communicate through chat rooms rather than directly with each other.

**Key Principle**: Reduce dependencies between communicating objects by introducing a mediator that handles their interactions.

## Features

- **Interactive Console Chat** - Real-time messaging through terminal
- **Multiple Room Types** - Basic, Private (2 users), and Group chat rooms
- **Live Commands** - Help, user list, room management during chat
- **Pattern Demonstrations** - Automated examples showing the pattern
- **TypeScript Implementation** - Full type safety and modern syntax

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
git clone https://github.com/yourusername/mediator-pattern-typescript.git
cd mediator-pattern-typescript
npm install
npm run dev
```

### Usage

The application provides two modes:

1. **Interactive Chat Mode** - Real-time console chat experience
2. **Demo Mode** - Automated examples showing the pattern

## Project Structure

```
├── ChatMediator.ts      # Mediator interface
├── User.ts              # User component (communicates via mediator)
├── ChatRoom.ts          # Basic chat room implementation
├── PrivateChatRoom.ts   # Private chat room (2 users max)
├── GroupChatRoom.ts     # Group chat with message history
├── ConsoleInterface.ts  # Interactive console interface
├── main.ts              # Application entry point
└── README.md
```

## Core Implementation

### Mediator Interface

```typescript
export interface ChatMediator {
  sendMessage(message: string, sender: User): void;
  addUser(user: User): void;
  removeUser(user: User): void;
}
```

### User Component

```typescript
export class User {
  private chatRoom: ChatMediator;

  sendMessage(message: string): void {
    this.chatRoom.sendMessage(message, this);
  }

  receiveMessage(message: string, from: string): void {
    console.log(`${from}: ${message}`);
  }
}
```

### Concrete Mediator

```typescript
export class ChatRoom implements ChatMediator {
  private users: User[] = [];

  sendMessage(message: string, sender: User): void {
    this.users.forEach((user) => {
      if (user !== sender) {
        user.receiveMessage(message, sender.getName());
      }
    });
  }
}
```

## Architecture

```
User -----> ChatMediator <----- ConcreteMediator
            (Interface)         (ChatRoom, etc.)
                |
                v
        Coordinates all
        communication
```

**Flow**: User → Mediator → Other Users (no direct user-to-user communication)

## Example Usage

### Basic Chat

```typescript
// Create mediator
const chatRoom = new ChatRoom();

// Create users
const alice = new User("Alice", chatRoom);
const bob = new User("Bob", chatRoom);

// Add to room
chatRoom.addUser(alice);
chatRoom.addUser(bob);

// Communicate through mediator
alice.sendMessage("Hello Bob!");
// Output: Alice: Hello Bob!
```

### Different Room Types

```typescript
// Private room (max 2 users)
const privateRoom = new PrivateChatRoom("Private Chat");

// Group room with history
const groupRoom = new GroupChatRoom("Team Chat");

// Same User class works with any room type
const user = new User("Alice", privateRoom);
```

## Output

### Interactive Chat Mode Output

When you run `npm run dev` and choose Interactive Chat Mode:

```
🎉 Welcome to Mediator Pattern Chat System!
==========================================

Choose how you want to run the application:

1. 🎮 Interactive Chat (Real-time console chat)
2. 🎭 Run Demos (See pattern examples)

Enter your choice (1 or 2): 1

🎉 Welcome to Interactive Chat Rooms!
=====================================

👤 Enter your name: Alice

✅ Hello Alice! Welcome to the chat system.

📋 Main Menu:
1. 💬 Join Basic Chat Room
2. 🔒 Create/Join Private Chat (2 users max)
3. 👥 Join Group Chat Room
4. 📊 View Room Status
5. 🚪 Exit

Choose an option (1-5): 1

💬 Joining Basic Chat Room...
Confirm your username: Alice
📢 Alice joined the chat room
✅ Joined room: basic-chat
📝 You can now start chatting!
💡 Commands: /help, /users, /leave

💬 Hello everyone! I'm new here.
📨 Bob: Hi Alice! Welcome to the chat room!
💬 Thanks Bob! How does this work?
📨 Charlie: It's simple - just type your messages!

/users

👥 Users in basic-chat: Alice, Bob, Charlie

💬 This Mediator pattern is really cool!
📨 Bob: Yeah, we're all talking through the chat room!
📨 Charlie: No direct user-to-user communication!

/help

📚 Available Commands:
/help - Show this help
/users - Show users in current room
/leave - Leave current room
/rooms - Show all available rooms

/leave

👋 Left room: basic-chat
```

### Demo Mode Output

When you choose Demo Mode:

```
🎉 Welcome to Mediator Pattern Chat System!
==========================================

Choose how you want to run the application:

1. 🎮 Interactive Chat (Real-time console chat)
2. 🎭 Run Demos (See pattern examples)

Enter your choice (1 or 2): 2

🎭 Running Pattern Demos...

=== Basic Chat Room Demo ===

📢 Alice joined the chat room
📢 Bob joined the chat room
📢 Charlie joined the chat room

👥 Users in chat: Alice, Bob, Charlie

=== Chat Conversation ===
📨 Bob: Hello everyone!
📨 Alice: Hi Alice! How are you?

📨 Charlie: Hey guys, what's up?
📨 Alice: I'm doing great, thanks Bob!

=== User Leaving ===
📢 Bob left the chat room
👥 Users in chat: Alice, Charlie

📨 Charlie: Bob left, but we can still chat!
📨 Alice: Yes, the chat room handles everything!

=== Private Chat Room Demo ===

🔒 Alice joined private room: Alice & Bob Private
🔒 Bob joined private room: Alice & Bob Private
❌ Alice & Bob Private is full! Only 2 users allowed.

🔒 [Alice & Bob Private] Alice: This is private between us!
📨 Alice: This is private between us!
🔒 [Alice & Bob Private] Bob: Yes, nobody else can see this!
📨 Bob: Yes, nobody else can see this!

=== Group Chat Room Demo ===

👥 Sarah joined group: Dev Team
👥 [Dev Team] Sarah: Hey team! Starting our standup.

👥 Mike joined group: Dev Team
📜 Showing recent messages to Mike:
   [Dev Team] Sarah: Hey team! Starting our standup.
👥 [Dev Team] Mike: Hi Sarah! I finished the API yesterday.

👥 Lisa joined group: Dev Team
📜 Showing recent messages to Lisa:
   [Dev Team] Sarah: Hey team! Starting our standup.
   [Dev Team] Mike: Hi Sarah! I finished the API yesterday.
👥 [Dev Team] Lisa: Hello everyone! Sorry I'm late.

📊 Room Stats: { name: 'Dev Team', users: 3, messages: 3 }

=== Why Mediator Pattern is Better ===

❌ WITHOUT Mediator (Bad way):
   alice.sendMessageTo(bob, "hello")
   alice.sendMessageTo(charlie, "hello")
   → Alice needs to know about Bob AND Charlie
   → Hard to manage when you have many users
   → Adding new users requires changing existing code

✅ WITH Mediator (Good way):
   alice.sendMessage("hello")
   → Alice only knows about the ChatRoom
   → ChatRoom handles sending to everyone
   → Easy to add new users, no code changes needed
   → Same User class works in any chat room type

✅ Demos complete!
💡 Run with choice "1" for interactive chat experience.
```

### Room Status Output

When you choose "View Room Status":

```
📊 Room Status:

🏠 basic-chat:
   💬 Type: Basic Chat

🏠 general:
   👥 Users: 2
   💬 Messages: 15

🏠 developers:
   👥 Users: 0
   💬 Messages: 0

🏠 random:
   👥 Users: 1
   💬 Messages: 3
```

### Main Menu

```
1. Join Basic Chat Room
2. Create/Join Private Chat (2 users max)
3. Join Group Chat Room
4. View Room Status
5. Exit
```

### Chat Commands

- `/help` - Show available commands
- `/users` - List users in current room
- `/leave` - Leave current room
- `/rooms` - View all available rooms

## Benefits Demonstrated

### Without Mediator

```typescript
// Tight coupling - each user needs to know about others
alice.sendTo(bob, message);
alice.sendTo(charlie, message);
// Difficult to maintain and extend
```

### With Mediator

```typescript
// Loose coupling - users only know about the mediator
alice.sendMessage(message);
// Mediator handles distribution to all users
```

### Key Advantages

- **Loose Coupling** - Components don't depend on each other
- **Single Responsibility** - Mediator handles all communication logic
- **Open/Closed Principle** - Easy to add new room types
- **Reusability** - Same User class works with any mediator
- **Centralized Control** - All interaction rules in one place

## When to Use

**Use the Mediator Pattern when:**

- Objects have complex communication relationships
- You want to avoid tight coupling between components
- Communication logic is scattered across multiple classes
- You need centralized control over object interactions

**Avoid when:**

- Simple one-to-one communication is sufficient
- The mediator becomes too complex
- Performance overhead is a concern

## Development

### Available Scripts

```bash
npm run dev     # Run with TypeScript compilation
npm run build   # Build to JavaScript
npm run start   # Run compiled version
npm run clean   # Clean build directory
```

### Adding New Room Types

```typescript
export class ModeratedChatRoom implements ChatMediator {
  private bannedWords = ["spam", "offensive"];

  sendMessage(message: string, sender: User): void {
    if (this.containsBannedWords(message)) {
      console.log("Message blocked");
      return;
    }
    // Standard message distribution
  }
}
```

## Testing the Pattern

The interactive mode demonstrates key pattern principles:

1. **Users communicate through mediators only**
2. **No direct user-to-user communication**
3. **Easy to add new room types without changing User class**
4. **Centralized communication logic in mediators**

## Requirements

- TypeScript 5.0+
- Node.js 16.0+
- @types/node for type definitions

## Built By

**Built by Ms Hamsini S**

This project was developed as a comprehensive demonstration of the Mediator Design Pattern implementation in TypeScript.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Learn More

- [Mediator Pattern Documentation](https://en.wikipedia.org/wiki/Mediator_pattern)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Design Patterns: Gang of Four](https://www.amazon.com/Design-Patterns-Elements-Reusable-Object-Oriented/dp/0201633612)

---

**This implementation provides a practical, interactive way to understand and experience the Mediator design pattern through a real-world chat system analogy.**
