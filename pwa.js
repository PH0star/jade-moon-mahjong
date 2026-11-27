'use strict';
// A relative registration keeps the installed app within its hosting subdirectory.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => {
      console.warn('離線功能暫時無法使用：', error);
    });
  });
}
