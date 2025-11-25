import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { MapPin, ArrowRight, Loader2, Star } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GroundingChunk } from '../../types';

interface Props {
  apiKey: string;
}

export default function MapsAgent({ apiKey }: Props) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [places, setPlaces] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string>('');

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (err) => {
          setLocationError('Bị từ chối truy cập vị trí. Kết quả có thể không liên quan đến khu vực của bạn.');
        }
      );
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setResponse('');
    setPlaces([]);

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      const config: any = {
        tools: [{ googleMaps: {} }],
      };

      // Add location if available
      if (location) {
        config.toolConfig = {
            retrievalConfig: {
                latLng: {
                    latitude: location.lat,
                    longitude: location.lng
                }
            }
        };
      }
      
      const result = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: query,
        config: config,
      });

      const text = result.text || 'Không tìm thấy câu trả lời.';
      setResponse(text);

      const chunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[];
      if (chunks) {
        setPlaces(chunks);
      }

    } catch (err) {
      setResponse(`Lỗi: ${err instanceof Error ? err.message : 'Lỗi không xác định'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[600px] flex flex-col">
       <div className="mb-6 flex justify-between items-start">
            <div>
                <h2 className="text-2xl font-bold text-[#1A2B6B]">Tác Vụ Bản Đồ (Maps)</h2>
                <p className="text-gray-500">Tìm địa điểm sử dụng dữ liệu Google Maps.</p>
            </div>
            {location && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full flex items-center gap-1"><MapPin size={10}/> Vị trí đang bật</span>}
            {locationError && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full">{locationError}</span>}
        </div>

        <form onSubmit={handleSearch} className="flex gap-4 mb-8">
            <div className="flex-1 relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ví dụ: 'Nhà hàng Ý ngon gần đây' hoặc 'Bảo tàng ở Tokyo'..."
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
                Tìm
            </button>
        </form>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Response Area */}
            <div className="lg:col-span-2 bg-gray-50 rounded-xl p-6 overflow-y-auto max-h-[600px]">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
                        <Loader2 className="animate-spin" size={32} />
                        <p>Đang định vị địa điểm...</p>
                    </div>
                ) : response ? (
                    <div className="prose prose-blue max-w-none">
                        <ReactMarkdown>{response}</ReactMarkdown>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Kết quả bản đồ sẽ xuất hiện ở đây
                    </div>
                )}
            </div>

            {/* Places List */}
            <div className="border border-gray-100 rounded-xl p-6 h-full overflow-y-auto">
                <h3 className="text-[#1A2B6B] font-bold mb-4 flex items-center gap-2">
                    <MapPin size={16} /> Địa Điểm Tìm Thấy
                </h3>
                {places.length > 0 ? (
                    <ul className="space-y-4">
                        {places.map((chunk, idx) => {
                            if (!chunk.maps) return null;
                            const mapData = chunk.maps;
                            return (
                                <li key={idx} className="bg-white p-4 rounded-lg border border-gray-100 hover:border-[#304FFE] transition-colors shadow-sm">
                                    <a href={mapData.uri} target="_blank" rel="noopener noreferrer" className="block group">
                                        <div className="font-bold text-[#1A2B6B] group-hover:text-[#304FFE] mb-1">
                                            {mapData.title}
                                        </div>
                                        {mapData.placeAnswerSources?.[0]?.reviewSnippets?.[0] && (
                                             <div className="text-xs text-gray-500 italic mt-2 bg-gray-50 p-2 rounded">
                                                 "{mapData.placeAnswerSources[0].reviewSnippets[0].content}"
                                             </div>
                                        )}
                                        <div className="mt-3 flex items-center text-xs text-[#304FFE] font-semibold">
                                            Xem trên Maps <ArrowRight size={10} className="ml-1"/>
                                        </div>
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    <p className="text-sm text-gray-400 italic">Không có địa điểm cụ thể nào.</p>
                )}
            </div>
        </div>
    </div>
  );
}