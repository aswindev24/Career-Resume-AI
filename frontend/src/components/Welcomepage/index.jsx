import React, { useState, useEffect, useRef } from "react";
import { Play, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VoiceAnimation = () => {
    return (
        <div className="flex items-end gap-1 h-4 px-2">
            {[1, 2, 3, 4, 5].map((i) => (
                <motion.div
                    key={i}
                    className="w-1 bg-[#4fd1c5] rounded-full"
                    animate={{
                        height: [4, 16, 8, 14, 4],
                    }}
                    transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.1,
                        ease: "easeInOut"
                    }}
                />
            ))}
        </div>
    );
};

export default function Welcomepage() {
    const [isPlaying, setIsPlaying] = useState(false);
    const utteranceRef = useRef(null);

    const descriptionText = `We've built a chatbot that interacts in a natural, conversational way.
    Its dialogue format makes it possible to answer follow-up questions, clarify doubts, and provide helpful information with ease.
    This chatbot is designed to assist, guide, and engage users while continuously improving from interactions. We're excited to share it with you and learn from your feedback to make it even better.
    Start chatting now and see what it can do!`;

    useEffect(() => {
        // Cleanup speech on unmount
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    const handleTogglePlay = () => {
        if (!window.speechSynthesis) {
            alert("Sorry, your browser does not support text to speech!");
            return;
        }

        if (isPlaying) {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
        } else {
            const utterance = new SpeechSynthesisUtterance(descriptionText);
            utterance.onend = () => setIsPlaying(false);
            utterance.onerror = () => setIsPlaying(false);

            // Optional: customize voice
            const voices = window.speechSynthesis.getVoices();
            const preferredVoice = voices.find(v => v.lang.includes('en-US')) || voices[0];
            if (preferredVoice) utterance.voice = preferredVoice;

            utteranceRef.current = utterance;
            window.speechSynthesis.speak(utterance);
            setIsPlaying(true);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center max-w-5xl mx-auto">
            {/* Header Section */}
            <h1 className="text-7xl font-bold text-[#4fd1c5] mb-4 tracking-tight drop-shadow-[0_0_15px_rgba(79,209,197,0.3)]">
                Hi I am Lumora
            </h1>
            <p className="text-xl text-[#81e6d9]/80 mb-12">
                Let me help you
            </p>

            {/* Divider */}
            <div className="w-full border-t border-[#4fd1c5]/20 mb-8"></div>

            {/* Listen Section */}
            <div className="w-full flex items-center gap-4 text-[#4fd1c5] mb-10 px-4">
                <div
                    className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors group"
                    onClick={handleTogglePlay}
                >
                    <div className="bg-[#4fd1c5]/10 p-2 rounded-full group-hover:bg-[#4fd1c5]/20 transition-colors">
                        {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                    </div>
                    <span className="font-medium">{isPlaying ? 'Pause' : 'Listen to article'}</span>
                </div>

                <div className="h-4 w-px bg-[#4fd1c5]/30"></div>

                <div className="flex items-center gap-3">
                    <span className="text-[#81e6d9]/60 font-mono">00:00</span>
                    <AnimatePresence>
                        {isPlaying && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                            >
                                <VoiceAnimation />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Description Section */}
            <div className="w-full text-left px-4 space-y-6">
                <p className="text-xl text-[#e6fffa]/90 leading-relaxed font-light italic">
                    "{descriptionText}"
                </p>
            </div>
        </div>
    );
}
