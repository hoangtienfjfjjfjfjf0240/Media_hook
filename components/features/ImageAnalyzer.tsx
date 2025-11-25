import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Upload, ScanLine, Loader2, Image as ImageIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  apiKey: string;
}

export default function ImageAnalyzer({ apiKey }: Props) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setAnalysis('');
    }
  };

  const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.readAsDataURL(file);
    });
    return {
      inlineData: {
        data: await base64EncodedDataPromise as string,
        mimeType: file.type,
      },
    };
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;

    setLoading(true);
    setAnalysis('');

    try {
      const ai = new GoogleGenAI({ apiKey });
      const imagePart = await fileToGenerativePart(imageFile);
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
            parts: [
                imagePart,
                { text: "Analyze this image in detail. Describe what you see, identifying objects, colors, styles, and any text present." }
            ]
        }
      });

      setAnalysis(response.text || "Không tạo được phân tích.");

    } catch (err: any) {
      setAnalysis(`Lỗi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[600px]">
        <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#1A2B6B]">Phân Tích Ảnh</h2>
            <p className="text-gray-500">Hiểu nội dung hình ảnh với Gemini 3 Pro.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
            <div className="flex flex-col gap-4">
                <div className="border-2 border-dashed border-gray-200 rounded-xl flex-1 min-h-[300px] flex flex-col items-center justify-center bg-gray-50 relative overflow-hidden group">
                    {previewUrl ? (
                        <img src={previewUrl} alt="To Analyze" className="w-full h-full object-contain p-4" />
                    ) : (
                        <div className="text-center text-gray-400 p-8">
                            <Upload size={48} className="mx-auto mb-4 opacity-50" />
                            <p>Tải ảnh lên để phân tích</p>
                        </div>
                    )}
                    <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                </div>
                <button
                    onClick={handleAnalyze}
                    disabled={loading || !imageFile}
                    className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all
                        ${loading || !imageFile 
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                        : 'bg-[#304FFE] text-white hover:bg-[#1A2B6B] shadow-md hover:shadow-lg'
                        }`}
                >
                    {loading ? <Loader2 className="animate-spin" /> : <ScanLine />}
                    Phân Tích Ảnh
                </button>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 overflow-y-auto max-h-[600px] border border-gray-100">
                <h3 className="text-[#1A2B6B] font-bold mb-4 flex items-center gap-2">
                    <ImageIcon size={18} /> Kết Quả Phân Tích
                </h3>
                {loading ? (
                    <div className="space-y-4 animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 rounded w-full"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                    </div>
                ) : analysis ? (
                    <div className="prose prose-blue max-w-none text-gray-800">
                        <ReactMarkdown>{analysis}</ReactMarkdown>
                    </div>
                ) : (
                    <p className="text-gray-400 italic">Chi tiết phân tích sẽ xuất hiện ở đây...</p>
                )}
            </div>
        </div>
    </div>
  );
}