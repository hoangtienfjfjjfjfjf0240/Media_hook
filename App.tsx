import React, { useState, useEffect } from 'react';
import { 
  Key, Lock, ArrowRight, ChevronRight, Search, 
  Wand2, Globe, MapPin, MessageSquare, Video, Image as ImageIcon,
  LayoutTemplate, Plus, X, Upload, CheckCircle2, ChevronLeft, Save
} from 'lucide-react';
import { AppItem, PsychographicProfile, AppStrategyData } from './types';

// Feature Components
import ImageEditor from './components/features/ImageEditor';
import SearchAgent from './components/features/SearchAgent';
import MapsAgent from './components/features/MapsAgent';
import ChatBot from './components/features/ChatBot';
import VideoGenerator from './components/features/VideoGenerator';
import ImageAnalyzer from './components/features/ImageAnalyzer';
import HookGenerator from './components/features/HookGenerator';

// --- DATA ---
const APPS_DATA: AppItem[] = [
  { id: "ios-remote-ios", name: "iOS Remote iOS" },
  { id: "ios-remote-roku", name: "iOS Remote Roku" },
  { id: "android-remote-roku-org", name: "Android Remote Roku Org" },
  { id: "android-remote-universal", name: "Android Remote Universal" },
  { id: "android-glitter", name: "Android Glitter" },
  { id: "android-cgt", name: "Android CGT" },
  { id: "cast-ios", name: "Cast iOS" },
  { id: "mira-cast", name: "Mira Cast" },
  { id: "android-file-recovery", name: "Android File Recovery" },
  { id: "ios-clean-ios", name: "iOS Clean iOS" },
  { id: "ios-qr-code", name: "iOS QR Code" },
  { id: "authenticator-app", name: "Authenticator App" },
  { id: "ios-ai-chat", name: "iOS AI Chat" },
  { id: "android-ai-chat", name: "Android AI Chat" },
  { id: "android-ai-chat-iap", name: "Android AI Chat IAP" },
  { id: "android-ai-chat-lumos", name: "Android AI Chat Lumos" },
  { id: "android-inotebook", name: "Android iNotebook" },
  { id: "ios-inotebook", name: "iOS iNotebook" },
  { id: "ios-translate", name: "iOS Translate" },
  { id: "android-translate-2", name: "Android Translate 2" },
  { id: "android-translate-3", name: "Android Translate 3" },
  { id: "pub-gamezay-translate", name: "Pub Gamezay Translate" },
  { id: "android-idrama", name: "Android iDrama" },
  { id: "ios-short-drama", name: "iOS Short Drama" },
  { id: "ios-heart-rate", name: "iOS Heart Rate" },
  { id: "ios-heart-rate-4", name: "iOS Heart Rate 4" },
  { id: "android-icardiac", name: "Android iCardiac" },
  { id: "ios-calorie", name: "iOS Calorie" },
  { id: "ios-sleeptracker", name: "iOS SleepTracker" }
];

