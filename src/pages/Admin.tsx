import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock, Award as AwardIcon, BarChart3, FolderKanban, Image, Cpu,
  Plus, Trash2, Save, X, ChevronLeft, ChevronRight, Upload
} from 'lucide-react';
import { useAuth, useContent, useContentMutation, useImageUpload } from '../hooks/useContent';
import type { Award, Stat, Project, GalleryItem, Skill, ContentType } from '../types/content';

type TabType = 'awards' | 'stats' | 'projects' | 'gallery' | 'skills';

const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: 'awards', label: '荣誉墙', icon: <AwardIcon className="w-5 h-5" /> },
  { id: 'stats', label: '统计数据', icon: <BarChart3 className="w-5 h-5" /> },
  { id: 'projects', label: '项目', icon: <FolderKanban className="w-5 h-5" /> },
  { id: 'gallery', label: '画廊', icon: <Image className="w-5 h-5" /> },
  { id: 'skills', label: '技能', icon: <Cpu className="w-5 h-5" /> },
];

// Login Component
const LoginPage = ({ onLogin }: { onLogin: (password: string) => Promise<boolean> }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const success = await onLogin(password);
    if (!success) {
      setError('密码错误');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#030712] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-gray-900/80 border border-gray-800 rounded-2xl p-8 backdrop-blur-sm">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-cyan-500/20 flex items-center justify-center">
              <Lock className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">管理后台</h1>
          <p className="text-gray-500 text-center mb-8">请输入管理员密码</p>

          <form onSubmit={handleSubmit}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 mb-4"
            />
            {error && (
              <p className="text-red-400 text-sm mb-4">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

// Award Editor
const AwardEditor = () => {
  const { data, loading, refetch } = useContent<Award>('awards');
  const mutation = useContentMutation<Award>();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Award>>({});
  const [isAdding, setIsAdding] = useState(false);

  const handleSave = async (id: string) => {
    await mutation.update('awards', id, editForm);
    setEditingId(null);
    setEditForm({});
    refetch();
  };

  const handleAdd = async () => {
    const newItem = {
      title: '新奖项',
      level: 'silver' as const,
      rank: '二等',
      pos: { left: '50%', top: '50%' },
      delay: 'delay-1',
      category: 'personal' as const,
    };
    await mutation.add('awards', newItem);
    setIsAdding(false);
    refetch();
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定删除此项？')) {
      await mutation.remove('awards', id);
      refetch();
    }
  };

  if (loading) return <div className="text-gray-400">加载中...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">荣誉墙管理 ({data?.items.length || 0}项)</h2>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white transition-colors"
        >
          <Plus className="w-4 h-4" /> 添加
        </button>
      </div>

      <div className="grid gap-3">
        {data?.items.map((item) => (
          <motion.div
            key={item.id}
            layout
            className="bg-gray-800/50 border border-gray-700 rounded-lg p-4"
          >
            {editingId === item.id ? (
              <div className="space-y-3">
                <input
                  value={editForm.title || item.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  placeholder="标题"
                />
                <div className="flex gap-3">
                  <select
                    value={editForm.level || item.level}
                    onChange={(e) => setEditForm({ ...editForm, level: e.target.value as Award['level'] })}
                    className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  >
                    <option value="platinum">特等</option>
                    <option value="gold">一等</option>
                    <option value="silver">二等</option>
                    <option value="bronze">三等</option>
                  </select>
                  <input
                    value={editForm.rank || item.rank}
                    onChange={(e) => setEditForm({ ...editForm, rank: e.target.value })}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    placeholder="等级标签"
                  />
                  <select
                    value={editForm.category || item.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value as Award['category'] })}
                    className="px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  >
                    <option value="personal">个人荣誉</option>
                    <option value="teaching">指导学生</option>
                  </select>
                </div>
                <div className="flex gap-3">
                  <input
                    value={editForm.pos?.left || item.pos.left}
                    onChange={(e) => setEditForm({ ...editForm, pos: { ...item.pos, left: e.target.value } })}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    placeholder="left %"
                  />
                  <input
                    value={editForm.pos?.top || item.pos.top}
                    onChange={(e) => setEditForm({ ...editForm, pos: { ...item.pos, top: e.target.value } })}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                    placeholder="top %"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSave(item.id)}
                    className="flex items-center gap-1 px-4 py-2 bg-green-500 hover:bg-green-600 rounded text-white"
                  >
                    <Save className="w-4 h-4" /> 保存
                  </button>
                  <button
                    onClick={() => { setEditingId(null); setEditForm({}); }}
                    className="flex items-center gap-1 px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded text-white"
                  >
                    <X className="w-4 h-4" /> 取消
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white font-medium">{item.title}</p>
                  <div className="flex gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 bg-gray-700 rounded">{item.rank}</span>
                    <span className="text-xs px-2 py-0.5 bg-gray-700 rounded">{item.category === 'personal' ? '个人' : '指导'}</span>
                    <span className="text-xs text-gray-500">{item.pos.left}, {item.pos.top}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setEditingId(item.id); setEditForm({}); }}
                    className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm text-white"
                  >
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="px-3 py-1 bg-red-500/20 hover:bg-red-500/40 rounded text-sm text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setIsAdding(false)}
          >
            <div className="bg-gray-800 rounded-xl p-6 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-4">添加新奖项</h3>
              <p className="text-gray-400 mb-4">点击下方按钮创建一个新奖项，然后编辑详细信息。</p>
              <div className="flex gap-3">
                <button
                  onClick={handleAdd}
                  className="flex-1 py-2 bg-cyan-500 hover:bg-cyan-600 rounded text-white"
                >
                  创建
                </button>
                <button
                  onClick={() => setIsAdding(false)}
                  className="flex-1 py-2 bg-gray-600 hover:bg-gray-500 rounded text-white"
                >
                  取消
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Stats Editor
const StatsEditor = () => {
  const { data, loading, refetch } = useContent<Stat>('stats');
  const mutation = useContentMutation<Stat>();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Stat>>({});

  const handleSave = async (id: string) => {
    await mutation.update('stats', id, editForm);
    setEditingId(null);
    setEditForm({});
    refetch();
  };

  if (loading) return <div className="text-gray-400">加载中...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold mb-6">统计数据管理</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data?.items.map((item) => (
          <div key={item.id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            {editingId === item.id ? (
              <div className="space-y-3">
                <input
                  value={editForm.value || item.value}
                  onChange={(e) => setEditForm({ ...editForm, value: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-2xl font-bold"
                />
                <input
                  value={editForm.label || item.label}
                  onChange={(e) => setEditForm({ ...editForm, label: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                  placeholder="标签"
                />
                <div className="flex gap-2">
                  <button onClick={() => handleSave(item.id)} className="px-4 py-2 bg-green-500 rounded text-white text-sm">
                    <Save className="w-4 h-4 inline mr-1" /> 保存
                  </button>
                  <button onClick={() => { setEditingId(null); setEditForm({}); }} className="px-4 py-2 bg-gray-600 rounded text-white text-sm">
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <div onClick={() => { setEditingId(item.id); setEditForm({}); }} className="cursor-pointer">
                <div className={`text-3xl font-bold text-${item.color}-400`}>{item.value}</div>
                <div className="text-gray-400 text-sm mt-1">{item.label}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Project Editor
const ProjectEditor = () => {
  const { data, loading, refetch } = useContent<Project>('projects');
  const mutation = useContentMutation<Project>();
  const { upload } = useImageUpload();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Project>>({});
  const [isAdding, setIsAdding] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = await upload(file);
      if (url) {
        setEditForm({ ...editForm, img: url });
      }
    }
  };

  const handleSave = async (id: string) => {
    await mutation.update('projects', id, editForm);
    setEditingId(null);
    setEditForm({});
    refetch();
  };

  const handleAdd = async () => {
    const newItem = {
      title: '新项目',
      tags: ['Tag1', 'Tag2'],
      desc: '项目描述',
      img: '',
      status: 'ACTIVE',
      statusLabel: 'STATUS',
      theme: 'cyan' as const,
    };
    await mutation.add('projects', newItem);
    setIsAdding(false);
    refetch();
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定删除此项？')) {
      await mutation.remove('projects', id);
      refetch();
    }
  };

  if (loading) return <div className="text-gray-400">加载中...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">项目管理</h2>
        <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white">
          <Plus className="w-4 h-4" /> 添加项目
        </button>
      </div>

      <div className="grid gap-4">
        {data?.items.map((item) => (
          <div key={item.id} className="bg-gray-800/50 border border-gray-700 rounded-lg overflow-hidden">
            {editingId === item.id ? (
              <div className="p-4 space-y-3">
                <div className="flex gap-4">
                  <div className="w-32 h-24 bg-gray-700 rounded overflow-hidden">
                    {editForm.img || item.img ? (
                      <img src={editForm.img || item.img} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-500">
                        <Image className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      value={editForm.title || item.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white"
                      placeholder="标题"
                    />
                    <input
                      value={(editForm.tags || item.tags).join(', ')}
                      onChange={(e) => setEditForm({ ...editForm, tags: e.target.value.split(',').map(t => t.trim()) })}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                      placeholder="标签 (逗号分隔)"
                    />
                  </div>
                </div>
                <textarea
                  value={editForm.desc || item.desc}
                  onChange={(e) => setEditForm({ ...editForm, desc: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white h-20"
                  placeholder="描述"
                />
                <div className="flex gap-3 items-center">
                  <input
                    value={editForm.img || item.img}
                    onChange={(e) => setEditForm({ ...editForm, img: e.target.value })}
                    className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                    placeholder="图片URL"
                  />
                  <label className="px-3 py-2 bg-gray-600 hover:bg-gray-500 rounded cursor-pointer">
                    <Upload className="w-4 h-4 inline mr-1" />
                    上传
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleSave(item.id)} className="px-4 py-2 bg-green-500 rounded text-white text-sm">
                    <Save className="w-4 h-4 inline mr-1" /> 保存
                  </button>
                  <button onClick={() => { setEditingId(null); setEditForm({}); }} className="px-4 py-2 bg-gray-600 rounded text-white text-sm">
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex">
                <div className="w-32 h-24 overflow-hidden">
                  <img src={item.img} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 p-4">
                  <div className="flex justify-between">
                    <div>
                      <h3 className="font-bold text-white">{item.title}</h3>
                      <p className="text-gray-400 text-sm line-clamp-2">{item.desc}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => { setEditingId(item.id); setEditForm({}); }} className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm">
                        编辑
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="px-3 py-1 bg-red-500/20 hover:bg-red-500/40 rounded text-sm text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Gallery Editor
const GalleryEditor = () => {
  const { data, loading, refetch } = useContent<GalleryItem>('gallery');
  const mutation = useContentMutation<GalleryItem>();
  const { upload } = useImageUpload();

  const handleAdd = async () => {
    const newItem = {
      src: '',
      label: '新图片',
    };
    await mutation.add('gallery', newItem);
    refetch();
  };

  const handleUpdate = async (id: string, updates: Partial<GalleryItem>) => {
    await mutation.update('gallery', id, updates);
    refetch();
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定删除此项？')) {
      await mutation.remove('gallery', id);
      refetch();
    }
  };

  const handleImageUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = await upload(file);
      if (url) {
        await handleUpdate(id, { src: url });
      }
    }
  };

  if (loading) return <div className="text-gray-400">加载中...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">画廊管理</h2>
        <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 rounded-lg text-white">
          <Plus className="w-4 h-4" /> 添加图片
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {data?.items.map((item) => (
          <div key={item.id} className="bg-gray-800/50 border border-gray-700 rounded-lg overflow-hidden group">
            <div className="aspect-video relative">
              {item.src ? (
                <img src={item.src} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-700 flex items-center justify-center">
                  <Image className="w-8 h-8 text-gray-500" />
                </div>
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <label className="px-3 py-1 bg-cyan-500 rounded text-sm cursor-pointer">
                  <Upload className="w-4 h-4 inline mr-1" /> 上传
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(item.id, e)} className="hidden" />
                </label>
                <button onClick={() => handleDelete(item.id)} className="px-3 py-1 bg-red-500 rounded text-sm">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <input
              value={item.label}
              onChange={(e) => handleUpdate(item.id, { label: e.target.value })}
              className="w-full px-3 py-2 bg-transparent text-sm text-white border-t border-gray-700"
              placeholder="标签"
            />
          </div>
        ))}
      </div>
    </div>
  );
};

// Skills Editor
const SkillsEditor = () => {
  const { data, loading, refetch } = useContent<Skill>('skills');
  const mutation = useContentMutation<Skill>();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Skill>>({});

  const handleSave = async (id: string) => {
    await mutation.update('skills', id, editForm);
    setEditingId(null);
    setEditForm({});
    refetch();
  };

  if (loading) return <div className="text-gray-400">加载中...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold mb-6">技能矩阵管理</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data?.items.map((item) => (
          <div key={item.id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
            {editingId === item.id ? (
              <div className="space-y-3">
                <input
                  value={editForm.title || item.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white font-bold"
                  placeholder="标题"
                />
                <input
                  value={editForm.desc || item.desc}
                  onChange={(e) => setEditForm({ ...editForm, desc: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  placeholder="描述"
                />
                <input
                  value={(editForm.skills || item.skills).join(', ')}
                  onChange={(e) => setEditForm({ ...editForm, skills: e.target.value.split(',').map(s => s.trim()) })}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                  placeholder="技能 (逗号分隔)"
                />
                <div className="flex gap-2">
                  <button onClick={() => handleSave(item.id)} className="px-4 py-2 bg-green-500 rounded text-white text-sm">
                    <Save className="w-4 h-4 inline mr-1" /> 保存
                  </button>
                  <button onClick={() => { setEditingId(null); setEditForm({}); }} className="px-4 py-2 bg-gray-600 rounded text-white text-sm">
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <div onClick={() => { setEditingId(item.id); setEditForm({}); }} className="cursor-pointer">
                <h3 className="font-bold text-white mb-1">{item.title}</h3>
                <p className="text-gray-400 text-sm mb-2">{item.desc}</p>
                <div className="flex flex-wrap gap-1">
                  {item.skills.map((skill, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 bg-gray-700 rounded text-gray-300">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// Main Admin Component
export default function Admin() {
  const { isAuthenticated, loading, login, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('awards');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] flex items-center justify-center">
        <div className="text-gray-400">加载中...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={login} />;
  }

  return (
    <div className="min-h-screen bg-[#030712] flex">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 64 : 240 }}
        className="bg-gray-900 border-r border-gray-800 flex flex-col"
      >
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center justify-between">
            {!sidebarCollapsed && (
              <span className="font-bold text-cyan-400">CMS 管理后台</span>
            )}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1 hover:bg-gray-800 rounded"
            >
              {sidebarCollapsed ? <ChevronRight className="w-5 h-5 text-gray-400" /> : <ChevronLeft className="w-5 h-5 text-gray-400" />}
            </button>
          </div>
        </div>

        <nav className="flex-1 p-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg mb-1 transition-colors ${
                activeTab === tab.id
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}
            >
              {tab.icon}
              {!sidebarCollapsed && <span>{tab.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-lg"
          >
            <X className="w-4 h-4" />
            {!sidebarCollapsed && <span>退出</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'awards' && <AwardEditor />}
              {activeTab === 'stats' && <StatsEditor />}
              {activeTab === 'projects' && <ProjectEditor />}
              {activeTab === 'gallery' && <GalleryEditor />}
              {activeTab === 'skills' && <SkillsEditor />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}