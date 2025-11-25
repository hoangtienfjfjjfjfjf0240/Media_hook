import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Search, ArrowRight, Loader2, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GroundingChunk } from '../../types';

interface Props {
  apiKey: string;
}

export default function SearchAgent({ apiKey }: Props) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [sources, setSources] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResponse('');
    setSources([]);

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: query,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const text = result.text || 'Không tìm thấy câu trả lời.';
      setResponse(text);

      const chunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[];
      if (chunks) {
        setSources(chunks);
      }

    } catch (err) {
      setResponse(`Lỗi: ${err instanceof Error ? err.message : 'Lỗi không xác định'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[600px] flex flex-col">
       <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#1A2B6B]">Tác Vụ Tìm Kiếm (Grounding)</h2>
            <p className="text-gray-500">Câu trả lời thời gian thực được hỗ trợ bởi Google Search.</p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-4 mb-8">
            <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Hỏi về các sự kiện, tin tức hoặc sự thật hiện tại..."
                    className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-200 focus:border-[#304FFE] focus:ring-1 focus:ring-[#304FFE] outline-none text-lg"
                />
            </div>
            <button 
                type="submit"
                disabled={loading || !query}
                className={`px-8 h-14 rounded-xl font-bold flex items-center gap-2 transition-all
                    ${loading || !query ? 'bg-gray-100 text-gray-400' : 'bg-[#304FFE] text-white hover:bg-[#1A2B6B]'}`}
            >
                {loading ? <Loader2 className="animate-spin" /> : <ArrowRight />}
                Tìm Kiếm
            </button>
        </form>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-gray-50 rounded-xl p-6 overflow-y-auto max-h-[600px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
                        <Loader2 className="animate-spin" size={32} />
                        <p>Đang tìm kiếm trên web...</p>
                    </div>
                ) : response ? (
                    <div className="prose prose-blue max-w-none">
                        <ReactMarkdown>{response}</ReactMarkdown>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Kết quả sẽ xuất hiện ở đây
                    </div>
                )}
            </div>

            <div className="border border-gray-100 rounded-xl p-6 h-full overflow-y-auto">
                <h3 className="text-[#1A2B6B] font-bold mb-4 flex items-center gap-2">
                    <ExternalLink size={16} /> Nguồn
                </h3>
                {sources.length > 0 ? (
                    <ul className="space-y-3">
                        {sources.map((chunk, idx) => {
                            if (!chunk.web) return null;
                            return (
                                <li key={idx} className="bg-white p-3 rounded-lg border border-gray-100 hover:border-[#304FFE] transition-colors shadow-sm">
                                    <a href={chunk.web.uri} target="_blank" rel="noopener noreferrer" className="block group">
                                        <div className="text-sm font-semibold text-gray-800 group-hover:text-[#304FFE] truncate">
                                            {chunk.web.title}
                                        </div>
                                        <div className="text-xs text-gray-400 truncate mt-1">
                                            {chunk.web.uri}
                                        </div>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-sm text-gray-400 italic">Không có trích dẫn nào cho truy vấn này.</p>
                )}
            </div>
        </div>
    </div>
  );
}