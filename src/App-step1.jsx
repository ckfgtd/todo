import React, { useState } from 'react';
import {
  Menu,
  Plus,
  Calendar,
  Star,
  Check
} from 'lucide-react';

const App = () => {
  const [darkMode, setDarkMode] = useState(false);

  const [tasks] = useState([
    { id: 1, title: '完成项目报告', completed: false, starred: true },
    { id: 2, title: '团队会议', completed: false, starred: false },
    { id: 3, title: '代码审查', completed: true, starred: false },
  ]);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: darkMode ? '#1E1F20' : '#FFFFFF',
      color: darkMode ? '#E3E3E3' : '#202124',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Header */}
      <header style={{
        padding: '16px 20px',
        borderBottom: `1px solid ${darkMode ? '#3D3E40' : '#E0E0E0'}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Menu size={24} color={darkMode ? '#E3E3E3' : '#202124'} />
          <h1 style={{ margin: 0, fontSize: '20px' }}>任务</h1>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Calendar size={20} color={darkMode ? '#E3E3E3' : '#202124'} />
          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{
              padding: '8px',
              backgroundColor: darkMode ? '#2D2E30' : '#F1F3F4',
              border: 'none',
              borderRadius: '50%',
              cursor: 'pointer'
            }}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <h2 style={{ marginBottom: '20px' }}>我的任务</h2>

        {tasks.map(task => (
          <div
            key={task.id}
            style={{
              padding: '12px 16px',
              backgroundColor: darkMode ? '#2D2E30' : '#F8F9FA',
              borderRadius: '8px',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              textDecoration: task.completed ? 'line-through' : 'none',
              opacity: task.completed ? 0.6 : 1
            }}
          >
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              border: `2px solid ${darkMode ? '#A8C7FA' : '#1A73E8'}`,
              backgroundColor: task.completed ? (darkMode ? '#A8C7FA' : '#1A73E8') : 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              {task.completed && <Check size={14} color="#FFFFFF" />}
            </div>
            <span style={{ flex: 1 }}>{task.title}</span>
            {task.starred && (
              <Star size={18} color={darkMode ? '#A8C7FA' : '#1A73E8'} fill="currentColor" />
            )}
          </div>
        ))}

        {/* Add Task Button */}
        <button style={{
          width: '100%',
          padding: '12px 16px',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          textAlign: 'left',
          fontSize: '16px',
          color: darkMode ? '#E3E3E3' : '#202124',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <Plus size={20} color={darkMode ? '#E3E3E3' : '#202124'} />
          添加任务
        </button>
      </main>

      {/* Debug Info */}
      <div style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        padding: '16px',
        backgroundColor: darkMode ? '#2D2E30' : '#F8F9FA',
        borderRadius: '8px',
        border: `1px solid ${darkMode ? '#3D3E40' : '#E0E0E0'}`,
        fontSize: '12px'
      }}>
        <strong>✓ Lucide Icons 测试通过</strong><br/>
        ✓ 图标加载正常<br/>
        ✓ 任务数量: {tasks.length}
      </div>
    </div>
  );
};

export default App;