const PSYCHOGRAPHIC_PROFILES: PsychographicProfile[] = [
  {
    id: "convenience-seeker",
    title: "The Convenience Seeker (Người Thích Tiện Lợi)",
    description: "Luôn tìm kiếm giải pháp nhanh nhất để thay thế các công cụ vật lý cồng kềnh (Remote, Scanner).",
    motivations: ["Tiết kiệm thời gian", "Đơn giản hóa cuộc sống", "Điều khiển tất cả trong một"],
    painPoints: ["Mất remote vật lý", "Quá nhiều thiết bị điều khiển", "Quy trình cài đặt phức tạp"]
  },
  {
    id: "productivity-pro",
    title: "The Productivity Pro (Chuyên Gia Hiệu Suất)",
    description: "Sử dụng công nghệ (AI Chat, Note, Translate) để tối ưu hóa công việc và học tập.",
    motivations: ["Làm việc thông minh hơn", "Truy cập thông tin tức thì", "Chính xác cao"],
    painPoints: ["Quá tải thông tin", "Bí ý tưởng viết lách", "Tốn thời gian cho tác vụ lặp lại"]
  },
  {
    id: "device-caretaker",
    title: "The Device Caretaker (Người Chăm Sóc Thiết Bị)",
    description: "Luôn lo lắng về tình trạng điện thoại, muốn máy luôn nhanh, sạch và bảo mật.",
    motivations: ["Điện thoại mượt mà", "Bảo mật dữ liệu cá nhân", "Giải phóng dung lượng"],
    painPoints: ["Điện thoại báo đầy bộ nhớ", "Máy giật lag khi chơi game/làm việc", "Sợ mất dữ liệu quan trọng"]
  },
  {
    id: "global-connector",
    title: "The Global Connector (Người Kết Nối Toàn Cầu)",
    description: "Thường xuyên du lịch hoặc giao tiếp quốc tế, cần công cụ để xóa bỏ rào cản ngôn ngữ.",
    motivations: ["Hiểu biết văn hóa", "Giao tiếp tự tin", "Du lịch dễ dàng"],
    painPoints: ["Bất đồng ngôn ngữ", "Dịch sai ngữ cảnh gây hiểu lầm", "Không đọc được menu/biển báo nước ngoài"]
  },
  {
    id: "health-monitor",
    title: "The Health Monitor (Người Theo Dõi Sức Khỏe)",
    description: "Quan tâm đến các chỉ số cơ thể (nhịp tim, calo) để duy trì lối sống lành mạnh.",
    motivations: ["Kiểm soát sức khỏe bản thân", "Phát hiện sớm bất thường", "Duy trì vóc dáng"],
    painPoints: ["Lo lắng về sức khỏe tim mạch", "Không có thiết bị đo chuyên dụng đắt tiền", "Khó theo dõi tiến trình tập luyện"]
  },
  {
    id: "entertainment-lover",
    title: "The Entertainment Lover (Người Yêu Giải Trí)",
    description: "Muốn trải nghiệm nội dung (Phim, Drama) với chất lượng cao nhất trên màn hình lớn.",
    motivations: ["Trải nghiệm hình ảnh to rõ", "Nội dung hấp dẫn, gây nghiện", "Xem cùng gia đình"],
    painPoints: ["Màn hình điện thoại quá nhỏ gây mỏi mắt", "Kết nối TV chập chờn", "Không tìm thấy nội dung hay để xem"]
  }
];

// --- TYPES & FEATURES ---
type FeatureId = 'image-edit' | 'search' | 'maps' | 'chat' | 'video' | 'analyze';

interface Feature {
  id: FeatureId;
  label: string;
  icon: React.ElementType;
}

const FEATURES: Feature[] = [
  { id: 'image-edit', label: 'Chỉnh Sửa Ảnh', icon: Wand2 },
  { id: 'search', label: 'Tìm Kiếm (Search)', icon: Globe },
  { id: 'maps', label: 'Bản Đồ (Maps)', icon: MapPin },
  { id: 'chat', label: 'Chat AI', icon: MessageSquare },
  { id: 'video', label: 'Tạo Video', icon: Video },
  { id: 'analyze', label: 'Phân Tích Ảnh', icon: ImageIcon },
];

