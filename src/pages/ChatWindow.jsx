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
import { confi } from '../confi/confi';

import { 
  Circle, MessageSquare, Smile, Paperclip, SendHorizontal, 
  Mic, Search, X, FileText, Download, ExternalLink, ChevronLeft, LogOut,
  Image as ImageIcon, MoreVertical, CheckCheck
} from 'lucide-react';

const gf = new GiphyFetch(confi.GiphyFetch_id); 

const ChatWindow = () => {
    const [users, setUsers] = useState([])
    const [selectedUser, setSelectedUser] = useState(null)
    const [messages, setMessages] = useState([])
    const [text, setText] = useState("")
    const [searchQuery, setSearchQuery] = useState("") 
    const [currentUser, setCurrentUser] = useState(null)
    const [showEmoji, setShowEmoji] = useState(false);
    const [showGiphy, setShowGiphy] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [mobileChatView, setMobileChatView] = useState(false);
    const dispatch = useDispatch()
    const scrollRef = useRef(null)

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
        <div className="flex h-screen bg-[#0f172a] overflow-hidden font-sans antialiased text-slate-200">
            {/* Sidebar */}
            <div className={`w-full md:w-80 lg:w-96 border-r border-slate-800 bg-[#1e293b]/50 backdrop-blur-xl flex flex-col ${mobileChatView ? 'hidden md:flex' : 'flex'}`}>
                {/* User Profile Header */}
                <div className="p-5 bg-[#1e293b] flex items-center justify-between border-b border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-400 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20">
                            {currentUser?.name?.[0].toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-100">Chats</span>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={handleLogout} className="p-2 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition-colors">
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="p-4">
                    <div className="relative group">
                        <Search size={18} className="absolute left-3 top-2.5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                        <input 
                            type="text" 
                            placeholder="Search contacts..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-700/50 py-2 pl-10 pr-10 rounded-xl text-sm outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all text-slate-200" 
                        />
                        {searchQuery && (
                            <X 
                                size={16} 
                                className="absolute right-3 top-2.5 text-slate-500 cursor-pointer hover:text-white" 
                                onClick={() => setSearchQuery("")}
                            />
                        )}
                    </div>
                </div>

                {/* User List */}
                <div className="flex-1 overflow-y-auto px-2 space-y-1">
                    {filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                            <div 
                                key={user.$id} 
                                onClick={() => { setSelectedUser(user); setMobileChatView(true); }} 
                                className={`p-3 flex items-center gap-3 cursor-pointer rounded-xl transition-all ${selectedUser?.userId === user.userId ? 'bg-blue-600/10 border border-blue-500/20' : 'hover:bg-slate-800/40 border border-transparent'}`}
                            >
                                <div className="relative shrink-0">
                                    <div className="w-12 h-12 bg-slate-700 rounded-xl flex items-center justify-center text-white font-bold text-lg border border-slate-600">
                                        {user.name[0].toUpperCase()}
                                    </div>
                                    <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-[#1e293b] rounded-full"></div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-baseline">
                                        <h3 className="font-semibold text-sm text-slate-200 truncate">{user.name}</h3>
                                        <span className="text-[10px] text-slate-500">Online</span>
                                    </div>
                                    <p className="text-xs text-slate-500 truncate mt-0.5">Start a conversation...</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-10 text-center text-slate-500 text-sm">
                            No contacts found
                        </div>
                    )}
                </div>
            </div>

            {/* Conversation Area */}
            <div className={`flex-1 flex flex-col bg-[#0f172a] relative ${!mobileChatView ? 'hidden md:flex' : 'flex'}`}>
                {selectedUser ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 bg-[#1e293b]/80 backdrop-blur-md flex items-center justify-between border-b border-slate-800 z-10">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setMobileChatView(false)} className="md:hidden p-2 hover:bg-slate-700 rounded-lg text-slate-400"><ChevronLeft size={20} /></button>
                                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-600/20">{selectedUser.name[0].toUpperCase()}</div>
                                <div>
                                    <h2 className="font-bold text-sm text-slate-100 leading-tight">{selectedUser.name}</h2>
                                    <span className="text-[10px] text-green-400 font-medium">Active now</span>
                                </div>
                            </div>
                            <MoreVertical size={20} className="text-slate-500 cursor-pointer hover:text-slate-200" />
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 p-6 overflow-y-auto flex flex-col space-y-4 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
                            {messages.map((msg) => {
                                const isSentByMe = msg.senderId === currentUser.$id;
                                const isGif = msg.content?.includes("giphy.com");
                                const isFileMsg = msg.content?.startsWith("[FILE]");
                                
                                return (
                                    <div key={msg.$id} className={`flex w-full ${isSentByMe ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`relative max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl shadow-xl transition-all ${
                                            isSentByMe 
                                            ? 'bg-blue-600 text-white rounded-tr-none' 
                                            : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/50'
                                        }`}>
                                            {isGif ? (
                                                <img src={msg.content} alt="gif" className="rounded-lg max-w-full border border-white/10" />
                                            ) : isFileMsg ? (
                                                <div className="flex flex-col gap-2 min-w-[180px]">
                                                    <div className="flex items-center gap-3 bg-black/20 p-3 rounded-xl border border-white/5">
                                                        <FileText size={24} className="text-blue-400" />
                                                        <span className="text-xs font-medium truncate">Document Attached</span>
                                                    </div>
                                                    <button 
                                                        onClick={() => window.open(msg.content.split("|")[1], '_blank')} 
                                                        className="text-xs font-bold py-1 text-blue-300 hover:text-white transition-colors text-left pl-1"
                                                    >
                                                        Download File
                                                    </button>
                                                </div>
                                            ) : (
                                                <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                                            )}
                                            <div className={`flex items-center justify-end gap-1 mt-1.5 text-[10px] ${isSentByMe ? 'text-blue-200' : 'text-slate-500'}`}>
                                                {formatTime(msg.$createdAt)}
                                                {isSentByMe && <CheckCheck size={14} className="ml-1" />}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={scrollRef} />
                        </div>

                        {/* Giphy / Emoji Overlays */}
                        {showGiphy && (
                            <div className="absolute bottom-24 left-4 right-4 md:right-auto z-50 bg-slate-800 p-3 rounded-2xl shadow-2xl border border-slate-700 w-auto md:w-80 h-[450px] overflow-hidden flex flex-col">
                                <div className="flex justify-between items-center mb-3">
                                    <span className="text-sm font-bold text-slate-200 px-1">Trending GIFs</span>
                                    <X size={18} className="text-slate-400 cursor-pointer hover:text-white" onClick={() => setShowGiphy(false)} />
                                </div>
                                <div className="flex-1 overflow-y-auto custom-scrollbar">
                                    <Grid 
                                        width={window.innerWidth < 768 ? window.innerWidth - 60 : 290} 
                                        columns={2} 
                                        fetchGifs={(offset) => gf.trending({ offset, limit: 10 })} 
                                        onGifClick={onGifClick} 
                                    />
                                </div>
                            </div>
                        )}

                        {showEmoji && (
                            <div className="absolute bottom-24 left-4 z-50 shadow-2xl scale-90 origin-bottom-left md:scale-100">
                                <EmojiPicker theme="dark" onEmojiClick={(d) => setText(p => p + d.emoji)} />
                            </div>
                        )}

                        {/* Input Area */}
                        <div className="p-4 bg-[#1e293b]/50 backdrop-blur-xl border-t border-slate-800">
                            <div className="max-w-5xl mx-auto flex items-center gap-3 bg-slate-900/80 p-2 rounded-2xl border border-slate-700/50 shadow-inner">
                                <div className="flex gap-1 border-r border-slate-700 px-1">
                                    <button 
                                        type="button"
                                        onClick={() => { setShowEmoji(!showEmoji); setShowGiphy(false); }} 
                                        className={`p-2 rounded-lg transition-colors ${showEmoji ? 'text-yellow-400 bg-yellow-400/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
                                    >
                                        <Smile size={22} />
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => { setShowGiphy(!showGiphy); setShowEmoji(false); }} 
                                        className={`px-2 py-1 mx-1 text-[10px] font-black border-2 rounded-lg transition-all ${showGiphy ? 'border-blue-500 text-blue-500 bg-blue-500/10' : 'border-slate-600 text-slate-500 hover:border-slate-400 hover:text-slate-300'}`}
                                    >
                                        GIF
                                    </button>
                                    <label className="p-2 text-slate-400 hover:text-blue-400 cursor-pointer hover:bg-slate-800 rounded-lg transition-colors">
                                        <Paperclip size={22} />
                                        <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                                    </label>
                                </div>

                                <form onSubmit={handleSend} className="flex-1 flex items-center gap-3 pr-1">
                                    <input 
                                        type="text" 
                                        value={text} 
                                        onChange={(e) => setText(e.target.value)} 
                                        placeholder={uploading ? "Uploading file..." : "Type a message..."} 
                                        className="flex-1 bg-transparent py-2 px-1 text-sm outline-none text-slate-100 placeholder:text-slate-600" 
                                    />
                                    <button 
                                        type="submit" 
                                        disabled={uploading || (!text.trim() && !uploading)}
                                        className={`p-2.5 rounded-xl transition-all ${text.trim() ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:scale-105' : 'text-slate-600'}`}
                                    >
                                        {text.trim() ? <SendHorizontal size={20} /> : <Mic size={20} />}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center">
                        <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center mb-6">
                            <MessageSquare size={40} className="text-blue-500 opacity-40" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-200">Welcome to Connect</h2>
                        <p className="max-w-xs mt-2 text-sm text-slate-500">Pick a contact from the left to start a high-performance conversation.</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ChatWindow;