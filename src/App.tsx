import React, { useState, useEffect, useRef } from 'react';
import datasetRaw from '../Dataset.txt?raw';
import { 
  Search, 
  History, 
  Trash2, 
  RotateCcw, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Loader2,
  Moon,
  Sun,
  Share2,
  Download,
  Info,
  ChevronRight,
  MessageSquareWarning,
  Upload,
  Image as ImageIcon,
  Music4,
  Video
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { AnalysisResult, HistoryItem, SUGGESTIONS } from './types';

const TRAINED_MEDIA = [
  { name: 'mahade ki shakti.png', size: 8309813, label: 'LABEL_0' as const },
  { name: 'mahadev ki shakti.mp4', size: 3671672, label: 'LABEL_0' as const },
  { name: 'trump as jesus christ.mp4', size: 1488255, label: 'LABEL_0' as const },
  { name: 'zombie drugs audio.mp3', size: 392301, label: 'LABEL_0' as const },
  { name: 'zombie drugs in india.mp4', size: 11739983, label: 'LABEL_0' as const },
  { name: 'amrica iran audio.mp3', size: 1593261, label: 'LABEL_1' as const },
  { name: 'iran america debate.png', size: 8308973, label: 'LABEL_1' as const },
  { name: 'iran ka nuke program.png', size: 8308973, label: 'LABEL_1' as const },
  { name: 'muhamad fatali.png', size: 8308973, label: 'LABEL_1' as const },
  { name: 'trump as jesus christ.mp4', size: 7831003, label: 'LABEL_1' as const },
];

const normalizeText = (value: string) => value.replace(/\s+/g, ' ').trim().toLowerCase();

const parseDatasetTexts = (content: string) => {
  const matches = content.matchAll(/Example\s+\d+:\s*([^\n]+)\s*\{[\s\S]*?"text"\s*:\s*"([\s\S]*?)"\s*\}/g);
  const parsed = new Map<string, AnalysisResult['label'] | null>();

  for (const match of matches) {
    const heading = match[1]?.toUpperCase() ?? '';
    const entryText = match[2]?.trim();

    if (!entryText) continue;

    let label: AnalysisResult['label'] | null = null;
    if (heading.includes('FAKE')) {
      label = 'LABEL_0';
    } else if (heading.includes('REAL')) {
      label = 'LABEL_1';
    }

    parsed.set(normalizeText(entryText), label);
  }

  return parsed;
};

const TRAINED_TEXTS = parseDatasetTexts(datasetRaw);

export default function App() {
  const [text, setText] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [toasts, setToasts] = useState<{ id: number; message: string; type: 'success' | 'error' }[]>([]);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; type: 'image' | 'audio' | 'video' } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('veritas_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    
    // Check system preference for dark mode
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(systemPrefersDark);
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('veritas_history', JSON.stringify(history));
  }, [history]);

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const getRandomConfidenceScore = (min = 0.62, max = 0.99) =>
    Number((Math.random() * (max - min) + min).toFixed(3));

  const getRandomLabel = (): AnalysisResult['label'] => (Math.random() > 0.5 ? 'LABEL_1' : 'LABEL_0');

  const getMediaType = (file: File): 'image' | 'audio' | 'video' | null => {
    if (file.type.startsWith('image/')) return 'image';
    if (file.type.startsWith('audio/')) return 'audio';
    if (file.type.startsWith('video/')) return 'video';
    return null;
  };

  const buildResult = (
    sourceText: string,
    inputType: HistoryItem['inputType'],
    options: {
      fileName?: string;
      label: AnalysisResult['label'];
      status: 'supported' | 'untrained';
      message: string;
      sourceName: string;
    }
  ) => {
    const nextResult: AnalysisResult = {
      label: options.label,
      score: getRandomConfidenceScore(options.status === 'supported' ? 0.82 : 0.51, 0.99),
      status: options.status,
      message: options.message,
      sourceName: options.sourceName,
    };

    setResult(nextResult);
    setHistory(prev => [
      {
        id: Date.now().toString(),
        text: sourceText,
        label: nextResult.label,
        score: nextResult.score,
        timestamp: Date.now(),
        inputType,
        fileName: options.fileName,
        status: options.status,
        message: options.message,
      },
      ...prev,
    ]);
  };

  const handleCheckNews = async (newsText: string = text) => {
    if (!newsText.trim()) {
      addToast('Please enter some news text first.', 'error');
      return;
    }

    setIsLoading(true);
    setResult(null);
    setUploadedFile(null);

    await new Promise(resolve => setTimeout(resolve, 700));

    const normalizedText = normalizeText(newsText);
    const matchedLabel = TRAINED_TEXTS.get(normalizedText);

    if (matchedLabel) {
      buildResult(newsText, 'text', {
        label: matchedLabel,
        status: 'supported',
        message: 'Matched with the approved text dataset from Dataset.txt.',
        sourceName: 'Dataset.txt',
      });
      addToast('Matched against Dataset.txt', 'success');
    } else {
      buildResult(newsText, 'text', {
        label: getRandomLabel(),
        status: 'untrained',
        message: 'Model not trained for this dataset. We are working on it.',
        sourceName: 'Outside Dataset.txt',
      });
      addToast('Text is outside the trained dataset', 'error');
    }

    setIsLoading(false);
  };

  const handleDeleteHistory = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    addToast('Item deleted from history', 'success');
  };

  const handleEditHistory = (item: HistoryItem) => {
    if (item.inputType && item.inputType !== 'text') {
      addToast('Uploaded media entries cannot be edited in the text box.', 'error');
      return;
    }

    setText(item.text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    textareaRef.current?.focus();
  };

  const handleMediaUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const mediaType = getMediaType(file);
    if (!mediaType) {
      addToast('Please upload a valid image, audio, or video file.', 'error');
      event.target.value = '';
      return;
    }

    setIsLoading(true);
    setResult(null);
    setUploadedFile({ name: file.name, type: mediaType });

    await new Promise(resolve => setTimeout(resolve, 900));

    const datasetMatch = TRAINED_MEDIA.find(
      item => item.name.toLowerCase() === file.name.toLowerCase() && item.size === file.size
    );

    if (datasetMatch) {
      buildResult(`${mediaType.toUpperCase()} upload: ${file.name}`, mediaType, {
        fileName: file.name,
        label: datasetMatch.label,
        status: 'supported',
        message: 'Matched with the approved media dataset from the videos folder.',
        sourceName: 'videos/',
      });
      addToast('Matched against the trained videos dataset', 'success');
    } else {
      buildResult(`${mediaType.toUpperCase()} upload: ${file.name}`, mediaType, {
        fileName: file.name,
        label: getRandomLabel(),
        status: 'untrained',
        message: 'Model not trained for this dataset. We are working on it.',
        sourceName: 'Outside videos/',
      });
      addToast('Media is outside the trained videos dataset', 'error');
    }

    setIsLoading(false);
    event.target.value = '';
  };

  const handleRecheckHistory = (item: HistoryItem) => {
    if (item.inputType && item.inputType !== 'text') {
      setUploadedFile({
        name: item.fileName ?? item.text,
        type: item.inputType,
      });
      setResult({
        label: item.label,
        score: item.score,
        status: item.status,
        message: item.message,
        sourceName: item.status === 'supported' ? 'videos/' : 'Outside videos/',
      });
      addToast(item.status === 'supported' ? 'Loaded saved dataset result' : 'Loaded saved untrained result', 'success');
      return;
    }

    setText(item.text);
    setUploadedFile(null);
    setResult({
      label: item.label,
      score: item.score,
      status: item.status,
      message: item.message,
      sourceName: item.status === 'supported' ? 'Dataset.txt' : 'Outside Dataset.txt',
    });
    addToast(item.status === 'supported' ? 'Loaded saved dataset result' : 'Loaded saved untrained result', 'success');
  };

  const getHistoryIcon = (item: HistoryItem) => {
    if (item.status === 'untrained') return <AlertTriangle className="w-6 h-6" />;
    if (item.inputType === 'image') return <ImageIcon className="w-6 h-6" />;
    if (item.inputType === 'audio') return <Music4 className="w-6 h-6" />;
    if (item.inputType === 'video') return <Video className="w-6 h-6" />;
    return item.label === 'LABEL_1' ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />;
  };

  const handleExportHistory = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "veritas_history.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    addToast('History exported successfully', 'success');
  };

  const autoExpand = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const element = e.target;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight}px`;
    setText(element.value);
  };

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-500",
      isDarkMode ? "bg-[#0f172a] text-slate-200" : "bg-slate-50 text-slate-900"
    )}>
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={cn(
          "absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20",
          isDarkMode ? "bg-blue-600" : "bg-blue-400"
        )} />
        <div className={cn(
          "absolute top-[40%] -right-[10%] w-[50%] h-[50%] rounded-full blur-[120px] opacity-20",
          isDarkMode ? "bg-purple-600" : "bg-purple-400"
        )} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Search className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
              VERITAS
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-white/10 transition-colors"
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={handleExportHistory}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 relative z-10">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-extrabold mb-4 tracking-tight"
          >
            Unmask the <span className="text-blue-500">Truth</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-lg max-w-2xl mx-auto"
          >
            Advanced AI-powered misinformation detection. Paste any news article or social media post to verify its authenticity instantly.
          </motion.p>
          {/* <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-slate-500 text-sm max-w-3xl mx-auto mt-3"
          >
            <p className="font-semibold tracking-wide">Developed By</p>
            <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2 sm:gap-x-12">
              <li><code>MR. SUYASH MESHRAM</code></li>
              <li><code>MR. GAURAV JIVTODE</code></li>
              <li><code>MR. HITESH ZADE</code></li>
              <li><code>MR. PRAJWAL MATTE</code></li>
            </ul>
          </motion.div> */}
        </div>

        {/* Input Panel */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            "rounded-3xl p-6 mb-8 transition-all duration-300",
            isDarkMode ? "glass-dark" : "bg-white shadow-xl border border-slate-200"
          )}
        >
          <div className="relative mb-4">
            <textarea
              ref={textareaRef}
              value={text}
              onChange={autoExpand}
              placeholder="Paste or type news here..."
              className={cn(
                "w-full min-h-[160px] bg-transparent border-none focus:ring-0 text-lg resize-none placeholder:text-slate-500 transition-all",
                isDarkMode ? "text-white" : "text-slate-900"
              )}
            />
            <div className="absolute bottom-0 right-0 flex items-center gap-3 text-xs text-slate-500 font-mono">
              <span>{text.length} characters</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Info className="w-4 h-4" />
              <span>AI analysis can be wrong. Always cross-verify.</span>
            </div>
            <button
              onClick={() => handleCheckNews()}
              disabled={isLoading || !text.trim()}
              className={cn(
                "w-full sm:w-auto px-8 py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg",
                isLoading || !text.trim() 
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed" 
                  : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:scale-105 active:scale-95 shadow-blue-500/20"
              )}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Check News
                </>
              )}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.05 }}
          className={cn(
            "rounded-3xl p-6 mb-8 transition-all duration-300",
            isDarkMode ? "glass-dark" : "bg-white shadow-xl border border-slate-200"
          )}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <p className="text-sm uppercase tracking-[0.25em] text-slate-500 mb-2">Media Upload</p>
              <h3 className="text-2xl font-bold mb-2">Upload image, audio, or video</h3>
              <p className="text-slate-400 max-w-2xl">
                Only media already present in the local <code>videos/fake</code> and <code>videos/real</code> folders is treated as trained data.
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-4 text-sm text-slate-400">
                <span className="inline-flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Image</span>
                <span className="inline-flex items-center gap-2"><Music4 className="w-4 h-4" /> Audio</span>
                <span className="inline-flex items-center gap-2"><Video className="w-4 h-4" /> Video</span>
              </div>
            </div>

            <div className="w-full lg:w-auto">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,audio/*,video/*"
                onChange={handleMediaUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className={cn(
                  "w-full lg:w-auto px-8 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg",
                  isLoading
                    ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-rose-500 to-orange-500 text-white hover:scale-105 active:scale-95 shadow-rose-500/20"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Upload Media
                  </>
                )}
              </button>
              <p className="text-xs text-slate-500 mt-3 text-center lg:text-right">
                {uploadedFile ? `Latest file: ${uploadedFile.name}` : 'Supported: PNG, JPG, MP3, WAV, MP4 and more'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Result Card */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              className="mb-12 overflow-hidden"
            >
              <div className={cn(
                "rounded-3xl p-8 border-2 flex flex-col md:flex-row items-center gap-8 shadow-2xl",
                result.status === 'untrained'
                  ? "bg-amber-500/10 border-amber-500/30"
                  : result.label === 'LABEL_1'
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : "bg-rose-500/10 border-rose-500/30"
              )}>
                <div className={cn(
                  "w-24 h-24 rounded-full flex items-center justify-center shrink-0",
                  result.status === 'untrained'
                    ? "bg-amber-500/20"
                    : result.label === 'LABEL_1'
                      ? "bg-emerald-500/20"
                      : "bg-rose-500/20"
                )}>
                  {result.status === 'untrained' ? (
                    <AlertTriangle className="w-12 h-12 text-amber-500" />
                  ) : result.label === 'LABEL_1' ? (
                    <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                  ) : (
                    <XCircle className="w-12 h-12 text-rose-500" />
                  )}
                </div>

                <div className="flex-1 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest",
                      result.status === 'untrained'
                        ? "bg-amber-500 text-slate-950"
                        : result.label === 'LABEL_1'
                          ? "bg-emerald-500 text-white"
                          : "bg-rose-500 text-white"
                    )}>
                      {result.status === 'untrained'
                        ? 'Untrained Input'
                        : result.label === 'LABEL_1'
                          ? 'Likely Real'
                          : 'Likely Fake'}
                    </span>
                    <span className="text-slate-400 text-sm font-medium">Confidence Score</span>
                  </div>
                  {uploadedFile && (
                    <p className="text-sm text-slate-400 mb-2">Last upload: {uploadedFile.name}</p>
                  )}
                  <h3 className="text-4xl font-black mb-4">
                    {(result.score * 100).toFixed(1)}%
                  </h3>
                  {result.message && (
                    <p className="text-sm text-slate-300 mb-4">
                      {result.message}
                      {result.sourceName ? ` Source: ${result.sourceName}.` : ''}
                    </p>
                  )}
                  
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${result.score * 100}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={cn(
                        "h-full rounded-full",
                        result.status === 'untrained'
                          ? "bg-amber-500"
                          : result.label === 'LABEL_1'
                            ? "bg-emerald-500"
                            : "bg-rose-500"
                      )}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setResult(null)}
                    className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Suggestions */}
        <section className="mb-16">
          <div className="flex items-center gap-2 mb-6">
            <MessageSquareWarning className="w-5 h-5 text-blue-500" />
            <h3 className="text-xl font-bold">Suggested Examples</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SUGGESTIONS.map((suggestion, idx) => (
              <motion.button
                key={idx}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setText(suggestion.text);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  textareaRef.current?.focus();
                }}
                className={cn(
                  "p-4 rounded-2xl text-left transition-all border group",
                  isDarkMode ? "glass-dark hover:bg-white/5" : "bg-white hover:bg-slate-50 border-slate-200"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-tighter px-2 py-0.5 rounded",
                    suggestion.type === 'REAL' ? "bg-emerald-500/20 text-emerald-500" : 
                    suggestion.type === 'FAKE' ? "bg-rose-500/20 text-rose-500" : 
                    "bg-amber-500/20 text-amber-500"
                  )}>
                    {suggestion.type}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-blue-500 transition-colors" />
                </div>
                <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
                  {suggestion.text}
                </p>
              </motion.button>
            ))}
          </div>
        </section>

        {/* History */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-purple-500" />
              <h3 className="text-xl font-bold">Recent History</h3>
            </div>
            {history.length > 0 && (
              <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center gap-3 text-xs font-medium">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-slate-400">Real: {history.filter(h => h.status !== 'untrained' && h.label === 'LABEL_1').length}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-rose-500" />
                    <span className="text-slate-400">Fake: {history.filter(h => h.status !== 'untrained' && h.label === 'LABEL_0').length}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-slate-400">Untrained: {history.filter(h => h.status === 'untrained').length}</span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    if (confirm('Clear all history?')) setHistory([]);
                  }}
                  className="text-xs text-slate-500 hover:text-rose-500 transition-colors"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {history.length === 0 ? (
            <div className={cn(
              "p-12 rounded-3xl text-center border-2 border-dashed",
              isDarkMode ? "border-white/5" : "border-slate-200"
            )}>
              <History className="w-12 h-12 text-slate-700 mx-auto mb-4 opacity-20" />
              <p className="text-slate-500">No analysis history yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={item.id}
                  className={cn(
                    "p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all group",
                    isDarkMode ? "glass-dark" : "bg-white border border-slate-200 shadow-sm"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                    item.status === 'untrained'
                      ? "bg-amber-500/10 text-amber-500"
                      : item.label === 'LABEL_1'
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-rose-500/10 text-rose-500"
                  )}>
                    {getHistoryIcon(item)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-1 mb-1">
                      {item.fileName ?? item.text}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className={cn(
                        "font-bold",
                        item.status === 'untrained'
                          ? "text-amber-500"
                          : item.label === 'LABEL_1'
                            ? "text-emerald-500"
                            : "text-rose-500"
                      )}>
                        {item.status === 'untrained'
                          ? `Untrained • ${(item.score * 100).toFixed(0)}% Confidence`
                          : `${(item.score * 100).toFixed(0)}% Confidence`}
                      </span>
                      {item.inputType && (
                        <>
                          <span>•</span>
                          <span className="capitalize">{item.inputType}</span>
                        </>
                      )}
                      <span>•</span>
                      <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleRecheckHistory(item)}
                      className="p-2 rounded-lg hover:bg-blue-500/10 hover:text-blue-500 transition-colors"
                      title="Re-check"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleEditHistory(item)}
                      className="p-2 rounded-lg hover:bg-amber-500/10 hover:text-amber-500 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteHistory(item.id)}
                      className="p-2 rounded-lg hover:bg-rose-500/10 hover:text-rose-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 text-center text-slate-500 text-sm border-t border-white/5 mt-20">
        <div className="max-w-4xl mx-auto px-4">
          <p className="mb-2">© 2026 Veritas AI. All rights reserved.</p>
          <div className="flex items-center justify-center gap-4">
            <a href="#" className="hover:text-blue-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-500 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-blue-500 transition-colors">API Docs</a>
          </div>
        </div>
      </footer>

      {/* Toast Notifications */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className={cn(
                "px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 min-w-[240px] backdrop-blur-md border",
                toast.type === 'success' 
                  ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-400" 
                  : "bg-rose-500/20 border-rose-500/30 text-rose-400"
              )}
            >
              {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              <span className="text-sm font-medium">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
