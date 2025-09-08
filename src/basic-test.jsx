import React from 'react';

function BasicTest() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: 'red' }}>Basic Test - No Tailwind</h1>
      
      <div style={{ 
        backgroundColor: '#3b82f6', 
        color: 'white', 
        padding: '20px', 
        borderRadius: '8px',
        margin: '20px 0'
      }}>
        <h2>Blue Background (Inline CSS)</h2>
        <p>This uses inline CSS styles</p>
      </div>
      
      <div style={{ 
        backgroundColor: '#10b981', 
        color: 'white', 
        padding: '20px', 
        borderRadius: '8px',
        margin: '20px 0'
      }}>
        <h2>Green Background (Inline CSS)</h2>
        <p>This also uses inline CSS styles</p>
      </div>
      
      <div style={{ 
        backgroundColor: '#8b5cf6', 
        color: 'white', 
        padding: '20px', 
        borderRadius: '8px',
        margin: '20px 0'
      }}>
        <h2>Purple Background (Inline CSS)</h2>
        <p>This also uses inline CSS styles</p>
      </div>
      
      <button style={{
        backgroundColor: '#ef4444',
        color: 'white',
        padding: '10px 20px',
        border: 'none',
        borderRadius: '6px',
        fontSize: '16px',
        cursor: 'pointer'
      }}>
        Red Button (Inline CSS)
      </button>
    </div>
  );
}

export default BasicTest;
