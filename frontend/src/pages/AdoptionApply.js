import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAnimals } from '../contexts/AnimalsContext';
import { useAuth } from '../contexts/AuthContext';
import { animalsAPI } from '../services/api';
import BackButton from '../components/BackButton';

const AdoptionApply = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { applyForAdoption } = useAnimals();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ realName: '', phone: '', address: '', motivation: '' });
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // 从后端加载动物信息
  useEffect(() => {
    const loadAnimal = async () => {
      try {
        setLoading(true);
        const response = await animalsAPI.getAnimalById(id);
        if (response.success) {
          setItem(response.data.animal);
        } else {
          setMsg('未找到该动物信息');
        }
      } catch (error) {
        console.error('加载动物信息失败:', error);
        setMsg('加载动物信息失败，请重试');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadAnimal();
    }
  }, [id]);

  if (!user) {
    return (
      <div className="auth-container">
        <div className="error-message">请先登录</div>
        <button className="auth-button" onClick={() => navigate('/login')}>去登录</button>
      </div>
    );
  }

  if (user.userType !== '领养人') {
    return (
      <div className="auth-container">
        <div className="error-message">仅领养人可提交申请</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="auth-container">
        <div className="loading-message">加载中...</div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="auth-container">
        <div className="error-message">{msg || '未找到该动物'}</div>
      </div>
    );
  }

  if (item.status !== '可领养') {
    return (
      <div className="auth-container">
        <div className="error-message">该动物当前不可领养</div>
        <button className="auth-button" onClick={() => navigate(-1)}>返回</button>
      </div>
    );
  }

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg('');
    try {
      await applyForAdoption({
        animalId: id,
        profile: { 
          realName: form.realName, 
          phone: form.phone, 
          address: form.address 
        },
        motivation: form.motivation
      });
      setMsg('申请已提交成功！救助组织将在申请管理页面审核您的申请。');
      setForm({ realName: '', phone: '', address: '', motivation: '' });
      
      // 3秒后跳转到首页
      setTimeout(() => {
        navigate('/home');
      }, 3000);
    } catch (err) {
      setMsg(err.message || '提交失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="auth-container">
        <div className="auth-header">
          <h1 className="auth-title">申请领养：{item.name}</h1>
          <p className="auth-subtitle">请填写真实信息并阐述您的领养动机</p>
        </div>

        {msg && <div className={msg.includes('已提交') ? 'success-message' : 'error-message'}>{msg}</div>}

        <form className="auth-form" onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">真实姓名</label>
            <input className="form-input" name="realName" value={form.realName} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">联系电话</label>
            <input className="form-input" name="phone" value={form.phone} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">居住地址</label>
            <input className="form-input" name="address" value={form.address} onChange={onChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">动机陈述</label>
            <textarea className="form-input" name="motivation" value={form.motivation} onChange={onChange} rows={5} required />
          </div>
          <button className={`auth-button ${submitting ? 'loading' : ''}`} disabled={submitting}>
            {submitting ? '提交中...' : '提交申请'}
          </button>
        </form>
      </div>
      <BackButton />
    </>
  );
};

export default AdoptionApply;



