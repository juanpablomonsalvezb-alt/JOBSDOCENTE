import React from 'react';
import ReactMarkdown from 'react-markdown';
import { ExternalLink, Sparkles, AlertCircle } from 'lucide-react';
import { SearchResult, GroundingChunk } from '../types';

interface ResultsDisplayProps {
  data: SearchResult | null;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main Content - Job Listings (Generated Text) */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-white px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-blue-600" />
            <h2 className="font-semibold text-slate-800">Resultados de la Búsqueda</h2>
          </div>
          <div className="p-8 prose prose-slate max-w-none 
            prose-headings:text-slate-800 
            prose-h3:text-2xl prose-h3:font-bold prose-h3:text-blue-700 prose-h3:mt-12 prose-h3:mb-6
            prose-p:text-base prose-p:text-slate-600 prose-p:leading-relaxed
            prose-ul:my-6
            prose-li:my-2
            prose-a:text-blue-600 prose-a:font-medium prose-a:no-underline hover:prose-a:underline
            prose-strong:text-slate-900 
            prose-hr:my-20 prose-hr:border-slate-200 prose-hr:border-t-2">
            <ReactMarkdown 
              components={{
                hr: ({...props}) => <hr className="my-20 border-slate-200 border-t-2" {...props} />
              }}
            >
              {data.text}
            </ReactMarkdown>
          </div>
        </div>
      </div>

      {/* Sidebar - Sources/Links */}
      <div className="lg:col-span-1">
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 sticky top-24">
          <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            Fuentes Detectadas
          </h3>
          
          {data.sources.length > 0 ? (
            <ul className="space-y-3">
              {data.sources.map((source: GroundingChunk, index: number) => {
                if (!source.web?.uri) return null;
                return (
                  <li key={index}>
                    <a 
                      href={source.web.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block group bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-lg p-3 transition-all"
                    >
                      <p className="text-sm font-medium text-blue-700 group-hover:text-blue-800 truncate">
                        {source.web.title || "Fuente del aviso"}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 truncate">
                        {new URL(source.web.uri).hostname}
                      </p>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="text-sm text-slate-500 italic flex items-start gap-2 bg-white p-3 rounded-lg border border-slate-200">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <p>No se encontraron enlaces directos específicos, pero revisa el texto principal para ver detalles de cómo postular.</p>
            </div>
          )}
          
          <div className="mt-6 pt-4 border-t border-slate-200">
             <p className="text-xs text-slate-400 text-center">
               La información es generada por IA en tiempo real utilizando Google Search. Verifica siempre la fuente original.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};