import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Upload, Wand2, Loader2, Download, Image as ImageIcon } from 'lucide-react';

interface Props {
  apiKey: string;
}

export default function ImageEditor({ apiKey }: Props) {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultImage(null);
      setError(null);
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

  const handleGenerate = async () => {
    if (!imageFile || !prompt) return;

    setLoading(true);
    setError(null);
    setResultImage(null);

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      const imagePart = await fileToGenerativePart(imageFile);
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                imagePart,
                { text: prompt }
            ]
        }
      });

      // Gemini 2.5 Flash Image returns image in the parts
      let foundImage = false;
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64EncodeString = part.inlineData.data;
                setResultImage(`data:image/png;base64,${base64EncodeString}`);
                foundImage = true;
                break;
            }
        }
      }

      if (!foundImage) {
          setError("Không tạo được ảnh. Mô hình có thể đã từ chối yêu cầu hoặc chỉ trả về văn bản.");
      }

    } catch (err: any) {
      setError(err.message || 'Đã xảy ra lỗi trong quá trình tạo ảnh.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[600px]">
      <div className="flex flex-col gap-6">
        <div className="border-b pb-4">
            <h2 className="text-2xl font-bold text-[#1A2B6B]">Trình Chỉnh Sửa Ảnh AI</h2>
            <p className="text-gray-500">Chỉnh sửa ảnh bằng ngôn ngữ tự nhiên với Gemini 2.5 Flash.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Input */}
          <div className="space-y-6">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors relative min-h-[300px]">
              {previewUrl ? (
                <img src={previewUrl} alt="Original" className="max-h-[300px] object-contain rounded-md shadow-sm" />
              ) : (
                <div className="text-center text-gray-400">
                  <Upload size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Nhấn hoặc kéo thả để tải ảnh lên</p>
                </div>
              )}
              <input 
                type="file" 
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-[#1A2B6B] uppercase tracking-wide">Yêu cầu chỉnh sửa</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="ví dụ: 'Thêm bộ lọc cổ điển', 'Làm tuyết rơi', 'Xóa người ở nền'..."
                className="w-full p-4 rounded-xl border border-gray-200 focus:border-[#304FFE] focus:ring-1 focus:ring-[#304FFE] outline-none min-h-[100px] resize-none"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading || !imageFile || !prompt}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all
                ${loading || !imageFile || !prompt 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'bg-[#304FFE] text-white hover:bg-[#1A2B6B] shadow-md hover:shadow-lg'
                }`}
            >
              {loading ? <Loader2 className="animate-spin" /> : <Wand2 />}
              {loading ? 'Đang tạo...' : 'Tạo Chỉnh Sửa'}
            </button>
            
            {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm">
                    {error}
                </div>
            )}
          </div>

          {/* Right Column: Output */}
          <div className="bg-gray-900 rounded-xl flex items-center justify-center p-4 relative min-h-[400px]">
             {resultImage ? (
                 <div className="relative w-full h-full flex flex-col items-center justify-center">
                     <img src={resultImage} alt="Edited Result" className="max-h-[500px] object-contain rounded-lg shadow-2xl" />
                     <a 
                        href={resultImage} 
                        download="edited-image.png"
                        className="absolute bottom-4 right-4 bg-white text-black p-3 rounded-full hover:bg-gray-200 shadow-lg"
                        title="Tải về"
                     >
                        <Download size={20} />
                     </a>
                 </div>
             ) : (
                 <div className="text-gray-500 flex flex-col items-center gap-3">
                     <ImageIcon size={48} className="opacity-20" />
                     <p>Ảnh kết quả sẽ xuất hiện ở đây</p>
                 </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}