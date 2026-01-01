import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, Play, FileText, CheckCircle, AlertCircle, Volume2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient';

const SpeechTest = () => {
    // State
    const [jobPosition, setJobPosition] = useState('');
    const [isStarted, setIsStarted] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false); // Track if AI is speaking
    const [transcript, setTranscript] = useState('');
    const [conversation, setConversation] = useState([]); // { role: 'ai' | 'user', text: string } - kept for backend
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState(null);
    const [error, setError] = useState('');
    const [questionCount, setQuestionCount] = useState(0);

    // Refs
    const recognitionRef = useRef(null);

    // Text-to-Speech function with speaking state tracking
    const speak = (text) => {
        if ('speechSynthesis' in window) {
            // Cancel any ongoing speech before starting new one
            window.speechSynthesis.cancel();

            const speech = new SpeechSynthesisUtterance(text);
            speech.lang = "en-US";
            speech.rate = 1;
            speech.pitch = 1;

            setIsSpeaking(true);

            speech.onend = () => {
                setIsSpeaking(false);
            };

            speech.onerror = () => {
                setIsSpeaking(false);
            };

            window.speechSynthesis.speak(speech);
        } else {
            console.warn('Text-to-speech not supported in this browser');
        }
    };

    useEffect(() => {
        // Initialize Web Speech API
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                // Append final to existing input, show interim
                if (finalTranscript) {
                    setTranscript(prev => prev ? prev + ' ' + finalTranscript : finalTranscript);
                }
            };

            recognitionRef.current.onerror = (event) => {
                console.warn("Speech Recognition Error:", event.error);

                // Specific handling for no-speech or network errors
                if (event.error === 'no-speech') {
                    // This is common if the user pauses. We shouldn't error out loudly.
                    // Just stop listening and let user toggle back on.
                    setIsListening(false);
                } else if (event.error === 'not-allowed') {
                    setError("Microphone access denied. Please check your browser permissions.");
                    setIsListening(false);
                } else {
                    // For other errors, just log and stop
                    setIsListening(false);
                }
            };

            recognitionRef.current.onend = () => {
                // When speech ends naturally (e.g. silence), strictly sync state
                setIsListening(false);
            };
        } else {
            setError("Browser does not support Speech Recognition. Please use Google Chrome.");
        }
    }, []);

    // Cleanup: Stop speech when component unmounts
    useEffect(() => {
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            setError('');
            try {
                recognitionRef.current?.start();
                setIsListening(true);
            } catch (err) {
                // Recognition is likely already started, just set state true
                console.warn("Speech start error (likely already started):", err);
                setIsListening(true);
            }
        }
    };

    const handleStartInterview = async () => {
        if (!jobPosition.trim()) return setError("Please enter a job position.");
        setLoading(true);
        setError('');
        try {
            const { data } = await axiosClient.post('/interview/speech/start', { jobPosition });
            setConversation([{ role: 'ai', text: data.question }]);
            setIsStarted(true);
            setQuestionCount(1);
            // Speak the first question
            speak(data.question);
        } catch (err) {
            console.error(err);
            setError("Failed to start interview.");
        } finally {
            setLoading(false);
        }
    };

    const handleSendAnswer = async () => {
        if (!transcript.trim()) return;

        // Stop listening if active
        if (isListening) toggleListening();

        const currentAnswer = transcript;
        setTranscript('');

        // Optimistic update
        const newHistory = [...conversation, { role: 'user', text: currentAnswer }];
        setConversation(newHistory);
        setLoading(true);

        try {
            const { data } = await axiosClient.post('/interview/speech/answer', {
                jobPosition,
                history: newHistory,
                currentAnswer
            });

            // Add AI Feedback and Next Question
            // We can display feedback separately or as part of flow. 
            // Let's add feedback as a 'system' note or structured message, then the question as AI.
            // For simplicity in this chat view:
            setConversation(prev => [
                ...prev,
                { role: 'feedback', text: data.feedback },
                { role: 'ai', text: data.nextQuestion }
            ]);

            setQuestionCount(prev => prev + 1);

            // Speak the next question
            speak(data.nextQuestion);

        } catch (err) {
            console.error(err);
            setError("Failed to process answer.");
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateReport = async () => {
        // Stop any ongoing speech
        window.speechSynthesis.cancel();
        setLoading(true);
        try {
            const { data } = await axiosClient.post('/interview/speech/report', {
                jobPosition,
                history: conversation
            });
            setReport(data);
        } catch (err) {
            console.error(err);
            setError("Failed to generate report.");
        } finally {
            setLoading(false);
        }
    };

    // --- Render Helpers ---

    if (report) {
        return (
            <div className="w-full h-full p-6 overflow-y-auto animate-fade-in bg-gray-50">
                <div className="max-w-4xl mx-auto space-y-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center">Interview Performance Report</h2>

                    <div className="bg-white p-6 rounded-xl shadow-lg flex justify-center items-center gap-8">
                        <div className="w-32 h-32 rounded-full border-8 border-indigo-100 flex items-center justify-center relative">
                            <span className="text-4xl font-bold text-indigo-600">{report.score}%</span>
                        </div>
                        <div className="space-y-2">
                            <p className="text-gray-500 font-medium">Overall Score</p>
                            <h3 className="text-xl font-bold text-gray-800">{report.score >= 70 ? "Ready to Hire!" : "Needs Improvement"}</h3>
                            {report.confidenceLevel && (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-gray-600">Confidence:</span>
                                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${report.confidenceLevel === 'High' ? 'bg-green-100 text-green-700' :
                                            report.confidenceLevel === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                        }`}>
                                        {report.confidenceLevel}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-lg flex items-center gap-2 text-blue-600"><CheckCircle size={20} /> Grammar & Speech</h4>
                                <span className="text-2xl font-bold text-blue-600">{report.grammarScore || 'N/A'}%</span>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{report.grammarFeedback}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-lg flex items-center gap-2 text-purple-600"><FileText size={20} /> Technical Accuracy</h4>
                                <span className="text-2xl font-bold text-purple-600">{report.technicalScore || 'N/A'}%</span>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{report.technicalFeedback}</p>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-md md:col-span-2">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="font-bold text-lg flex items-center gap-2 text-green-600"><AlertCircle size={20} /> Communication Style</h4>
                                <span className="text-2xl font-bold text-green-600">{report.communicationScore || 'N/A'}%</span>
                            </div>
                            <p className="text-gray-700 leading-relaxed">{report.communicationFeedback}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-md border-t-4 border-yellow-400">
                        <h4 className="font-bold text-lg mb-4">Improvement Tips</h4>
                        <ul className="space-y-2">
                            {report.improvementTips.map((tip, i) => (
                                <li key={i} className="flex gap-2 items-start text-gray-700">
                                    <span className="text-yellow-500 font-bold">•</span>
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex justify-center pt-8">
                        <button onClick={() => window.location.reload()} className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-lg">Start New Interview</button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col ">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 p-4 shadow-sm flex justify-between items-center shrink-0">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><Mic className="text-red-500" /> Speech Mock Interview</h2>
                    <p className="text-sm text-gray-500">Practice verbal answers with real-time AI feedback</p>
                </div>
                {isStarted && (
                    <button onClick={handleGenerateReport} disabled={loading || conversation.length < 4} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition text-sm font-medium">
                        End & Generate Report
                    </button>
                )}
            </div>

            {/* Error Banner */}
            {error && (
                <div className="bg-red-100 text-red-700 p-3 text-center text-sm font-medium">
                    {error}
                </div>
            )}

            {/* Start Screen */}
            {!isStarted && !report ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 animate-fade-in">
                    <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center space-y-6">
                        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto">
                            <Mic size={40} className="text-indigo-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800">Ready to speak?</h3>
                        <p className="text-gray-600">Enter the job role you want to practice for. The AI will interview you via voice.</p>
                        <input
                            type="text"
                            className="w-full p-4 border rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-center text-lg shadow-sm"
                            placeholder="e.g. Frontend Developer, Project Manager"
                            value={jobPosition}
                            onChange={(e) => setJobPosition(e.target.value)}
                        />
                        <button
                            onClick={handleStartInterview}
                            disabled={loading || !jobPosition}
                            className="w-full py-4 bg-[#22424e] text-white rounded-xl font-bold text-lg hover:bg-[#4e2e22] transition-transform active:scale-95 disabled:opacity-50 disabled:scale-100 shadow-lg"
                        >
                            {loading ? 'Generating Interview...' : 'Start Interview'}
                        </button>
                        <p className="text-xs text-gray-400 mt-4">*Requires Microphone Access</p>
                    </div>
                </div>
            ) : (
                /* Voice-Only Interview Area */
                <div className="flex-1 flex flex-col overflow-hidden max-w-4xl mx-auto w-full my-4">
                    {/* Voice Visualization Center Stage */}
                    <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-8">

                        {/* Status Indicator */}
                        <div className="text-center space-y-2">
                            <p className="text-sm text-gray-500 font-medium">Question {questionCount}</p>
                            <h3 className="text-2xl font-bold text-gray-800">
                                {isSpeaking ? 'AI is speaking...' : isListening ? 'Listening to you...' : loading ? 'Processing...' : 'Ready to answer'}
                            </h3>
                        </div>

                        {/* Visualization Area */}
                        <div className="relative w-full max-w-md h-64 flex items-center justify-center">

                            {/* AI Speaking Animation - Sound Waves */}
                            {isSpeaking && (
                                <div className="flex items-center justify-center gap-2">
                                    {[...Array(7)].map((_, i) => (
                                        <div
                                            key={i}
                                            className="w-3 bg-gradient-to-t from-indigo-500 to-purple-500 rounded-full animate-pulse"
                                            style={{
                                                height: `${Math.random() * 80 + 40}px`,
                                                animationDelay: `${i * 0.1}s`,
                                                animationDuration: '0.6s'
                                            }}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* User Listening Animation - Pulsing Mic */}
                            {isListening && !isSpeaking && (
                                <div className="relative">
                                    <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
                                    <div className="relative w-32 h-32 bg-red-500 rounded-full flex items-center justify-center shadow-2xl">
                                        <Mic size={64} className="text-white" />
                                    </div>
                                </div>
                            )}

                            {/* Idle State - Static Mic */}
                            {!isSpeaking && !isListening && !loading && (
                                <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center shadow-lg">
                                    <Mic size={64} className="text-gray-500" />
                                </div>
                            )}

                            {/* Loading State */}
                            {loading && !isSpeaking && (
                                <div className="w-32 h-32 bg-indigo-100 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                                    <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            )}
                        </div>

                        {/* Controls */}
                        <div className="flex flex-col items-center gap-4 w-full max-w-md">

                            {/* Microphone Toggle Button */}
                            <button
                                onClick={toggleListening}
                                disabled={isSpeaking || loading}
                                className={`w-20 h-20 rounded-full transition-all shadow-xl ${isListening
                                    ? 'bg-red-500 text-white scale-110'
                                    : 'bg-white text-gray-700 border-4 border-gray-300 hover:border-indigo-500'
                                    } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center`}
                                title={isListening ? "Stop Recording" : "Start Recording"}
                            >
                                {isListening ? <MicOff size={32} /> : <Mic size={32} />}
                            </button>

                            <p className="text-sm text-gray-600 text-center">
                                {isSpeaking ? 'Listen to the question' : isListening ? 'Speak your answer' : 'Click the microphone to answer'}
                            </p>

                            {/* Submit Answer Button - Only show when transcript exists */}
                            {transcript.trim() && !isListening && (
                                <button
                                    onClick={handleSendAnswer}
                                    disabled={loading || isSpeaking}
                                    className="px-8 py-3 bg-indigo-600 text-white rounded-full font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 disabled:opacity-50 transition shadow-lg"
                                >
                                    <Send size={20} /> Submit Answer
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SpeechTest;