export default function MediaHookApp() {
  // --- STATE ---
  const [apiKey, setApiKey] = useState('');
  const [keyInput, setKeyInput] = useState('');
  
  // Navigation State
  const [selectedApp, setSelectedApp] = useState<AppItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'strategy' | 'hook-gen' | 'studio'>('strategy');
  const [selectedAI, setSelectedAI] = useState<FeatureId | null>(null);

  // Data Persistence State (Keyed by App ID)
  const [strategies, setStrategies] = useState<Record<string, AppStrategyData>>({});

  // --- EFFECT: Load Key ---
  useEffect(() => {
    const storedKey = localStorage.getItem('mediahook_api_key');
    if (storedKey) {
      setApiKey(storedKey);
      setKeyInput(storedKey);
    }
    
    // Load strategies from local storage if needed (optional implementation)
    const storedStrategies = localStorage.getItem('mediahook_strategies');
    if (storedStrategies) {
        try {
            setStrategies(JSON.parse(storedStrategies));
        } catch (e) { console.error("Failed to load strategies", e); }
    }
  }, []);

  // Save strategies to local storage whenever they change
  useEffect(() => {
    if (Object.keys(strategies).length > 0) {
        localStorage.setItem('mediahook_strategies', JSON.stringify(strategies));
    }
  }, [strategies]);

  // --- HANDLERS ---
  const handleSaveKey = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setKeyInput(val);
    if (val.trim().length > 0) {
      localStorage.setItem('mediahook_api_key', val);
      setApiKey(val);
    } else {
      localStorage.removeItem('mediahook_api_key');
      setApiKey('');
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && selectedApp) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            // Add to photos array
            const current = strategies[selectedApp.id] || { productDescription: '', photos: [], selectedPersonas: [] };
            const newPhotos = [...current.photos, base64String].slice(0, 3); // Limit to 3
            updateCurrentStrategy({ photos: newPhotos });
        };
        reader.readAsDataURL(file);
    }
  };

  // Helper to update current app's strategy data
  const updateCurrentStrategy = (update: Partial<AppStrategyData>) => {
    if (!selectedApp) return;
    setStrategies(prev => ({
        ...prev,
        [selectedApp.id]: {
            ...(prev[selectedApp.id] || { productDescription: '', photos: [], selectedPersonas: [] }),
            ...update
        }
    }));
  };

  // Get current app data safely
  const currentData = selectedApp ? (strategies[selectedApp.id] || { 
      productDescription: '', 
      photos: [], 
      selectedPersonas: [] 
  }) : { productDescription: '', photos: [], selectedPersonas: [] };

  const filteredApps = APPS_DATA.filter(app => 
    app.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isLocked = !apiKey || apiKey.trim() === '';

  // --- VIEW: AI TOOL RENDERER ---
  const renderAITool = () => {
    if (!selectedAI) return null;
    let Component;
    switch (selectedAI) {
      case 'image-edit': Component = ImageEditor; break;
      case 'search': Component = SearchAgent; break;
      case 'maps': Component = MapsAgent; break;
      case 'chat': Component = ChatBot; break;
      case 'video': Component = VideoGenerator; break;
      case 'analyze': Component = ImageAnalyzer; break;
      default: Component = null;
    }
    return Component ? <Component apiKey={apiKey} /> : null;
  };

  // --- VIEW: WORKSPACE (When App Selected) ---
  if (selectedApp) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] text-zinc-900 flex flex-col font-sans">
        {/* Workspace Header */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-40 shadow-sm">
          <div className="flex items-center gap-4">
             <button 
                onClick={() => { setSelectedApp(null); setSelectedAI(null); setActiveTab('strategy'); }}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
             >
                <ChevronLeft size={20} />
             </button>
             <div className="flex flex-col">
                <span className="text-[#1A2B6B] font-extrabold text-lg leading-tight tracking-tight">MediaHook Workspace</span>
                <span className="text-[#304FFE] font-bold text-sm">{selectedApp.name}</span>
             </div>
          </div>
          
          <div className="flex bg-gray-100 p-1 rounded-lg">
             <button 
                onClick={() => { setActiveTab('strategy'); setSelectedAI(null); }}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === 'strategy' ? 'bg-white text-[#1A2B6B] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
             >
                1. Chiến Lược
             </button>
             <button 
                onClick={() => { setActiveTab('hook-gen'); setSelectedAI(null); }}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === 'hook-gen' ? 'bg-white text-[#1A2B6B] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
             >
                2. Hook Gen
             </button>
             <button 
                onClick={() => setActiveTab('studio')}
                className={`px-4 py-1.5 rounded-md text-sm font-semibold transition-all ${activeTab === 'studio' ? 'bg-white text-[#1A2B6B] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
             >
                3. AI Studio
             </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
           <div className="max-w-7xl mx-auto">
              
              {/* TAB 1: STRATEGY BOARD */}
              {activeTab === 'strategy' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    
                    {/* SECTION 1: Description & Photos */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* 1a. Product Description */}
                        <section className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-[#1A2B6B] font-bold text-lg mb-4">
                               1a. Mô Tả Ứng Dụng (App Description)
                            </h3>
                            <textarea
                                value={currentData.productDescription}
                                onChange={(e) => updateCurrentStrategy({ productDescription: e.target.value })}
                                placeholder={`Tên Ứng Dụng: ${selectedApp.name}\n\nTính năng chính:\n- Điều khiển TV không cần remote vật lý\n- Dọn dẹp rác, tăng tốc điện thoại\n- Chat AI thông minh...\n\nLợi ích cốt lõi:\n* Tiện lợi, có sẵn trong điện thoại\n* Miễn phí, dễ sử dụng`}
                                className="w-full h-[250px] p-4 border border-gray-200 rounded-lg focus:outline-none focus:border-[#304FFE] focus:ring-1 focus:ring-[#304FFE] resize-none text-sm leading-relaxed"
                            />
                        </section>

                        {/* 1b. Product Photos */}
                        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-[#1A2B6B] font-bold text-lg mb-4">
                               1b. Ảnh Màn Hình / Icon (Tùy chọn, tối đa 3)
                            </h3>
                            <div className="flex gap-2 h-[200px]">
                                {[0, 1, 2].map((idx) => (
                                    <div key={idx} className="flex-1 relative border-2 border-dashed border-gray-200 rounded-lg bg-gray-50 hover:bg-gray-100 hover:border-[#304FFE] transition-all flex flex-col items-center justify-center cursor-pointer text-gray-400 group overflow-hidden">
                                        {currentData.photos[idx] ? (
                                            <>
                                                <img src={currentData.photos[idx]} alt="uploaded" className="w-full h-full object-cover" />
                                                <button 
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        const newPhotos = [...currentData.photos];
                                                        newPhotos.splice(idx, 1);
                                                        updateCurrentStrategy({ photos: newPhotos });
                                                    }}
                                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                    <X size={12} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <Upload size={20} className="group-hover:text-[#304FFE] mb-2" />
                                                <span className="text-xs font-medium text-center px-1">Thêm Ảnh</span>
                                                <input 
                                                    type="file" 
                                                    accept="image/*"
                                                    onChange={handlePhotoUpload}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                />
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    {/* SECTION 2: Psychographic Audience */}
                    <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                        <h3 className="text-[#1A2B6B] font-bold text-lg mb-6">
                           2. Chọn Khán Giả Mục Tiêu (Psychographic Audience)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {PSYCHOGRAPHIC_PROFILES.map(profile => {
                                const isSelected = currentData.selectedPersonas.includes(profile.id);
                                return (
                                    <div 
                                        key={profile.id}
                                        onClick={() => {
                                            const newSelected = isSelected 
                                                ? currentData.selectedPersonas.filter(id => id !== profile.id)
                                                : [...currentData.selectedPersonas, profile.id];
                                            updateCurrentStrategy({ selectedPersonas: newSelected });
                                        }}
                                        className={`
                                            relative p-6 rounded-xl border-2 transition-all cursor-pointer hover:shadow-md
                                            ${isSelected 
                                                ? 'border-[#304FFE] bg-blue-50/10 shadow-md ring-1 ring-[#304FFE]' 
                                                : 'border-gray-100 bg-white hover:border-blue-200'
                                            }
                                        `}
                                    >
                                        {isSelected && (
                                            <div className="absolute top-4 right-4 text-[#304FFE]">
                                                <CheckCircle2 size={24} fill="currentColor" className="text-white" />
                                            </div>
                                        )}
                                        
                                        <h4 className="text-lg font-bold text-[#1A2B6B] mb-2">{profile.title}</h4>
                                        <p className="text-sm text-gray-600 mb-4 min-h-[60px]">{profile.description}</p>
                                        
                                        <div className="space-y-3">
                                            <div>
                                                <span className="text-xs font-bold text-green-600 uppercase tracking-wide">Động Lực (Motivations)</span>
                                                <ul className="mt-1 space-y-1">
                                                    {profile.motivations.map((m, i) => (
                                                        <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                                                            <span className="w-1 h-1 rounded-full bg-green-500 mt-1.5 flex-shrink-0"></span>
                                                            {m}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <span className="text-xs font-bold text-red-600 uppercase tracking-wide">Nỗi Đau (Pain Points)</span>
                                                <ul className="mt-1 space-y-1">
                                                    {profile.painPoints.map((p, i) => (
                                                        <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                                                            <span className="w-1 h-1 rounded-full bg-red-500 mt-1.5 flex-shrink-0"></span>
                                                            {p}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </section>

                    <div className="flex justify-end">
                        <button 
                            onClick={() => setActiveTab('hook-gen')}
                            className="bg-[#304FFE] text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-[#1A2B6B] transition-all flex items-center gap-2"
                        >
                            Tiếp theo: Tạo Hook Ideas <ArrowRight size={20} />
                        </button>
                    </div>

                </div>
              )}

              {/* TAB 2: HOOK GENERATOR */}
              {activeTab === 'hook-gen' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                      <HookGenerator 
                          apiKey={apiKey}
                          appName={selectedApp.name}
                          strategyData={currentData}
                          allProfiles={PSYCHOGRAPHIC_PROFILES}
                      />
                  </div>
              )}

              {/* TAB 3: AI STUDIO */}
              {activeTab === 'studio' && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                      {!selectedAI ? (
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {FEATURES.map((feat) => (
                                <button
                                    key={feat.id}
                                    onClick={() => setSelectedAI(feat.id)}
                                    disabled={isLocked}
                                    className={`
                                        flex flex-col items-center justify-center p-8 rounded-xl border transition-all duration-200 gap-4
                                        ${isLocked 
                                        ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed' 
                                        : 'bg-white border-gray-200 text-gray-700 hover:border-[#304FFE] hover:shadow-lg hover:-translate-y-1'
                                        }
                                    `}
                                >
                                    <div className={`p-4 rounded-full ${isLocked ? 'bg-gray-200' : 'bg-[#E8EAF6] text-[#304FFE]'}`}>
                                        <feat.icon size={28} />
                                    </div>
                                    <div className="text-center">
                                        <span className="font-bold text-lg block mb-1">{feat.label}</span>
                                        <span className="text-xs text-gray-400">Powered by Gemini</span>
                                    </div>
                                </button>
                            ))}
                         </div>
                      ) : (
                          <div>
                              <button 
                                onClick={() => setSelectedAI(null)}
                                className="mb-4 flex items-center text-sm text-gray-500 hover:text-[#304FFE] transition-colors"
                              >
                                  <ChevronLeft size={16} className="mr-1" /> Quay lại công cụ
                              </button>
                              {renderAITool()}
                          </div>
                      )}
                  </div>
              )}
           </div>
        </main>
      </div>
    );
  }

  // --- VIEW: LANDING PAGE (App Selection) ---
  return (
    <div className="min-h-screen bg-white text-[#202020] font-sans flex flex-col items-center py-20 overflow-y-auto scroll-smooth">
      
      {/* HEADER */}
      <div className="text-center mb-10 max-w-3xl px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 className="text-[48px] leading-tight font-extrabold text-[#1A2B6B] mb-4 tracking-tight">
          MediaHook
        </h1>
        <p className="text-[20px] text-gray-500 font-medium">
            Chọn một ứng dụng để bắt đầu lên chiến lược
        </p>
      </div>

      {/* SEARCH */}
      <div className="w-full max-w-[600px] px-6 mb-8 relative animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
         <Search className="absolute left-10 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
         <input 
            type="text"
            placeholder="Tìm kiếm ứng dụng (ví dụ: 'Remote', 'Chat')..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={isLocked}
            className="w-full h-14 pl-12 pr-4 rounded-full border border-gray-200 shadow-sm focus:outline-none focus:border-[#304FFE] focus:ring-1 focus:ring-[#304FFE] text-lg bg-gray-50 focus:bg-white transition-all"
         />
      </div>

      {/* APP GRID */}
      <div className="w-full max-w-[1000px] px-6 mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredApps.map((app) => (
            <button
              key={app.id}
              onClick={() => !isLocked && setSelectedApp(app)}
              disabled={isLocked}
              className={`
                group relative h-[80px] w-full rounded-xl border flex items-center justify-between px-5 text-left transition-all duration-200
                ${isLocked 
                  ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed' 
                  : 'bg-white border-[#E5E5E5] text-[#333] hover:shadow-md hover:border-[#304FFE] active:bg-gray-50'
                }
              `}
            >
              <span className="font-semibold text-sm line-clamp-2 leading-tight group-hover:text-[#304FFE]">{app.name}</span>
              {isLocked ? (
                  <Lock size={14} className="text-gray-300 flex-shrink-0" />
              ) : (
                  <ArrowRight size={14} className="text-gray-300 group-hover:text-[#304FFE] opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1 flex-shrink-0" />
              )}
            </button>
          ))}
          {filteredApps.length === 0 && (
              <div className="col-span-full text-center py-10 text-gray-400">
                  Không tìm thấy ứng dụng nào khớp với "{searchTerm}"
              </div>
          )}
        </div>
      </div>

      {/* API KEY SECTION */}
      <div className="w-full max-w-[500px] px-6 flex flex-col gap-4 relative animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300 mt-auto">
        <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Key size={18} className={keyInput ? "text-[#304FFE]" : "text-gray-400 group-hover:text-[#304FFE]"} />
            </div>
            <input
            type="password"
            value={keyInput}
            onChange={handleSaveKey}
            placeholder="Nhập Gemini API Key để mở khóa"
            className="
                w-full h-[50px] pl-12 pr-4 
                bg-white border border-[#E5E5E5] rounded-xl 
                text-[14px] text-[#202020] placeholder-gray-400
                focus:outline-none focus:border-[#304FFE] focus:ring-1 focus:ring-[#304FFE]
                transition-all shadow-sm group-hover:shadow-md
            "
            />
            {!isLocked && (
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none animate-in fade-in">
                    <ArrowRight size={18} className="text-[#304FFE]" />
                </div>
            )}
        </div>
        <p className="text-center text-[12px] text-[#6C6C6C]">
            Chưa có key? <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-[#304FFE] font-semibold hover:underline">Lấy API key tại đây.</a>
        </p>
      </div>

    </div>
  );
}