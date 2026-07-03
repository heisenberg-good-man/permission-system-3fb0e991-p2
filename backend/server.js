const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 3000;

const mockData = {
  positions: [
    { id: 1, title: '高级前端工程师', company: '腾讯', location: '深圳', salary: '25-40K', skills: ['React', 'Vue', 'TypeScript', 'Webpack'], recruiterId: 1 },
    { id: 2, title: 'Java后端开发', company: '阿里巴巴', location: '杭州', salary: '20-35K', skills: ['Java', 'Spring Boot', 'MySQL', 'Redis'], recruiterId: 1 },
    { id: 3, title: '产品经理', company: '字节跳动', location: '北京', salary: '20-30K', skills: ['需求分析', '原型设计', '数据分析'], recruiterId: 2 },
    { id: 4, title: 'UI设计师', company: '美团', location: '上海', salary: '15-25K', skills: ['Figma', 'Sketch', 'PS', '交互设计'], recruiterId: 2 }
  ],
  candidates: [
    { id: 1, name: '张三', email: 'zhangsan@test.com', phone: '13800138001', skills: ['React', 'TypeScript', 'Webpack', 'Node.js'], experience: 5, resumeSummary: '5年前端开发经验，曾在大厂负责核心项目开发，熟悉React/Vue等主流框架，有良好的团队协作能力。', education: '本科', major: '计算机科学' },
    { id: 2, name: '李四', email: 'lisi@test.com', phone: '13800138002', skills: ['Java', 'Spring Boot', 'MySQL', 'MongoDB'], experience: 3, resumeSummary: '3年Java开发经验，熟悉微服务架构，参与过多个大型项目，具备良好的问题解决能力。', education: '硕士', major: '软件工程' },
    { id: 3, name: '王五', email: 'wangwu@test.com', phone: '13800138003', skills: ['Vue', 'JavaScript', 'CSS', 'Git'], experience: 2, resumeSummary: '2年前端开发经验，熟悉Vue全家桶，有电商项目经验，学习能力强。', education: '本科', major: '计算机科学' },
    { id: 4, name: '赵六', email: 'zhaoliu@test.com', phone: '13800138004', skills: ['需求分析', '原型设计', '数据分析', '用户研究'], experience: 4, resumeSummary: '4年产品经理经验，负责过多个互联网产品从0到1，具备良好的产品思维和沟通能力。', education: '本科', major: '市场营销' },
    { id: 5, name: '孙七', email: 'sunqi@test.com', phone: '13800138005', skills: ['Figma', 'Sketch', 'PS', '交互设计'], experience: 3, resumeSummary: '3年UI设计经验，作品集丰富，熟悉设计规范，有团队管理经验。', education: '本科', major: '视觉设计' },
    { id: 6, name: '周八', email: 'zhouba@test.com', phone: '13800138006', skills: ['React', 'Vue', 'Angular', 'Docker'], experience: 6, resumeSummary: '6年前端架构经验，精通React/Vue/Angular，有大型项目架构设计经验。', education: '硕士', major: '计算机科学' }
  ],
  recruiters: [
    { id: 1, name: '王经理', company: '科技公司', email: 'wang@company.com' },
    { id: 2, name: '李总监', company: '互联网公司', email: 'li@company.com' }
  ],
  applications: [
    { id: 1, positionId: 1, candidateId: 1, status: '待筛选', applyTime: '2024-01-15 10:30', screenScore: null, interviewIntention: null, remark: null, rejectReason: null },
    { id: 2, positionId: 1, candidateId: 3, status: '待筛选', applyTime: '2024-01-15 14:20', screenScore: null, interviewIntention: null, remark: null, rejectReason: null },
    { id: 3, positionId: 1, candidateId: 6, status: '已初筛', applyTime: '2024-01-14 09:15', screenScore: 85, interviewIntention: '安排面试', remark: '技术能力强，符合要求', rejectReason: null },
    { id: 4, positionId: 2, candidateId: 2, status: '沟通中', applyTime: '2024-01-14 11:00', screenScore: 90, interviewIntention: '已安排一面', remark: '优秀候选人', rejectReason: null },
    { id: 5, positionId: 3, candidateId: 4, status: '不合适', applyTime: '2024-01-13 16:45', screenScore: 60, interviewIntention: '不考虑', remark: '经验不足', rejectReason: '项目经验不够丰富' },
    { id: 6, positionId: 4, candidateId: 5, status: '待筛选', applyTime: '2024-01-16 09:30', screenScore: null, interviewIntention: null, remark: null, rejectReason: null },
    { id: 7, positionId: 2, candidateId: 1, status: '待筛选', applyTime: '2024-01-16 10:00', screenScore: null, interviewIntention: null, remark: null, rejectReason: null }
  ],
  messages: [
    { id: 1, applicationId: 4, senderId: 1, senderType: 'recruiter', content: '您好，恭喜您通过初筛，我们想安排下周一进行面试。', sendTime: '2024-01-14 15:00' },
    { id: 2, applicationId: 4, senderId: 2, senderType: 'candidate', content: '好的，下周一我有空，请问具体时间？', sendTime: '2024-01-14 15:30' },
    { id: 3, applicationId: 4, senderId: 1, senderType: 'recruiter', content: '那就定在上午10点，地点在公司会议室。', sendTime: '2024-01-14 16:00' },
    { id: 4, applicationId: 3, senderId: 1, senderType: 'recruiter', content: '您好，您的简历已通过初筛，我们会尽快联系您安排面试。', sendTime: '2024-01-14 11:00' },
    { id: 5, applicationId: 3, senderId: 6, senderType: 'candidate', content: '好的，期待与您进一步沟通。', sendTime: '2024-01-14 11:30' }
  ]
};

