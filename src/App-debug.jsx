import React, { useState } from 'react';

const App = () => {
  console.log('App 组件开始渲染');

  const [tasks] = useState([
    { id: 1, title: '完成项目报告', completed: false },
    { id: 2, title: '团队会议', completed: false },
    { id: 3, title: '代码审查', completed: true },
  ]);

  const [darkMode, setDarkMode] = useState(false);

  console.log('当前任务数量:', tasks.length);
  console.log('当前主题:', darkMode ? '深色' : '浅色');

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
        <h1 style={{ margin: 0, fontSize: '20px' }}>任务</h1>
        <button
          onClick={() => setDarkMode(!darkMode)}
          style={{
            padding: '8px 16px',
            backgroundColor: darkMode ? '#2D2E30' : '#F1F3F4',
            border: 'none',
            borderRadius: '20px',
            cursor: 'pointer',
            color: darkMode ? '#E3E3E3' : '#202124'
          }}
        >
          {darkMode ? '☀️ 浅色' : '🌙 深色'}
        </button>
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
              {task.completed && <span style={{ color: '#FFFFFF', fontSize: '14px' }}>✓</span>}
            </div>
            <span style={{ flex: 1 }}>{task.title}</span>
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
          <span style={{ fontSize: '20px' }}>+</span>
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
        fontSize: '12px',
        maxWidth: '300px'
      }}>
        <strong>调试信息：</strong><br/>
        ✓ React 渲染正常<br/>
        ✓ 任务数量: {tasks.length}<br/>
        ✓ 主题: {darkMode ? '深色' : '浅色'}<br/>
        ✓ 点击右上角按钮切换主题
      </div>
    </div>
  );
};

export default App;
