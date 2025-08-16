'use client'

import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Zap, Trash2, Sparkles } from 'lucide-react';

interface ChatRecord {
  id: string;
  inputText: string;
  intensity: number;
  responses: {
    sweet: string[];
    argue: string[];
  };
  timestamp: number;
}

export default function HomePage() {
  const [inputText, setInputText] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [loading, setLoading] = useState(false);
  const [currentResponses, setCurrentResponses] = useState<{sweet: string[], argue: string[]} | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatRecord[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('loveChat_history');
    if (savedHistory) {
      setChatHistory(JSON.parse(savedHistory));
    }
  }, []);

  const saveToHistory = (record: ChatRecord) => {
    const updatedHistory = [record, ...chatHistory].slice(0, 10); // 保留最近10条记录
    setChatHistory(updatedHistory);
    localStorage.setItem('loveChat_history', JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    setChatHistory([]);
    localStorage.removeItem('loveChat_history');
  };

  const generateResponses = async () => {
    if (!inputText.trim()) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputText,
          intensity,
        }),
      });

      if (!response.ok) {
        throw new Error('API调用失败');
      }

      const responses = await response.json();
      setCurrentResponses(responses);
      
      // 保存到历史记录
      const newRecord: ChatRecord = {
        id: Date.now().toString(),
        inputText,
        intensity,
        responses,
        timestamp: Date.now()
      };
      saveToHistory(newRecord);

    } catch (error) {
      console.error('API调用失败:', error);
      // 提供备用回复
      setCurrentResponses({
        sweet: [
          "你这样说让我心动不已呢～",
          "遇到你真是我最幸运的事💕",
          "你总是能让我的心情变得这么好"
        ],
        argue: [
          "这话说得有点过了吧？",
          "我觉得我们需要心平气和地聊聊",
          "你这样想问题可能不太客观哦"
        ]
      });
    }
    setLoading(false);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      // 可以添加一个toast提示
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* 底部发光弧形线条 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500 opacity-20 blur-xl"></div>
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-r from-blue-400 via-white to-blue-400 opacity-40 blur-lg"></div>
      
      {/* 头部 */}
      <div className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              AI恋爱助手
            </h1>
          </div>
          <p className="text-center text-slate-400 text-sm mt-2">让AI帮你说出心里话 ✨</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 relative z-10">
        {/* 主要输入区域 */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50 p-6 mb-6">
          <div className="space-y-6">
            {/* 输入框 */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                对方说了什么？
              </label>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 text-slate-200 rounded-xl focus:ring-2 focus:ring-blue-400 focus:border-transparent resize-none transition-all duration-200 placeholder-slate-400"
                rows={3}
                placeholder="输入对方的话..."
              />
            </div>

            {/* 强烈程度滑动条 */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                语气强烈程度: {intensity}/10
              </label>
              <div className="relative">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="w-full h-2 bg-gradient-to-r from-slate-600 to-slate-500 rounded-full appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>温和</span>
                  <span>强烈</span>
                </div>
              </div>
            </div>

            {/* 按钮组 */}
            <div className="flex gap-4">
              <button
                onClick={generateResponses}
                disabled={loading || !inputText.trim()}
                className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-3 px-6 rounded-xl font-medium hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/25"
              >
                <Sparkles className="w-5 h-5" />
                {loading ? '生成中...' : '开始生成'}
              </button>
            </div>
          </div>
        </div>

        {/* 回复结果 */}
        {currentResponses && (
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            {/* 甜蜜回复 */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold text-slate-200">甜蜜回复</h3>
              </div>
              <div className="space-y-3">
                {currentResponses.sweet.map((response, index) => (
                  <div
                    key={index}
                    onClick={() => copyToClipboard(response)}
                    className="p-3 bg-slate-700/50 rounded-lg border border-slate-600/50 cursor-pointer hover:bg-slate-700/70 hover:border-blue-400/50 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/10"
                  >
                    <p className="text-slate-200 text-sm leading-relaxed">{response}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 吵架回复 */}
            <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-5 h-5 text-cyan-400" />
                <h3 className="font-semibold text-slate-200">犀利反击</h3>
              </div>
              <div className="space-y-3">
                {currentResponses.argue.map((response, index) => (
                  <div
                    key={index}
                    onClick={() => copyToClipboard(response)}
                    className="p-3 bg-slate-700/50 rounded-lg border border-slate-600/50 cursor-pointer hover:bg-slate-700/70 hover:border-cyan-400/50 transition-all duration-200 hover:shadow-lg hover:shadow-cyan-500/10"
                  >
                    <p className="text-slate-200 text-sm leading-relaxed">{response}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 历史记录 */}
        {chatHistory.length > 0 && (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-slate-400" />
                <h3 className="font-semibold text-slate-200">聊天记录</h3>
              </div>
              <button
                onClick={clearHistory}
                className="flex items-center gap-2 text-slate-400 hover:text-red-400 transition-colors duration-200"
              >
                <Trash2 className="w-4 h-4" />
                清空
              </button>
            </div>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {chatHistory.map((record) => (
                <div key={record.id} className="p-4 bg-slate-700/50 rounded-lg border border-slate-600/50">
                  <div className="text-sm text-slate-300 mb-2">
                    "{record.inputText}" (强度: {record.intensity}/10)
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(record.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: linear-gradient(45deg, #3b82f6, #06b6d4);
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3);
        }
        
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: linear-gradient(45deg, #3b82f6, #06b6d4);
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 6px rgba(59, 130, 246, 0.3);
        }
      `}</style>
    </div>
  );
}
