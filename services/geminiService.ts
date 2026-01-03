import { GoogleGenAI } from "@google/genai";
import { SearchResult, SearchParams } from "../types";

// ------------------------------------------------------------------
// CLAVE DE RESPALDO (FALLBACK)
// ------------------------------------------------------------------
const FALLBACK_API_KEY = "AIzaSyD_sxBuJIWuXoSAsRlvF70idMWC6rGxpQM";

// Función auxiliar para esperar tiempo (delay)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const searchJobs = async (params: SearchParams): Promise<SearchResult> => {
  const { keywords, location, daysBack, apiKey: providedKey } = params;

  try {
    // ------------------------------------------------------------------
    // ESTRATEGIA DE OBTENCIÓN DE API KEY
    // ------------------------------------------------------------------
    let apiKey = providedKey || '';

    // Intentar obtener desde variables de entorno
    if (!apiKey) {
      try {
        if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
          apiKey = (import.meta as any).env.VITE_API_KEY || (import.meta as any).env.API_KEY || '';
        }
      } catch (e) { /* ignorar */ }
    }

    if (!apiKey && typeof process !== 'undefined' && process.env) {
      apiKey = process.env.VITE_API_KEY || 
               process.env.API_KEY || 
               process.env.REACT_APP_API_KEY || 
               process.env.NEXT_PUBLIC_API_KEY || 
               '';
    }

    // SI NO HAY CLAVE, USAR LA DE RESPALDO
    if (!apiKey) {
      console.warn("⚠️ Usando API Key de respaldo.");
      apiKey = FALLBACK_API_KEY;
    }

    if (!apiKey) {
      throw new Error("MISSING_API_KEY");
    }
    
    const cleanApiKey = apiKey.trim();
    const ai = new GoogleGenAI({ apiKey: cleanApiKey });

    // ------------------------------------------------------------------
    // PROMPT OPTIMIZADO
    // ------------------------------------------------------------------
    const prompt = `
      ROL: Headhunter Educación Chile.
      TAREA: Buscar ofertas de trabajo activas (últimos ${daysBack} días).
      
      DATOS:
      - Keywords: "${keywords}"
      - Ubicación: ${location}
      - Sector: Educación Escolar (Colegios).

      INSTRUCCIONES:
      1. Usa Google Search para buscar en portales chilenos (Laborum, Trabajando, LinkedIn, webs de colegios).
      2. FILTRO CRÍTICO: Solo avisos de MENOS DE 1 MES de antigüedad.
      3. Solo OFERTAS DE TRABAJO (ignora cursos).

      FORMATO (Markdown):
      ### [Cargo]
      - **Institución**: [Nombre]
      - **Ubicación**: [Comuna]
      - **Fecha**: [Hace X días]
      - **Link**: [URL]
      - **Resumen**: [1 línea]
      
      Si no hay nada reciente, dilo claramente.
    `;

    // ------------------------------------------------------------------
    // LOGICA DE REINTENTO Y MODELO FLASH
    // Cambio a 'gemini-3-flash-preview' para evitar Quota Exceeded
    // ------------------------------------------------------------------
    let response;
    let lastError;
    const MAX_RETRIES = 3;

    for (let i = 0; i < MAX_RETRIES; i++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3-flash-preview", // Modelo más rápido y eficiente con cuotas
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
            temperature: 0, 
          },
        });
        break; // Éxito, salir del loop
      } catch (e: any) {
        console.warn(`Intento ${i+1} fallido:`, e.message);
        lastError = e;
        
        // Si es error de cuota (429) o servidor ocupado (503), esperar y reintentar
        if (e.message?.includes("429") || e.message?.includes("503")) {
          if (i < MAX_RETRIES - 1) {
            const waitTime = 2000 * (i + 1); // 2s, 4s...
            await delay(waitTime);
            continue;
          }
        }
        throw e; // Otros errores lanzarlos inmediato
      }
    }

    if (!response && lastError) throw lastError;

    const text = response?.text || "No se encontraron resultados.";
    const sources = response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return {
      text,
      sources,
    };
  } catch (error) {
    console.error("Error final:", error);
    
    if (error instanceof Error) {
      if (error.message === "MISSING_API_KEY") throw error;
      
      if (error.message.includes("403")) {
        throw new Error("Error de permisos (403). La API Key no tiene 'Search Grounding' habilitado.");
      }
      if (error.message.includes("429")) {
        throw new Error("El sistema está saturado momentáneamente (429). Por favor espera 30 segundos.");
      }
      throw error;
    }
    throw new Error("Error de conexión desconocido.");
  }
};