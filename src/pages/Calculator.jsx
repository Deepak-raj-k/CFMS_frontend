import React, { useState, useEffect, useMemo } from 'react';
import PageContainer from '../components/layout/PageContainer';
import { User, Phone, Mic, Cpu, Copy, Check, Loader2 } from 'lucide-react';
import api from '../services/api';

const Calculator = () => {
    const [minutes, setMinutes] = useState(1000);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Data State
    const [llmOptions, setLlmOptions] = useState([]);
    const [voiceOptions, setVoiceOptions] = useState([]);
    const [telephonyBaseCost, setTelephonyBaseCost] = useState(0);

    // Selection State
    const [selectedLLMName, setSelectedLLMName] = useState('');
    const [selectedVoiceName, setSelectedVoiceName] = useState('');
    const [selectedTelephonyMode, setSelectedTelephonyMode] = useState('retell'); // 'custom' | 'retell'

    // UI State
    const [copied, setCopied] = useState(false);

    // --- Fetch Data ---
    useEffect(() => {
        const fetchPricing = async () => {
            try {
                setLoading(true);
                const data = await api.get('/model-price-store');
                
                if (Array.isArray(data)) {
                    // 1. Filter LLM Models (GPT, Claude, Gemini)
                    const llms = data.filter(item => {
                        const name = item.name.toLowerCase();
                        return (name.includes('gpt') || name.includes('claude') || name.includes('gemini'));
                    });
                    setLlmOptions(llms);

                    // 2. Filter Voice Engines (Elevenlabs, OpenAI)
                    const voices = data.filter(item => {
                        const name = item.name.toLowerCase();
                        return (name.includes('elevenlabs') || name.includes('openai'));
                    });
                    setVoiceOptions(voices);

                    // 3. Find Telephony Cost (Twilio)
                    const twilioEntry = data.find(item => item.name.toLowerCase().includes('twilio'));
                    setTelephonyBaseCost(twilioEntry ? parseFloat(twilioEntry.cost_per_min) : 0);

                    // 4. Set Defaults
                    if (llms.length > 0) setSelectedLLMName(llms[0].name);
                    if (voices.length > 0) setSelectedVoiceName(voices[0].name);
                }
            } catch (err) {
                console.error("Failed to fetch pricing data", err);
                setError("Failed to load pricing data");
            } finally {
                setLoading(false);
            }
        };

        fetchPricing();
    }, []);

    // --- Calculations ---
    const costs = useMemo(() => {
        // 1. LLM Cost: Base + $0.003 Markup
        const selectedLLM = llmOptions.find(opt => opt.name === selectedLLMName);
        const llmBase = selectedLLM ? parseFloat(selectedLLM.cost_per_min) : 0;
        const llmCost = llmBase + 0.003;

        // 2. Voice Cost: As is
        const selectedVoice = voiceOptions.find(opt => opt.name === selectedVoiceName);
        const voiceCost = selectedVoice ? parseFloat(selectedVoice.cost_per_min) : 0;

        // 3. Telephony Cost: 0 if custom, else standard
        const telephonyCost = selectedTelephonyMode === 'custom' ? 0.00 : telephonyBaseCost;

        // Totals
        const costPerMinute = llmCost + voiceCost + telephonyCost;
        const monthlyTotal = costPerMinute * minutes;

        return {
            llm: llmCost,
            voice: voiceCost,
            telephony: telephonyCost,
            perMinute: costPerMinute,
            total: monthlyTotal
        };
    }, [minutes, selectedLLMName, selectedVoiceName, selectedTelephonyMode, llmOptions, voiceOptions, telephonyBaseCost]);

    // --- Handlers ---
    const handleCopy = () => {
        const textToCopy = `Estimated Monthly Cost: $${costs.total.toFixed(2)}`;
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const OptionPill = ({ label, value, selected, onClick }) => (
        <button
            onClick={() => onClick(value)}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-all duration-200 border ${
                selected 
                    ? 'bg-white text-[#673DE6] border-white shadow-sm scale-105' 
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
            }`}
        >
            {label}
        </button>
    );

    if (loading) {
        return (
            <PageContainer>
                 <div className="flex flex-col items-center justify-center h-[60vh] text-gray-500">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#673DE6]" />
                    <p>Loading pricing models...</p>
                 </div>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <div className="max-w-5xl mx-auto">
                <div className="mb-10 text-center">
                    <span className="inline-block py-1 px-3 rounded-full bg-purple-50 text-[#673DE6] text-xs font-bold uppercase tracking-wider mb-4 border border-purple-100">
                        Pricing Calculator
                    </span>
                    <h1 className="text-4xl font-bold text-gray-900 mb-3">Estimate Your Cost</h1>
                    <p className="text-gray-500 max-w-2xl mx-auto">
                        Adjust your usage, LLM engine, and telephony to see real time pricing for your AI voice agent solution.
                    </p>
                </div>

                {/* Main Calculator Card - Hostinger Purple Gradient */}
                <div className="bg-gradient-to-br from-[#673DE6] to-[#5025d1] rounded-3xl p-8 md:p-12 shadow-2xl text-white relative overflow-hidden min-h-[500px]">
                    {/* Background decoration */}
                    <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-purple-900/20 rounded-full blur-3xl"></div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 relative z-10">
                        
                        {/* Left Column: Controls */}
                        <div className="lg:col-span-2 space-y-10">
                            
                            {/* Slider Section */}
                            <div>
                                <div className="flex justify-between items-end mb-4">
                                    <label className="text-sm font-medium text-white/90">
                                        How many minutes of calls do you have per month?
                                    </label>
                                    <span className="text-2xl font-bold">{minutes.toLocaleString()}</span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="100000"
                                    step="100"
                                    value={minutes}
                                    onChange={(e) => setMinutes(Number(e.target.value))}
                                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white hover:bg-white/30 transition-colors"
                                />
                                <div className="flex justify-between mt-2 text-xs text-white/50">
                                    <span>1</span>
                                    <span>100,000+</span>
                                </div>
                            </div>

                            {/* LLM Selection */}
                            <div>
                                <div className="flex items-center gap-2 mb-4 text-sm font-medium text-white/90">
                                    <Cpu className="w-4 h-4" />
                                    <span>LLM Agent</span>
                                </div>
                                {llmOptions.length === 0 ? (
                                    <div className="text-white/50 text-sm italic">No LLM options available</div>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {llmOptions.map(opt => (
                                            <OptionPill 
                                                key={opt.id} 
                                                label={opt.name} 
                                                value={opt.name} 
                                                selected={selectedLLMName === opt.name} 
                                                onClick={setSelectedLLMName} 
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Voice Selection */}
                            <div>
                                <div className="flex items-center gap-2 mb-4 text-sm font-medium text-white/90">
                                    <Mic className="w-4 h-4" />
                                    <span>Voice Engine</span>
                                </div>
                                {voiceOptions.length === 0 ? (
                                    <div className="text-white/50 text-sm italic">No Voice options available matching criteria</div>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {voiceOptions.map(opt => (
                                            <OptionPill 
                                                key={opt.id} 
                                                label={opt.name} 
                                                value={opt.name} 
                                                selected={selectedVoiceName === opt.name} 
                                                onClick={setSelectedVoiceName} 
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Telephony Selection */}
                            <div>
                                <div className="flex items-center gap-2 mb-4 text-sm font-medium text-white/90">
                                    <Phone className="w-4 h-4" />
                                    <span>Telephony</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <OptionPill 
                                        label="Retell Twilio/Telnyx" 
                                        value="retell" 
                                        selected={selectedTelephonyMode === 'retell'} 
                                        onClick={setSelectedTelephonyMode} 
                                    />
                                    <OptionPill 
                                        label="Custom Telephony" 
                                        value="custom" 
                                        selected={selectedTelephonyMode === 'custom'} 
                                        onClick={setSelectedTelephonyMode} 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Breakdown */}
                        <div className="lg:col-span-1">
                            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 h-full flex flex-col border border-white/10 shadow-lg">
                                <div className="flex justify-between items-center mb-6 pb-6 border-b border-white/10">
                                    <span className="text-sm font-medium text-white/90">Cost Per Minute</span>
                                    <span className="text-xl font-bold">${costs.perMinute.toFixed(3)}</span>
                                </div>

                                <div className="space-y-4 flex-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/70 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-blue-300"></div>
                                            LLM Cost
                                        </span>
                                        <span className="font-mono text-white/90">${costs.llm.toFixed(3)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/70 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-purple-300"></div>
                                            Voice Engine
                                        </span>
                                        <span className="font-mono text-white/90">${costs.voice.toFixed(3)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/70 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-300"></div>
                                            Telephony
                                        </span>
                                        <span className="font-mono text-white/90">${costs.telephony.toFixed(3)}</span>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-white/10">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm text-white/70 font-medium tracking-wide">ESTIMATED MONTHLY COST</span>
                                        <div className="flex items-baseline gap-1 mt-1">
                                            <span className="text-5xl font-bold tracking-tight">${costs.total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                    
                                    <button 
                                        onClick={handleCopy}
                                        className="mt-6 w-full flex items-center justify-center gap-2 bg-white text-[#673DE6] py-3 rounded-xl font-semibold hover:bg-white/90 transition-all active:scale-[0.98]"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="w-4 h-4" />
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-4 h-4" />
                                                Copy Estimate
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </PageContainer>
    );
};

export default Calculator;
