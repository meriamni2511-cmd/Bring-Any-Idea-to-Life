/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import { ChevronDownIcon, ArrowTopRightOnSquareIcon, GlobeAltIcon, NewspaperIcon } from '@heroicons/react/24/outline';
import { Source } from './CreationHistory';

interface NewsCardProps {
  source: Source;
}

export const NewsCard: React.FC<NewsCardProps> = ({ source }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const domain = new URL(source.uri).hostname.replace('www.', '');

  return (
    <div 
      className={`
        group relative flex flex-col w-full bg-zinc-900 border transition-all duration-300 rounded-xl overflow-hidden
        animate-in fade-in slide-in-from-bottom-2 duration-500
        ${isExpanded ? 'border-blue-500/50 ring-1 ring-blue-500/20' : 'border-zinc-800 hover:border-zinc-700'}
      `}
    >
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-start justify-between p-4 text-left w-full focus:outline-none"
      >
        <div className="flex flex-col min-w-0 pr-4">
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="flex items-center space-x-1 text-[10px] font-bold uppercase tracking-widest text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">
               <NewspaperIcon className="w-3 h-3" />
               <span>Article</span>
            </span>
            <span className="text-[10px] font-medium text-zinc-500 truncate">{domain}</span>
          </div>
          <h4 className={`text-sm font-semibold text-zinc-100 leading-snug transition-colors ${isExpanded ? 'text-white' : 'group-hover:text-blue-200'}`}>
            {source.title}
          </h4>
        </div>
        
        <div className={`mt-1 flex-shrink-0 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-blue-400' : 'text-zinc-600'}`}>
           <ChevronDownIcon className="w-5 h-5" />
        </div>
      </button>

      <div 
        className={`
          grid transition-all duration-300 ease-in-out
          ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}
        `}
      >
        <div className="overflow-hidden">
          <div className="p-4 pt-0 space-y-4">
            <div className="h-px bg-zinc-800 w-full" />
            
            <p className="text-xs text-zinc-400 leading-relaxed font-light">
              {source.snippet || `This research data was retrieved in real-time to ground the generated artifact with current world knowledge. The content at ${domain} provided technical and contextual patterns used in the final build.`}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a 
                href={source.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold rounded-lg transition-all active:scale-95"
              >
                <span>Read Full Article</span>
                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
              </a>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(source.uri);
                }}
                className="text-[10px] text-zinc-500 hover:text-zinc-300 font-mono uppercase tracking-widest px-2"
              >
                Copy Link
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
