const STATE_MAP = {
  '待筛选': 'pending',
  '已初筛': 'screened',
  '沟通中': 'communicating',
  '不合适': 'rejected'
};

const REVERSE_STATE_MAP = {
  'pending': '待筛选',
  'screened': '已初筛',
  'communicating': '沟通中',
  'rejected': '不合适'
};

let currentRecruiterId = 1;
let currentCandidateId = null;
let selectedApplicationId = null;
let selectedCandidateApplicationId = null;
let currentView = 'home';
let currentRole = 'recruiter';

function showNotification(message, type = 'success') {
  const notification = document.getElementById('notification');
  notification.textContent = message;
  notification.className = `notification ${type}`;
  notification.classList.remove('hidden');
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
    showNotification('加载统计数据失败', 'error');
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
    return positions;
  } catch (error) {
    showNotification('加载职位列表失败', 'error');
    return [];
  }
}

async function loadSkills() {
  try {
    const skills = await api.getSkills();
    renderSkills(skills, 'filter-skills', [], toggleSkill);
  } catch (error) {
    showNotification('加载技能标签失败', 'error');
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

async function loadApplications(positionId = null) {
  try {
    const params = {};
    params.recruiterId = currentRecruiterId;
    
    if (positionId) params.positionId = positionId;
    
    const filterPositionId = document.getElementById('filter-position').value;
    if (!positionId && filterPositionId) params.positionId = filterPositionId;
    
    const status = document.getElementById('filter-status').value;
    if (status) params.status = status;
    
    if (selectedSkills.length > 0) params.skills = selectedSkills.join(',');
    
    const minExp = document.getElementById('filter-min-exp').value;
    if (minExp) params.minExp = minExp;
    
    const maxExp = document.getElementById('filter-max-exp').value;
    if (maxExp) params.maxExp = maxExp;
    
    const applications = await api.getApplications(params);
    return applications;
  } catch (error) {
    showNotification('加载投递列表失败', 'error');
    return [];
  }
}

function renderApplicationList(applications, containerId = 'application-list', onClick = null) {
  const list = document.getElementById(containerId);
  list.innerHTML = '';
  
  if (applications.length === 0) {
    list.innerHTML = '<p style="text-align: center; padding: 40px; color: #9ca3af;">暂无投递记录</p>';
    return;
  }
  
  applications.forEach(app => {
    const card = document.createElement('div');
    card.className = `application-card ${selectedApplicationId === app.id ? 'selected' : ''}`;
    card.dataset.id = app.id;
    
    const resumePreview = app.candidate.resumeSummary ? 
      app.candidate.resumeSummary.substring(0, 100) + (app.candidate.resumeSummary.length > 100 ? '...' : '') : 
      '暂无简历摘要';
    
    const recentMsgDisplay = app.recentMessage ? 
      `<div class="recent-comm">
        <span class="comm-time">最近沟通：${app.recentMessage.sendTime}</span>
        <span class="comm-content">${app.recentMessage.content}</span>
      </div>` : 
      '<div class="recent-comm"><span class="comm-time">暂无沟通记录</span></div>';
    
    card.innerHTML = `
      <div class="card-header">
        <div class="card-title">
          <span class="name">${app.candidate.name}</span>
          <span class="position">${app.position.title}</span>
        </div>
        ${renderStatusBadge(app.status)}
      </div>
      <div class="card-body">
        <div class="info-row">
          <span class="icon">📧</span>
          <span>${app.candidate.email}</span>
          <span class="icon">📱</span>
          <span>${app.candidate.phone}</span>
          <span class="icon">💼</span>
          <span>${app.candidate.experience}年经验</span>
        </div>
        <div class="info-row">
          <span class="icon">🏢</span>
          <span>${app.position.company}</span>
        </div>
      </div>
      <div class="card-skills">
        ${app.candidate.skills.slice(0, 4).map(s => `<span class="skill-tag">${s}</span>`).join('')}
        ${app.candidate.skills.length > 4 ? `<span class="skill-tag">+${app.candidate.skills.length - 4}</span>` : ''}
      </div>
      <div class="card-resume">
        <span class="resume-label">简历摘要：</span>
        <span class="resume-text">${resumePreview}</span>
      </div>
      <div class="card-footer">
        <span class="time">投递时间：${app.applyTime}</span>
        ${recentMsgDisplay}
      </div>
    `;
    
    card.addEventListener('click', () => {
      if (onClick) {
        onClick(app);
      } else {
        selectApplication(app.id);
      }
    });
    list.appendChild(card);
  });
}

async function selectApplication(id) {
  selectedApplicationId = id;
  loadApplications();
  
  const detailPanel = document.getElementById('detail-panel');
  detailPanel.classList.remove('hidden');
  document.getElementById('detail-title').textContent = '简历筛选详情';
  document.getElementById('position-detail-section').classList.add('hidden');
  document.getElementById('screen-detail-section').classList.remove('hidden');
  
  try {
    const app = await api.getApplicationById(id);
    renderDetailPanel(app);
  } catch (error) {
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
  
  const positionLink = document.getElementById('detail-position');
  positionLink.innerHTML = `<a href="javascript:void(0)" onclick="viewPositionDetail(${app.position.id})">${app.position.title}</a>`;
  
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
  if (!selectedApplicationId) {
    showNotification('请先选择一条投递记录', 'error');
    return;
  }
  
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
    refreshAllData();
    renderDetailPanel(result);
  } catch (error) {
    showNotification('保存失败，请重试', 'error');
  }
}

async function refreshAllData() {
  await loadStatistics();
  const apps = await loadApplications();
  renderApplicationList(apps);
}

async function loadPositionList() {
  try {
    const positions = await api.getPositions();
    const filtered = positions.filter(p => p.recruiterId === currentRecruiterId);
    const list = document.getElementById('position-list');
    list.innerHTML = '';
    
    if (filtered.length === 0) {
      list.innerHTML = '<p style="text-align: center; padding: 40px; color: #9ca3af;">暂无发布职位</p>';
      return;
    }
    
    filtered.forEach(pos => {
      const card = document.createElement('div');
      card.className = 'position-card';
      card.dataset.id = pos.id;
      
      card.innerHTML = `
        <div class="pos-header">
          <h3>${pos.title}</h3>
        </div>
        <div class="pos-info">
          <span class="pos-company">🏢 ${pos.company}</span>
          <span class="pos-location">📍 ${pos.location}</span>
          <span class="pos-salary">💰 ${pos.salary}</span>
        </div>
        <div class="pos-skills">
          ${pos.skills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
        </div>
        <button class="btn btn-primary view-detail-btn" data-id="${pos.id}">查看详情</button>
      `;
      
      const btn = card.querySelector('.view-detail-btn');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        viewPositionDetail(pos.id);
      });
      
      card.addEventListener('click', () => viewPositionDetail(pos.id));
      list.appendChild(card);
    });
  } catch (error) {
    showNotification('加载职位列表失败', 'error');
  }
}

