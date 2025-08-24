// Enhanced Multi-Tab Chat App with Beautiful Themes
const http = require('http');
const WebSocket = require('ws');

let users = {};
let chatRooms = {};
let chatHistory = {};
let nextMessageId = 1;

const clientHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>🌟 Chatters</title>
<style>
:root {
  --primary: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  --secondary: linear-gradient(135deg, #ff6b6b 0%, #feca57 50%, #ff9ff3 100%);
  --accent: linear-gradient(135deg, #4ecdc4 0%, #44a08d 50%, #096dd9 100%);
  --success: linear-gradient(135deg, #56ffa4 0%, #59bc86 50%, #a8edea 100%);
  --warning: linear-gradient(135deg, #ffeaa7 0%, #fab1a0 50%, #fd79a8 100%);
  --danger: linear-gradient(135deg, #fd79a8 0%, #fdcb6e 50%, #e17055 100%);
  --purple: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 50%, #fd79a8 100%);
  --pink: linear-gradient(135deg, #fd79a8 0%, #fdcb6e 50%, #e84393 100%);
  --blue: linear-gradient(135deg, #74b9ff 0%, #0984e3 50%, #00cec9 100%);
  --green: linear-gradient(135deg, #00b894 0%, #00cec9 50%, #55efc4 100%);
  --orange: linear-gradient(135deg, #fdcb6e 0%, #e17055 50%, #fd79a8 100%);
  --rainbow: linear-gradient(135deg, #667eea 0%, #764ba2 15%, #ff6b6b 30%, #4ecdc4 45%, #56ffa4 60%, #ffeaa7 75%, #fd79a8 90%, #a29bfe 100%);
  --glass: rgba(255,255,255,0.15);
  --glass-dark: rgba(0,0,0,0.3);
  --shadow: 0 15px 35px rgba(102, 126, 234, 0.4);
  --shadow-pink: 0 15px 35px rgba(253, 121, 168, 0.5);
  --shadow-blue: 0 15px 35px rgba(116, 185, 255, 0.5);
  --border: rgba(255,255,255,0.2);
  --text-light: #ffffff;
  --text-dark: #2d3436;
  --bg-dark: #2d3436;
  --bg-darker: #636e72;
}

[data-theme="dark"] {
  --primary: linear-gradient(135deg, #8e44ad 0%, #3742fa 50%, #2f3542 100%);
  --secondary: linear-gradient(135deg, #ff3838 0%, #ff9500 50%, #ffa801 100%);
  --accent: linear-gradient(135deg, #00d2d3 0%, #54a0ff 50%, #5f27cd 100%);
  --success: linear-gradient(135deg, #00d2d3 0%, #01a3a4 50%, #2ed573 100%);
  --warning: linear-gradient(135deg, #ffa801 0%, #ff9500 50%, #ff6348 100%);
  --danger: linear-gradient(135deg, #ff3838 0%, #ff4757 50%, #c44569 100%);
  --purple: linear-gradient(135deg, #5f27cd 0%, #341f97 50%, #8e44ad 100%);
  --pink: linear-gradient(135deg, #ff9ff3 0%, #f368e0 50%, #c44569 100%);
  --blue: linear-gradient(135deg, #54a0ff 0%, #2e86de 50%, #0abde3 100%);
  --green: linear-gradient(135deg, #2ed573 0%, #1dd1a1 50%, #00d2d3 100%);
  --orange: linear-gradient(135deg, #ffa801 0%, #ff9500 50%, #ff6348 100%);
  --rainbow: linear-gradient(135deg, #8e44ad 0%, #3742fa 12%, #ff3838 25%, #00d2d3 37%, #2ed573 50%, #ffa801 62%, #ff9ff3 75%, #54a0ff 87%, #5f27cd 100%);
  --glass: rgba(255,255,255,0.12);
  --glass-dark: rgba(0,0,0,0.5);
  --shadow: 0 20px 40px rgba(142, 68, 173, 0.6);
  --shadow-pink: 0 20px 40px rgba(255, 159, 243, 0.6);
  --shadow-blue: 0 20px 40px rgba(84, 160, 255, 0.6);
  --border: rgba(255,255,255,0.25);
  --text-light: #ffffff;
  --text-dark: #2f3542;
}

[data-theme="neon"] {
  --primary: linear-gradient(135deg, #00ffff 0%, #ff00ff 50%, #ffff00 100%);
  --secondary: linear-gradient(135deg, #ff1744 0%, #ff6ec7 50%, #00e676 100%);
  --accent: linear-gradient(135deg, #00e5ff 0%, #ff4081 50%, #76ff03 100%);
  --success: linear-gradient(135deg, #00e676 0%, #00bcd4 50%, #8bc34a 100%);
  --warning: linear-gradient(135deg, #ffea00 0%, #ff9100 50%, #ff1744 100%);
  --danger: linear-gradient(135deg, #ff1744 0%, #ff6ec7 50%, #e91e63 100%);
  --purple: linear-gradient(135deg, #d500f9 0%, #aa00ff 50%, #651fff 100%);
  --pink: linear-gradient(135deg, #ff6ec7 0%, #ff4081 50%, #f50057 100%);
  --blue: linear-gradient(135deg, #00e5ff 0%, #2979ff 50%, #3d5afe 100%);
  --green: linear-gradient(135deg, #76ff03 0%, #00e676 50%, #00c853 100%);
  --orange: linear-gradient(135deg, #ff9100 0%, #ff6d00 50%, #ff3d00 100%);
  --rainbow: linear-gradient(135deg, #00ffff 0%, #ff00ff 10%, #ffff00 20%, #00ff00 30%, #ff1744 40%, #00e5ff 50%, #d500f9 60%, #76ff03 70%, #ff9100 80%, #ff6ec7 90%, #00e676 100%);
  --glass: rgba(0,255,255,0.2);
  --glass-dark: rgba(0,0,0,0.7);
  --shadow: 0 0 40px #00ffff, 0 0 60px #ff00ff, 0 0 80px #ffff00;
  --shadow-pink: 0 0 40px #ff6ec7, 0 0 60px #ff4081;
  --shadow-blue: 0 0 40px #00e5ff, 0 0 60px #2979ff;
  --border: rgba(0,255,255,0.6);
  --text-light: #ffffff;
  --text-dark: #000000;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4ecdc4 75%, #56ffa4 100%);
  min-height: 100vh;
  overflow: hidden;
  transition: all 0.8s ease;
  animation: gorgeousBackgroundShift 20s ease-in-out infinite;
  color: var(--text-light);
}

@keyframes gorgeousBackgroundShift {
  0%, 100% { 
    background: linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f093fb 50%, #4ecdc4 75%, #56ffa4 100%);
  }
  20% { 
    background: linear-gradient(135deg, #ff6b6b 0%, #feca57 25%, #ff9ff3 50%, #74b9ff 75%, #00b894 100%);
  }
  40% { 
    background: linear-gradient(135deg, #a29bfe 0%, #6c5ce7 25%, #fd79a8 50%, #fdcb6e 75%, #00cec9 100%);
  }
  60% { 
    background: linear-gradient(135deg, #fd79a8 0%, #fdcb6e 25%, #e17055 50%, #00b894 75%, #74b9ff 100%);
  }
  80% { 
    background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 25%, #096dd9 50%, #a29bfe 75%, #ff6b6b 100%);
  }
}

.app {
  display: grid;
  grid-template-columns: 320px 1fr;
  height: 100vh;
  backdrop-filter: blur(20px);
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 25px 50px rgba(102, 126, 234, 0.3), 0 0 100px rgba(253, 121, 168, 0.2);
  border-radius: 20px;
  margin: 10px;
  overflow: hidden;
}

.sidebar {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(25px);
  border-right: 2px solid rgba(255, 255, 255, 0.3);
  display: flex;
  flex-direction: column;
  padding: 25px;
  gap: 18px;
  overflow-y: auto;
  position: relative;
}

.sidebar::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(45deg, rgba(102, 126, 234, 0.1) 0%, rgba(253, 121, 168, 0.1) 50%, rgba(116, 185, 255, 0.1) 100%);
  z-index: -1;
}

.logo {
  text-align: center;
  font-size: 32px;
  font-weight: bold;
  color: #2d3436;
  margin-bottom: 25px;
}

@keyframes darkLogoGlow {
  0%, 100% { 
    filter: drop-shadow(0 0 15px rgba(102, 126, 234, 0.8)) drop-shadow(0 0 25px rgba(78, 205, 196, 0.6));
    transform: scale(1);
  }
  50% { 
    filter: drop-shadow(0 0 25px rgba(240, 147, 251, 0.9)) drop-shadow(0 0 35px rgba(86, 255, 164, 0.7));
    transform: scale(1.08);
  }
}

@keyframes neonPulse {
  0%, 100% { 
    text-shadow: 0 0 5px rgba(102, 126, 234, 0.8), 0 0 10px rgba(78, 205, 196, 0.6), 0 0 15px rgba(240, 147, 251, 0.4);
  }
  50% { 
    text-shadow: 0 0 10px rgba(102, 126, 234, 1), 0 0 20px rgba(78, 205, 196, 0.8), 0 0 30px rgba(86, 255, 164, 0.6);
  }
}

.user-card {
  background: rgba(26, 26, 46, 0.5);
  border: 1px solid rgba(233, 69, 96, 0.3);
  border-radius: 20px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 15px;
  backdrop-filter: blur(15px);
  transition: all 0.4s ease;
  position: relative;
  overflow: hidden;
}

.user-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s;
}

.user-card:hover {
  transform: translateY(-5px) scale(1.02);
  background: rgba(26, 26, 46, 0.7);
  border-color: rgba(233, 69, 96, 0.5);
}

.user-card:hover::before {
  left: 100%;
}

.avatar {
  width: 55px;
  height: 55px;
  border-radius: 50%;
  background: linear-gradient(45deg, #e94560 0%, #00d4ff 50%, #11998e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  animation: simpleRotate 8s linear infinite;
  border: 2px solid rgba(255, 255, 255, 0.2);
  position: relative;
}

@keyframes simpleRotate {
  from { filter: hue-rotate(0deg); }
  to { filter: hue-rotate(360deg); }
}



.user-info {
  flex: 1;
  color: white;
}

.username {
  font-weight: bold;
  font-size: 16px;
}

.status {
  font-size: 12px;
  opacity: 0.8;
}

.tabs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 200px;
  overflow-y: auto;
}

.tab {
  background: rgba(15, 15, 35, 0.6);
  border: 1px solid rgba(233, 69, 96, 0.2);
  border-radius: 15px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: var(--text-light);
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(10px);
}

.tab::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: var(--accent);
  opacity: 0.1;
  transition: left 0.3s ease;
}

.tab:hover {
  background: rgba(233, 69, 96, 0.1);
  transform: translateX(5px);
  border-color: rgba(233, 69, 96, 0.4);
}

.tab:hover::before {
  left: 100%;
}

.tab.active {
  background: rgba(233, 69, 96, 0.3);
  transform: translateX(3px);
  border-color: rgba(233, 69, 96, 0.6);
}



.tab-close {
  margin-left: auto;
  background: var(--danger);
  border: none;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  color: white;
  cursor: pointer;
  font-size: 12px;
}

.main {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.header {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(25px);
  border-bottom: 2px solid rgba(255, 255, 255, 0.3);
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: var(--text-light);
  position: relative;
}

.header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, rgba(253, 121, 168, 0.1) 50%, rgba(116, 185, 255, 0.1) 100%);
  z-index: -1;
}

.header-title {
  font-size: 20px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
}weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
}

.controls-header {
  display: flex;
  gap: 10px;
  align-items: center;
}

.theme-btn {
  background: var(--glass);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 8px 12px;
  color: white;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.theme-btn:hover {
  background: var(--primary);
  transform: scale(1.1) rotate(5deg);
  box-shadow: var(--shadow-blue);
}

.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  gap: 15px;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  backdrop-filter: blur(20px);
  display: flex;
  flex-direction: column;
  gap: 15px;
  position: relative;
}

.messages::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(253, 121, 168, 0.05) 50%, rgba(116, 185, 255, 0.05) 100%);
  border-radius: 18px;
  z-index: -1;
}

.message {
  max-width: 70%;
  padding: 18px 24px;
  border-radius: 25px;
  position: relative;
  animation: messageSlideIn 0.5s ease;
  backdrop-filter: blur(15px);
  border: 2px solid var(--border);
  box-shadow: 0 8px 25px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
}

.message:hover {
  transform: scale(1.02);
  box-shadow: 0 12px 35px rgba(0,0,0,0.15);
}

@keyframes messageSlideIn {
  from { 
    opacity: 0; 
    transform: translateY(30px) scale(0.9); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0) scale(1); 
  }
}

.message.mine {
  align-self: flex-end;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(253, 121, 168, 0.8) 100%);
  color: var(--text-light);
  border-bottom-right-radius: 8px;
  animation: messageSlideIn 0.5s ease;
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}



.message.other {
  align-self: flex-start;
  background: linear-gradient(135deg, rgba(78, 205, 196, 0.7) 0%, rgba(86, 255, 164, 0.7) 100%);
  color: var(--text-light);
  border-bottom-left-radius: 8px;
  border: 2px solid rgba(78, 205, 196, 0.4);
  box-shadow: 0 10px 25px rgba(78, 205, 196, 0.3);
}

.message.system {
  align-self: center;
  background: var(--warning);
  color: var(--text-dark);
  font-style: italic;
  text-align: center;
  border-radius: 25px;
  animation: systemMessagePulse 2s ease-in-out infinite;
}

@keyframes systemMessagePulse {
  0%, 100% { transform: scale(1); opacity: 0.9; }
  50% { transform: scale(1.02); opacity: 1; }
}

.message-header {
  font-weight: bold;
  margin-bottom: 5px;
  font-size: 14px;
}

.message-time {
  font-size: 11px;
  opacity: 0.7;
  margin-top: 5px;
}

.typing {
  color: var(--accent);
  font-style: italic;
  padding: 10px;
  min-height: 20px;
}

.input-area {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.input-row {
  display: flex;
  gap: 10px;
  align-items: center;
}

.input-field {
  flex: 1;
  padding: 15px 20px;
  border: 1px solid rgba(233, 69, 96, 0.2);
  border-radius: 25px;
  background: rgba(15, 15, 35, 0.6);
  color: var(--text-light);
  backdrop-filter: blur(10px);
  font-size: 16px;
  transition: all 0.3s ease;
}

.input-field:focus {
  outline: none;
  border-color: rgba(233, 69, 96, 0.5);
  background: rgba(15, 15, 35, 0.8);
}

.input-field::placeholder {
  color: rgba(255,255,255,0.6);
}

.btn {
  padding: 15px 25px;
  border: none;
  border-radius: 25px;
  background: rgba(233, 69, 96, 0.8);
  color: var(--text-light);
  cursor: pointer;
  font-weight: bold;
  font-size: 14px;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: 1px solid rgba(233, 69, 96, 0.3);
}

.btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
  transition: left 0.5s;
}

.btn:hover {
  transform: translateY(-2px);
  background: rgba(233, 69, 96, 0.9);
  border-color: rgba(233, 69, 96, 0.5);
}

.btn:hover::before {
  left: 100%;
}

.btn:active {
  transform: translateY(0);
}

.btn-secondary {
  background: var(--glass);
  border: 1px solid var(--border);
}

.emoji-panel {
  display: none;
  background: var(--glass);
  border: 1px solid var(--border);
  border-radius: 15px;
  padding: 15px;
  backdrop-filter: blur(20px);
  flex-wrap: wrap;
  gap: 10px;
  max-height: 150px;
  overflow-y: auto;
}

.emoji {
  font-size: 24px;
  cursor: pointer;
  padding: 8px;
  border-radius: 10px;
  transition: all 0.2s ease;
}

.emoji:hover {
  background: var(--accent);
  transform: scale(1.3) rotate(15deg);
  box-shadow: 0 5px 15px rgba(79, 172, 254, 0.4);
  border-radius: 50%;
}

.floating-emoji {
  position: fixed;
  font-size: 35px;
  pointer-events: none;
  animation: floatUp 2.5s ease-out forwards;
  z-index: 1000;
  filter: drop-shadow(0 0 10px rgba(255,255,255,0.8));
}

@keyframes floatUp {
  0% { 
    transform: translateY(0) rotate(0deg) scale(1); 
    opacity: 1; 
  }
  50% {
    transform: translateY(-100px) rotate(180deg) scale(1.2);
    opacity: 0.8;
  }
  100% { 
    transform: translateY(-250px) rotate(360deg) scale(0.8); 
    opacity: 0; 
  }
}

.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: var(--success);
  color: var(--text-light);
  padding: 18px 25px;
  border-radius: 15px;
  animation: notificationSlide 0.5s ease, notificationGlow 2s ease-in-out infinite;
  z-index: 1000;
  backdrop-filter: blur(10px);
  border: 2px solid rgba(255,255,255,0.3);
  box-shadow: 0 10px 30px rgba(67, 233, 123, 0.4);
  font-weight: bold;
}

@keyframes notificationGlow {
  0%, 100% { box-shadow: 0 10px 30px rgba(67, 233, 123, 0.4); }
  50% { box-shadow: 0 10px 30px rgba(67, 233, 123, 0.8), 0 0 20px rgba(255,255,255,0.3); }
}

@keyframes notificationSlide {
  from { 
    transform: translateX(100%) scale(0.8); 
    opacity: 0;
  }
  to { 
    transform: translateX(0) scale(1); 
    opacity: 1;
  }
}

.file-preview {
  max-width: 300px;
  border-radius: 10px;
  margin-top: 10px;
}

.online-indicator {
  width: 14px;
  height: 14px;
  background: var(--success);
  border-radius: 50%;
  animation: onlinePulse 1.5s ease-in-out infinite;
  box-shadow: 0 0 10px rgba(67, 233, 123, 0.8);
  position: relative;
}

.online-indicator::before {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 50%;
  background: var(--success);
  opacity: 0.3;
  animation: ripple 2s infinite;
}

@keyframes onlinePulse {
  0%, 100% { 
    transform: scale(1);
    box-shadow: 0 0 10px rgba(67, 233, 123, 0.8);
  }
  50% { 
    transform: scale(1.2);
    box-shadow: 0 0 20px rgba(67, 233, 123, 1), 0 0 30px rgba(67, 233, 123, 0.6);
  }
}

@keyframes ripple {
  0% {
    transform: scale(1);
    opacity: 0.3;
  }
  100% {
    transform: scale(3);
    opacity: 0;
  }
}



.room-list, .user-list {
  max-height: 150px;
  overflow-y: auto;
}

.section-title {
  color: white;
  font-weight: bold;
  margin: 15px 0 10px 0;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

@media (max-width: 768px) {
  .app {
    grid-template-columns: 1fr;
  }
  .sidebar {
    display: none;
  }
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--glass);
}

::-webkit-scrollbar-thumb {
  background: var(--primary);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--accent);
}
</style>
</head>
<body data-theme="default">
  <div class="particles"></div>
  <div class="app">
    <aside class="sidebar">
      <div class="logo">🌟 Chatters</div>
      
      <div class="user-card">
        <div class="avatar" id="myAvatar">🙂</div>
        <div class="user-info">
          <div class="username" id="myUsername">Guest</div>
          <div class="status">Online</div>
        </div>
        <div class="online-indicator"></div>
      </div>

      <div class="input-row">
        <input type="text" id="nameInput" class="input-field" placeholder="Enter your name" style="font-size: 14px; padding: 10px 15px;">
        <button class="btn btn-secondary" onclick="setUsername()" style="padding: 10px 15px;">Set</button>
      </div>

      <div class="section-title">Chat Tabs</div>
      <div class="tabs" id="chatTabs"></div>
      
      <div class="input-row">
        <input type="text" id="newTabInput" class="input-field" placeholder="Room name" style="font-size: 14px; padding: 10px 15px;">
        <button class="btn" onclick="createTab()" style="padding: 10px 15px;">+</button>
      </div>

      <div class="section-title">Online Users (<span id="userCount">0</span>)</div>
      <div class="user-list" id="userList"></div>
    </aside>

    <main class="main">
      <header class="header">
        <div class="header-title">
          <span id="currentTabIcon">💬</span>
          <span id="currentTabName">Select a room</span>
        </div>
        <div class="controls-header">
          <button class="theme-btn" onclick="toggleTheme()">🎨</button>
          <button class="theme-btn" onclick="showEmojiPanel()">😊</button>
          <div class="online-indicator"></div>
        </div>
      </header>

      <div class="chat-area">
        <div class="messages" id="messages"></div>
        <div class="typing" id="typing"></div>
        
        <div class="emoji-panel" id="emojiPanel"></div>
        
        <div class="input-area">
          <div class="input-row">
            <input type="text" id="messageInput" class="input-field" placeholder="Type your message..." onkeypress="handleKeyPress(event)">
            <input type="text" id="privateInput" class="input-field" placeholder="Private to..." style="max-width: 150px;">
            <input type="file" id="fileInput" style="display: none;" onchange="sendFile()">
            <button class="btn btn-secondary" onclick="document.getElementById('fileInput').click()">📎</button>
            <button class="btn" onclick="sendMessage()">Send</button>
          </div>
        </div>
      </div>
    </main>
  </div>

<script>
const wsUrl = 'ws://' + location.host;
let ws = null;
let currentUser = '';
let currentTab = '';
let tabs = {};
let users = [];
let themes = ['default', 'dark', 'neon'];
let currentTheme = 0;

const emojis = ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🤩','🥳','😏','😒','😞','😔','😟','😕','🙁','☹️','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈','👿','👹','👺','🤡','💩','👻','💀','☠️','👽','👾','🤖','🎃','😺','😸','😹','😻','😼','😽','🙀','😿','😾','👋','🤚','🖐️','✋','🖖','👌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','🖕','👇','☝️','👍','👎','👊','✊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦾','🦿','🦵','🦶','👂','🦻','👃','🧠','🫀','🫁','🦷','🦴','👀','👁️','👅','👄','💋','🩸','👶','🧒','👦','👧','🧑','👱','👨','🧔','👩','🧓','👴','👵','🙍','🙎','🙅','🙆','💁','🙋','🧏','🙇','🤦','🤷','👮','🕵️','💂','🥷','👷','🤴','👸','👳','👲','🧕','🤵','👰','🤰','🤱','👼','🎅','🤶','🦸','🦹','🧙','🧚','🧛','🧜','🧝','🧞','🧟','💆','💇','🚶','🧍','🧎','🏃','💃','🕺','🕴️','👯','🧖','🧗','🤺','🏇','⛷️','🏂','🏌️','🏄','🚣','🏊','⛹️','🏋️','🚴','🚵','🤸','🤼','🤽','🤾','🤹','🧘','🛀','🛌','👭','👫','👬','💏','💑','👪','🗣️','👤','👥','🫂','👣','🐵','🐒','🦍','🦧','🐶','🐕','🦮','🐕‍🦺','🐩','🐺','🦊','🦝','🐱','🐈','🐈‍⬛','🦁','🐯','🐅','🐆','🐴','🐎','🦄','🦓','🦌','🦬','🐮','🐂','🐃','🐄','🐷','🐖','🐗','🐽','🐏','🐑','🐐','🐪','🐫','🦙','🦒','🐘','🦣','🦏','🦛','🐭','🐁','🐀','🐹','🐰','🐇','🐿️','🦫','🦔','🦇','🐻','🐨','🐼','🦥','🦦','🦨','🦘','🦡','🐾','🦃','🐔','🐓','🐣','🐤','🐥','🐦','🐧','🕊️','🦅','🦆','🦢','🦉','🦤','🪶','🦩','🦚','🦜','🐸','🐊','🐢','🦎','🐍','🐲','🐉','🦕','🦖','🐳','🐋','🐬','🦭','🐟','🐠','🐡','🦈','🐙','🐚','🐌','🦋','🐛','🐜','🐝','🪲','🐞','🦗','🕷️','🕸️','🦂','🦟','🪰','🪱','🦠','💐','🌸','💮','🏵️','🌹','🥀','🌺','🌻','🌼','🌷','🌱','🪴','🌲','🌳','🌴','🌵','🌶️','🌽','🍄','🌾','💫','⭐','🌟','✨','⚡','☄️','💥','🔥','🌪️','🌈','☀️','🌤️','⛅','🌦️','🌧️','⛈️','🌩️','🌨️','❄️','☃️','⛄','🌬️','💨','💧','💦','☔','☂️','🌊','🌍','🌎','🌏','🪐','💫','⭐','🌟','✨','🌙','🌛','🌜','🌚','🌕','🌖','🌗','🌘','🌑','🌒','🌓','🌔','🌙','⭐','💫','🌟','✨','☀️','🌤️','⛅','🌦️','🌧️','⛈️','🌩️','🌨️','❄️','☃️','⛄','🌬️','💨','🍇','🍈','🍉','🍊','🍋','🍌','🍍','🥭','🍎','🍏','🍐','🍑','🍒','🍓','🫐','🥝','🍅','🫒','🥥','🥑','🍆','🥔','🥕','🌽','🌶️','🫑','🥒','🥬','🥦','🧄','🧅','🍄','🥜','🌰','🍞','🥐','🥖','🫓','🥨','🥯','🥞','🧇','🧀','🍖','🍗','🥩','🥓','🍔','🍟','🍕','🌭','🥪','🌮','🌯','🫔','🥙','🧆','🥚','🍳','🥘','🍲','🫕','🥣','🥗','🍿','🧈','🧂','🥫','🍱','🍘','🍙','🍚','🍛','🍜','🍝','🍠','🍢','🍣','🍤','🍥','🥮','🍡','🥟','🥠','🥡','🦀','🦞','🦐','🦑','🦪','🍦','🍧','🍨','🍩','🍪','🎂','🍰','🧁','🥧','🍫','🍬','🍭','🍮','🍯','🍼','🥛','☕','🫖','🍵','🍶','🍾','🍷','🍸','🍹','🍺','🍻','🥂','🥃','🥤','🧋','🧃','🧉','🧊','🥢','🍽️','🍴','🥄','🔪','🏺','🎃','🎄','🎆','🎇','🧨','✨','🎈','🎉','🎊','🎋','🎍','🎎','🎏','🎐','🎑','🧧','🎀','🎁','🎗️','🎟️','🎫','🎖️','🏆','🏅','🥇','🥈','🥉','⚽','⚾','🥎','🏀','🏐','🏈','🏉','🎾','🥏','🎳','🏏','🏑','🏒','🥍','🏓','🏸','🥊','🥋','🥅','⛳','⛸️','🎣','🤿','🎽','🎿','🛷','🥌','🎯','🪀','🪁','🎱','🔮','🪄','🧿','🎮','🕹️','🎰','🎲','🧩','🧸','🪅','🪆','♠️','♥️','♦️','♣️','♟️','🃏','🀄','🎴','🎭','🖼️','🎨','🧵','🪡','🧶','🪢','👓','🕶️','🥽','🥼','🦺','👔','👕','👖','🧣','🧤','🧥','🧦','👗','👘','🥻','🩱','🩲','🩳','👙','👚','👛','👜','👝','🛍️','🎒','🩴','👞','👟','🥾','🥿','👠','👡','🩰','👢','👑','👒','🎩','🎓','🧢','🪖','⛑️','📿','💄','💍','💎','🔇','🔈','🔉','🔊','📢','📣','📯','🔔','🔕','🎼','🎵','🎶','🎙️','🎚️','🎛️','🎤','🎧','📻','🎷','🪗','🎸','🎹','🎺','🎻','🪕','🥁','🪘','📱','📲','☎️','📞','📟','📠','🔋','🔌','💻','🖥️','🖨️','⌨️','🖱️','🖲️','💽','💾','💿','📀','🧮','🎥','🎞️','📽️','🎬','📺','📷','📸','📹','📼','🔍','🔎','🕯️','💡','🔦','🏮','🪔','📔','📕','📖','📗','📘','📙','📚','📓','📒','📃','📜','📄','📰','🗞️','📑','🔖','🏷️','💰','🪙','💴','💵','💶','💷','💸','💳','🧾','💹','✉️','📧','📨','📩','📤','📥','📦','📫','📪','📬','📭','📮','🗳️','✏️','✒️','🖋️','🖊️','🖌️','🖍️','📝','💼','📁','📂','🗂️','📅','📆','🗒️','🗓️','📇','📈','📉','📊','📋','📌','📍','📎','🖇️','📏','📐','✂️','🗃️','🗄️','🗑️','🔒','🔓','🔏','🔐','🔑','🗝️','🔨','🪓','⛏️','⚒️','🛠️','🗡️','⚔️','🔫','🪃','🏹','🛡️','🪚','🔧','🪛','🔩','⚙️','🗜️','⚖️','🦯','🔗','⛓️','🪝','🧰','🧲','🪜','⚗️','🧪','🧫','🧬','🔬','🔭','📡','💉','🩸','💊','🩹','🩺','🚪','🛗','🪞','🪟','🛏️','🛋️','🪑','🚽','🪠','🚿','🛁','🪤','🪒','🧴','🧷','🧹','🧺','🧻','🪣','🧼','🪥','🧽','🧯','🛒','🚬','⚰️','🪦','⚱️','🗿','🪧','🏧','🚮','🚰','♿','🚹','🚺','🚻','🚼','🚾','🛂','🛃','🛄','🛅','⚠️','🚸','⛔','🚫','🚳','🚭','🚯','🚱','🚷','📵','🔞','☢️','☣️','⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️','↕️','↔️','↩️','↪️','⤴️','⤵️','🔃','🔄','🔙','🔚','🔛','🔜','🔝','🛐','⚛️','🕉️','✡️','☸️','☯️','✝️','☦️','☪️','☮️','🕎','🔯','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','⛎','🔀','🔁','🔂','▶️','⏩','⏭️','⏯️','◀️','⏪','⏮️','🔼','⏫','🔽','⏬','⏸️','⏹️','⏺️','⏏️','🎦','🔅','🔆','📶','📳','📴','♀️','♂️','⚧️','✖️','➕','➖','➗','♾️','‼️','⁉️','❓','❔','❕','❗','〰️','💱','💲','⚕️','♻️','⚜️','🔱','📛','🔰','⭕','✅','☑️','✔️','❌','❎','➰','➿','〽️','✳️','✴️','❇️','©️','®️','™️','#️⃣','*️⃣','0️⃣','1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣','7️⃣','8️⃣','9️⃣','🔟','🔠','🔡','🔢','🔣','🔤','🅰️','🆎','🅱️','🆑','🆒','🆓','ℹ️','🆔','Ⓜ️','🆕','🆖','🅾️','🆗','🅿️','🆘','🆙','🆚','🈁','🈂️','🈷️','🈶','🈯','🉐','🈹','🈚','🈲','🉑','🈸','🈴','🈳','㊗️','㊙️','🈺','🈵','🔴','🟠','🟡','🟢','🔵','🟣','⚫','⚪','🟤','🔶','🔷','🔸','🔹','🔺','🔻','💠','🔘','🔳','🔲','🏁','🚩','🎌','🏴','🏳️','🏳️‍🌈','🏳️‍⚧️','🏴‍☠️'];

// Initialize emoji panel
function initEmojiPanel() {
  const panel = document.getElementById('emojiPanel');
  emojis.forEach(emoji => {
    const span = document.createElement('span');
    span.className = 'emoji';
    span.textContent = emoji;
    span.onclick = () => {
      document.getElementById('messageInput').value += emoji;
      document.getElementById('messageInput').focus();
    };
    panel.appendChild(span);
  });
}

// Generate avatar for user
function generateAvatar(name) {
  const avatars = ['🐱','🐶','🦊','🐼','🐨','🐯','🦁','🐸','🐵','🐰','🐻','🐷','🐮','🐧','🐦','🦄'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash + name.charCodeAt(i)) & 0xffffffff;
  }
  return avatars[Math.abs(hash) % avatars.length];
}

// WebSocket connection
function connect() {
  if (!currentUser) {
    currentUser = 'User' + Math.floor(Math.random() * 1000);
  }
  
  ws = new WebSocket(wsUrl + '?username=' + encodeURIComponent(currentUser));
  
  ws.onopen = () => {
    console.log('Connected as:', currentUser);
    showNotification('Connected to chat! 🎉');
    updateUserDisplay();
    
    // Auto-create general room tab
    if (!tabs['room_general']) {
      tabs['room_general'] = {
        name: 'general',
        type: 'room',
        messages: []
      };
      renderTabs();
      switchTab('room_general');
    }
  };
  
  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    handleMessage(data);
  };
  
  ws.onclose = () => {
    console.log('Disconnected');
    showNotification('Disconnected from server 😞', 'error');
    setTimeout(connect, 3000);
  };
  
  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };
}

// Handle incoming messages
function handleMessage(data) {
  console.log('Received message:', data);
  
  switch(data.type) {
    case 'users':
      updateUserList(data.users);
      break;
    case 'rooms':
      updateRoomList(data.rooms);
      break;
    case 'message':
      displayMessage(data);
      break;
    case 'file':
      displayMessage(data);
      break;
    case 'joined':
      displaySystemMessage(data.message);
      createFloatingEmoji('🎉');
      break;
    case 'left':
      displaySystemMessage(data.message);
      break;
    case 'typing':
      showTyping(data.user);
      break;
    case 'history':
      displayHistory(data.messages);
      break;
    case 'error':
      showNotification('Error: ' + data.message, 'error');
      break;
  }
}

// Set username
function setUsername() {
  const name = document.getElementById('nameInput').value.trim();
  if (name) {
    currentUser = name;
    updateUserDisplay();
    connect();
  }
}

// Update user display
function updateUserDisplay() {
  document.getElementById('myUsername').textContent = currentUser;
  document.getElementById('myAvatar').textContent = generateAvatar(currentUser);
  document.getElementById('nameInput').value = currentUser;
}

// Create new tab
function createTab() {
  const roomName = document.getElementById('newTabInput').value.trim();
  if (!roomName) return;
  
  const tabId = 'room_' + roomName;
  if (tabs[tabId]) {
    switchTab(tabId);
    return;
  }
  
  tabs[tabId] = {
    name: roomName,
    type: 'room',
    messages: []
  };
  
  renderTabs();
  switchTab(tabId);
  document.getElementById('newTabInput').value = '';
  
  // Join room
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({
      type: 'join',
      room: roomName
    }));
  }
}

// Create private tab
function createPrivateTab(username) {
  const tabId = 'dm_' + username;
  if (tabs[tabId]) {
    switchTab(tabId);
    return;
  }
  
  tabs[tabId] = {
    name: username,
    type: 'private',
    messages: []
  };
  
  renderTabs();
  switchTab(tabId);
}

// Render tabs
function renderTabs() {
  const container = document.getElementById('chatTabs');
  container.innerHTML = '';
  
  Object.keys(tabs).forEach(tabId => {
    const tab = tabs[tabId];
    const div = document.createElement('div');
    div.className = 'tab' + (currentTab === tabId ? ' active' : '');
    div.onclick = () => switchTab(tabId);
    
    const icon = tab.type === 'private' ? '💬' : '🏠';
    div.innerHTML = \`
      <span>\${icon}</span>
      <span>\${tab.name}</span>
      <button class="tab-close" onclick="closeTab('\${tabId}', event)">×</button>
    \`;
    
    container.appendChild(div);
  });
}

// Switch tab
function switchTab(tabId) {
  currentTab = tabId;
  const tab = tabs[tabId];
  
  document.getElementById('currentTabName').textContent = tab.name;
  document.getElementById('currentTabIcon').textContent = tab.type === 'private' ? '💬' : '🏠';
  
  renderTabs();
  displayMessages(tab.messages);
  
  if (tab.type === 'private') {
    document.getElementById('privateInput').value = tab.name;
  } else {
    document.getElementById('privateInput').value = '';
  }
}

// Close tab
function closeTab(tabId, event) {
  event.stopPropagation();
  delete tabs[tabId];
  
  if (currentTab === tabId) {
    const remainingTabs = Object.keys(tabs);
    if (remainingTabs.length > 0) {
      switchTab(remainingTabs[0]);
    } else {
      currentTab = '';
      document.getElementById('currentTabName').textContent = 'Select a room';
      document.getElementById('messages').innerHTML = '';
    }
  }
  
  renderTabs();
}

// Send message
function sendMessage() {
  const messageInput = document.getElementById('messageInput');
  const privateInput = document.getElementById('privateInput');
  const message = messageInput.value.trim();
  
  if (!message || !ws || ws.readyState !== WebSocket.OPEN) return;
  
  let roomName = null;
  let toUser = privateInput.value.trim() || null;
  
  // Determine if this is a room message or private message
  if (currentTab && currentTab.startsWith('room_')) {
    roomName = currentTab.replace('room_', '');
    toUser = null; // Room messages don't have 'to' field
  } else if (currentTab && currentTab.startsWith('dm_')) {
    toUser = currentTab.replace('dm_', '');
    roomName = null;
  }
  
  const data = {
    type: 'message',
    message: message,
    room: roomName,
    to: toUser
  };
  
  console.log('Sending message:', data);
  ws.send(JSON.stringify(data));
  messageInput.value = '';
  createFloatingEmoji(emojis[Math.floor(Math.random() * emojis.length)]);
}

// Send file
function sendFile() {
  const fileInput = document.getElementById('fileInput');
  const file = fileInput.files[0];
  if (!file) return;
  
  if (file.size > 5 * 1024 * 1024) {
    showNotification('File too large (max 5MB)', 'error');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = () => {
    let roomName = null;
    let toUser = document.getElementById('privateInput').value.trim() || null;
    
    // Determine if this is a room file or private file
    if (currentTab && currentTab.startsWith('room_')) {
      roomName = currentTab.replace('room_', '');
      toUser = null;
    } else if (currentTab && currentTab.startsWith('dm_')) {
      toUser = currentTab.replace('dm_', '');
      roomName = null;
    }
    
    const data = {
      type: 'file',
      file: {
        name: file.name,
        type: file.type,
        data: reader.result
      },
      room: roomName,
      to: toUser
    };
    
    ws.send(JSON.stringify(data));
    fileInput.value = '';
  };
  
  reader.readAsDataURL(file);
}

// Display message
function displayMessage(data) {
  console.log('Displaying message:', data);
  
  if (data.to) {
    // Private message
    const tabId = 'dm_' + (data.from === currentUser ? data.to : data.from);
    if (!tabs[tabId]) {
      createPrivateTab(data.from === currentUser ? data.to : data.from);
    }
    if (tabs[tabId]) {
      // Check for duplicate messages
      const isDuplicate = tabs[tabId].messages.some(msg => 
        msg.from === data.from && 
        msg.message === data.message && 
        Math.abs(msg.timestamp - data.timestamp) < 1000
      );
      
      if (!isDuplicate) {
        tabs[tabId].messages.push(data);
        if (currentTab === tabId) {
          addMessageToDisplay(data);
        }
      }
    }
  } else if (data.room) {
    // Room message - show in the correct room tab
    const tabId = 'room_' + data.room;
    console.log('Looking for tab:', tabId, 'Current tabs:', Object.keys(tabs));
    
    if (!tabs[tabId]) {
      // Auto-create the room tab if it doesn't exist
      tabs[tabId] = {
        name: data.room,
        type: 'room',
        messages: []
      };
      renderTabs();
    }
    
    if (tabs[tabId]) {
      // Check for duplicate messages in room
      const isDuplicate = tabs[tabId].messages.some(msg => 
        msg.from === data.from && 
        msg.message === data.message && 
        Math.abs(msg.timestamp - data.timestamp) < 1000
      );
      
      if (!isDuplicate) {
        tabs[tabId].messages.push(data);
        console.log('Added message to tab:', tabId, 'Current tab:', currentTab);
        
        if (currentTab === tabId) {
          addMessageToDisplay(data);
        } else {
          // Show notification for messages in other tabs
          showNotification('New message in ' + data.room + ' from ' + data.from);
        }
      }
    }
  }
}

// Add message to display
function addMessageToDisplay(data) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'message ' + (data.from === currentUser ? 'mine' : 'other');
  
  const time = new Date(data.timestamp || Date.now()).toLocaleTimeString();
  
  if (data.type === 'file') {
    const isImage = data.file.type.startsWith('image/');
    div.innerHTML = \`
      <div class="message-header">\${data.from === currentUser ? 'You' : data.from}</div>
      \${isImage ? \`<img src="\${data.file.data}" class="file-preview" alt="\${data.file.name}">\` : \`<a href="\${data.file.data}" download="\${data.file.name}">📎 \${data.file.name}</a>\`}
      <div class="message-time">\${time}</div>
    \`;
  } else {
    div.innerHTML = \`
      <div class="message-header">\${data.from === currentUser ? 'You' : data.from}</div>
      <div>\${escapeHtml(data.message)}</div>
      <div class="message-time">\${time}</div>
    \`;
  }
  
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

// Display system message
function displaySystemMessage(message) {
  const messages = document.getElementById('messages');
  const div = document.createElement('div');
  div.className = 'message system';
  div.textContent = message;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

// Display messages
function displayMessages(messageList) {
  const messages = document.getElementById('messages');
  messages.innerHTML = '';
  messageList.forEach(msg => addMessageToDisplay(msg));
}

// Display history
function displayHistory(history) {
  if (currentTab && tabs[currentTab]) {
    tabs[currentTab].messages = history;
    displayMessages(history);
  }
}

// Update user list
function updateUserList(userList) {
  users = userList;
  document.getElementById('userCount').textContent = userList.length;
  
  const container = document.getElementById('userList');
  container.innerHTML = '';
  
  userList.forEach(user => {
    if (user === currentUser) return;
    
    const div = document.createElement('div');
    div.className = 'tab';
    div.onclick = () => createPrivateTab(user);
    div.innerHTML = \`
      <span>\${generateAvatar(user)}</span>
      <span>\${user}</span>
      <div class="online-indicator"></div>
    \`;
    container.appendChild(div);
  });
}

// Show typing indicator
function showTyping(user) {
  const typing = document.getElementById('typing');
  typing.textContent = user + ' is typing...';
  setTimeout(() => {
    if (typing.textContent.includes(user)) {
      typing.textContent = '';
    }
  }, 2000);
}

// Handle key press
function handleKeyPress(event) {
  if (event.key === 'Enter') {
    sendMessage();
  } else if (currentTab && ws && ws.readyState === WebSocket.OPEN) {
    // Send typing indicator for room messages only
    if (currentTab.startsWith('room_')) {
      ws.send(JSON.stringify({
        type: 'typing',
        room: currentTab.replace('room_', '')
      }));
    }
  }
}

// Show emoji panel
function showEmojiPanel() {
  const panel = document.getElementById('emojiPanel');
  panel.style.display = panel.style.display === 'flex' ? 'none' : 'flex';
}

// Toggle theme with enhanced effects
function toggleTheme() {
  currentTheme = (currentTheme + 1) % themes.length;
  document.body.setAttribute('data-theme', themes[currentTheme]);
  
  // Create theme change effect
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%); pointer-events: none; z-index: 9999; animation: themeTransition 0.8s ease-out;';
  document.body.appendChild(overlay);
  
  setTimeout(() => overlay.remove(), 800);
  createFloatingEmoji('🎨');
  showNotification('Theme changed to ' + themes[currentTheme] + '! ✨');
}

// Add theme transition animation
const themeStyle = document.createElement('style');
themeStyle.textContent = '@keyframes themeTransition { 0% { opacity: 0; transform: scale(0); } 50% { opacity: 1; transform: scale(1.2); } 100% { opacity: 0; transform: scale(2); } }';
document.head.appendChild(themeStyle);

// Create floating emoji with enhanced effects
function createFloatingEmoji(emoji) {
  for (let i = 0; i < 3; i++) {
    setTimeout(() => {
      const div = document.createElement('div');
      div.className = 'floating-emoji';
      div.textContent = emoji;
      div.style.left = (Math.random() * window.innerWidth) + 'px';
      div.style.top = (window.innerHeight - 100) + 'px';
      div.style.animationDelay = (i * 0.2) + 's';
      document.body.appendChild(div);
      
      setTimeout(() => div.remove(), 2500);
    }, i * 100);
  }
}

// Show notification with enhanced styling
function showNotification(message, type = 'success') {
  const div = document.createElement('div');
  div.className = 'notification';
  div.textContent = message;
  
  if (type === 'error') {
    div.style.background = 'var(--danger)';
    div.style.boxShadow = '0 10px 30px rgba(255, 107, 107, 0.4)';
  } else {
    div.style.background = 'var(--success)';
    div.style.boxShadow = '0 10px 30px rgba(67, 233, 123, 0.4)';
  }
  
  document.body.appendChild(div);
  
  // Add click to dismiss
  div.onclick = () => {
    div.style.animation = 'notificationSlide 0.3s ease reverse';
    setTimeout(() => div.remove(), 300);
  };
  
  setTimeout(() => {
    if (div.parentNode) {
      div.style.animation = 'notificationSlide 0.3s ease reverse';
      setTimeout(() => div.remove(), 300);
    }
  }, 4000);
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize
initEmojiPanel();
connect();

// Auto-set username prompt
setTimeout(() => {
  if (!currentUser || currentUser.startsWith('User')) {
    const name = prompt('Enter your name:');
    if (name) {
      currentUser = name;
      updateUserDisplay();
      connect();
    }
  }
  
  // Ensure general room is created and active
  setTimeout(() => {
    if (!tabs['room_general']) {
      tabs['room_general'] = {
        name: 'general',
        type: 'room',
        messages: []
      };
      renderTabs();
    }
    
    // Always switch to general room
    if (currentTab !== 'room_general') {
      switchTab('room_general');
    }
  }, 1000);
}, 1000);
</script>
<script>
// Particle system
function createParticles() {
  const particles = document.querySelector('.particles');
  if (!particles) {
    const particleContainer = document.createElement('div');
    particleContainer.className = 'particles';
    particleContainer.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1; overflow: hidden;';
    document.body.insertBefore(particleContainer, document.body.firstChild);
    
    for (let i = 0; i < 50; i++) {
      const particle = document.createElement('div');
      particle.style.cssText = 'position: absolute; width: ' + (Math.random() * 4 + 2) + 'px; height: ' + (Math.random() * 4 + 2) + 'px; background: rgba(255,255,255,' + (Math.random() * 0.5 + 0.2) + '); border-radius: 50%; animation: particleFloat ' + (Math.random() * 10 + 10) + 's linear infinite; left: ' + (Math.random() * 100) + '%; top: ' + (Math.random() * 100) + '%; box-shadow: 0 0 10px rgba(255,255,255,0.5);';
      particleContainer.appendChild(particle);
    }
  }
}

// Add particle animation CSS
const style = document.createElement('style');
style.textContent = '@keyframes particleFloat { 0% { transform: translateY(100vh) rotate(0deg); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(-100px) rotate(360deg); opacity: 0; } }';
document.head.appendChild(style);

// Initialize particles
createParticles();
</script>
</body>
</html>
`;

// Server setup
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(clientHTML);
});

const wss = new WebSocket.Server({ server });

function broadcast(room, data, exclude = null) {
  Object.values(users).forEach(user => {
    if (user.ws.readyState === WebSocket.OPEN && user.room === room && user.username !== exclude) {
      user.ws.send(JSON.stringify(data));
    }
  });
}

function broadcastToAll(data, exclude = null) {
  Object.values(users).forEach(user => {
    if (user.ws.readyState === WebSocket.OPEN && user.username !== exclude) {
      user.ws.send(JSON.stringify(data));
    }
  });
}

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const username = url.searchParams.get('username') || 'Guest' + Math.floor(Math.random() * 1000);
  
  users[username] = { ws, username, room: null };
  console.log(`${username} connected`);
  
  // Auto-join general room for all users
  if (!chatRooms['general']) {
    chatRooms['general'] = [];
    chatHistory['general'] = [];
  }
  
  users[username].room = 'general';
  if (!chatRooms['general'].includes(username)) {
    chatRooms['general'].push(username);
  }
  
  // Send user list to everyone
  const userList = Object.keys(users);
  broadcastToAll({ type: 'users', users: userList });
  
  // Send room list
  const roomList = Object.keys(chatRooms);
  ws.send(JSON.stringify({ type: 'rooms', rooms: roomList }));
  
  // Send general room history
  ws.send(JSON.stringify({
    type: 'history',
    messages: chatHistory['general']
  }));
  
  // Add join message to general room
  const joinMessage = {
    type: 'message',
    from: 'System',
    message: `${username} joined the room`,
    timestamp: Date.now(),
    room: 'general'
  };
  
  chatHistory['general'].push(joinMessage);
  
  // Broadcast join message to all users in general room
  chatRooms['general'].forEach(user => {
    if (users[user] && users[user].ws.readyState === 1) {
      users[user].ws.send(JSON.stringify(joinMessage));
    }
  });
  
  console.log(`${username} auto-joined general room`);
  
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      
      switch(message.type) {
        case 'join':
          const room = message.room;
          console.log(`${username} attempting to join room: ${room}`);
          
          if (!chatRooms[room]) {
            chatRooms[room] = [];
            chatHistory[room] = [];
          }
          
          // Remove user from previous room
          if (users[username].room && users[username].room !== room) {
            const oldRoom = users[username].room;
            chatRooms[oldRoom] = chatRooms[oldRoom].filter(u => u !== username);
          }
          
          users[username].room = room;
          if (!chatRooms[room].includes(username)) {
            chatRooms[room].push(username);
          }
          
          console.log(`Room ${room} now has users:`, chatRooms[room]);
          
          // Send history to the joining user
          ws.send(JSON.stringify({
            type: 'history',
            messages: chatHistory[room]
          }));
          
          // Only send join message if not general room (already handled on connection)
          if (room !== 'general') {
            // Create join message
            const joinMessage = {
              type: 'message',
              from: 'System',
              message: `${username} joined ${room}`,
              timestamp: Date.now(),
              room: room
            };
            
            // Add to history
            chatHistory[room].push(joinMessage);
            
            // Send join message to ALL users in the room
            chatRooms[room].forEach(user => {
              if (users[user] && users[user].ws.readyState === 1) {
                users[user].ws.send(JSON.stringify(joinMessage));
              }
            });
          }
          
          console.log(`${username} successfully joined ${room}`);
          break;
          
        case 'message':
          console.log(`Message from ${username}:`, message);
          
          const msgData = {
            type: 'message',
            from: username,
            message: message.message,
            timestamp: Date.now(),
            room: message.room,
            to: message.to
          };
          
          if (message.to) {
            // Private message - send to recipient and sender
            if (users[message.to]) {
              users[message.to].ws.send(JSON.stringify(msgData));
              ws.send(JSON.stringify(msgData));
              console.log(`Private message sent from ${username} to ${message.to}`);
            }
          } else if (message.room) {
            // Room message - add to history first
            if (!chatHistory[message.room]) chatHistory[message.room] = [];
            chatHistory[message.room].push(msgData);
            
            console.log(`Broadcasting message to room ${message.room}, users:`, chatRooms[message.room]);
            
            // Send to ALL users in the room (including sender)
            if (chatRooms[message.room]) {
              chatRooms[message.room].forEach(user => {
                if (users[user] && users[user].ws.readyState === 1) {
                  users[user].ws.send(JSON.stringify(msgData));
                  console.log(`Message sent to user: ${user}`);
                }
              });
            }
          }
          break;
          
        case 'file':
          const fileData = {
            type: 'file',
            from: username,
            file: message.file,
            timestamp: Date.now(),
            room: message.room,
            to: message.to
          };
          
          if (message.to) {
            // Private file
            if (users[message.to]) {
              users[message.to].ws.send(JSON.stringify(fileData));
              ws.send(JSON.stringify(fileData));
            }
          } else if (message.room) {
            // Room file - add to history first
            if (!chatHistory[message.room]) chatHistory[message.room] = [];
            chatHistory[message.room].push(fileData);
            
            // Send to ALL users in the room (including sender)
            if (chatRooms[message.room]) {
              chatRooms[message.room].forEach(user => {
                if (users[user] && users[user].ws.readyState === 1) {
                  users[user].ws.send(JSON.stringify(fileData));
                }
              });
            }
          }
          break;
          
        case 'typing':
          if (message.room && chatRooms[message.room]) {
            // Send typing indicator to all users in room except sender
            chatRooms[message.room].forEach(user => {
              if (users[user] && user !== username && users[user].ws.readyState === 1) {
                users[user].ws.send(JSON.stringify({
                  type: 'typing',
                  user: username
                }));
              }
            });
          }
          break;
      }
    } catch (error) {
      console.error('Error processing message:', error);
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid message format' }));
    }
  });
  
  ws.on('close', () => {
    console.log(`${username} disconnected`);
    
    // Add leave message to general room
    if (chatHistory['general']) {
      const leaveMessage = {
        type: 'message',
        from: 'System',
        message: `${username} left the room`,
        timestamp: Date.now(),
        room: 'general'
      };
      
      chatHistory['general'].push(leaveMessage);
      
      // Send leave message to remaining users in general
      if (chatRooms['general']) {
        chatRooms['general'].forEach(user => {
          if (users[user] && user !== username && users[user].ws.readyState === 1) {
            users[user].ws.send(JSON.stringify(leaveMessage));
          }
        });
      }
    }
    
    // Remove from all rooms
    Object.keys(chatRooms).forEach(room => {
      chatRooms[room] = chatRooms[room].filter(user => user !== username);
      // Don't delete general room
      if (chatRooms[room].length === 0 && room !== 'general') {
        delete chatRooms[room];
        delete chatHistory[room];
      }
    });
    
    delete users[username];
    
    // Update user list for everyone
    const userList = Object.keys(users);
    broadcastToAll({ type: 'users', users: userList });
  });
});

const PORT = process.env.PORT || 9999;
server.listen(PORT, () => {
  console.log(`🌟 Chatters Server running on http://localhost:${PORT}`);
});