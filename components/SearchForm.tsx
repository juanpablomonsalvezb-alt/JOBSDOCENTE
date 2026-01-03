import React, { useState } from 'react';
import { Search, MapPin, Calendar, Loader2 } from 'lucide-react';
import { SearchParams } from '../types';

interface SearchFormProps {
  onSearch: (params: SearchParams) => void;
  isLoading: boolean;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isLoading }) => {
  const [keywords, setKeywords] = useState('colegio director coordinador');
  const [location, setLocation] = useState('Chile');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      keywords,
      location,
      daysBack: 30
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
      <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label htmlFor="keywords" className="block text-sm font-medium text-slate-700 mb-1">Palabras Clave</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              id="keywords"
              className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 placeholder-slate-400 transition-all shadow-sm"
              placeholder="Ej: director, coordinador, académico"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="md:w-1/4">
          <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">Ubicación</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MapPin className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              id="location"
              className="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 placeholder-slate-400 transition-all shadow-sm"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
        </div>

        <div className="md:w-auto flex items-end">
           <button
            type="submit"
            disabled={isLoading}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-lg transition-all focus:ring-4 focus:ring-blue-200 disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Buscando...
              </>
            ) : (
              <>
                <Search className="w-5 h-5" />
                Buscar Ofertas
              </>
            )}
          </button>
        </div>
      </form>
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
        <Calendar className="w-3.5 h-3.5" />
        <span>Buscando publicaciones del último mes (30 días)</span>
      </div>
    </div>
  );
};