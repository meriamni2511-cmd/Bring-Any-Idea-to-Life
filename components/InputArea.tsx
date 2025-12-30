/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useCallback, useState, useEffect } from 'react';
import { ArrowUpTrayIcon, SparklesIcon, CpuChipIcon, MagnifyingGlassIcon, GlobeAltIcon } from '@heroicons/react/24/outline';

interface InputAreaProps {
  onGenerate: (prompt: string, file?: File, useSearch?: boolean) => void;
  isGenerating: boolean;
  disabled?: boolean;
}

const CyclingText = () => {
    const words = [
        "a napkin sketch",
        "a chaotic whiteboard",
        "a game level design",
        "a sci-fi interface",
        "a diagram of a machine",
        "an ancient scroll"
    ];
    const [index, setIndex] = useState(0);
    const [fade, setFade] = useState(true);

    useEffect(() => {
        const interval = setInterval(() => {
            setFade(false); 
            setTimeout(() => {
                setIndex(prev => (prev + 1) % words.length);
                setFade(true); 
            }, 500);
        }, 3000);
        return () => clearInterval(interval);
    }, [words.length]);

    return (
        <span className={`inline-block whitespace-nowrap transition-all duration-500 transform ${fade ? 'opacity-100 translate-y-0 blur-0' : 'opacity-0 translate-y-2 blur-sm'} text-white font-medium pb-1 border-b-2 border-blue-500/50`}>
            {words[index]}
        </span>
    );
};

export const InputArea: React.FC<InputAreaProps> = ({ onGenerate, isGenerating, disabled = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [useSearch, setUseSearch] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFile = (file: File) => {
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      alert("Please upload an image or PDF.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        handleFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isGenerating || disabled) return;
    onGenerate(prompt, selectedFile || undefined, useSearch);
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isGenerating) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [disabled, isGenerating]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled && !isGenerating) {
        setIsDragging(true);
    }
  }, [disabled, isGenerating]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 px-4 sm:px-0">
      <div 
        className={`relative group transition-all duration-300 ${isDragging ? 'scale-[1.01]' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div
          className={`
            relative flex flex-col items-center justify-center
            h-40 sm:h-56 md:h-64
            bg-zinc-900/30 
            backdrop-blur-sm
            rounded-xl border border-dashed
            transition-all duration-300
            ${isDragging 
              ? 'border-blue-500 bg-zinc-900/50 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)]' 
              : 'border-zinc-700 hover:border-zinc-500'
            }
            ${isGenerating ? 'opacity-50 pointer-events-none' : 'cursor-default'}
          `}
        >
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                 style={{backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '32px 32px'}}>
            </div>

            <div className="relative z-10 flex flex-col items-center text-center space-y-4 p-4 sm:p-6 w-full">
                {selectedFile ? (
                    <div className="flex flex-col items-center space-y-2">
                        <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-500/20 rounded-xl flex items-center justify-center border border-blue-500/30">
                            <SparklesIcon className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400" />
                        </div>
                        <p className="text-zinc-200 text-xs sm:text-sm font-mono truncate max-w-[200px] sm:max-w-none">{selectedFile.name}</p>
                        <button 
                            onClick={() => setSelectedFile(null)}
                            className="text-[9px] sm:text-[10px] text-zinc-500 hover:text-red-400 uppercase tracking-widest font-bold"
                        >
                            Remove
                        </button>
                    </div>
                ) : (
                    <>
                        <label className="cursor-pointer group/upload">
                            <div className={`relative w-12 h-12 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-transform duration-500 ${isDragging ? 'scale-110' : 'group-hover/upload:-translate-y-1'}`}>
                                <div className={`absolute inset-0 rounded-2xl bg-zinc-800 border border-zinc-700 shadow-xl flex items-center justify-center`}>
                                    <ArrowUpTrayIcon className={`w-6 h-6 sm:w-8 sm:h-8 text-zinc-400 transition-all duration-300 ${isDragging ? 'text-blue-400' : ''}`} />
                                </div>
                            </div>
                            <input type="file" className="hidden" onChange={handleFileChange} />
                        </label>
                        <div className="space-y-1">
                            <h3 className="text-lg sm:text-2xl text-zinc-100 font-bold tracking-tighter">
                                Bring <CyclingText /> to life
                            </h3>
                            <p className="text-zinc-500 text-[10px] sm:text-sm font-light">
                                Drag & drop or click to upload
                            </p>
                        </div>
                    </>
                )}
            </div>
        </div>
      </div>

      {/* Action Bar */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <div className="relative flex-1">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-4 w-4 sm:h-5 sm:w-5 text-zinc-500" />
            </div>
            <input 
                type="text"
                placeholder="Describe specific functionality..."
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl py-3 sm:py-4 pl-10 sm:pl-12 pr-4 text-zinc-100 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-zinc-600"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={isGenerating}
            />
        </div>

        <div className="flex gap-2">
            <button
                type="button"
                onClick={() => setUseSearch(!useSearch)}
                className={`
                    flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-4 py-3 sm:py-4 rounded-xl border transition-all
                    ${useSearch 
                        ? 'bg-blue-500/10 border-blue-500/50 text-blue-400' 
                        : 'bg-zinc-900/50 border-zinc-800 text-zinc-50 text-sm sm:text-base hover:text-zinc-300'
                    }
                `}
                title="Use Google Search Grounding"
            >
                <GlobeAltIcon className={`w-4 h-4 sm:w-5 sm:h-5 ${useSearch ? 'animate-pulse' : ''}`} />
                <span className="text-xs sm:text-sm font-medium">Search</span>
            </button>

            <button
                type="submit"
                disabled={isGenerating || (!selectedFile && !prompt.trim())}
                className={`
                    flex-[2] sm:flex-initial flex items-center justify-center space-x-2 px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-bold transition-all text-sm sm:text-base
                    ${isGenerating 
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                        : 'bg-white text-black hover:bg-zinc-200 shadow-lg shadow-white/5 active:scale-95'
                    }
                    disabled:opacity-50
                `}
            >
                {isGenerating ? (
                    <>
                        <CpuChipIcon className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                        <span>Creating...</span>
                    </>
                ) : (
                    <>
                        <SparklesIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span>Generate</span>
                    </>
                )}
            </button>
        </div>
      </form>
    </div>
  );
};
