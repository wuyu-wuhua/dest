'use client'

import React, { useState, useEffect, useCallback } from 'react';
import { Heart, MessageCircle, Zap, Trash2, Sparkles, Copy, Check, Edit3 } from 'lucide-react';
import Navigation from './components/Navigation';
import AuthModal from './components/AuthModal';

import RealtimeStatus from './components/RealtimeStatus';
import RealtimeNotification, { useRealtimeNotifications } from './components/RealtimeNotification';
import { useAuth } from './contexts/AuthContext';
import { useRealtimeSync } from './hooks/useRealtimeSync';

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
  const { user, login, isAuthenticated, isLoading: authLoading } = useAuth();
  const [inputText, setInputText] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [loading, setLoading] = useState(false);
  const [currentResponses, setCurrentResponses] = useState<{sweet: string[], argue: string[]} | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatRecord[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  
  // 实时通知
  const { notification, showNotification, hideNotification } = useRealtimeNotifications();
  
  // 复制状态管理
  const [copiedItems, setCopiedItems] = useState<Set<string>>(new Set());
  
  // 编辑状态管理
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  
  // 当前选择的生成类型
  const [selectedType, setSelectedType] = useState<'sweet' | 'argue' | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated && user?.id) {
      loadChatHistory();
    }
  }, [authLoading, isAuthenticated, user?.id]);

  // 从数据库加载聊天历史
  const loadChatHistory = async () => {
    if (!user?.id) return;
    
    try {
      const response = await fetch(`/api/chat/records?userId=${user.id}&page=0&limit=10`);
      const data = await response.json();
      
      if (data.success) {
        // 将数据库格式转换为前端格式
        const formattedHistory = data.data.map((record: any) => ({
          id: record.id,
          inputText: record.input_text,
          intensity: record.intensity,
          responses: {
            sweet: record.sweet_responses || [],
            argue: record.argue_responses || [],
          },
          timestamp: new Date(record.created_at).getTime(),
        }));
        setChatHistory(formattedHistory);
      }
    } catch (error) {
      console.error('加载聊天历史失败:', error);
      // 降级到本地存储
      const savedHistory = localStorage.getItem(`loveChat_history_${user.id}`);
      if (savedHistory) {
        setChatHistory(JSON.parse(savedHistory));
      }
    }
  };

  const saveToHistory = async (record: { inputText: string; intensity: number; responses: any; timestamp: number }) => {
    if (!isAuthenticated || !user?.id) return;
    
    try {
      // 保存到数据库
      const response = await fetch('/api/chat/records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          inputText: record.inputText,
          intensity: record.intensity,
          sweetResponses: record.responses.sweet,
          argueResponses: record.responses.argue,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        // 更新本地状态
        const newRecord = {
          id: data.data.id,
          inputText: record.inputText,
          intensity: record.intensity,
          responses: record.responses,
          timestamp: new Date(data.data.created_at).getTime(),
        };
        
        const updatedHistory = [newRecord, ...chatHistory].slice(0, 10);
        setChatHistory(updatedHistory);
        
        // 同时保存到本地存储作为备份
        localStorage.setItem(`loveChat_history_${user.id}`, JSON.stringify(updatedHistory));
      }
    } catch (error) {
      console.error('保存聊天记录失败:', error);
      // 降级到本地存储
      const newRecord = {
        ...record,
        id: Date.now().toString(),
        timestamp: Date.now(),
      };
      const updatedHistory = [newRecord, ...chatHistory].slice(0, 10);
      setChatHistory(updatedHistory);
      localStorage.setItem(`loveChat_history_${user.id}`, JSON.stringify(updatedHistory));
    }
  };

  const clearHistory = async () => {
    if (!isAuthenticated || !user?.id) return;
    
    try {
      // 获取当前显示的记录ID
      const recordIds = chatHistory.map(record => record.id);
      
      if (recordIds.length > 0) {
        // 批量删除数据库中的记录
        const response = await fetch('/api/chat/records/batch', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user.id,
            recordIds,
          }),
        });

        if (response.ok) {
          setChatHistory([]);
          localStorage.removeItem(`loveChat_history_${user.id}`);
        }
      }
    } catch (error) {
      console.error('清空聊天记录失败:', error);
      // 降级到本地清除
      setChatHistory([]);
      localStorage.removeItem(`loveChat_history_${user.id}`);
    }
  };

  // 删除单条记录
  const deleteRecord = async (recordId: string) => {
    if (!isAuthenticated || !user?.id) return;
    
    try {
      const response = await fetch(`/api/chat/records/${recordId}?userId=${user.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // 更新本地状态
        const updatedHistory = chatHistory.filter(record => record.id !== recordId);
        setChatHistory(updatedHistory);
        localStorage.setItem(`loveChat_history_${user.id}`, JSON.stringify(updatedHistory));
      }
    } catch (error) {
      console.error('删除聊天记录失败:', error);
    }
  };

  const generateResponses = async (responseType: 'sweet' | 'argue') => {
    if (!inputText.trim()) return;
    
    // 检查是否已登录
    if (!isAuthenticated) {
      setAuthModalMode('login');
      setShowAuthModal(true);
      return;
    }
    
    // 设置当前选择的类型
    setSelectedType(responseType);
    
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
          responseType,
        }),
      });

      if (!response.ok) {
        throw new Error('API调用失败');
      }

      const responses = await response.json();
      
      // 根据生成类型设置当前回复
      setCurrentResponses({
        sweet: responseType === 'sweet' ? responses.sweet : [],
        argue: responseType === 'argue' ? responses.argue : []
      });
      
      // 保存到历史记录（只保存单类型生成的记录）
      const newRecord = {
        inputText,
        intensity,
        responses: {
          sweet: responseType === 'sweet' ? responses.sweet : [],
          argue: responseType === 'argue' ? responses.argue : []
        },
        timestamp: Date.now(),
      };
      await saveToHistory(newRecord);

    } catch (error) {
      console.error('API调用失败:', error);
      // 提供备用回复
      const fallbackResponses = {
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
      };
      
      setCurrentResponses({
        sweet: responseType === 'sweet' ? fallbackResponses.sweet : [],
        argue: responseType === 'argue' ? fallbackResponses.argue : []
      });
    }
    setLoading(false);
  };

  // 开始编辑记录
  const startEdit = (record: ChatRecord) => {
    setEditingRecordId(record.id);
    setEditingText(record.inputText);
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingRecordId(null);
    setEditingText('');
  };

  // 保存编辑
  const saveEdit = async () => {
    if (!editingRecordId || !editingText.trim() || !user?.id) return;
    
    try {
      const response = await fetch(`/api/chat/records/${editingRecordId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputText: editingText,
          userId: user.id,
        }),
      });

      if (response.ok) {
        // 更新本地状态
        const updatedHistory = chatHistory.map(record => 
          record.id === editingRecordId 
            ? { ...record, inputText: editingText }
            : record
        );
        setChatHistory(updatedHistory);
        localStorage.setItem(`loveChat_history_${user.id}`, JSON.stringify(updatedHistory));
        
        // 取消编辑状态
        cancelEdit();
        showNotification('update', '记录已更新');
      }
    } catch (error) {
      console.error('更新记录失败:', error);
      showNotification('delete', '更新失败，请重试');
    }
  };

  const copyToClipboard = async (text: string, uniqueId?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      
      // 添加到已复制集合
      if (uniqueId) {
        setCopiedItems(prev => new Set(prev).add(uniqueId));
        
        // 2秒后移除复制状态
        setTimeout(() => {
          setCopiedItems(prev => {
            const newSet = new Set(prev);
            newSet.delete(uniqueId);
            return newSet;
          });
        }, 2000);
      }
      
      // 显示成功通知
      showNotification('insert', '已复制到剪贴板');
    } catch (err) {
      console.error('复制失败:', err);
      showNotification('delete', '复制失败，请手动复制');
    }
  };

  // 处理认证成功
  const handleAuthSuccess = (userData: { id: string; username: string; email: string }) => {
    login(userData);
    setShowAuthModal(false);
  };

  // 处理登录按钮点击
  const handleLoginClick = () => {
    setAuthModalMode('login');
    setShowAuthModal(true);
  };

  // 处理注册按钮点击
  const handleRegisterClick = () => {
    setAuthModalMode('register');
    setShowAuthModal(true);
  };



  // 实时同步处理函数
  const handleRealtimeInsert = useCallback((newRecord: any) => {
    console.log('New record from realtime:', newRecord);
    
    // 转换数据格式
    const formattedRecord: ChatRecord = {
      id: newRecord.id,
      inputText: newRecord.input_text,
      intensity: newRecord.intensity,
      responses: {
        sweet: newRecord.sweet_responses || [],
        argue: newRecord.argue_responses || [],
      },
      timestamp: new Date(newRecord.created_at).getTime(),
    };

    setChatHistory(prev => {
      // 检查是否已存在（避免重复）
      if (prev.find(record => record.id === formattedRecord.id)) {
        return prev;
      }
      
      // 显示通知（只有非本人操作才显示）
      showNotification('insert', '新增了一条聊天记录');
      
      // 添加新记录并保持最新10条
      return [formattedRecord, ...prev].slice(0, 10);
    });
  }, [showNotification]);

  const handleRealtimeUpdate = useCallback((updatedRecord: any) => {
    console.log('Updated record from realtime:', updatedRecord);
    
    const formattedRecord: ChatRecord = {
      id: updatedRecord.id,
      inputText: updatedRecord.input_text,
      intensity: updatedRecord.intensity,
      responses: {
        sweet: updatedRecord.sweet_responses || [],
        argue: updatedRecord.argue_responses || [],
      },
      timestamp: new Date(updatedRecord.created_at).getTime(),
    };

    setChatHistory(prev => {
      const updated = prev.map(record => 
        record.id === formattedRecord.id ? formattedRecord : record
      );
      
      // 只有确实有更新才显示通知
      if (updated.some((record, index) => record.id === formattedRecord.id && JSON.stringify(record) !== JSON.stringify(prev[index]))) {
        showNotification('update', '聊天记录已更新');
      }
      
      return updated;
    });
  }, [showNotification]);

  const handleRealtimeDelete = useCallback((deletedRecordId: string) => {
    console.log('Deleted record from realtime:', deletedRecordId);
    
    setChatHistory(prev => {
      const hasRecord = prev.some(record => record.id === deletedRecordId);
      if (hasRecord) {
        showNotification('delete', '聊天记录已删除');
      }
      return prev.filter(record => record.id !== deletedRecordId);
    });
  }, [showNotification]);

  // 启用实时同步 - 放在所有处理函数定义之后
  useRealtimeSync({
    userId: user?.id || '',
    onInsert: handleRealtimeInsert,
    onUpdate: handleRealtimeUpdate,
    onDelete: handleRealtimeDelete,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Sparkles className="w-8 h-8 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* 底部发光弧形线条 */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500 opacity-20 blur-xl"></div>
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-r from-blue-400 via-white to-blue-400 opacity-40 blur-lg"></div>
      
      {/* 导航栏 */}
      <Navigation onLoginClick={handleLoginClick} onRegisterClick={handleRegisterClick} />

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
            <div className="flex flex-col sm:flex-row gap-3">
              {/* 甜蜜回复按钮 */}
              <button
                onClick={() => generateResponses('sweet')}
                disabled={loading || !inputText.trim()}
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-400 text-white py-3 px-4 rounded-xl font-medium hover:from-pink-400 hover:to-rose-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-pink-500/25"
              >
                <Heart className="w-4 h-4" />
                {loading && selectedType === 'sweet' ? '生成中...' : '甜蜜回复'}
              </button>
              
              {/* 犀利反击按钮 */}
              <button
                onClick={() => generateResponses('argue')}
                disabled={loading || !inputText.trim()}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-400 text-white py-3 px-4 rounded-xl font-medium hover:from-orange-400 hover:to-red-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-orange-500/25"
              >
                <Zap className="w-4 h-4" />
                {loading && selectedType === 'argue' ? '生成中...' : '犀利反击'}
              </button>
            </div>
            
            {!isAuthenticated && (
              <div className="text-center">
                <p className="text-slate-400 text-sm">
                  需要登录后才能使用AI回复生成功能
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 回复结果 */}
        {currentResponses && selectedType && (
          <div className="mb-6">
            {/* 根据选择的类型显示对应的回复区域 */}
            {selectedType === 'sweet' && currentResponses.sweet.length > 0 && (
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Heart className="w-5 h-5 text-pink-400" />
                  <h3 className="font-semibold text-slate-200">甜蜜回复</h3>
                </div>
                <div className="space-y-3">
                  {currentResponses.sweet.map((response, index) => {
                    const uniqueId = `sweet-${index}`;
                    const isCopied = copiedItems.has(uniqueId);
                    
                    return (
                      <div
                        key={index}
                        className="p-4 bg-slate-700/50 rounded-lg border border-slate-600/50 hover:bg-slate-700/70 hover:border-pink-400/50 transition-all duration-200 hover:shadow-lg hover:shadow-pink-500/10 group"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-slate-200 text-base leading-relaxed flex-1">{response}</p>
                          <button
                            onClick={() => copyToClipboard(response, uniqueId)}
                            className={`
                              flex items-center justify-center w-8 h-8 rounded-md transition-all duration-200
                              ${isCopied 
                                ? 'bg-green-500/20 text-green-400' 
                                : 'bg-pink-500/20 text-pink-400 hover:bg-pink-500/30 opacity-0 group-hover:opacity-100'
                              }
                            `}
                            title={isCopied ? '已复制' : '复制回复'}
                          >
                            {isCopied ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedType === 'argue' && currentResponses.argue.length > 0 && (
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl border border-slate-600/50 p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-orange-400" />
                  <h3 className="font-semibold text-slate-200">犀利反击</h3>
                </div>
                <div className="space-y-3">
                  {currentResponses.argue.map((response, index) => {
                    const uniqueId = `argue-${index}`;
                    const isCopied = copiedItems.has(uniqueId);
                    
                    return (
                      <div
                        key={index}
                        className="p-4 bg-slate-700/50 rounded-lg border border-slate-600/50 hover:bg-slate-700/70 hover:border-orange-400/50 transition-all duration-200 hover:shadow-lg hover:shadow-orange-500/10 group"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-slate-200 text-base leading-relaxed flex-1">{response}</p>
                          <button
                            onClick={() => copyToClipboard(response, uniqueId)}
                            className={`
                              flex items-center justify-center w-8 h-8 rounded-md transition-all duration-200
                              ${isCopied 
                                ? 'bg-green-500/20 text-green-400' 
                                : 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 opacity-0 group-hover:opacity-100'
                              }
                            `}
                            title={isCopied ? '已复制' : '复制回复'}
                          >
                            {isCopied ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 历史记录 */}
        {isAuthenticated && chatHistory.length > 0 && (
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
                <div key={record.id} className="p-4 bg-slate-700/50 rounded-lg border border-slate-600/50 group">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      {editingRecordId === record.id ? (
                        // 编辑模式
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full bg-slate-600/50 border border-slate-500 rounded-lg px-3 py-2 text-slate-200 focus:border-blue-400 focus:outline-none"
                            placeholder="编辑输入内容..."
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={saveEdit}
                              className="px-3 py-1 bg-green-500/20 text-green-400 rounded-md hover:bg-green-500/30 transition-colors text-sm"
                            >
                              保存
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="px-3 py-1 bg-slate-500/20 text-slate-400 rounded-md hover:bg-slate-500/30 transition-colors text-sm"
                            >
                              取消
                            </button>
                          </div>
                        </div>
                      ) : (
                        // 显示模式
                        <div>
                          <div className="text-sm text-slate-300 mb-2">
                            "{record.inputText}" (强度: {record.intensity}/10)
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(record.timestamp).toLocaleString()}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {editingRecordId !== record.id && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => startEdit(record)}
                          className="p-1 text-slate-400 hover:text-blue-400 transition-colors"
                          title="编辑记录"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteRecord(record.id)}
                          className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                          title="删除记录"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 认证模态框 */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authModalMode}
      />

      {/* 实时同步通知 */}
      <RealtimeNotification
        type={notification.type}
        message={notification.message}
        show={notification.show}
        onClose={hideNotification}
      />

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
