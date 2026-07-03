const STATE_MAP = {
  '待筛选': 'pending',
  '已初筛': 'screened',
  '沟通中': 'communicating',
  '不合适': 'rejected'
};

let currentRecruiterId = 1;
let currentCandidateId = null;
let selectedApplicationId = null;
let selectedCandidateApplicationId = null;

function showNotification(message, type = 'success') {
  const notification = document.getElementById('notification');
  notification.textContent = message;
  notification.className = `notification ${type}`;
  setTimeout(() => {
    notification.classList.add('hidden');
  }, 3000);
}

function renderSkills(tags, containerId, selectedSkills = [], onClick = null) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  tags.forEach(skill => {
    const tag = document.createElement('span');
    tag.className = `skill-tag ${selectedSkills.includes(skill) ? 'selected' : ''}`;
    tag.textContent = skill;
    if (onClick) {
      tag.addEventListener('click', () => onClick(skill));
    }
    container.appendChild(tag);
  });
}

function renderStatusBadge(status) {
  const className = STATE_MAP[status] || 'pending';
  return `<span class="status-badge ${className}">${status}</span>`;
}

async function loadStatistics() {
  try {
    const stats = await api.getStatistics({ recruiterId: currentRecruiterId });
    document.getElementById('stat-total').textContent = stats.total;
    document.getElementById('stat-pending').textContent = stats.pending;
    document.getElementById('stat-screened').textContent = stats.screened;
    document.getElementById('stat-communicating').textContent = stats.communicating;
    document.getElementById('stat-rejected').textContent = stats.rejected;
  } catch (error) {
    console.error('Failed to load statistics:', error);
  }
}