let nextId = {
  application: 8,
  message: 6
};

function getApplicationWithDetails(application) {
  const position = mockData.positions.find(p => p.id === application.positionId);
  const candidate = mockData.candidates.find(c => c.id === application.candidateId);
  const recentMessage = mockData.messages
    .filter(m => m.applicationId === application.id)
    .sort((a, b) => new Date(b.sendTime) - new Date(a.sendTime))[0];
  
  return {
    ...application,
    position,
    candidate,
    recentMessage,
    recentMessageTime: recentMessage ? recentMessage.sendTime : null
  };
}

app.get('/api/positions', (req, res) => {
  res.json(mockData.positions);
});

app.get('/api/positions/:id', (req, res) => {
  const position = mockData.positions.find(p => p.id === parseInt(req.params.id));
  if (!position) {
    return res.status(404).json({ error: '职位不存在' });
  }
  const applications = mockData.applications
    .filter(a => a.positionId === position.id)
    .map(getApplicationWithDetails);
  res.json({ ...position, applications });
});

app.get('/api/candidates', (req, res) => {
  res.json(mockData.candidates);
});

app.get('/api/candidates/:id', (req, res) => {
  const candidate = mockData.candidates.find(c => c.id === parseInt(req.params.id));
  if (!candidate) {
    return res.status(404).json({ error: '候选人不存在' });
  }
  const applications = mockData.applications
    .filter(a => a.candidateId === candidate.id)
    .map(getApplicationWithDetails);
  res.json({ ...candidate, applications });
});

app.get('/api/applications', (req, res) => {
  const { positionId, status, skills, minExp, maxExp, recruiterId } = req.query;
  
  let filtered = mockData.applications;
  
  if (recruiterId) {
    const recruiterPositions = mockData.positions
      .filter(p => p.recruiterId === parseInt(recruiterId))
      .map(p => p.id);
    filtered = filtered.filter(a => recruiterPositions.includes(a.positionId));
  }
  
  if (positionId) {
    filtered = filtered.filter(a => a.positionId === parseInt(positionId));
  }
  
  if (status) {
    filtered = filtered.filter(a => a.status === status);
  }
  
  if (skills) {
    const skillList = skills.split(',');
    filtered = filtered.filter(a => {
      const candidate = mockData.candidates.find(c => c.id === a.candidateId);
      return skillList.some(skill => candidate.skills.includes(skill));
    });
  }
  
  if (minExp !== undefined) {
    filtered = filtered.filter(a => {
      const candidate = mockData.candidates.find(c => c.id === a.candidateId);
      return candidate.experience >= parseInt(minExp);
    });
  }
  
  if (maxExp !== undefined) {
    filtered = filtered.filter(a => {
      const candidate = mockData.candidates.find(c => c.id === a.candidateId);
      return candidate.experience <= parseInt(maxExp);
    });
  }
  
  const result = filtered.map(getApplicationWithDetails);
  res.json(result);
});

