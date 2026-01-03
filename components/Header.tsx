import React from 'react';
import { Briefcase, GraduationCap } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-none">EduJobs<span className="text-blue-600">Chile</span></h1>
            <p className="text-xs text-slate-500 font-medium">Buscador de Talento Directivo</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-600">
          <span className="flex items-center gap-1 hover:text-blue-600 cursor-pointer transition-colors">
            <Briefcase className="w-4 h-4" />
            Ofertas Recientes
          </span>
        </div>
      </div>
    </header>
  );
};