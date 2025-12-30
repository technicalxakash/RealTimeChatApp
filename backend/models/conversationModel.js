import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

const Conversation = sequelize.define("Conversation", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
}, {
    timestamps: true,
});

export { Conversation };
export default Conversation;
