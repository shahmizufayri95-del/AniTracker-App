
// preload.js //

// Currently empty API — kept for security and for use in the future.
// Bridge between the main process and the renderer process (CRUD.js).
// Handle communication between the Electron app’s main process and the user interface.

const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('electronAPI', {});
