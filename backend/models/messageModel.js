import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Message = sequelize.define("Message", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    senderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    receiverId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: true, // Allow null if it's just an attachment
    },
    messageType: {
        type: DataTypes.ENUM('text', 'image', 'video', 'audio'),
        defaultValue: 'text',
        allowNull: false
    },
    fileUrl: {
        type: DataTypes.STRING,
        allowNull: true
    },
    conversationId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }
}, {
    timestamps: true,
});

export { Message };
export default Message;