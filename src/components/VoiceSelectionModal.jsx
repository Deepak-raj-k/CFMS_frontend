import React, { useState, useEffect, useMemo } from 'react';
import { Search, X, Play, Pause, Check, Filter } from 'lucide-react';
import { retellApi } from '../services/retell.api';
import { Button } from './ui/Button';

const VoiceSelectionModal = ({ isOpen, onClose, onSelect, selectedVoiceId }) => {
    const [voices, setVoices] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [playingVoiceId, setPlayingVoiceId] = useState(null);
    const [audioInstance, setAudioInstance] = useState(null);
    
    // Filters
    const [filters, setFilters] = useState({
        provider: 'all',
        gender: 'all',
        accent: 'all'
    });

    useEffect(() => {
        if (isOpen && voices.length === 0) {
            loadVoices();
        }
        
        // Cleanup audio on unmount or close
        return () => {
            if (audioInstance) {
                audioInstance.pause();
                audioInstance.currentTime = 0;
            }
        };
    }, [isOpen]);

    const loadVoices = async () => {
        setLoading(true);
        try {
            const data = await retellApi.getVoices();
            setVoices(data);
        } catch (error) {
            console.error("Failed to load voices", error);
        } finally {
            setLoading(false);
        }
    };

    const handlePlayPreview = (e, voice) => {
        e.stopPropagation();
        
        if (playingVoiceId === voice.voice_id) {
            audioInstance.pause();
            setPlayingVoiceId(null);
        } else {
            if (audioInstance) {
                audioInstance.pause();
            }
            const newAudio = new Audio(voice.preview_audio_url);
            newAudio.onended = () => setPlayingVoiceId(null);
            newAudio.play();
            setAudioInstance(newAudio);
            setPlayingVoiceId(voice.voice_id);
        }
    };

    const filteredVoices = useMemo(() => {
        return voices.filter(voice => {
            const matchesSearch = (voice.voice_name || '').toLowerCase().includes(searchQuery.toLowerCase());
            const matchesProvider = filters.provider === 'all' || voice.provider === filters.provider;
            const matchesGender = filters.gender === 'all' || (voice.gender || '').toLowerCase() === filters.gender.toLowerCase();
            const matchesAccent = filters.accent === 'all' || (voice.accent || '').toLowerCase() === filters.accent.toLowerCase();
            
            return matchesSearch && matchesProvider && matchesGender && matchesAccent;
        });
    }, [voices, searchQuery, filters]);

    // Extract unique options for filters
    const providers = [...new Set(voices.map(v => v.provider).filter(Boolean))];
    const accents = [...new Set(voices.map(v => v.accent).filter(Boolean))];

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">Select Voice</h2>
                        <p className="text-sm text-gray-500">Choose a voice for your agent</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                {/* Filters & Search */}
                <div className="px-6 py-4 bg-gray-50/50 border-b border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search voices..."
                            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#673DE6]/20 focus:border-[#673DE6] bg-white"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    
                    <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
                         {/* Provider Filter */}
                        <select 
                            className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-[#673DE6] cursor-pointer"
                            value={filters.provider}
                            onChange={(e) => setFilters(prev => ({ ...prev, provider: e.target.value }))}
                        >
                            <option value="all">All Providers</option>
                            {providers.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                        </select>

                        {/* Gender Filter */}
                        <select 
                             className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-[#673DE6] cursor-pointer"
                             value={filters.gender}
                             onChange={(e) => setFilters(prev => ({ ...prev, gender: e.target.value }))}
                        >
                            <option value="all">All Genders</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                        </select>

                        {/* Accent Filter */}
                        <select 
                             className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:border-[#673DE6] cursor-pointer"
                             value={filters.accent}
                             onChange={(e) => setFilters(prev => ({ ...prev, accent: e.target.value }))}
                        >
                            <option value="all">All Accents</option>
                            {accents.map(a => <option key={a} value={a}>{a}</option>)}
                        </select>
                    </div>
                </div>

                {/* Voice Grid */}
                <div className="flex-1 overflow-y-auto p-6 bg-gray-50/30">
                    {loading ? (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Array.from({ length: 9 }).map((_, i) => (
                                <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredVoices.map((voice) => {
                                const isSelected = selectedVoiceId === voice.voice_id;
                                const isPlaying = playingVoiceId === voice.voice_id;

                                return (
                                    <div 
                                        key={voice.voice_id}
                                        onClick={() => onSelect(voice)}
                                        className={`
                                            group relative bg-white rounded-xl border p-4 cursor-pointer transition-all duration-200
                                            hover:shadow-md hover:border-[#673DE6]/30
                                            ${isSelected ? 'border-[#673DE6] ring-1 ring-[#673DE6] bg-[#673DE6]/5' : 'border-gray-200'}
                                        `}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                <div className="relative">
                                                     <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100 border border-gray-100 relative z-10">
                                                        <img src={voice.avatar_url || 'https://retell-utils-public.s3.us-west-2.amazonaws.com/customvoice-icon.png'} alt={voice.voice_name} className="w-full h-full object-cover" />
                                                    </div>
                                                    <button 
                                                        onClick={(e) => handlePlayPreview(e, voice)}
                                                        className="absolute -bottom-1 -right-1 z-20 w-6 h-6 bg-white rounded-full shadow-md border border-gray-100 flex items-center justify-center text-[#673DE6] hover:scale-110 transition-transform"
                                                    >
                                                        {isPlaying ? <Pause className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current ml-0.5" />}
                                                    </button>
                                                </div>
                                                
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="font-semibold text-gray-900">{voice.voice_name}</h3>
                                                        {isSelected && <Check className="w-4 h-4 text-[#673DE6]" />}
                                                    </div>
                                                    <div className="text-xs text-gray-500 capitalize">{voice.provider}</div>
                                                </div>
                                            </div>
                                            
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-600">
                                                {voice.gender}
                                            </span>
                                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-600">
                                                {voice.accent}
                                            </span>
                                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-gray-100 text-xs font-medium text-gray-600">
                                                {voice.age}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-100 bg-white flex justify-end">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                </div>
            </div>
        </div>
    );
};

export default VoiceSelectionModal;
