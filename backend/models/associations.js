import { User } from "./userModel.js";
import { Message } from "./messageModel.js";
import { Conversation } from "./conversationModel.js";

// User - Message relationships
User.hasMany(Message, { foreignKey: 'senderId', as: 'SentMessages' });
User.hasMany(Message, { foreignKey: 'receiverId', as: 'ReceivedMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'Sender' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'Receiver' });

// Conversation - Message relationships
Conversation.hasMany(Message, { foreignKey: 'conversationId', as: 'Messages' });
Message.belongsTo(Conversation, { foreignKey: 'conversationId', as: 'Conversation' });

// User - Conversation relationships (Many-to-Many)
User.belongsToMany(Conversation, { through: 'ConversationParticipants', foreignKey: 'userId', otherKey: 'conversationId' });
Conversation.belongsToMany(User, { through: 'ConversationParticipants', foreignKey: 'conversationId', otherKey: 'userId' });

export { User, Message, Conversation };
