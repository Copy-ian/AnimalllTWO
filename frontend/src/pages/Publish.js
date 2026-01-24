import React, { useMemo, useState, useRef } from 'react';
import { useAnimals } from '../contexts/AnimalsContext';
import { useAuth } from '../contexts/AuthContext';
import { sampleAnimals } from '../data/mock';
import AnimalCard from '../components/AnimalCard';
import BackButton from '../components/BackButton';

const Publish = () => {
  const { publishAnimal, animals } = useAnimals();
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({ name: '', species: '猫', city: '', status: '救助中', age: '', description: '', media: [] });
  const [mediaFiles, setMediaFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const showcase = useMemo(() => (animals.length ? animals : sampleAnimals).slice(0, 6), [animals]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // 处理文件上传
  const processFiles = (files) => {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
      setMsg('请选择图片文件');
      return;
    }

    // 检查文件大小（限制5MB）
    const validFiles = imageFiles.filter(file => file.size <= 5 * 1024 * 1024);
    if (validFiles.length !== imageFiles.length) {
      setMsg('部分文件过大，已跳过（限制5MB）');
    }

    // 转换为base64并添加到媒体列表
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target.result;
        setMediaFiles(prev => [...prev, { file, base64, name: file.name }]);
        setForm(prev => ({ ...prev, media: [...prev.media, base64] }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileUpload = (e) => {
    processFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  // 拖拽处理
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    processFiles(Array.from(e.dataTransfer.files));
  };

  // 移除媒体文件
  const removeMedia = (index) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
    setForm(prev => ({ ...prev, media: prev.media.filter((_, i) => i !== index) }));
  };

  // 触发文件选择
  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    try {
      const item = await publishAnimal(form);
      setMsg('发布成功！');
      setForm({ name: '', species: '猫', city: '', status: '救助中', age: '', description: '', media: [] });
      setMediaFiles([]);
    } catch (err) {
      setMsg(err.message || '发布失败');
    } finally {
      setLoading(false);
    }
  };

  // 登录后若不是救助组织，仍限制；救助组织则有权限
  if (!user) {
    return (
      <div className="auth-container">
        <div className="error-message">请先登录（救助组织）再访问发布页</div>
      </div>
    );
  }
  if (user && user.userType !== '救助组织') {
    return (
      <div className="auth-container">
        <div className="error-message">当前身份“{user.userType}”无权访问，请使用“救助组织”登录</div>
      </div>
    );
  }

  return (
    <div className="publish-page">
      <div className="publish-header">
        <h1 className="publish-title">发布动物信息</h1>
        <p className="publish-subtitle">上传媒体，自动生成链上NFT标识</p>
      </div>

      <div className="publish-main">
        <div className="publish-content">
          {msg && (
            <div className={`publish-message ${msg.includes('成功') ? 'success' : 'error'}`}>
              {msg}
            </div>
          )}

          <div className="publish-section">
            <div className="section-header">
              <h2 className="section-title">🐾 基本信息</h2>
              <p className="section-subtitle">填写动物的基本信息和状态</p>
            </div>
            
            <form className="publish-form" onSubmit={onSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">动物名称</label>
                  <input 
                    className="publish-input" 
                    name="name" 
                    value={form.name} 
                    onChange={onChange} 
                    placeholder="请输入动物名称"
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">动物种类</label>
                  <select className="publish-select" name="species" value={form.species} onChange={onChange}>
                    <option value="猫">🐱 猫</option>
                    <option value="狗">🐶 狗</option>
                    <option value="兔">🐰 兔</option>
                    <option value="鸟">🐦 鸟</option>
                    <option value="爬宠">🦎 爬宠</option>
                    <option value="其他">🐾 其他</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">当前状态</label>
                  <select className="publish-select" name="status" value={form.status} onChange={onChange}>
                    <option value="救助中">🏥 救助中</option>
                    <option value="可领养">❤️ 可领养</option>
                    <option value="紧急求助">🚨 紧急求助</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">所在城市</label>
                  <input 
                    className="publish-input" 
                    name="city" 
                    value={form.city} 
                    onChange={onChange} 
                    placeholder="请输入城市名称"
                    required 
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">年龄</label>
                  <input 
                    className="publish-input" 
                    name="age" 
                    value={form.age} 
                    onChange={onChange} 
                    placeholder="例如：2岁、3个月、幼年等"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">详细描述</label>
                <textarea 
                  className="publish-textarea" 
                  name="description" 
                  value={form.description} 
                  onChange={onChange} 
                  rows={4}
                  placeholder="请详细描述动物的性格、特点、救助经历等..."
                  required 
                />
              </div>
            </form>
          </div>

          <div className="publish-section">
            <div className="section-header">
              <h2 className="section-title">📸 媒体文件</h2>
              <p className="section-subtitle">上传动物的照片，让更多人了解它们</p>
            </div>
            
            <div className="media-upload-container">
              {/* 隐藏的文件输入 */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              
              {/* 拖拽上传区域 */}
              <div 
                className={`media-upload-area ${isDragOver ? 'dragover' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerFileUpload}
              >
                <div className="upload-icon">📷</div>
                <div className="upload-text">
                  {isDragOver ? '松开鼠标上传图片' : '点击选择图片或拖拽到此处'}
                </div>
                <div className="upload-hint">
                  支持 JPG、PNG、GIF 格式，单个文件不超过5MB
                </div>
                <div className="upload-button">
                  <span className="button-icon">📁</span>
                  选择文件
                </div>
              </div>
              
              {/* 媒体预览 */}
              {mediaFiles.length > 0 && (
                <div className="media-preview-container">
                  <div className="preview-header">
                    <h3 className="preview-title">已上传的图片</h3>
                    <span className="preview-count">{mediaFiles.length} 张</span>
                  </div>
                  <div className="media-preview-grid">
                    {mediaFiles.map((media, i) => (
                      <div key={i} className="media-preview-item">
                        <div className="preview-image-container">
                          <img 
                            src={media.base64} 
                            alt={media.name}
                            className="media-preview-image"
                          />
                          <button
                            type="button"
                            onClick={() => removeMedia(i)}
                            className="media-remove-btn"
                            title="移除图片"
                          >
                            ✕
                          </button>
                        </div>
                        <div className="media-filename">
                          {media.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="publish-actions">
            <button 
              className={`publish-button ${loading ? 'loading' : ''}`} 
              disabled={loading}
              onClick={onSubmit}
            >
              <span className="button-icon">{loading ? '⏳' : '🚀'}</span>
              {loading ? '发布中...' : '发布动物信息'}
            </button>
          </div>
        </div>
      </div>
      <BackButton />
    </div>
  );
};

export default Publish;


