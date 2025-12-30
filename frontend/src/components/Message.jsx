import React, { useEffect, useRef } from 'react'
import { useSelector } from "react-redux";

const Message = ({ message }) => {
    const scroll = useRef();
    const { authUser, selectedUser } = useSelector(store => store.user);

    useEffect(() => {
        scroll.current?.scrollIntoView({ behavior: "smooth" });
    }, [message]);

    const isAuthUser = message?.senderId === (authUser?.id || authUser?._id);

    return (
        <div ref={scroll} className={`chat ${isAuthUser ? 'chat-end' : 'chat-start'}`}>
            <div className="chat-image avatar">
                <div className="w-10 rounded-full">
                    <img alt="User Avatar" src={isAuthUser ? authUser?.profilePhoto : selectedUser?.profilePhoto} />
                </div>
            </div>
            <div className="chat-header">
                <time className="text-xs opacity-50 text-white">
                    {/* Format time nicely later if needed */}
                </time>
            </div>
            <div className={`chat-bubble ${!isAuthUser ? 'bg-gray-200 text-black' : ''} flex flex-col`}>
                {message?.message && <span className="mb-1">{message.message}</span>}

                {message?.messageType === 'image' && (
                    <img src={message.fileUrl} alt="attachment" className="max-w-[200px] rounded-md mt-1" />
                )}

                {message?.messageType === 'video' && (
                    <video src={message.fileUrl} controls className="max-w-[200px] rounded-md mt-1" />
                )}

                {message?.messageType === 'audio' && (
                    <audio src={message.fileUrl} controls className="max-w-[200px] mt-1" />
                )}
            </div>
        </div>
    )
}

export default Message