async function loadPositions() {
  try {
    const positions = await api.getPositions();
    const select = document.getElementById('filter-position');
    select.innerHTML = '<option value="">全部职位</option>';
    positions.forEach(pos => {
      const option = document.createElement('option');
      option.value = pos.id;
      option.textContent = pos.title;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Failed to load positions:', error);
  }
}

async function loadSkills() {
  try {
    const skills = await api.getSkills();
    renderSkills(skills, 'filter-skills', [], toggleSkill);
  } catch (error) {
    console.error('Failed to load skills:', error);
  }
}

const selectedSkills = [];

function toggleSkill(skill) {
  const index = selectedSkills.indexOf(skill);
  if (index > -1) {
    selectedSkills.splice(index, 1);
  } else {
    selectedSkills.push(skill);
  }
  loadSkills();
}

async function loadApplications() {
  try {
    const params = {};
    params.recruiterId = currentRecruiterId;
    
    const positionId = document.getElementById('filter-position').value;
    if (positionId) params.positionId = positionId;
    
    const status = document.getElementById('filter-status').value;
    if (status) params.status = status;
    
    if (selectedSkills.length > 0) params.skills = selectedSkills.join(',');
    
    const minExp = document.getElementById('filter-min-exp').value;
    if (minExp) params.minExp = minExp;
    
    const maxExp = document.getElementById('filter-max-exp').value;
    if (maxExp) params.maxExp = maxExp;
    
    const applications = await api.getApplications(params);
    renderApplicationList(applications);
  } catch (error) {
    console.error('Failed to load applications:', error);
  }
}

function renderApplicationList(applications) {
  const list = document.getElementById('application-list');
  list.innerHTML = '';
  
  if (applications.length === 0) {
    list.innerHTML = '<p style="text-align: center; padding: 40px; color: #9ca3af;">暂无投递记录</p>';
    return;
  }
  
  applications.forEach(app => {
    const card = document.createElement('div');
    card.className = `application-card ${selectedApplicationId === app.id ? 'selected' : ''}`;
    card.dataset.id = app.id;
    
    card.innerHTML = `
      <div class="card-header">
        <div class="card-title">
          <span class="name">${app.candidate.name}</span>
          <span class="position">${app.position.title}</span>
        </div>
        ${renderStatusBadge(app.status)}
      </div>
      <div class="card-body">
        <div class="info-item">
          <span class="icon">📧</span>
          <span>${app.candidate.email}</span>
        </div>
        <div class="info-item">
          <span class="icon">📱</span>
          <span>${app.candidate.phone}</span>
        </div>
        <div class="info-item">
          <span class="icon">💼</span>
          <span>${app.candidate.experience}年经验</span>
        </div>
        <div class="info-item">
          <span class="icon">🏢</span>
          <span>${app.position.company}</span>
        </div>
      </div>
      <div class="card-skills">
        ${app.candidate.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
      </div>
      <div class="card-footer">
        <span class="time">投递时间：${app.applyTime}</span>
        ${app.recentMessage ? `<span class="recent-message">最近沟通：${app.recentMessage.content}</span>` : ''}
      </div>
    `;
    
    card.addEventListener('click', () => selectApplication(app.id));
    list.appendChild(card);
  });
}

async function selectApplication(id) {
  selectedApplicationId = id;
  loadApplications();
  
  const detailPanel = document.getElementById('detail-panel');
  detailPanel.classList.remove('hidden');
  
  try {
    const app = await api.getApplicationById(id);
    renderDetailPanel(app);
  } catch (error) {
    console.error('Failed to load application detail:', error);
    showNotification('加载详情失败', 'error');
  }
}

function renderDetailPanel(app) {
  document.getElementById('detail-name').textContent = app.candidate.name;
  document.getElementById('detail-email').textContent = app.candidate.email;
  document.getElementById('detail-phone').textContent = app.candidate.phone;
  document.getElementById('detail-education').textContent = app.candidate.education;
  document.getElementById('detail-major').textContent = app.candidate.major;
  document.getElementById('detail-experience').textContent = `${app.candidate.experience}年`;
  document.getElementById('detail-position').textContent = app.position.title;
  document.getElementById('detail-company').textContent = app.position.company;
  document.getElementById('detail-salary').textContent = app.position.salary;
  document.getElementById('detail-apply-time').textContent = app.applyTime;
  document.getElementById('detail-resume').textContent = app.candidate.resumeSummary;
  
  const statusBadge = document.getElementById('detail-status');
  statusBadge.textContent = app.status;
  statusBadge.className = `status-badge ${STATE_MAP[app.status] || 'pending'}`;
  
  renderSkills(app.candidate.skills, 'detail-skills');
  
  document.getElementById('screen-score').value = app.screenScore || '';
  document.getElementById('screen-intention').value = app.interviewIntention || '';
  document.getElementById('screen-remark').value = app.remark || '';
  document.getElementById('reject-reason').value = app.rejectReason || '';
  
  const statusRadios = document.querySelectorAll('input[name="screen-status"]');
  statusRadios.forEach(radio => {
    radio.checked = radio.value === app.status;
  });
  
  toggleRejectReason(app.status);
  
  renderCommunicationList(app.messages || []);
}

function renderCommunicationList(messages) {
  const list = document.getElementById('communication-list');
  list.innerHTML = '';
  
  if (messages.length === 0) {
    list.innerHTML = '<p style="text-align: center; padding: 20px; color: #9ca3af; font-size: 14px;">暂无沟通记录</p>';
    return;
  }
  
  messages.forEach(msg => {
    const item = document.createElement('div');
    item.className = `comm-item ${msg.senderType}`;
    
    const senderName = msg.senderType === 'recruiter' ? '招聘方' : '候选人';
    const avatarText = msg.senderType === 'recruiter' ? '招' : '候';
    
    item.innerHTML = `
      <div class="comm-avatar">${avatarText}</div>
      <div class="comm-content">
        <div class="sender">${senderName}</div>
        <div class="text">${msg.content}</div>
        <div class="time">${msg.sendTime}</div>
      </div>
    `;
    
    list.appendChild(item);
  });
  
  list.scrollTop = list.scrollHeight;
}

function toggleRejectReason(status) {
  const group = document.getElementById('reject-reason-group');
  if (status === '不合适') {
    group.classList.add('show');
  } else {
    group.classList.remove('show');
  }
}

async function saveScreenResult() {
  if (!selectedApplicationId) return;
  
  const screenScore = document.getElementById('screen-score').value;
  const interviewIntention = document.getElementById('screen-intention').value;
  const remark = document.getElementById('screen-remark').value;
  const rejectReason = document.getElementById('reject-reason').value;
  
  const statusRadios = document.querySelectorAll('input[name="screen-status"]');
  let status = null;
  statusRadios.forEach(radio => {
    if (radio.checked) status = radio.value;
  });
  
  if (status === '不合适' && !rejectReason) {
    showNotification('标记为不合适时需要填写拒绝原因', 'error');
    return;
  }
  
  if (screenScore && (screenScore < 0 || screenScore > 100)) {
    showNotification('评分必须在0-100之间', 'error');
    return;
  }
  
  try {
    const result = await api.updateApplication(selectedApplicationId, {
      screenScore: screenScore ? parseInt(screenScore) : null,
      interviewIntention,
      remark,
      status,
      rejectReason: status === '不合适' ? rejectReason : null
    });
    
    showNotification('筛选结果保存成功');
    loadStatistics();
    loadApplications();
    renderDetailPanel(result);
  } catch (error) {
    console.error('Failed to save screen result:', error);
    showNotification('保存失败，请重试', 'error');
  }
}

async function loadCandidatesForSelect() {
  try {
    const candidates = await api.getCandidates();
    const select = document.getElementById('candidate-select');
    select.innerHTML = '<option value="">选择候选人</option>';
    candidates.forEach(c => {
      const option = document.createElement('option');
      option.value = c.id;
      option.textContent = c.name;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Failed to load candidates:', error);
  }
}

async function loadCandidateApplications(candidateId) {
  try {
    const candidate = await api.getCandidateById(candidateId);
    renderCandidateApplications(candidate);
  } catch (error) {
    console.error('Failed to load candidate applications:', error);
  }
}

function renderCandidateApplications(candidate) {
  const container = document.getElementById('candidate-applications');
  container.innerHTML = '';
  
  if (!candidate.applications || candidate.applications.length === 0) {
    container.innerHTML = '<p style="text-align: center; padding: 40px; color: #9ca3af;">暂无投递记录</p>';
    return;
  }
  
  candidate.applications.forEach(app => {
    const card = document.createElement('div');
    card.className = 'candidate-card';
    
    const canMessage = app.status === '已初筛' || app.status === '沟通中';
    
    card.innerHTML = `
      <h3>${app.position.title}</h3>
      <div class="company">${app.position.company} - ${app.position.location}</div>
      <div class="status-row">
        ${renderStatusBadge(app.status)}
        <span style="font-size: 14px; color: #4b5563;">${app.position.salary}</span>
      </div>
      <div class="apply-time">投递时间：${app.applyTime}</div>
      ${app.status === '不合适' && app.rejectReason ? `
        <div class="reject-reason-box">
          <div class="label">拒绝原因</div>
          <div class="reason">${app.rejectReason}</div>
        </div>
      ` : ''}
      <button class="action-btn ${canMessage ? 'message' : 'disabled'}" 
              ${!canMessage ? 'disabled' : ''}
              data-application-id="${app.id}"
              data-candidate-id="${candidate.id}">
        ${canMessage ? '发送消息' : '当前状态无法发送消息'}
      </button>
    `;
    
    const btn = card.querySelector('.action-btn');
    if (canMessage) {
      btn.addEventListener('click', () => openMessageModal(app.id, candidate.id));
    }
    
    container.appendChild(card);
  });
}

async function openMessageModal(applicationId, candidateId) {
  selectedCandidateApplicationId = applicationId;
  currentCandidateId = candidateId;
  
  const modal = document.getElementById('candidate-message-modal');
  modal.classList.remove('hidden');
  
  try {
    const messages = await api.getMessages(applicationId);
    renderMessageList(messages);
  } catch (error) {
    console.error('Failed to load messages:', error);
  }
}

function closeMessageModal() {
  const modal = document.getElementById('candidate-message-modal');
  modal.classList.add('hidden');
  selectedCandidateApplicationId = null;
}

function renderMessageList(messages) {
  const list = document.getElementById('message-list');
  list.innerHTML = '';
  
  if (messages.length === 0) {
    list.innerHTML = '<p style="text-align: center; padding: 20px; color: #9ca3af; font-size: 14px;">暂无消息</p>';
    return;
  }
  
  messages.forEach(msg => {
    const item = document.createElement('div');
    item.className = `comm-item ${msg.senderType}`;
    
    const senderName = msg.senderType === 'recruiter' ? '招聘方' : '我';
    const avatarText = msg.senderType === 'recruiter' ? '招' : '我';
    
    item.innerHTML = `
      <div class="comm-avatar">${avatarText}</div>
      <div class="comm-content">
        <div class="sender">${senderName}</div>
        <div class="text">${msg.content}</div>
        <div class="time">${msg.sendTime}</div>
      </div>
    `;
    
    list.appendChild(item);
  });
  
  list.scrollTop = list.scrollHeight;
}

async function sendCandidateMessage() {
  if (!selectedCandidateApplicationId || !currentCandidateId) return;
  
  const content = document.getElementById('message-content').value.trim();
  if (!content) {
    showNotification('请输入消息内容', 'error');
    return;
  }
  
  try {
    const newMessage = await api.sendMessage({
      applicationId: selectedCandidateApplicationId,
      senderId: currentCandidateId,
      senderType: 'candidate',
      content
    });
    
    showNotification('消息发送成功');
    document.getElementById('message-content').value = '';
    
    const messages = await api.getMessages(selectedCandidateApplicationId);
    renderMessageList(messages);
  } catch (error) {
    console.error('Failed to send message:', error);
    showNotification('发送失败，请重试', 'error');
  }
}

function switchRole(role) {
  const recruiterView = document.getElementById('recruiter-view');
  const candidateView = document.getElementById('candidate-view');
  const recruiterBtn = document.getElementById('recruiter-btn');
  const candidateBtn = document.getElementById('candidate-btn');
  
  if (role === 'recruiter') {
    recruiterView.classList.remove('hidden');
    candidateView.classList.add('hidden');
    recruiterBtn.classList.add('active');
    candidateBtn.classList.remove('active');
    loadStatistics();
    loadApplications();
  } else {
    recruiterView.classList.add('hidden');
    candidateView.classList.remove('hidden');
    recruiterBtn.classList.remove('active');
    candidateBtn.classList.add('active');
    loadCandidatesForSelect();
  }
}

function resetFilters() {
  document.getElementById('filter-position').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-min-exp').value = '';
  document.getElementById('filter-max-exp').value = '';
  selectedSkills.length = 0;
  loadSkills();
  loadApplications();
}

function init() {
  document.getElementById('recruiter-btn').addEventListener('click', () => switchRole('recruiter'));
  document.getElementById('candidate-btn').addEventListener('click', () => switchRole('candidate'));
  
  document.getElementById('apply-filter').addEventListener('click', loadApplications);
  document.getElementById('reset-filter').addEventListener('click', resetFilters);
  
  document.getElementById('close-detail').addEventListener('click', () => {
    document.getElementById('detail-panel').classList.add('hidden');
    selectedApplicationId = null;
    loadApplications();
  });
  
  document.getElementById('save-screen').addEventListener('click', saveScreenResult);
  
  document.querySelectorAll('input[name="screen-status"]').forEach(radio => {
    radio.addEventListener('change', (e) => toggleRejectReason(e.target.value));
  });
  
  document.getElementById('candidate-select').addEventListener('change', (e) => {
    if (e.target.value) {
      loadCandidateApplications(e.target.value);
    } else {
      document.getElementById('candidate-applications').innerHTML = '';
    }
  });
  
  document.querySelector('.close-modal-btn').addEventListener('click', closeMessageModal);
  
  document.getElementById('send-message').addEventListener('click', sendCandidateMessage);
  
  document.getElementById('message-content').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendCandidateMessage();
    }
  });
  
  loadStatistics();
  loadPositions();
  loadSkills();
  loadApplications();
  loadCandidatesForSelect();
}

document.addEventListener('DOMContentLoaded', init);