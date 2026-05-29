import React, { useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import {ArrowUpFromDot, Paperclip} from 'lucide-react';
import MessageBubble from "../../../components/Chat/MessageBubble.jsx";
import ImageModal from "../../../components/Modals/ImageModal.jsx";
import cn from "../../../utils/cn.util.js";
import useCustomToast from "../../../hooks/useCustomToast.jsx";

function Chat({ socket }) {

    const chatsRef = useRef(null);
    const inputRef = useRef(null);
    const pickerRef = useRef(null);
    const [inputMessage, setInputMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [_, setNewMessageCount] = useState(0);
    const { CustomToastModal, showToast } = useCustomToast();

    // Autocomplete states
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestionList, setSuggestionList] = useState(["@ai"]);
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);

    useEffect(() => {
        if (chatsRef && chatsRef.current && socket.data.messages) {
            const chatsContainer = chatsRef.current;
            chatsContainer.scroll({
                top: chatsContainer.scrollHeight,
                left: 0,
                behavior: "smooth"
            });
        }

        setNewMessageCount(prevState => {
            if (document.visibilityState === "hidden" && prevState + 1 > 0) {
                document.title = `Peers (${prevState + 1})`;
                return prevState + 1;
            } else {
                document.title = "Peers";
                return 0;
            }
        });
    }, [socket.data.messages])

    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                document.title = "Peers";
                setNewMessageCount(0);
            }
        }
        document.addEventListener("visibilitychange", handleVisibilityChange);
        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        }
    }, []);

    const sendTextMessage = async () => {
        if (inputRef === null || inputRef.current === null) return;
        if (inputMessage.trim().length > 0) {
            const currentMessage = inputMessage;
            socket.actions.sendMessage(currentMessage, true);
            setInputMessage("");
            setShowSuggestions(false);

            // Handle Gemini AI trigger
            const trimmedMsg = currentMessage.trim();
            if (trimmedMsg.toLowerCase().startsWith("@ai") || trimmedMsg.toLowerCase().includes("@ai")) {
                const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
                // Diagnostic Command
                if (trimmedMsg.toLowerCase().replace(/\s+/g, "") === "@aimodels") {
                    try {
                        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`);
                        const resData = await response.json();
                        if (response.ok) {
                            const modelNames = resData.models?.map(m => m.name.replace("models/", "")) || [];
                            socket.actions.sendAiMessage(`Authorized models for your API key: ${modelNames.join(", ")}`);
                        } else {
                            socket.actions.sendAiMessage(`Failed to list models. Status ${response.status}: ${resData.error?.message || "Unknown error"}`);
                        }
                    } catch (err) {
                        socket.actions.sendAiMessage(`Error listing models: ${err.message}`);
                    }
                    return;
                }

                let prompt = trimmedMsg;
                const aiIndex = trimmedMsg.toLowerCase().indexOf("@ai");
                if (aiIndex !== -1) {
                    prompt = (trimmedMsg.substring(0, aiIndex) + trimmedMsg.substring(aiIndex + 3)).trim();
                }
                if (!prompt) {
                    prompt = "Hello! Introduce yourself as Peers AI assistant.";
                }

                // Get available models, prefer stable flash models over previews
                let candidateModels = [];
                try {
                    const modelsRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`);
                    if (modelsRes.ok) {
                        const modelsData = await modelsRes.json();
                        const all = (modelsData.models || []).filter(m =>
                            m.supportedGenerationMethods?.includes("generateContent")
                        );
                        // Sort: stable flash first, then others, previews last
                        const stable = all.filter(m => !m.name.includes("preview") && !m.name.includes("exp") && m.name.includes("flash"));
                        const others = all.filter(m => !m.name.includes("preview") && !m.name.includes("exp") && !m.name.includes("flash"));
                        const previews = all.filter(m => m.name.includes("preview") || m.name.includes("exp"));
                        candidateModels = [...stable, ...others, ...previews].map(m => m.name.replace("models/", ""));
                    }
                } catch (e) {
                    console.warn("Could not fetch model list:", e.message);
                }

                if (candidateModels.length === 0) {
                    socket.actions.sendAiMessage("Error: No Gemini models found for this API key. Ensure the Generative Language API is enabled at console.cloud.google.com.");
                    return;
                }

                let lastError = "Unknown error";
                let success = false;
                for (const modelName of candidateModels) {
                    try {
                        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey}`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                contents: [{ parts: [{ text: prompt }] }]
                            })
                        });

                        if (response.ok) {
                            const resData = await response.json();
                            const aiResponse = resData.candidates?.[0]?.content?.parts?.[0]?.text || "I'm not sure how to answer that.";
                            socket.actions.sendAiMessage(aiResponse);
                            success = true;
                            break;
                        } else if (response.status === 503) {
                            // Model overloaded — try next one
                            console.warn(`Model ${modelName} is overloaded, trying next...`);
                            lastError = `503 overloaded`;
                            continue;
                        } else {
                            const errData = await response.json().catch(() => ({}));
                            lastError = errData.error?.message || response.statusText;
                            console.warn(`Model ${modelName} error: ${lastError}`);
                            continue;
                        }
                    } catch (error) {
                        lastError = error.message;
                        console.warn(`Model ${modelName} request failed: ${lastError}`);
                        continue;
                    }
                }

                if (!success) {
                    socket.actions.sendAiMessage(`AI is currently unavailable (all models busy or erroring). Please try again in a moment.`);
                }
            }
        }
    };

    const sendImageMessage = (e) => {
        const file = e.target.files[0];
        e.target.value = null;
        const maxSize = 3 * 1024 * 1024;

        if (file && file.size > maxSize) {
            showToast("File size exceeds 3 Mb");
            return;
        }
        const reader = new FileReader();
        reader.onload = function() {
            const arrayBuffer = reader.result;
            socket.actions.sendMessage(arrayBuffer, false);

        };
        file && reader.readAsArrayBuffer(file);
    };

    const autocompleteMention = (mention) => {
        if (!inputRef.current) return;
        const textarea = inputRef.current;
        const value = textarea.value;
        const selectionStart = textarea.selectionStart;
        const textBeforeCursor = value.slice(0, selectionStart);
        const textAfterCursor = value.slice(selectionStart);

        const lastAtIndex = textBeforeCursor.lastIndexOf("@");
        if (lastAtIndex !== -1) {
            const newValue = textBeforeCursor.slice(0, lastAtIndex) + mention + " " + textAfterCursor;
            setInputMessage(newValue);
            setShowSuggestions(false);

            const newCursorPos = lastAtIndex + mention.length + 1;
            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(newCursorPos, newCursorPos);
            }, 0);
        }
    };

    const handleTextareaChange = (e) => {
        const value = e.target.value;
        setInputMessage(value);

        const selectionStart = e.target.selectionStart;
        const textBeforeCursor = value.slice(0, selectionStart);

        const lastWordMatch = textBeforeCursor.match(/@(\w*)$/);
        if (lastWordMatch) {
            const query = lastWordMatch[1].toLowerCase();
            const filtered = ["@ai"].filter(item => item.toLowerCase().includes("@" + query));
            if (filtered.length > 0) {
                setShowSuggestions(true);
                setSuggestionList(filtered);
                setActiveSuggestionIndex(0);
                return;
            }
        }
        setShowSuggestions(false);
    };

    return (
        <div className="relative h-full w-full">

            <CustomToastModal/>

            {
                selectedImage &&
                <ImageModal show={selectedImage && true} image={selectedImage} onCancel={() => setSelectedImage(null)}/>
            }
            <div
                className="relative z-40 flex flex-col h-full w-full md:max-w-[70%] lg:max-w-[50%] min-w-80 md:px-0 px-5 pt-16 mx-auto">
                <div ref={chatsRef}
                     className="flex flex-col flex-1 h-full w-full overflow-y-scroll">
                    {
                        socket.data?.messages?.map(message => {
                            return <MessageBubble key={message.id}
                                                  user={socket.data.user}
                                                  messageModel={message}
                                                  onImageClick={(e) => setSelectedImage(e.target.src)}
                                                  onTextClick={(text) => {
                                                      navigator.clipboard.writeText(text).then(() => {
                                                          showToast("Copied to clipboard", "success");
                                                      });
                                                  }}
                            />
                        })
                    }
                </div>
                <div
                    className="relative flex items-center gap-3 w-full mb-4 mt-2 p-2 text-sm rounded-xl border border-colorSurfaceLight bg-colorSurfaceVariant focus-within:border-[#00FF66]/50 focus-within:shadow-[0_0_15px_rgba(0,255,102,0.15)] transition-all duration-200">

                    {showSuggestions && (
                        <div className="absolute bottom-[calc(100%+8px)] left-2 z-[50] w-48 rounded-xl border border-[#00FF66]/30 bg-colorSurface p-1.5 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-150">
                            <div className="px-2.5 py-1 text-xs text-textSecondary select-none font-mono tracking-wider">
                                Suggestions
                            </div>
                            {suggestionList.map((item, idx) => (
                                <div
                                    key={item}
                                    onClick={() => autocompleteMention(item)}
                                    className={cn(
                                        "flex items-center gap-2 px-2.5 py-2 rounded-lg cursor-pointer transition-colors duration-150 text-sm font-medium font-mono",
                                        idx === activeSuggestionIndex 
                                            ? "bg-[#00FF66]/10 text-[#00FF66]" 
                                            : "text-textPrimary hover:bg-colorSurfaceLight/50"
                                    )}
                                >
                                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#00FF66]/10 text-[#00FF66] text-xs">
                                        🤖
                                    </div>
                                    <span className={idx === activeSuggestionIndex ? "text-[#00FF66]" : "text-textPrimary"}>{item}</span>
                                    <span className="ms-auto text-[9px] text-textSecondary bg-colorSurfaceLight px-1.5 py-0.5 rounded uppercase">tab</span>
                                </div>
                            ))}
                        </div>
                    )}

                    <input ref={pickerRef} hidden={true} type="file"
                           accept={"image/png, image/jpg, image/jpeg, image/gif"} onChange={sendImageMessage}/>

                    <div
                        className={cn("bg-transparent p-2 rounded-full flex items-center justify-center self-end cursor-pointer")}
                        onClick={() => pickerRef.current.click()}
                        onMouseDown={(e) => e.preventDefault()}>
                        <Paperclip size="18" className="text-textSecondary hover:text-[#00FF66] transition-colors" />
                    </div>

                    <textarea
                        ref={inputRef}
                        rows={1}
                        className="text-base sm:text-sm field-sizing-content w-full bg-transparent outline-none whitespace-pre-wrap resize-none overflow-auto max-h-[130px] text-textPrimary"
                        placeholder="Write your message"
                        value={inputMessage}
                        onChange={handleTextareaChange}
                        onKeyDown={(e) => {
                            if (showSuggestions) {
                                if (e.key === "Tab" || e.key === "Enter") {
                                    e.preventDefault();
                                    autocompleteMention(suggestionList[activeSuggestionIndex]);
                                    return;
                                }
                                if (e.key === "ArrowDown") {
                                    e.preventDefault();
                                    setActiveSuggestionIndex(prev => (prev + 1) % suggestionList.length);
                                    return;
                                }
                                if (e.key === "ArrowUp") {
                                    e.preventDefault();
                                    setActiveSuggestionIndex(prev => (prev - 1 + suggestionList.length) % suggestionList.length);
                                    return;
                                }
                                if (e.key === "Escape") {
                                    e.preventDefault();
                                    setShowSuggestions(false);
                                    return;
                                }
                            }

                            if (e.key.toLowerCase() === "enter" && !e.shiftKey) {
                                e.preventDefault();
                                sendTextMessage();
                            }
                        }}
                    />
                    <div
                        className={cn("bg-colorSurfaceLight p-2 rounded-full flex items-center justify-center self-end", inputMessage?.length > 0 ? "cursor-pointer text-primaryText bg-gradient-to-br from-colorPrimary to-colorPrimaryDark transition-all duration-100 shadow-[0_0_10px_rgba(0,255,102,0.2)]" : "text-textSecondary cursor-default")}
                        onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            sendTextMessage();
                        }}
                        onMouseDown={(e) => e.preventDefault()}>
                        <ArrowUpFromDot size="17" className={cn("rotate-45 transition-colors duration-100", inputMessage?.length > 0 ? "text-black" : "text-textSecondary")}/>
                    </div>
                </div>
            </div>
        </div>
    )
}

Chat.propTypes = {
    socket: PropTypes.object.isRequired
};
export default Chat;