async function viewPositionDetail(positionId) {
  try {
    const position = await api.getPositionById(positionId);
    if (!position) {
      showNotification('职位不存在', 'error');
      return;
    }
    
    const detailPanel = document.getElementById('detail-panel');
    detailPanel.classList.remove('hidden');
    document.getElementById('detail-title').textContent = '职位详情';
    document.getElementById('screen-detail-section').classList.add('hidden');
    document.getElementById('position-detail-section').classList.remove('hidden');
    
    document.getElementById('pd-title').textContent = position.title;
    document.getElementById('pd-company').textContent = position.company;
    document.getElementById('pd-location').textContent = position.location;
    document.getElementById('pd-salary').textContent = position.salary;
    renderSkills(position.skills, 'pd-skills');
    
    document.getElementById('pd-app-count').textContent = position.applications.length;
    renderApplicationList(position.applications, 'pd-app-list', (app) => selectApplication(app.id));
  } catch (error) {
    showNotification('加载职位详情失败', 'error');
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
    showNotification('加载候选人列表失败', 'error');
  }
}

async function loadCandidateApplications(candidateId) {
  try {
    const candidate = await api.getCandidateById(candidateId);
    renderCandidateApplications(candidate);
  } catch (error) {
    showNotification('加载投递记录失败', 'error');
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
    const recentMsgTime = app.recentMessage ? app.recentMessage.sendTime : null;
    
    card.innerHTML = `
      <h3>${app.position.title}</h3>
      <div class="company">${app.position.company} - ${app.position.location}</div>
      <div class="status-row">
        ${renderStatusBadge(app.status)}
        <span style="font-size: 14px; color: #4b5563;">${app.position.salary}</span>
      </div>
      <div class="apply-time">投递时间：${app.applyTime}</div>
      ${recentMsgTime ? `<div class="recent-comm"><span class="comm-time">最近沟通：${recentMsgTime}</span></div>` : ''}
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
    showNotification('加载消息失败', 'error');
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
  if (!selectedCandidateApplicationId || !currentCandidateId) {
    showNotification('请先选择一条投递记录', 'error');
    return;
  }
  
  const content = document.getElementById('message-content').value.trim();
  if (!content) {
    showNotification('请输入消息内容', 'error');
    return;
  }
  
  try {
    await api.sendMessage({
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
    showNotification('发送失败，请重试', 'error');
  }
}

function switchRole(role) {
  currentRole = role;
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
    switchView(currentView);
  } else {
    recruiterView.classList.add('hidden');
    candidateView.classList.remove('hidden');
    recruiterBtn.classList.remove('active');
    candidateBtn.classList.add('active');
    loadCandidatesForSelect();
  }
}

function switchView(view) {
  currentView = view;
  const homeBtn = document.getElementById('home-btn');
  const positionsBtn = document.getElementById('positions-btn');
  const applicationsBtn = document.getElementById('applications-btn');
  const filterCard = document.getElementById('filter-card');
  const positionsSection = document.getElementById('positions-section');
  const applicationsSection = document.getElementById('applications-section');
  
  homeBtn.classList.remove('active');
  positionsBtn.classList.remove('active');
  applicationsBtn.classList.remove('active');
  
  if (view === 'home' || view === 'applications') {
    applicationsSection.classList.remove('hidden');
    positionsSection.classList.add('hidden');
    filterCard.classList.remove('hidden');
    applicationsBtn.classList.add('active');
    
    if (view === 'home') {
      homeBtn.classList.add('active');
    }
    
    loadApplications().then(apps => renderApplicationList(apps));
  } else if (view === 'positions') {
    applicationsSection.classList.add('hidden');
    positionsSection.classList.remove('hidden');
    filterCard.classList.add('hidden');
    positionsBtn.classList.add('active');
    loadPositionList();
  }
}

function resetFilters() {
  document.getElementById('filter-position').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-min-exp').value = '';
  document.getElementById('filter-max-exp').value = '';
  selectedSkills.length = 0;
  loadSkills();
  loadApplications().then(apps => renderApplicationList(apps));
}

function init() {
  document.getElementById('home-btn').addEventListener('click', () => switchView('home'));
  document.getElementById('positions-btn').addEventListener('click', () => switchView('positions'));
  document.getElementById('applications-btn').addEventListener('click', () => switchView('applications'));
  
  document.getElementById('recruiter-btn').addEventListener('click', () => switchRole('recruiter'));
  document.getElementById('candidate-btn').addEventListener('click', () => switchRole('candidate'));
  
  document.getElementById('apply-filter').addEventListener('click', () => {
    loadApplications().then(apps => renderApplicationList(apps));
  });
  document.getElementById('reset-filter').addEventListener('click', resetFilters);
  
  document.getElementById('close-detail').addEventListener('click', () => {
    document.getElementById('detail-panel').classList.add('hidden');
    selectedApplicationId = null;
    loadApplications().then(apps => renderApplicationList(apps));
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
  loadApplications().then(apps => renderApplicationList(apps));
  loadCandidatesForSelect();
}

window.viewPositionDetail = viewPositionDetail;

document.addEventListener('DOMContentLoaded', init);