import { Conversation } from "../models/conversationModel.js";
import { Message } from "../models/messageModel.js";
import { getReceiverSocketId, io } from "../socket/socket.js";
import { sequelize } from "../config/database.js";

export const sendMessage = async (req, res) => {
    try {
        const senderId = req.id;
        const receiverId = req.params.id;
        const { message } = req.body;
        const file = req.file;

        let messageType = 'text';
        let fileUrl = null;

        if (file) {
            fileUrl = `http://localhost:5000/uploads/${file.filename}`;
            const mimeType = file.mimetype.split('/')[0];
            if (mimeType === 'image') messageType = 'image';
            else if (mimeType === 'video') messageType = 'video';
            else if (mimeType === 'audio') messageType = 'audio';
        }

        // Find if conversation exists between these two users
        // This is complex in SQL without direct array matching. 
        // We use the many-to-many junction table implicitly.

        let conversation = await Conversation.findOne({
            include: [
                {
                    association: 'Users',
                    where: { id: senderId },
                    required: true
                },
                {
                    association: 'Users',
                    where: { id: receiverId },
                    required: true
                }
            ]
        });

        // The above query is tricky because it looks for a conversation that has BOTH users.
        // Sequelize doesn't easily support "find conversation where participants EQUALS [a, b]" directly in one simple query without subqueries or checking sizes.

        // Simplified approach: find conversation where sender is a participant, then filter where receiver is also a participant.
        // Or simpler: Check if we can just create a new message and let the UI handle conversation grouping by ID.
        // But we need conservation ID data for the message.

        // Better approach for strict 1-on-1 chat in SQL:
        // Find all conversations for sender, then check if receiver is in any of them.

        if (!conversation) {
            // We need to double check if it truly doesn't exist. 
            // A raw query might be easier or efficient logic:
            const query = `
                SELECT c.id 
                FROM Conversations c
                JOIN ConversationParticipants cp1 ON c.id = cp1.conversationId
                JOIN ConversationParticipants cp2 ON c.id = cp2.conversationId
                WHERE cp1.userId = :senderId AND cp2.userId = :receiverId
                LIMIT 1;
             `;
            const [results] = await sequelize.query(query, {
                replacements: { senderId, receiverId }
            });

            if (results.length > 0) {
                conversation = await Conversation.findByPk(results[0].id);
            }
        }

        if (!conversation) {
            conversation = await Conversation.create({});
            await conversation.addUsers([senderId, receiverId]);
        };

        const newMessage = await Message.create({
            senderId,
            receiverId,
            message,
            conversationId: conversation.id,
            messageType,
            fileUrl
        });

        // SOCKET IO
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
        }
        return res.status(201).json({
            newMessage
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({ header: "Internal Server Error" });
    }
}
export const getMessage = async (req, res) => {
    try {
        const receiverId = req.params.id;
        const senderId = req.id;

        // Same logic to find conversation
        const query = `
            SELECT c.id 
            FROM Conversations c
            JOIN ConversationParticipants cp1 ON c.id = cp1.conversationId
            JOIN ConversationParticipants cp2 ON c.id = cp2.conversationId
            WHERE cp1.userId = :senderId AND cp2.userId = :receiverId
            LIMIT 1;
         `;
        const [results] = await sequelize.query(query, {
            replacements: { senderId, receiverId }
        });

        if (results.length === 0) {
            return res.status(200).json([]);
        }

        const conversationId = results[0].id;

        const messages = await Message.findAll({
            where: { conversationId },
            include: [
                {
                    association: 'Sender', // Optional: if needed by frontend
                    attributes: ['id', 'username', 'profilePhoto']
                }
            ],
            order: [['createdAt', 'ASC']]
        });

        return res.status(200).json(messages);
    } catch (error) {
        console.log(error);
        res.status(500).json({ header: "Internal Server Error" });
    }
}