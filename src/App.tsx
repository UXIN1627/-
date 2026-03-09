/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  TrendingUp, 
  Brain, 
  ShieldCheck, 
  Clock, 
  FileText, 
  BarChart3, 
  ArrowRight, 
  ChevronRight, 
  RotateCcw, 
  Download, 
  MessageSquare,
  AlertCircle,
  Loader2,
  X,
  Phone,
  Mail
} from "lucide-react";
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import Markdown from "react-markdown";
import { GoogleGenAI } from "@google/genai";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { QUESTIONS, getRiskLevel, RiskLevel } from "./constants";

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type Stage = "landing" | "assessment" | "loading" | "results";

interface Answers {
  [key: string]: number;
}

// --- Components ---

const LandingPage = ({ onStart }: { onStart: () => void }) => (
  <div className="min-h-screen bg-[#F8F9FA] relative overflow-hidden flex flex-col items-center justify-center p-6 text-center">
    {/* Dynamic Background Elements */}
    <div className="absolute inset-0 z-0">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          x: [0, 50, 0],
          y: [0, 30, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        style={{ backgroundColor: 'rgba(167, 243, 208, 0.3)' }}
        className="absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          x: [0, -40, 0],
          y: [0, 60, 0],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        style={{ backgroundColor: 'rgba(217, 249, 157, 0.2)' }}
        className="absolute top-1/2 -right-24 w-80 h-80 rounded-full blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          y: [0, -50, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        style={{ backgroundColor: 'rgba(204, 251, 241, 0.3)' }}
        className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full blur-3xl"
      />
      
      {/* Mesh Gradient Overlay */}
      <div 
        style={{ background: 'linear-gradient(to bottom right, rgba(6, 95, 70, 0.05), transparent, rgba(54, 83, 20, 0.05))' }}
        className="absolute inset-0" 
      />
    </div>

    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="max-w-2xl w-full relative z-10"
    >
      <div 
        style={{ backgroundColor: '#059669', boxShadow: '0 20px 25px -5px rgba(6, 95, 70, 0.2)' }}
        className="mb-8 inline-flex items-center justify-center p-4 rounded-3xl"
      >
        <TrendingUp className="w-8 h-8 text-white" />
      </div>
      <h1 className="text-4xl md:text-6xl font-bold text-[#065F46] mb-6 tracking-tight leading-tight">
        投資性格<br />科學量測系統
      </h1>
      <p className="text-xl text-[#475569] mb-12 font-medium max-w-lg mx-auto">
        基於實證學術模型，深度分析您的<span style={{ color: '#10B981' }}>理智</span>與<span style={{ color: '#10B981' }}>情緒</span>風險維度。
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {[
          { icon: Clock, label: "預計時間", value: "3-5 分鐘" },
          { icon: FileText, label: "題目數量", value: "13 題核心指標" },
          { icon: BarChart3, label: "結果包含", value: "五大風險等級" },
        ].map((item, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-lg border border-white/50 flex flex-col items-center"
          >
            <item.icon className="w-6 h-6 text-[#065F46] mb-3" />
            <span className="text-[10px] text-gray-400 uppercase tracking-widest mb-1 font-bold">{item.label}</span>
            <span className="text-sm font-bold text-[#065F46]">{item.value}</span>
          </motion.div>
        ))}
      </div>

      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={onStart}
        style={{ backgroundColor: '#065F46', boxShadow: '0 25px 50px -12px rgba(6, 95, 70, 0.3)' }}
        className="group relative text-white px-16 py-5 rounded-2xl font-bold text-xl overflow-hidden transition-all"
      >
        <span className="relative z-10 flex items-center gap-3">
          立即開始評估 <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
        </span>
        <div className="absolute inset-0 bg-gradient-to-r from-[#10B981] to-[#059669] opacity-0 group-hover:opacity-100 transition-opacity" />
      </motion.button>
    </motion.div>
  </div>
);

const Assessment = ({ 
  onComplete 
}: { 
  onComplete: (answers: Answers) => void 
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);

  const currentQuestion = QUESTIONS[currentIndex];
  const progress = ((currentIndex + 1) / QUESTIONS.length) * 100;

  const handleNext = () => {
    if (!answers[currentQuestion.id]) {
      setError("請先回答本題目");
      setTimeout(() => setError(null), 2000);
      return;
    }

    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete(answers);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      {/* Progress Bar */}
      <div style={{ backgroundColor: '#E5E7EB' }} className="w-full h-2 sticky top-0 z-50">
        <motion.div 
          style={{ backgroundColor: '#065F46' }}
          className="h-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div 
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="max-w-xl w-full bg-white p-8 md:p-12 rounded-3xl shadow-2xl border border-gray-100"
        >
          <div className="mb-8 flex justify-between items-center">
            <span className="text-xs font-bold text-[#065F46] tracking-widest uppercase">
              Question {currentIndex + 1} / {QUESTIONS.length}
            </span>
          </div>

          <h2 className="text-2xl font-bold text-[#065F46] mb-8 leading-tight">
            {currentQuestion.text}
          </h2>

          <div className="space-y-4 mb-12">
            {currentQuestion.options.map((option, i) => (
              <button
                key={i}
                onClick={() => setAnswers({ ...answers, [currentQuestion.id]: option.score })}
                className={cn(
                  "w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between group",
                  answers[currentQuestion.id] === option.score
                    ? "border-[#065F46] bg-[rgba(6,95,70,0.05)]"
                    : "border-[#F3F4F6] hover:border-[#6EE7B7] hover:bg-[#ECFDF5]"
                )}
              >
                <span className={cn(
                  "font-medium",
                  answers[currentQuestion.id] === option.score ? "text-[#065F46]" : "text-gray-600"
                )}>
                  {option.label}
                </span>
                <div className={cn(
                  "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                  answers[currentQuestion.id] === option.score
                    ? "border-[#065F46] bg-[#065F46]"
                    : "border-[#E5E7EB]"
                )}>
                  {answers[currentQuestion.id] === option.score && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="flex gap-4">
            {currentIndex > 0 && (
              <button
                onClick={handlePrev}
                style={{ borderColor: '#F3F4F6' }}
                className="flex-1 py-4 px-6 rounded-2xl border-2 text-gray-500 font-bold hover:bg-[#ECFDF5] transition-colors"
              >
                上一步
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex-[2] py-4 px-6 rounded-2xl bg-[#065F46] text-white font-bold hover:bg-[#047857] transition-colors flex items-center justify-center gap-2"
            >
              {currentIndex === QUESTIONS.length - 1 ? "查看結果" : "下一步"}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Toast Error */}
      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 z-50"
          >
            <AlertCircle className="w-5 h-5" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const LoadingState = () => {
  const [textIndex, setTextIndex] = useState(0);
  const texts = [
    "正在計算您的風險維度分值...",
    "正在與全球數據常模進行比對...",
    "Gemini AI 正在為您撰寫個人化建議...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % texts.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#065F46]/10 backdrop-blur-xl flex flex-col items-center justify-center p-6">
      <div className="relative">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 border-4 border-[#065F46]/20 border-t-[#065F46] rounded-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <Brain className="w-8 h-8 text-[#065F46]" />
        </div>
      </div>
      <motion.p 
        key={textIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mt-8 text-lg font-medium text-[#065F46]"
      >
        {texts[textIndex]}
      </motion.p>
    </div>
  );
};

const ResultsDashboard = ({ 
  answers, 
  onRestart 
}: { 
  answers: Answers; 
  onRestart: () => void 
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const totalScore = useMemo(() => Object.values(answers).reduce((a, b) => a + b, 0), [answers]);
  const riskInfo = getRiskLevel(totalScore);

  // Dimensions
  const investmentRisk = (answers["Q5"] || 0) + (answers["Q6"] || 0) + (answers["Q14"] || 0) + (answers["Q18"] || 0) + (answers["Q19"] || 0);
  const riskComfort = (answers["Q1"] || 0) + (answers["Q3"] || 0) + (answers["Q8"] || 0) + (answers["Q12"] || 0) + (answers["Q20"] || 0);
  const speculativeRisk = (answers["Q2"] || 0) + (answers["Q16"] || 0) + (answers["Q17"] || 0);

  const radarData = [
    { subject: "投資理智度", A: investmentRisk, B: 10, fullMark: 18 },
    { subject: "心理韌性", A: riskComfort, B: 12, fullMark: 20 },
    { subject: "投機傾向", A: speculativeRisk, B: 5, fullMark: 10 },
  ];

  const allocationData = useMemo(() => {
    if (totalScore >= 33) return [
      { name: "成長型股票", value: 75, color: "#065F46" },
      { name: "另類資產", value: 10, color: "#10B981" },
      { name: "防禦性資產", value: 15, color: "#84CC16" },
    ];
    if (totalScore >= 29) return [
      { name: "成長型股票", value: 60, color: "#065F46" },
      { name: "藍籌股", value: 25, color: "#10B981" },
      { name: "債券/現金", value: 15, color: "#84CC16" },
    ];
    if (totalScore >= 23) return [
      { name: "藍籌股", value: 40, color: "#065F46" },
      { name: "債券", value: 40, color: "#10B981" },
      { name: "現金", value: 20, color: "#84CC16" },
    ];
    if (totalScore >= 19) return [
      { name: "債券", value: 50, color: "#065F46" },
      { name: "定存/現金", value: 30, color: "#10B981" },
      { name: "藍籌股", value: 20, color: "#84CC16" },
    ];
    return [
      { name: "定存/現金", value: 70, color: "#065F46" },
      { name: "政府債券", value: 25, color: "#10B981" },
      { name: "藍籌股", value: 5, color: "#84CC16" },
    ];
  }, [totalScore]);

  const summary = useMemo(() => {
    if (totalScore >= 33) return "您是一名充滿活力的開拓者，具備極高的風險承受能力與市場洞察力。";
    if (totalScore >= 29) return "您是一名積極的增長追求者，能在波動中尋求超額回報。";
    if (totalScore >= 23) return "您是一名理性的穩健投資者，在風險與收益之間取得了良好的平衡。";
    if (totalScore >= 19) return "您是一名謹慎的守護者，優先考慮資產的安全與穩定。";
    return "您是一名極度保守的儲蓄者，極力避免任何可能的本金損失。";
  }, [totalScore]);

  // Helper to parse AI response into sections
  const parsedSections = useMemo(() => {
    if (!aiAnalysis) return null;
    const sections: { [key: string]: string } = {};
    const parts = aiAnalysis.split(/###\s+/);
    
    sections['intro'] = parts[0];
    
    parts.slice(1).forEach(part => {
      const lines = part.split('\n');
      const title = lines[0].trim();
      const content = lines.slice(1).join('\n').trim();
      sections[title] = content;
    });
    
    return sections;
  }, [aiAnalysis]);

  useEffect(() => {
    const fetchAiAnalysis = async () => {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const model = "gemini-3-flash-preview";
        
        const prompt = `
          你是一位專業的理財顧問。請根據以下投資性格測試結果，為使用者提供深入的診斷與建議。
          
          測試數據：
          - 總分：${totalScore} / 47
          - 風險等級：${riskInfo.level}
          - 投資理智度：${investmentRisk} (滿分 18)
          - 心理韌性：${riskComfort} (滿分 20)
          - 投機傾向：${speculativeRisk} (滿分 10)
          
          請務必嚴格遵守以下格式產出（使用 Markdown），並將總字數控制在 300-400 字以內，確保內容精煉：

          你好！我是你的理財顧問。這份測試結果反映出你是一位「[根據數據填入性格描述]」的投資者。以下是我為你整理的深入診斷與專業理財建議：（此段約 50 字）

          ---

          ### 一、投資性格深度診斷
          - **投資理智度**：[簡短分析]
          - **投機傾向**：[簡短分析]
          - **心理韌性**：[簡短分析]

          ---

          ### 二、資產配置建議
          請依以下結構撰寫（總計約 80 字）：
          **核心策略**：[一句話總結策略]
          **配置重點**：
          - [資產 A]：[簡短理由]
          - [資產 B]：[簡短理由]
          [請與下方邏輯一致]

          ---

          ### 三、給你的理財行動建議
          [條列 2-3 個具體行動步驟]

          ---

          ### 顧問結語
          [溫暖且專業的結尾]

          診斷邏輯參考：
          1. 盲點提醒：
             - 若「投機傾向」高於 8 且「心理韌性」低於 10：提醒其傾向追求高回報但心理抗壓能力較弱，極易在市場暴跌時因恐慌而砍在低點。
             - 若「理智度」高於 14 且「韌性」高於 16：讚賞其心理素質極強，能冷維看待波動。
          2. 資產建議：
             - 低風險等級：建議配置 70% 定存/債券，30% 藍籌股。
             - 高風險等級：建議配置 75% 成長型股票，並可嘗試 5-10% 的另類資產配置。
        `;

        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });

        setAiAnalysis(response.text || "無法生成建議，請稍後再試。");
      } catch (err) {
        console.error(err);
        setAiAnalysis("AI 分析暫時不可用，但您可以參考下方的標準建議。");
      } finally {
        setIsAiLoading(false);
      }
    };

    fetchAiAnalysis();
  }, [totalScore, riskInfo.level, investmentRisk, riskComfort, speculativeRisk]);

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    
    setIsDownloading(true);
    try {
      // Ensure we are at the top to avoid offset issues
      window.scrollTo(0, 0);
      
      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#F8F9FA",
        allowTaint: true,
        onclone: (clonedDoc) => {
          // 1. Sanitize html and body to ensure no oklch is inherited
          clonedDoc.documentElement.style.color = '#0f172a';
          clonedDoc.body.style.color = '#0f172a';
          clonedDoc.body.style.backgroundColor = '#F8F9FA';

          // 2. Remove all animations and transitions
          const allElements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i] as HTMLElement;
            el.style.animation = 'none';
            el.style.transition = 'none';
            
            // Aggressively remove prose classes which might use oklch
            if (el.classList.contains('prose')) {
              el.classList.remove('prose', 'prose-slate');
              el.style.color = '#374151'; // standard gray-700
              el.style.lineHeight = '1.6';
            }
          }

          // 3. Sanitize all style tags to remove oklch references
          const styleTags = clonedDoc.getElementsByTagName('style');
          for (let i = 0; i < styleTags.length; i++) {
            try {
              if (styleTags[i].innerHTML.includes('oklch')) {
                // Replace oklch(...) with a neutral gray hex
                styleTags[i].innerHTML = styleTags[i].innerHTML.replace(/oklch\([^)]+\)/g, '#9ca3af');
              }
            } catch (e) {
              // Some style tags might not be accessible
            }
          }
        }
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [canvas.width / 2, canvas.height / 2]
      });
      
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`投資性格評估報告_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("PDF 生成失敗，請稍後再試。原因：" + (err instanceof Error ? err.message : "未知錯誤"));
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-24">
      <div ref={reportRef} className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-[#065F46]">評估結果報告</h1>
          <div style={{ color: '#6B7280' }} className="text-sm">{new Date().toLocaleDateString()}</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Section A: Overview - Narrower */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ 
              backgroundColor: '#FFFFFF', 
              borderColor: '#F3F4F6',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
            }}
            className="lg:col-span-1 p-8 rounded-3xl border flex flex-col"
          >
            <h3 className="text-lg font-bold text-[#065F46] mb-6 self-start">風險評級</h3>
            
            <div className="flex flex-col items-center gap-6">
              <div 
                style={{ backgroundColor: riskInfo.bg, color: riskInfo.text }}
                className="px-6 py-2 rounded-full text-base font-bold shadow-sm"
              >
                {riskInfo.level}
              </div>

              <div className="w-40 h-40 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Score", value: totalScore },
                        { name: "Remaining", value: 47 - totalScore },
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      startAngle={90}
                      endAngle={450}
                      paddingAngle={0}
                      dataKey="value"
                    >
                      <Cell fill="#065F46" />
                      <Cell fill="#E5E7EB" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-[#065F46]">{totalScore}</span>
                  <span style={{ color: '#9CA3AF' }} className="text-[10px] uppercase tracking-widest">/ 47</span>
                </div>
              </div>

              <div className="text-center">
                <h2 className="text-xl font-bold text-[#065F46] mb-3 leading-tight">
                  {summary}
                </h2>
                <p style={{ color: '#6B7280' }} className="text-sm leading-relaxed">
                  您的得分反映了您在面對市場波動時的心理預期與決策傾向。
                </p>
              </div>
            </div>
          </motion.div>

          {/* Section B: Radar Chart - Wider & Larger */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{ 
              backgroundColor: '#FFFFFF', 
              borderColor: '#F3F4F6',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
            }}
            className="lg:col-span-2 p-8 rounded-3xl border flex flex-col items-center"
          >
            <h3 className="text-lg font-bold text-[#065F46] mb-2 self-start">三維度解析</h3>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart 
                  cx="50%" 
                  cy="50%" 
                  outerRadius="80%" 
                  data={radarData}
                  margin={{ top: 20, right: 60, bottom: 20, left: 60 }}
                >
                  <PolarGrid stroke="#E5E7EB" />
                  <PolarAngleAxis 
                    dataKey="subject" 
                    tick={{ fill: "#6B7280", fontSize: 13, fontWeight: 500 }}
                  />
                  <Radar
                    name="您的維度"
                    dataKey="A"
                    stroke="#065F46"
                    fill="#065F46"
                    fillOpacity={0.6}
                  />
                  <Radar
                    name="常模"
                    dataKey="B"
                    stroke="#9CA3AF"
                    fill="transparent"
                    strokeDasharray="4 4"
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
              <div className="mt-2 flex gap-6 text-xs">
                <div className="flex items-center gap-2">
                  <div style={{ backgroundColor: 'rgba(6,95,70,0.6)' }} className="w-3 h-3 rounded-sm" />
                  <span className="font-medium">您的表現</span>
                </div>
                <div className="flex items-center gap-2">
                  <div style={{ borderColor: '#9CA3AF' }} className="w-3 h-3 border border-dashed rounded-sm" />
                  <span className="font-medium">市場常模</span>
                </div>
              </div>
          </motion.div>

          {/* Section C: AI Analysis & Restructured Asset Allocation */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 space-y-6"
          >
            {/* AI Warning Badge */}
            <div 
              style={{ backgroundColor: '#FFFBEB', borderColor: '#FEF3C7', color: '#B45309' }}
              className="flex items-center gap-2 px-4 py-2 border rounded-xl text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4" />
              <span>以下建議由 AI 生成，投資人應自行評估市場風險</span>
            </div>

            {isAiLoading ? (
              <div 
                style={{ 
                  backgroundColor: '#FFFFFF', 
                  borderColor: '#F3F4F6', 
                  color: '#9CA3AF',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                }}
                className="p-12 rounded-3xl border flex flex-col items-center justify-center"
              >
                <Loader2 className="w-8 h-8 animate-spin mb-4" />
                <p>Gemini AI 正在撰寫您的專屬報告...</p>
              </div>
            ) : (
              <>
                {/* Intro & Diagnosis */}
                <div 
                  style={{ 
                    backgroundColor: '#FFFFFF', 
                    borderColor: '#F3F4F6',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  className="p-8 rounded-3xl border"
                >
                  <div className="prose prose-slate max-w-none mb-8">
                    <Markdown>{parsedSections?.['intro']}</Markdown>
                  </div>
                  <div className="flex items-center gap-3 mb-6">
                    <div style={{ backgroundColor: '#D1FAE5' }} className="p-2 rounded-lg">
                      <ShieldCheck style={{ color: '#059669' }} className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#065F46]">一、投資性格深度診斷</h3>
                  </div>
                  <div className="prose prose-slate max-w-none">
                    <Markdown>{parsedSections?.['一、投資性格深度診斷']}</Markdown>
                  </div>
                </div>

                {/* Asset Allocation - Restructured & Optimized */}
                <div 
                  style={{ 
                    backgroundColor: '#FFFFFF', 
                    borderColor: '#F3F4F6',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  className="p-8 rounded-3xl border"
                >
                  <div className="flex items-center gap-3 mb-10">
                    <div style={{ backgroundColor: '#D1FAE5' }} className="p-2 rounded-lg">
                      <BarChart3 style={{ color: '#059669' }} className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#065F46]">二、資產配置建議</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                    {/* Left: Chart & Legend */}
                    <div 
                      style={{ backgroundColor: 'rgba(249,250,251,0.5)', borderColor: '#F3F4F6' }}
                      className="flex flex-col items-center p-8 rounded-2xl border"
                    >
                      <div className="w-full h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={allocationData}
                              cx="50%"
                              cy="50%"
                              innerRadius={70}
                              outerRadius={100}
                              paddingAngle={8}
                              dataKey="value"
                              stroke="none"
                            >
                              {allocationData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="w-full mt-8 space-y-3">
                        {allocationData.map((item, i) => (
                          <div key={i} style={{ borderColor: '#F3F4F6' }} className="flex items-center justify-between p-3 bg-white rounded-xl shadow-sm border">
                            <div className="flex items-center gap-3">
                              <div className="w-4 h-4 rounded-full shadow-inner" style={{ backgroundColor: item.color }} />
                              <span style={{ color: '#374151' }} className="text-sm font-semibold">{item.name}</span>
                            </div>
                            <span 
                              style={{ backgroundColor: '#F3F4F6' }}
                              className="text-sm font-bold text-[#065F46] px-2 py-1 rounded-md"
                            >
                              {item.value}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: AI Text - Optimized for readability */}
                    <div className="space-y-6">
                      <div 
                        style={{ backgroundColor: 'rgba(236,253,245,0.3)', borderColor: 'rgba(209,250,229,0.5)' }}
                        className="p-6 rounded-2xl border"
                      >
                        <div className="prose prose-slate max-w-none asset-allocation-content">
                          <Markdown>{parsedSections?.['二、資產配置建議']}</Markdown>
                        </div>
                      </div>
                      
                      {/* Quick Insight Badge */}
                      <div 
                        style={{ backgroundColor: 'rgba(236,253,245,0.5)', borderColor: '#D1FAE5' }}
                        className="flex items-start gap-3 p-4 rounded-xl border"
                      >
                        <AlertCircle style={{ color: '#10B981' }} className="w-5 h-5 mt-0.5 shrink-0" />
                        <p style={{ color: '#047857' }} className="text-xs leading-relaxed">
                          提示：此配置旨在平衡您的「心理韌性」與「投資理智度」。建議每半年進行一次再平衡，以維持目標權重。
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Steps & Conclusion - Optimized Spacing */}
                <div 
                  style={{ 
                    backgroundColor: '#FFFFFF', 
                    borderColor: '#F3F4F6',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                  className="p-8 rounded-3xl border"
                >
                  <div className="flex items-center gap-3 mb-8">
                    <div style={{ backgroundColor: '#ECFCCB' }} className="p-2 rounded-lg">
                      <ArrowRight style={{ color: '#65A30D' }} className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#065F46]">三、給你的理財行動建議</h3>
                  </div>
                  
                  {/* Action Steps Content with better spacing */}
                  <div 
                    style={{ backgroundColor: 'rgba(247,254,231,0.3)', borderColor: 'rgba(236,252,203,0.5)' }}
                    className="p-8 rounded-2xl border mb-12"
                  >
                    <div className="prose prose-slate max-w-none action-steps-content">
                      <Markdown>{parsedSections?.['三、給你的理財行動建議']}</Markdown>
                    </div>
                  </div>

                  {/* Conclusion with clear separation */}
                  <div style={{ borderTopColor: '#F3F4F6' }} className="pt-10 border-t relative">
                    {/* Decorative Quote Icon */}
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4">
                      <MessageSquare style={{ color: '#E5E7EB' }} className="w-8 h-8" />
                    </div>
                    
                    <div 
                      style={{ color: '#6B7280' }}
                      className="prose prose-slate max-w-none italic text-center leading-relaxed px-4 md:px-12"
                    >
                      <Markdown>{parsedSections?.['顧問結語']}</Markdown>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div style={{ backgroundColor: 'rgba(255,255,255,0.8)', borderTopColor: '#F3F4F6' }} className="fixed bottom-0 left-0 right-0 backdrop-blur-md border-t p-4 z-50">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <button 
            onClick={onRestart}
            className="flex items-center gap-2 text-gray-500 font-medium hover:text-[#065F46] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            重新測試
          </button>
          
          <div className="flex gap-4 w-full md:w-auto">
            <button 
              onClick={() => setShowContactModal(true)}
              className="flex-1 md:flex-none px-6 py-3 rounded-xl border-2 border-[#059669] text-[#059669] font-bold hover:bg-[#059669]/5 transition-all flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-5 h-5" />
              預約專業諮詢
            </button>
            <button 
              onClick={handleDownloadPDF}
              disabled={isDownloading || isAiLoading}
              className="flex-1 md:flex-none px-6 py-3 rounded-xl bg-[#065F46] text-white font-bold hover:bg-[#047857] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ boxShadow: '0 10px 15px -3px rgba(6, 95, 70, 0.2)' }}
            >
              {isDownloading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-5 h-5" />
              )}
              {isDownloading ? "正在生成..." : "下載 PDF 報告"}
            </button>
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      <AnimatePresence>
        {showContactModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowContactModal(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div style={{ borderColor: '#F3F4F6' }} className="p-6 border-b flex justify-between items-center">
                <h3 className="text-xl font-bold text-[#065F46]">預約專業諮詢</h3>
                <button 
                  onClick={() => setShowContactModal(false)}
                  className="p-2 hover:bg-[#F3F4F6] rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-[#9CA3AF]" />
                </button>
              </div>
              <div className="p-8 space-y-6">
                <div style={{ backgroundColor: '#ECFDF5', borderColor: '#D1FAE5' }} className="flex items-center gap-4 p-4 rounded-2xl border">
                  <div className="p-3 bg-white rounded-xl shadow-sm">
                    <Brain className="w-6 h-6 text-[#059669]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#059669] font-bold uppercase tracking-wider">諮詢服務</p>
                    <p className="text-lg font-bold text-[#065F46]">OO 專業諮詢</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4 group">
                    <div style={{ backgroundColor: '#F9FAFB' }} className="p-3 rounded-xl group-hover:bg-[#ECFDF5] transition-colors">
                      <Mail className="w-5 h-5 text-[#9CA3AF] group-hover:text-[#059669]" />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-widest">電子郵件</p>
                      <p className="font-semibold text-[#374151]">xxx@example.com</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 group">
                    <div style={{ backgroundColor: '#F9FAFB' }} className="p-3 rounded-xl group-hover:bg-[#ECFDF5] transition-colors">
                      <Phone className="w-5 h-5 text-[#9CA3AF] group-hover:text-[#059669]" />
                    </div>
                    <div>
                      <p className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-widest">聯絡電話</p>
                      <p className="font-semibold text-[#374151]">xxx-xxx-xxxx</p>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setShowContactModal(false)}
                  style={{ backgroundColor: '#065F46', boxShadow: '0 10px 15px -3px rgba(6, 95, 70, 0.2)' }}
                  className="w-full py-4 text-white font-bold rounded-2xl hover:bg-[#047857] transition-all"
                >
                  我知道了
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  const [stage, setStage] = useState<Stage>("landing");
  const [answers, setAnswers] = useState<Answers>({});

  const handleStart = () => setStage("assessment");

  const handleAssessmentComplete = (results: Answers) => {
    setAnswers(results);
    setStage("loading");
    // Simulate loading for better UX
    setTimeout(() => {
      setStage("results");
    }, 4500);
  };

  const handleRestart = () => {
    setAnswers({});
    setStage("landing");
  };

  return (
    <div 
      style={{ color: '#0f172a' }}
      className="font-sans"
    >
      <AnimatePresence mode="wait">
        {stage === "landing" && (
          <motion.div key="landing" exit={{ opacity: 0 }}>
            <LandingPage onStart={handleStart} />
          </motion.div>
        )}
        {stage === "assessment" && (
          <motion.div key="assessment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Assessment onComplete={handleAssessmentComplete} />
          </motion.div>
        )}
        {stage === "loading" && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <LoadingState />
          </motion.div>
        )}
        {stage === "results" && (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <ResultsDashboard answers={answers} onRestart={handleRestart} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
