import React, { useState, useRef } from 'react'
import { IoSend, IoAttach } from "react-icons/io5";
import { FaMicrophone, FaStop } from "react-icons/fa";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { setMessages } from '../redux/messageSlice';
import { BASE_URL } from '..';
import toast from "react-hot-toast";

const SendInput = () => {
    const [message, setMessage] = useState("");
    const [file, setFile] = useState(null);
    const [isRecording, setIsRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState(null);
    const fileInputRef = useRef(null);

    const dispatch = useDispatch();
    const { selectedUser } = useSelector(store => store.user);
    const { messages } = useSelector(store => store.message);

    const onSubmitHandler = async (e) => {
        e?.preventDefault(); // e is optional for voice send

        if (!message && !file) return;

        const formData = new FormData();
        formData.append("message", message);
        if (file) {
            formData.append("file", file);
        }

        try {
            const res = await axios.post(`${BASE_URL}/api/v1/message/send/${selectedUser?.id || selectedUser?._id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                withCredentials: true
            });
            dispatch(setMessages([...messages, res?.data?.newMessage]));
            setMessage("");
            setFile(null);
        } catch (error) {
            console.log(error);
            toast.error(error.response?.data?.message || "Failed to send message");
        }
    }

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            setFile(e.target.files[0]);
            // Optional: Auto-send or show preview. For now, just setting state.
            // Using toast to show selected file
            toast.success(`Selected: ${e.target.files[0].name}`);
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            const chunks = [];

            recorder.ondataavailable = (e) => chunks.push(e.data);
            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'audio/webm' });
                const audioFile = new File([blob], "voice_message.webm", { type: 'audio/webm' });
                setFile(audioFile);
                // Can auto-send here if desired, or let user click send
                // Let's rely on user clicking send for now to allow adding text
                toast.success("Recording finished. Ready to send.");
            };

            recorder.start();
            setMediaRecorder(recorder);
            setIsRecording(true);
        } catch (err) {
            console.error(err);
            toast.error("Could not access microphone");
        }
    };

    const stopRecording = () => {
        if (mediaRecorder) {
            mediaRecorder.stop();
            setIsRecording(false);
            setMediaRecorder(null);
        }
    };

    return (
        <form onSubmit={onSubmitHandler} className='px-4 my-3'>
            <div className='w-full relative flex items-center gap-2'>
                <div onClick={() => fileInputRef.current.click()} className="cursor-pointer text-zinc-400 hover:text-white">
                    <IoAttach size={24} />
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*,video/*,audio/*"
                />

                <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    type="text"
                    placeholder={file ? `Attached: ${file.name}` : 'Send a message...'}
                    className='border text-sm rounded-lg block w-full p-3 border-zinc-500 bg-gray-600 text-white'
                />

                {isRecording ? (
                    <button type="button" onClick={stopRecording} className='text-red-500 hover:text-red-600 pr-2'>
                        <FaStop size={24} />
                    </button>
                ) : (
                    <button type="button" onClick={startRecording} className='text-zinc-400 hover:text-white pr-2'>
                        <FaMicrophone size={24} />
                    </button>
                )}

                <button type="submit" className='text-zinc-400 hover:text-white'>
                    <IoSend size={24} />
                </button>
            </div>
        </form>
    )
}

export default SendInput