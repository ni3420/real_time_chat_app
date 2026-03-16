import React, { useState, useEffect, useRef } from 'react'
import chatService from '../Appwrite/chat'
import profileService from '../Appwrite/profiles'
import authService from '../Appwrite/auth'
import EmojiPicker from 'emoji-picker-react';
import { GiphyFetch } from '@giphy/js-fetch-api';
import { Grid } from '@giphy/react-components';
import { useDispatch } from "react-redux"
import { Logout } from "../redux-store/authslice"
import toast from 'react-hot-toast';

import { 
  Circle, MessageSquare, Smile, Paperclip, SendHorizontal, 
  Mic, Search, X, FileText, Download, ExternalLink, ChevronLeft, LogOut,
  Image as ImageIcon 
} from 'lucide-react';

const gf = new GiphyFetch("6juRa6POUBaCs5Clv1ncY8zkRXbRknv4"); 

const ChatWindow = () => {
    const [users, setUsers] = useState([])
    const [selectedUser, setSelectedUser] = useState(null)
    const [messages, setMessages] = useState([])
    const [text, setText] = useState("")
    // --- NEW SEARCH STATE ---
    const [searchQuery, setSearchQuery] = useState("") 
    const [currentUser, setCurrentUser] = useState(null)
    const [showEmoji, setShowEmoji] = useState(false);
    const [showGiphy, setShowGiphy] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [mobileChatView, setMobileChatView] = useState(false);
    const dispatch = useDispatch()
    const scrollRef = useRef(null)

    // Filter users based on search query
    const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const formatTime = (isoString) => {
        if (!isoString) return "";
        const date = new Date(isoString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        const initChat = async () => {
            const user = await authService.getCurrentUser();
            if (user) {
                setCurrentUser(user);
                const allProfiles = await profileService.getAllProfiles(); 
                if (allProfiles?.documents) {
                    const otherUsers = allProfiles.documents.filter(p => p.userId !== user.$id);
                    setUsers(otherUsers);
                }
            }
        }
        initChat();
    }, []);

    useEffect(() => {
        if (!selectedUser || !currentUser) return
        const fetchChat = async () => {
            const res = await chatService.getMessages(currentUser.$id, selectedUser.userId)
            setMessages(res.documents || [])
        }
        fetchChat()
        const unsubscribe = chatService.subscribeMessages((payload) => {
            const newMessage = payload.payload
            const isRelevant = 
                (newMessage.senderId === selectedUser.userId && newMessage.receiverId === currentUser.$id) ||
                (newMessage.senderId === currentUser.$id && newMessage.receiverId === selectedUser.userId);

            if (isRelevant) {
                setMessages((prev) => {
                    if (prev.find(m => m.$id === newMessage.$id)) return prev;
                    return [...prev, newMessage];
                })
            }
        })
        return () => unsubscribe()
    }, [selectedUser, currentUser])

    const onGifClick = async (gif, e) => {
        if (e && e.preventDefault) e.preventDefault();
        const gifUrl = gif.images.fixed_height.url;
        await chatService.sendMessage({
            senderId: currentUser.$id,
            receiverId: selectedUser.userId,
            text: gifUrl,
        });
        setShowGiphy(false);
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            setUploading(true);
            const uploadedFile = await chatService.uploadFile(file); 
            if (uploadedFile) {
                const result = chatService.getFileView(uploadedFile.$id);
                const fileUrl = result.href ? result.href : result.toString();
                await chatService.sendMessage({
                    senderId: currentUser.$id,
                    receiverId: selectedUser.userId,
                    text: `[FILE]${uploadedFile.$id}|${fileUrl}`,
                });
            }
        } catch (error) { console.error(error); } finally { setUploading(false); }
    };

    const handleSend = async (e) => {
        e.preventDefault()
        if (!text.trim()) return
        await chatService.sendMessage({
            senderId: currentUser.$id,
            receiverId: selectedUser.userId,
            text: text,
            createdAt: new Date().toISOString()
        })
        setText(""); setShowEmoji(false);
    }

    const handleLogout = async () => {
        try {
            const response = await authService.logout();
            toast.dismiss(); 
            if (response) {
                dispatch(Logout()); 
                toast.success("Logout Successful");
            }
        } catch (error) {
            console.error("Logout Error:", error);
            toast.error("Failed to logout");
        }
    };

    return (
        <div className="flex h-screen bg-[#f0f2f5] overflow-hidden">
            {/* Sidebar */}
            <div className={`w-full md:w-1/3 lg:w-1/4 border-r bg-white flex flex-col ${mobileChatView ? 'hidden md:flex' : 'flex'}`}>
                <div className="p-4 bg-[#ededed] flex items-center justify-between">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                        {currentUser?.name?.[0].toUpperCase()}
                    </div>
                    <div className="flex gap-4 text-gray-600">
                        <Circle size={20} className="cursor-pointer" />
                        <LogOut size={20} className="cursor-pointer" onClick={handleLogout} />
                    </div>
                </div>

                {/* SEARCH INPUT BAR */}
                <div className="p-2 relative">
                    <Search size={16} className="absolute left-5 top-4 text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search chats" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#f0f2f5] py-1.5 pl-10 pr-4 rounded-lg text-sm outline-none focus:ring-1 focus:ring-blue-300 transition-all" 
                    />
                    {searchQuery && (
                        <X 
                            size={14} 
                            className="absolute right-5 top-4 text-gray-400 cursor-pointer" 
                            onClick={() => setSearchQuery("")}
                        />
                    )}
                </div>

                {/* USER LIST (Filtered) */}
                <div className="flex-1 overflow-y-auto">
                    {filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                            <div 
                                key={user.$id} 
                                onClick={() => { setSelectedUser(user); setMobileChatView(true); }} 
                                className={`p-4 flex items-center cursor-pointer border-b hover:bg-gray-50 transition-colors ${selectedUser?.userId === user.userId ? 'bg-[#ebebeb]' : ''}`}
                            >
                                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                                    {user.name[0].toUpperCase()}
                                </div>
                                <div className="ml-3 flex-1 overflow-hidden font-medium">
                                    {user.name}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-10 text-center text-gray-400 text-sm">
                            No contacts found for "{searchQuery}"
                        </div>
                    )}
                </div>
            </div>

            {/* Conversation Area */}
            <div className={`flex-1 flex flex-col bg-[#efeae2] relative ${!mobileChatView ? 'hidden md:flex' : 'flex'}`}>
                {selectedUser ? (
                    <>
                        <div className="p-3 bg-[#ededed] flex items-center shadow-sm z-10">
                            <button onClick={() => setMobileChatView(false)} className="md:hidden mr-2 p-1"><ChevronLeft size={24} /></button>
                            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">{selectedUser.name[0].toUpperCase()}</div>
                            <span className="font-bold">{selectedUser.name}</span>
                        </div>

                        <div className="flex-1 p-4 overflow-y-auto flex flex-col space-y-2">
                            {messages.map((msg) => {
                                const isSentByMe = msg.senderId === currentUser.$id;
                                const isGif = msg.content?.includes("giphy.com");
                                const isFileMsg = msg.content?.startsWith("[FILE]");
                                
                                return (
                                    <div key={msg.$id} className={`flex w-full ${isSentByMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`relative max-w-[85%] md:max-w-[65%] px-3 py-1.5 rounded-lg shadow-sm text-sm ${isSentByMe ? 'bg-[#dcf8c6]' : 'bg-white'}`}>
                                            {isGif ? (
                                                <img src={msg.content} alt="gif" className="rounded-md max-w-full" />
                                            ) : isFileMsg ? (
                                                <div className="flex flex-col gap-2 min-w-[150px]">
                                                    <div className="flex items-center gap-2 bg-black/5 p-2 rounded"><FileText size={20} /><span className="truncate">Document</span></div>
                                                    <button onClick={() => window.open(msg.content.split("|")[1], '_blank')} className="text-xs font-bold text-blue-600">View File</button>
                                                </div>
                                            ) : (
                                                <span className="break-words">{msg.content}</span>
                                            )}
                                            <div className="flex items-center justify-end gap-1 mt-1 text-[9px] text-gray-400">
                                                {formatTime(msg.$createdAt)}
                                                {isSentByMe && <span className="text-blue-400 ml-1">✓✓</span>}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={scrollRef} />
                        </div>

                        {showGiphy && (
                            <div className="absolute bottom-20 left-4 right-4 md:right-auto z-50 bg-white p-2 rounded-lg shadow-2xl border w-auto md:w-80 h-96 overflow-y-auto">
                                <div className="flex justify-between items-center mb-2 p-1 border-b">
                                    <span className="text-sm font-bold">GIFs</span>
                                    <X size={18} className="cursor-pointer" onClick={() => setShowGiphy(false)} />
                                </div>
                                <Grid width={window.innerWidth < 768 ? window.innerWidth - 60 : 300} columns={2} fetchGifs={(offset) => gf.trending({ offset, limit: 10 })} onGifClick={onGifClick} />
                            </div>
                        )}

                        {showEmoji && <div className="absolute bottom-20 left-4 z-50 w-[90%] md:w-auto"><EmojiPicker onEmojiClick={(d) => setText(p => p + d.emoji)} width="100%" /></div>}

                        <div className="bg-[#f0f2f5] p-2 flex items-center gap-2">
                            <div className="flex gap-2 text-gray-500 items-center">
                                <Smile className="cursor-pointer" onClick={() => { setShowEmoji(!showEmoji); setShowGiphy(false); }} />
                                <button onClick={() => { setShowGiphy(!showGiphy); setShowEmoji(false); }} className={`text-[10px] font-bold border-2 rounded px-1 h-6 ${showGiphy ? 'border-blue-500 text-blue-500' : 'border-gray-400'}`}>GIF</button>
                                <label className="cursor-pointer">
                                    <Paperclip size={20} />
                                    <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                                </label>
                            </div>
                            <form onSubmit={handleSend} className="flex-1 flex items-center gap-2">
                                <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={uploading ? "Uploading..." : "Type a message"} className="flex-1 bg-white rounded-full px-4 py-2 text-sm outline-none shadow-sm" />
                                <button type="submit" disabled={uploading}>
                                    {text.trim() ? <SendHorizontal size={24} className="text-blue-500" /> : <Mic size={24} className="text-gray-500" />}
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-4">
                        <MessageSquare size={60} className="opacity-10 mb-4" />
                        <h2 className="text-xl">Connect Chat</h2>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ChatWindow