import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Video, Loader2, Download, AlertCircle } from 'lucide-react';

interface Props {
  apiKey: string; // Used for other features, but Veo uses window.aistudio
}

export default function VideoGenerator({ apiKey: globalApiKey }: Props) {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [loading, setLoading] = useState(false);
  const [videoUri, setVideoUri] = useState<string | null>(null);
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    setError(null);
    setVideoUri(null);
    
    // 1. Check/Get Key via window.aistudio for Veo
    // Cast to any to avoid type conflict with existing global definition
    const aiStudio = (window as any).aistudio;

    if (!aiStudio) {
        setError("Không tìm thấy môi trường AI Studio.");
        return;
    }

    try {
        const hasKey = await aiStudio.hasSelectedApiKey();
        if (!hasKey) {
            await aiStudio.openSelectKey();
            // Proceed assuming success, handle error if failed later
        }

        const keyToUse = process.env.API_KEY || globalApiKey;

        const ai = new GoogleGenAI({ apiKey: keyToUse });
        setLoading(true);
        setStatus('Đang khởi tạo...');

        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '1080p',
                aspectRatio: aspectRatio
            }
        });

        setStatus('Đang tạo video (có thể mất một phút)...');

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
            operation = await ai.operations.getVideosOperation({operation: operation});
            setStatus('Vẫn đang xử lý...');
        }

        if (operation.error) {
            throw new Error(operation.error.message);
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (downloadLink) {
             // Append key for download
             const authenticatedLink = `${downloadLink}&key=${keyToUse}`;
             // We can't display the MP4 directly from a protected link easily in a <video> tag 
             // without fetching it first and converting to blob.
             setStatus('Đang tải dữ liệu video...');
             
             const vidResponse = await fetch(authenticatedLink);
             if (!vidResponse.ok) throw new Error("Không thể tải video đã tạo.");
             const blob = await vidResponse.blob();
             const localUrl = URL.createObjectURL(blob);
             
             setVideoUri(localUrl);
        } else {
            throw new Error("Không nhận được URI video.");
        }

    } catch (err: any) {
        if (err.message?.includes("Requested entity was not found") && (window as any).aistudio) {
             setError("Vấn đề về API Key. Vui lòng chọn lại key.");
             await (window as any).aistudio.openSelectKey();
        } else {
            setError(err.message || "Tạo video thất bại.");
        }
    } finally {
        setLoading(false);
        setStatus('');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[600px]">
        <div className="mb-8 border-b border-gray-100 pb-4">
            <h2 className="text-2xl font-bold text-[#1A2B6B]">Trình Tạo Video Veo</h2>
            <p className="text-gray-500">Tạo video từ văn bản gợi ý sử dụng Veo 3.1 Fast.</p>
            <div className="mt-2 bg-blue-50 text-blue-800 text-xs p-2 rounded-md inline-block">
                Yêu cầu API key từ dự án có tính phí.
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1A2B6B]">Gợi ý (Prompt)</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Mô tả video bạn muốn tạo..."
                        className="w-full p-4 rounded-xl border border-gray-200 focus:border-[#304FFE] focus:ring-1 focus:ring-[#304FFE] outline-none min-h-[120px] resize-none"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-[#1A2B6B]">Tỷ lệ khung hình</label>
                    <div className="flex gap-4">
                        <button 
                            onClick={() => setAspectRatio('16:9')}
                            className={`flex-1 py-3 px-4 rounded-lg border text-sm font-medium transition-all
                            ${aspectRatio === '16:9' ? 'bg-[#304FFE] text-white border-[#304FFE]' : 'bg-white border-gray-200 text-gray-600 hover:border-[#304FFE]'}`}
                        >
                            Ngang (16:9)
                        </button>
                        <button 
                            onClick={() => setAspectRatio('9:16')}
                            className={`flex-1 py-3 px-4 rounded-lg border text-sm font-medium transition-all
                            ${aspectRatio === '9:16' ? 'bg-[#304FFE] text-white border-[#304FFE]' : 'bg-white border-gray-200 text-gray-600 hover:border-[#304FFE]'}`}
                        >
                            Dọc (9:16)
                        </button>
                    </div>
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={loading || !prompt}
                    className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all
                        ${loading || !prompt 
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'bg-[#304FFE] text-white hover:bg-[#1A2B6B] shadow-md hover:shadow-lg'
                        }`}
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Video />}
                    Tạo Video
                </button>

                {error && (
                    <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm flex items-start gap-2">
                        <AlertCircle size={16} className="mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}
            </div>

            <div className="bg-black rounded-xl flex items-center justify-center p-4 relative min-h-[400px]">
                {loading ? (
                    <div className="text-white flex flex-col items-center gap-4">
                        <Loader2 className="animate-spin text-[#304FFE]" size={48} />
                        <p className="text-gray-400 animate-pulse">{status}</p>
                    </div>
                ) : videoUri ? (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                        <video 
                            src={videoUri} 
                            controls 
                            autoPlay 
                            loop 
                            className="max-h-[500px] w-full object-contain rounded-lg"
                        />
                        <a 
                            href={videoUri} 
                            download="generated-video.mp4"
                            className="mt-4 text-white text-sm hover:text-[#304FFE] flex items-center gap-2"
                        >
                            <Download size={16} /> Tải Video
                        </a>
                    </div>
                ) : (
                    <div className="text-gray-600 flex flex-col items-center gap-3">
                        <Video size={48} className="opacity-20" />
                        <p>Video kết quả sẽ xuất hiện ở đây</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
}