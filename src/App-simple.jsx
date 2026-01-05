import React, { useState } from 'react';

const App = () => {
  const [count, setCount] = useState(0);

  return (
    <div style={{
      padding: '40px',
      fontFamily: 'Arial, sans-serif',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      <h1 style={{ color: '#1A73E8', marginBottom: '20px' }}>
        Google Tasks 克隆 - 测试页面
      </h1>

      <p style={{ fontSize: '18px', marginBottom: '20px' }}>
        如果您能看到这段文字，说明 React 已经正常运行！
      </p>

      <div style={{
        padding: '20px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        marginBottom: '20px'
      }}>
        <p style={{ marginBottom: '10px' }}>计数器: <strong>{count}</strong></p>
        <button
          onClick={() => setCount(count + 1)}
          style={{
            padding: '10px 20px',
            backgroundColor: '#1A73E8',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          点击加 1
        </button>
      </div>

      <div style={{
        padding: '15px',
        backgroundColor: '#e8f0fe',
        borderRadius: '8px',
        borderLeft: '4px solid #1A73E8'
      }}>
        <strong>✓ 服务器状态:</strong> 正常运行<br/>
        <strong>✓ 端口:</strong> 5173<br/>
        <strong>✓ 访问地址:</strong> http://10.248.127.21:5173/
      </div>
    </div>
  );
};

export default App;
