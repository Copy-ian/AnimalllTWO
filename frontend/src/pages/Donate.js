import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDonation } from '../contexts/DonationContext';
import { useAuth } from '../contexts/AuthContext';
import BackButton from '../components/BackButton';
import Toast from '../components/Toast';

const Donate = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { projects, history, makeDonation, addProject } = useDonation();
  const [amount, setAmount] = useState('50');
  const [method, setMethod] = useState('微信');
  const [projectId, setProjectId] = useState('');
  const [toast, setToast] = useState(null);

  const [newProj, setNewProj] = useState({ title: '', goal: 1000, description: '', type: '救助' });
  
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };
  
  // 只有救助组织才能创建项目
  const isRescueOrganization = user?.userType === '救助组织';

  // 路由保护：领养人无法访问捐赠中心
  useEffect(() => {
    if (user && user.userType === '领养人') {
      navigate('/home');
    }
  }, [user, navigate]);

  // 如果用户是领养人，不渲染页面内容
  if (user && user.userType === '领养人') {
    return null;
  }

  const submitDonation = async (e) => {
    e.preventDefault();
    try {
      const res = await makeDonation({ 
        amount: Number(amount), 
        method, 
        projectId: projectId && projectId !== '' ? projectId : null 
      });
      showToast('捐赠成功，交易已记录：' + (res.txHash ? res.txHash.slice(0, 12) + '...' : 'N/A'), 'success');
      setAmount('50');
    } catch (err) {
      showToast(err.message || '捐赠失败', 'error');
    }
  };

  const submitProject = async (e) => {
    e.preventDefault();
    try {
      await addProject(newProj);
      setNewProj({ title: '', goal: 1000, description: '', type: '救助' });
      showToast('项目创建成功', 'success');
    } catch (err) {
      showToast(err.message || '创建失败', 'error');
    }
  };

  return (
    <div className="donate-page">
      <div className="donate-header">
        <h1 className="donate-title">捐赠中心</h1>
        <p className="donate-subtitle">
          {isRescueOrganization ? '创建和管理公益项目，筹集资金帮助更多小动物' : '支持多种支付方式，实时显示项目进度'}
        </p>
      </div>

      <div className="donate-main">
        <div className="donate-content">
          {!isRescueOrganization && (
            <div className="donate-section">
              <div className="section-header">
                <h2 className="section-title">💝 立即捐赠</h2>
                <p className="section-subtitle">您的每一份爱心都将帮助更多小动物</p>
              </div>
              
              <form className="donate-form" onSubmit={submitDonation}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">捐赠金额（¥）</label>
                    <div className="amount-input-container">
                      <span className="amount-symbol">¥</span>
                      <input 
                        className="amount-input" 
                        value={amount} 
                        onChange={(e)=>setAmount(e.target.value)} 
                        type="number" 
                        min="1" 
                        placeholder="请输入金额"
                      />
                    </div>
                    <div className="quick-amounts">
                      <button type="button" className="quick-amount" onClick={() => setAmount('50')}>50</button>
                      <button type="button" className="quick-amount" onClick={() => setAmount('100')}>100</button>
                      <button type="button" className="quick-amount" onClick={() => setAmount('200')}>200</button>
                      <button type="button" className="quick-amount" onClick={() => setAmount('500')}>500</button>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">支付方式</label>
                    <div className="payment-methods">
                      <label className="payment-option">
                        <input 
                          type="radio" 
                          name="method" 
                          value="微信" 
                          checked={method === '微信'}
                          onChange={(e)=>setMethod(e.target.value)}
                        />
                        <span className="payment-icon">💚</span>
                        <span className="payment-name">微信支付</span>
                      </label>
                      <label className="payment-option">
                        <input 
                          type="radio" 
                          name="method" 
                          value="支付宝" 
                          checked={method === '支付宝'}
                          onChange={(e)=>setMethod(e.target.value)}
                        />
                        <span className="payment-icon">💙</span>
                        <span className="payment-name">支付宝</span>
                      </label>
                      <label className="payment-option">
                        <input 
                          type="radio" 
                          name="method" 
                          value="加密货币" 
                          checked={method === '加密货币'}
                          onChange={(e)=>setMethod(e.target.value)}
                        />
                        <span className="payment-icon">₿</span>
                        <span className="payment-name">加密货币</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">选择项目（可选）</label>
                    <select className="project-select" value={projectId} onChange={(e)=>setProjectId(e.target.value)}>
                      <option value="">不指定项目</option>
                      {projects.map(p => (
                        <option key={p.id || p._id} value={p.id || p._id}>
                          {p.title}（{p.currentAmount || 0}/{p.goal}）
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button className="donate-button" type="submit">
                  <span className="button-icon">💝</span>
                  立即捐赠
                </button>
              </form>
            </div>
          )}

          {isRescueOrganization && (
            <div className="donate-section">
              <div className="section-header">
                <h2 className="section-title">🏥 创建公益项目</h2>
                <p className="section-subtitle">救助组织可创建公益项目筹集资金</p>
              </div>
              
              <form className="project-form" onSubmit={submitProject}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">项目标题</label>
                    <input 
                      className="project-input" 
                      value={newProj.title} 
                      onChange={(e)=>setNewProj({...newProj, title: e.target.value})}
                      placeholder="请输入项目标题"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">目标金额（¥）</label>
                    <input 
                      className="project-input" 
                      type="number" 
                      value={newProj.goal} 
                      onChange={(e)=>setNewProj({...newProj, goal: e.target.value})}
                      placeholder="请输入目标金额"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">项目类型</label>
                    <select 
                      className="project-select" 
                      value={newProj.type} 
                      onChange={(e)=>setNewProj({...newProj, type: e.target.value})}
                    >
                      <option value="救助">救助</option>
                      <option value="医疗">医疗</option>
                      <option value="设施">设施</option>
                      <option value="教育">教育</option>
                      <option value="其他">其他</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group full-width">
                    <label className="form-label">项目描述</label>
                    <textarea 
                      className="project-textarea" 
                      rows={4} 
                      value={newProj.description} 
                      onChange={(e)=>setNewProj({...newProj, description: e.target.value})}
                      placeholder="请详细描述项目内容、目标和意义..."
                    />
                  </div>
                </div>

                <button className="project-button" type="submit">
                  <span className="button-icon">🚀</span>
                  创建项目
                </button>
              </form>
            </div>
          )}

          {!isRescueOrganization && (
            <div className="donate-section">
              <div className="section-header">
                <h2 className="section-title">📊 我的捐赠记录</h2>
                <p className="section-subtitle">查看您的爱心捐赠历史</p>
              </div>
              
              <div className="donation-history">
                {history.length === 0 ? (
                  <div className="empty-history">
                    <div className="empty-icon">💝</div>
                    <p>暂无捐赠记录</p>
                    <p>开始您的第一次爱心捐赠吧！</p>
                  </div>
                ) : (
                  history.map((h, i) => (
                    <div key={i} className="history-item">
                      <div className="history-header">
                        <div className="history-amount">¥{h.amount}</div>
                        <div className="history-method">{h.method}</div>
                      </div>
                      <div className="history-details">
                        <div className="history-time">{new Date(h.createdAt).toLocaleString()}</div>
                        <div className="history-tx">
                          TX: {h.transaction?.txHash ? h.transaction.txHash.slice(0, 12) + '...' : 'N/A'}
                        </div>
                        {h.project && (
                          <div className="history-project">项目：{h.project.title || h.project}</div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <BackButton />
      
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={5000}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default Donate;



