# Mediator Design Pattern - TypeScript Implementation

A console-based chat application demonstrating the Mediator Behavioral Design Pattern in TypeScript with interactive features and comprehensive error handling.

## Overview

The Mediator Pattern defines how objects interact through a central coordinator instead of communicating directly. This implementation uses a chat room system where users communicate through chat rooms rather than directly with each other.

**Key Principle**: Reduce dependencies between communicating objects by introducing a mediator that handles their interactions.

## Features

- Interactive console chat with real-time messaging
- Multiple room types: Basic, Private (2 users max), and Group chat rooms
- Input validation and comprehensive error handling
- Live chat commands and room management
- Automated pattern demonstrations
- Clean TypeScript implementation with proper folder structure

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
git clone <repository-url>
cd mediator-pattern-typescript
npm install
npm start
```

## Project Structure

```
project-root/
├── src/
│   ├── models/
│   │   ├── chatMediator.ts           # Mediator interface (defines communication contract)
│   │   └── user.ts                   # Colleague class: represents a chat user
│   │
│   ├── mediators/
│   │   ├── chatRoom.ts               # Concrete Mediator: basic chat room
│   │   ├── privateChatRoom.ts        # Mediator: private chat (max 2 users)
│   │   └── groupChatRoom.ts          # Mediator: group chat with message history
│   │
│   ├── interfaces/
│   │   └── consoleInterface.ts       # Console-based interactive UI
│   │
│   ├── utils/
│   │   └── errorHandler.ts           # Error handling utilities
│   │
│   └── main.ts                       # Application entry point
│
├── README.md                         # Documentation
├── tsconfig.json                      # TypeScript configuration
└── package.json                       # Dependencies & scripts

```

## How It Works

### Pattern Flow Explanation

The Mediator pattern eliminates direct communication between users:

```typescript
// Without Mediator (Bad)
alice.sendMessageTo(bob, "hello");
alice.sendMessageTo(charlie, "hello");
// Alice needs to know about Bob and Charlie directly

// With Mediator (Good)
alice.sendMessage("hello");
// ChatRoom mediator handles delivery to all users
```

### Step-by-Step Code Flow

1. **User sends message**:

   ```typescript
   alice.sendMessage("Hello everyone!");
   ```

2. **User class forwards to mediator**:

   ```typescript
   sendMessage(message: string): void {
     this.chatRoom.sendMessage(message.trim(), this);
   }
   ```

3. **Mediator distributes to all other users**:

   ```typescript
   sendMessage(message: string, sender: User): void {
     this.users.forEach(user => {
       if (user !== sender) {
         user.receiveMessage(message, sender.getName());
       }
     });
   }
   ```

4. **Other users receive the message**:
   ```typescript
   receiveMessage(message: string, from: string): void {
     console.log(`📨 ${from}: ${message}`);
   }
   ```

## Sample Output

### Interactive Chat Mode

```
Mediator Pattern Chat System
============================

Choose how you want to run the application:

1. Interactive Chat (Real-time console chat)
2. Run Demos (Pattern examples with error handling)

Enter your choice (1 or 2): 1

Welcome to Interactive Chat Rooms!
=====================================

Enter your name: Alice

Hello Alice! Welcome to the chat system.

Main Menu:
1. Join Basic Chat Room
2. Create/Join Private Chat (2 users max)
3. Join Group Chat Room
4. View Room Status
5. Exit

Choose an option (1-5): 1

Joining Basic Chat Room...
Confirm your username: Alice
📢 Alice joined the chat room
Joined room: basic-chat
You can now start chatting!
Commands: /help, /users, /leave

💬 Hello everyone! I'm new here.
📨 Bob: Hi Alice! Welcome to the chat!
💬 Thanks! How does this mediator pattern work?
📨 Charlie: We all talk through the chat room, not directly!

/users
👥 Users in chat: Alice, Bob, Charlie

💬 That's so cool! No direct dependencies.
📨 Bob: Exactly! The chat room coordinates everything.
```

### Demo Mode Output

```
Choose how you want to run the application:

1. Interactive Chat (Real-time console chat)
2. Run Demos (Pattern examples with error handling)

Enter your choice (1 or 2): 2

Running Pattern Demos...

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
Expected error: Alice & Bob Private is full! Only 2 users allowed in private rooms

🔒 [Alice & Bob Private] Alice: This is private between us!
📨 Alice: This is private between us!

=== Error Handling Demo ===

✅ User validation error caught: Name must be at least 2 characters long
✅ Message validation error caught: Message cannot be empty or contain only whitespace
✅ Room capacity error caught: Alice & Bob Private is full! Only 2 users allowed in private rooms
✅ Room name validation error caught: Room name cannot be empty

✅ All error handling tests passed!
The system properly validates input and handles errors gracefully.

=== Why Mediator Pattern is Better ===

❌ WITHOUT Mediator (Bad way):
   alice.sendMessageTo(bob, "hello")
   alice.sendMessageTo(charlie, "hello")
   → Alice needs to know about Bob AND Charlie
   → Hard to manage when you have many users
   → Adding new users requires changing existing code
   → Tight coupling between components

✅ WITH Mediator (Good way):
   alice.sendMessage("hello")
   → Alice only knows about the ChatRoom
   → ChatRoom handles sending to everyone
   → Easy to add new users, no code changes needed
   → Same User class works in any chat room type
   → Loose coupling through central coordinator

✅ Demos complete!
```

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

## Usage Modes

The application provides two modes:

1. **Interactive Chat Mode** - Real-time console chat experience with menu navigation
2. **Demo Mode** - Automated examples showing the pattern in action

## Available Commands

While chatting, use these commands:

- `/help` - Show available commands
- `/users` - List users in current room
- `/leave` - Leave current room
- `/rooms` - View all available rooms

## Key Benefits

- **Loose Coupling** - Components don't depend on each other
- **Single Responsibility** - Mediator handles all communication logic
- **Open/Closed Principle** - Easy to add new room types without modifying existing code
- **Reusability** - Same User class works with any mediator implementation
- **Error Recovery** - Comprehensive input validation and error handling

## Error Handling

The implementation includes comprehensive error handling for:

- Input validation (empty messages, invalid usernames, room capacity limits)
- Connection errors (failed room joins, user disconnections)
- Runtime exceptions (message delivery failures, invalid commands)
- Type safety with full TypeScript type checking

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

## When to Use

**Use the Mediator Pattern when:**

- Objects have complex communication relationships
- You want to avoid tight coupling between components
- Communication logic is scattered across multiple classes
- You need centralized control over object interactions

**Avoid when:**

- Simple one-to-one communication is sufficient
- The mediator would become overly complex
- Performance overhead is a primary concern

## Development

### Available Scripts

```bash
npm run dev     # Run with TypeScript compilation
npm run build   # Build to JavaScript
npm start       # Run compiled version
npm run clean   # Clean build directory
```

### Requirements

- TypeScript 5.0+
- Node.js 16.0+
- @types/node for type definitions

## Built By

Ms Hamsini S
