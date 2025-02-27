const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 这里可以添加主进程和渲染进程的交互接口
});