app.get('/api/applications/:id', (req, res) => {
  const application = mockData.applications.find(a => a.id === parseInt(req.params.id));
  if (!application) {
    return res.status(404).json({ error: '投递记录不存在' });
  }
  const messages = mockData.messages
    .filter(m => m.applicationId === application.id)
    .sort((a, b) => new Date(a.sendTime) - new Date(b.sendTime));
  res.json({ ...getApplicationWithDetails(application), messages });
});

app.put('/api/applications/:id', (req, res) => {
  const { screenScore, interviewIntention, remark, status, rejectReason } = req.body;
  const application = mockData.applications.find(a => a.id === parseInt(req.params.id));
  
  if (!application) {
    return res.status(404).json({ error: '投递记录不存在' });
  }
  
  if (status === '不合适' && !rejectReason) {
    return res.status(400).json({ error: '标记为不合适时需要填写拒绝原因' });
  }
  
  if (screenScore !== undefined && (screenScore < 0 || screenScore > 100)) {
    return res.status(400).json({ error: '评分必须在0-100之间' });
  }
  
  application.screenScore = screenScore;
  application.interviewIntention = interviewIntention;
  application.remark = remark;
  
  if (status) {
    application.status = status;
  }
  
  if (rejectReason) {
    application.rejectReason = rejectReason;
  }
  
  res.json(getApplicationWithDetails(application));
});

app.get('/api/messages/:applicationId', (req, res) => {
  const messages = mockData.messages
    .filter(m => m.applicationId === parseInt(req.params.applicationId))
    .sort((a, b) => new Date(a.sendTime) - new Date(b.sendTime));
  res.json(messages);
});

app.post('/api/messages', (req, res) => {
  const { applicationId, senderId, senderType, content } = req.body;
  
  if (!applicationId || !senderId || !senderType || !content) {
    return res.status(400).json({ error: '缺少必要参数' });
  }
  
  const application = mockData.applications.find(a => a.id === applicationId);
  if (!application) {
    return res.status(404).json({ error: '投递记录不存在' });
  }
  
  const newMessage = {
    id: nextId.message++,
    applicationId,
    senderId,
    senderType,
    content,
    sendTime: new Date().toLocaleString('zh-CN', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  };
  
  mockData.messages.push(newMessage);
  res.json(newMessage);
});

app.get('/api/statistics', (req, res) => {
  const { recruiterId } = req.query;
  
  let applications = mockData.applications;
  
  if (recruiterId) {
    const recruiterPositions = mockData.positions
      .filter(p => p.recruiterId === parseInt(recruiterId))
      .map(p => p.id);
    applications = applications.filter(a => recruiterPositions.includes(a.positionId));
  }
  
  const stats = {
    total: applications.length,
    pending: applications.filter(a => a.status === '待筛选').length,
    screened: applications.filter(a => a.status === '已初筛').length,
    communicating: applications.filter(a => a.status === '沟通中').length,
    rejected: applications.filter(a => a.status === '不合适').length
  };
  
  res.json(stats);
});

app.get('/api/skills', (req, res) => {
  const allSkills = new Set();
  mockData.positions.forEach(p => p.skills.forEach(s => allSkills.add(s)));
  mockData.candidates.forEach(c => c.skills.forEach(s => allSkills.add(s)));
  res.json(Array.from(allSkills));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});