import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setMessages } from "../redux/messageSlice";

const useGetRealTimeMessage = () => {
    const { socket } = useSelector(store => store.socket);
    const { messages } = useSelector(store => store.message);
    const { selectedUser } = useSelector(store => store.user);
    const dispatch = useDispatch();
    useEffect(() => {
        socket?.on("newMessage", (newMessage) => {
            if (selectedUser && (newMessage.senderId === (selectedUser.id || selectedUser._id) || newMessage.senderId === newMessage.receiverId)) {
                dispatch(setMessages([...messages, newMessage]));
            }
        });
        return () => socket?.off("newMessage");
    }, [setMessages, messages, selectedUser]);
};
export default useGetRealTimeMessage;