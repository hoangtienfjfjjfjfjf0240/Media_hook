import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Lightbulb, Copy, Loader2, PlayCircle, Film, Layers } from 'lucide-react';
import { AppStrategyData, PsychographicProfile } from '../../types';
import ReactMarkdown from 'react-markdown';

interface Props {
  apiKey: string;
  appName: string;
  strategyData: AppStrategyData;
  allProfiles: PsychographicProfile[];
}

interface HookIdea {
  angle: string;
  visual: string;
  headline: string;
  script: string;
}

interface PersonaHooks {
  personaId: string;
  personaTitle: string;
  hooks: HookIdea[];
}

export default function HookGenerator({ apiKey, appName, strategyData, allProfiles }: Props) {
  const [loading, setLoading] = useState(false);
  const [generatedHooks, setGeneratedHooks] = useState<PersonaHooks[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Filter full profile objects based on selection
  const activeProfiles = allProfiles.filter(p => 
    strategyData.selectedPersonas.includes(p.id)
  );

  const handleGenerateHooks = async () => {
    if (!apiKey) {
      setError("Vui lòng nhập API Key để tiếp tục.");
      return;
    }
    if (activeProfiles.length === 0) {
      setError("Vui lòng chọn ít nhất một Chân dung khách hàng (Persona) ở Bước 1.");
      return;
    }
    if (!strategyData.productDescription) {
        setError("Vui lòng nhập mô tả ứng dụng ở Bước 1.");
        return;
    }

    setLoading(true);
    setError(null);
    setGeneratedHooks([]);

    try {
      const ai = new GoogleGenAI({ apiKey });

      // Construct a detailed prompt for Gemini
      const promptContext = `
        Bạn là một chuyên gia Marketing Ứng Dụng Di Động (Mobile App Utility) hàng đầu.
        
        SẢN PHẨM ỨNG DỤNG: ${appName}
        MÔ TẢ ỨNG DỤNG: ${strategyData.productDescription}
        
        NHIỆM VỤ: 
        Hãy tạo ra 3 ý tưởng Hook Video Quảng Cáo (3 giây đầu tiên) cho MỖI nhóm chân dung người dùng (Persona) dưới đây.
        Mỗi Hook phải giải quyết trực tiếp "Pain Points" (Nỗi đau - ví dụ: mất remote, máy chậm, cần dịch gấp) và đánh vào "Motivations" của nhóm đó.
        
        LƯU Ý QUAN TRỌNG: Đây là ứng dụng tiện ích (Utility App), không phải Game. Hãy tập trung vào tính năng, sự tiện lợi, giải quyết vấn đề đời sống thực.
        
        DANH SÁCH KHÁCH HÀNG MỤC TIÊU:
        ${activeProfiles.map(p => `
          - ID: ${p.id}
          - Tên: ${p.title}
          - Động lực: ${p.motivations.join(', ')}
          - Nỗi đau: ${p.painPoints.join(', ')}
        `).join('\n')}

        YÊU CẦU ĐẦU RA (JSON):
        Trả về một mảng JSON. Mỗi phần tử tương ứng với một Persona, chứa danh sách 3 hooks.
        Mỗi Hook cần:
        1. Angle: Góc tiếp cận (ví dụ: "Tình huống thực tế", "Trước/Sau", "Hướng dẫn nhanh", "Sự thật phũ phàng").
        2. Visual: Mô tả cảnh quay hình ảnh (cụ thể, ví dụ: "Cảnh người dùng đang bực bội tìm remote", "Cảnh điện thoại báo đầy bộ nhớ").
        3. Headline: Chữ chạy trên màn hình (ngắn gọn, đánh vào nỗi đau, gây tò mò).
        4. Script: Lời thoại hoặc âm thanh cho 3-5 giây đầu.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptContext,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                personaId: { type: Type.STRING },
                hooks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      angle: { type: Type.STRING },
                      visual: { type: Type.STRING },
                      headline: { type: Type.STRING },
                      script: { type: Type.STRING },
                    },
                    required: ["angle", "visual", "headline", "script"]
                  }
                }
              },
              required: ["personaId", "hooks"]
            }
          }
        }
      });

      if (response.text) {
        const rawData = JSON.parse(response.text);
        
        // Map back to include persona titles for display
        const processedData: PersonaHooks[] = rawData.map((item: any) => {
            const profile = allProfiles.find(p => p.id === item.personaId);
            return {
                personaId: item.personaId,
                personaTitle: profile ? profile.title : item.personaId,
                hooks: item.hooks
            };
        });

        setGeneratedHooks(processedData);
      }

    } catch (err: any) {
      console.error(err);
      setError("Có lỗi xảy ra khi tạo Hooks. Vui lòng thử lại. " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  if (activeProfiles.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center h-[400px] bg-white rounded-xl border border-dashed border-gray-300">
              <Layers size={48} className="text-gray-300 mb-4" />
              <p className="text-gray-500 font-medium">Chưa chọn khán giả mục tiêu.</p>
              <p className="text-sm text-gray-400">Vui lòng quay lại "Bước 1: Chiến Lược" và chọn ít nhất một Persona.</p>
          </div>
      )
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Header & Action */}
      <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-bold text-[#1A2B6B] flex items-center gap-2">
             <Lightbulb className="text-yellow-500" /> Tạo Hook Hàng Loạt
          </h2>
          <p className="text-gray-600 mt-1">
             AI sẽ tạo ra <strong>{activeProfiles.length * 3} ý tưởng quảng cáo</strong> dựa trên {activeProfiles.length} chân dung khách hàng đã chọn.
          </p>
        </div>
        
        <button
          onClick={handleGenerateHooks}
          disabled={loading}
          className={`
            px-8 py-4 rounded-xl font-bold text-lg flex items-center gap-2 shadow-lg transition-all min-w-[200px] justify-center
            ${loading 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-[#304FFE] text-white hover:bg-[#1A2B6B] hover:scale-105 active:scale-95'
            }
          `}
        >
          {loading ? <Loader2 className="animate-spin" /> : <PlayCircle fill="currentColor" className="text-white" />}
          {loading ? 'Đang Sáng Tạo...' : 'Tạo Idea Ngay'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
          {error}
        </div>
      )}

      {/* Results Grid */}
      <div className="space-y-12">
        {generatedHooks.map((group, groupIdx) => (
          <div key={groupIdx} className="animate-in fade-in slide-in-from-bottom-4 duration-700" style={{ animationDelay: `${groupIdx * 100}ms` }}>
            
            {/* Persona Header */}
            <div className="flex items-center gap-3 mb-4 ml-2">
                <div className="h-8 w-1 bg-[#304FFE] rounded-full"></div>
                <h3 className="text-xl font-extrabold text-[#1A2B6B] uppercase tracking-wide">
                    {group.personaTitle}
                </h3>
            </div>

            {/* Hooks Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {group.hooks.map((hook, hookIdx) => (
                    <div 
                        key={hookIdx} 
                        className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full group relative"
                    >
                        {/* Angle Tag */}
                        <div className="mb-4">
                            <span className="inline-block px-3 py-1 bg-blue-50 text-[#304FFE] text-xs font-bold rounded-full uppercase tracking-wider">
                                {hook.angle}
                            </span>
                        </div>

                        {/* Content */}
                        <div className="space-y-4 flex-1">
                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1 mb-1">
                                    <Film size={10} /> Visual (Hình ảnh)
                                </label>
                                <p className="text-sm text-gray-700 font-medium leading-snug">
                                    {hook.visual}
                                </p>
                            </div>
                            
                            <div className="bg-gray-900 rounded-lg p-3 text-white">
                                <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                                    Headline (Chữ trên video)
                                </label>
                                <p className="text-lg font-bold text-yellow-400 leading-tight">
                                    "{hook.headline}"
                                </p>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">
                                    Script / Audio (Âm thanh)
                                </label>
                                <p className="text-sm text-gray-600 italic border-l-2 border-gray-200 pl-3">
                                    "{hook.script}"
                                </p>
                            </div>
                        </div>

                        {/* Action */}
                        <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                            <button 
                                onClick={() => copyToClipboard(`${hook.headline}\nVisual: ${hook.visual}\nScript: ${hook.script}`)}
                                className="text-gray-400 hover:text-[#304FFE] text-xs font-semibold flex items-center gap-1"
                            >
                                <Copy size={12} /> Sao chép
                            </button>
                        </div>
                    </div>
                ))}
            </div>
          </div>
        ))}
      </div>
      
      {!loading && generatedHooks.length === 0 && !error && activeProfiles.length > 0 && (
          <div className="text-center py-20 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <Lightbulb size={48} className="mx-auto mb-4 opacity-20" />
              <p>Nhấn nút "Tạo Idea Ngay" để AI bắt đầu làm việc.</p>
          </div>
      )}
    </div>
  );
}