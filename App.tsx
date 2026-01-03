import React, { useState } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { ResultsDisplay } from './components/ResultsDisplay';
import { searchJobs } from './services/geminiService';
import { SearchParams, SearchResult, AppStatus } from './types';
import { AlertTriangle, BookOpen, Key, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [manualApiKey, setManualApiKey] = useState<string>('');
  
  // Estado local temporal para el input de la clave cuando falla la automática
  const [tempKeyInput, setTempKeyInput] = useState('');

  const handleSearch = async (params: SearchParams) => {
    setStatus(AppStatus.LOADING);
    setErrorMsg(null);
    setResult(null);

    // Usar la clave manual si el usuario ya la ingresó previamente
    const paramsWithKey = {
      ...params,
      apiKey: manualApiKey || params.apiKey
    };

    try {
      const data = await searchJobs(paramsWithKey);
      setResult(data);
      setStatus(AppStatus.SUCCESS);
    } catch (error) {
      console.error(error);
      const msg = error instanceof Error ? error.message : "Ocurrió un error desconocido.";
      
      if (msg === "MISSING_API_KEY") {
        setStatus(AppStatus.MISSING_KEY);
      } else {
        setErrorMsg(msg);
        setStatus(AppStatus.ERROR);
      }
    }
  };

  const saveManualKey = () => {
    if (tempKeyInput.trim().length > 10) {
      setManualApiKey(tempKeyInput.trim());
      // Reintentar búsqueda inmediatamente con la nueva clave
      // Simular click en buscar disparando un evento o simplemente cambiando el estado a IDLE para que el usuario busque de nuevo
      // Para simplicidad, volvemos a IDLE y mostramos mensaje de éxito
      setStatus(AppStatus.IDLE);
      alert("Clave guardada. Ahora intenta buscar nuevamente.");
    } else {
      alert("Por favor ingresa una API Key válida.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className="flex-grow w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="mb-8 text-center md:text-left">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Encuentra tu próximo desafío educativo
          </h2>
          <p className="mt-2 text-lg text-slate-600">
            Buscamos en toda la web las mejores oportunidades para Directores, Coordinadores y líderes escolares en Chile.
          </p>
        </div>

        {/* Formulario principal */}
        <SearchForm onSearch={handleSearch} isLoading={status === AppStatus.LOADING} />

        {/* Bloque de Error de API Key Faltante */}
        {status === AppStatus.MISSING_KEY && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mb-8 animate-fade-in shadow-sm">
            <div className="flex items-start gap-3">
              <div className="bg-amber-100 p-2 rounded-lg">
                <Key className="w-6 h-6 text-amber-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900 text-lg">Configuración de API requerida</h3>
                <p className="text-amber-800 mt-1 mb-4">
                  No pudimos detectar la API Key desde el servidor (Vercel). Esto es común en despliegues nuevos. 
                  Para continuar, por favor pega tu API Key manualmente aquí:
                </p>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <input 
                    type="password" 
                    placeholder="Pega tu API Key aquí (Empieza con AIza...)"
                    className="flex-1 border border-amber-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 outline-none text-slate-700 bg-white"
                    value={tempKeyInput}
                    onChange={(e) => setTempKeyInput(e.target.value)}
                  />
                  <button 
                    onClick={saveManualKey}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-medium px-6 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    Guardar y Continuar
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-amber-700/70 mt-3">
                  Tu clave se usará solo en esta sesión de navegador y no se guardará en ningún servidor externo.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bloque de Error Genérico */}
        {status === AppStatus.ERROR && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 text-red-700 mb-8 animate-fade-in">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Error en la búsqueda</p>
              <p className="text-sm mt-1">{errorMsg}</p>
              {errorMsg?.includes("API Key") && (
                <button 
                  onClick={() => setStatus(AppStatus.MISSING_KEY)}
                  className="mt-2 text-xs font-semibold underline hover:text-red-800"
                >
                  Ingresar API Key manualmente
                </button>
              )}
            </div>
          </div>
        )}

        {/* Resultados Exitosos */}
        {status === AppStatus.SUCCESS && result && (
          <ResultsDisplay data={result} />
        )}

        {/* Estado Inicial */}
        {status === AppStatus.IDLE && (
          <div className="text-center py-12 md:py-20 opacity-60">
            <div className="bg-slate-100 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-medium text-slate-700">Listo para buscar</h3>
            <p className="text-slate-500 max-w-md mx-auto mt-2">
              Utiliza el formulario de arriba para iniciar una búsqueda inteligente de avisos laborales en los últimos 30 días.
            </p>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} EduJobs Chile. Potenciado por Google Gemini API.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;