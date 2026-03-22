import Text "mo:core/Text";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Int "mo:core/Int";

actor {
  type Role = {
    #user;
    #assistant;
  };

  type Message = {
    id : Nat;
    role : Role;
    content : Text;
    timestamp : Time.Time;
  };

  type Chat = {
    id : Nat;
    title : Text;
    messages : [Message];
    createdAt : Time.Time;
  };

  var nextChatId = 0;
  var nextMessageId = 0;

  let chats = Map.empty<Nat, Chat>();

  public shared ({ caller }) func createChat(title : Text) : async Nat {
    let chatId = nextChatId;
    let newChat : Chat = {
      id = chatId;
      title;
      messages = [];
      createdAt = Time.now();
    };
    chats.add(chatId, newChat);
    nextChatId += 1;
    chatId;
  };

  public shared ({ caller }) func addMessage(chatId : Nat, role : Role, content : Text) : async () {
    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat not found") };
      case (?chat) {
        let messageId = nextMessageId;
        let newMessage : Message = {
          id = messageId;
          role;
          content;
          timestamp = Time.now();
        };
        let updatedMessages = chat.messages.concat([newMessage]);
        let updatedChat = {
          chat with
          messages = updatedMessages;
        };
        chats.add(chatId, updatedChat);
        nextMessageId += 1;
      };
    };
  };

  public query ({ caller }) func listChats() : async [Chat] {
    chats.values().toArray();
  };

  public query ({ caller }) func getChatMessages(chatId : Nat) : async [Message] {
    switch (chats.get(chatId)) {
      case (null) { Runtime.trap("Chat not found") };
      case (?chat) { chat.messages };
    };
  };

  public shared ({ caller }) func deleteChat(chatId : Nat) : async () {
    if (not chats.containsKey(chatId)) {
      Runtime.trap("Chat not found");
    };
    chats.remove(chatId);
  };
};
