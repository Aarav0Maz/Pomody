"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = require("path");
const electron_is_dev_1 = require("electron-is-dev");
let mainWindow = null;
const createWindow = async () => {
    mainWindow = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 600,
        minHeight: 400,
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    });
    const startUrl = electron_is_dev_1.default
        ? 'http://localhost:3000' // Next.js dev server
        : `file://${path_1.default.join(__dirname, '../.next/standalone/pages/_app.html')}`; // Production build
    mainWindow.loadURL(startUrl);
    if (electron_is_dev_1.default) {
        mainWindow.webContents.openDevTools();
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
};
electron_1.app.on('ready', createWindow);
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});
// Create application menu
const template = [
    {
        label: 'Pomodoro Timer',
        submenu: [
            {
                label: 'About',
                click: () => {
                    // You can create an about dialog here
                },
            },
            {
                type: 'separator',
            },
            {
                label: 'Quit',
                accelerator: 'Cmd+Q',
                click: () => {
                    electron_1.app.quit();
                },
            },
        ],
    },
    {
        label: 'Edit',
        submenu: [
            { label: 'Undo', accelerator: 'Cmd+Z', selector: 'undo:' },
            { label: 'Redo', accelerator: 'Shift+Cmd+Z', selector: 'redo:' },
            { type: 'separator' },
            { label: 'Cut', accelerator: 'Cmd+X', selector: 'cut:' },
            { label: 'Copy', accelerator: 'Cmd+C', selector: 'copy:' },
            { label: 'Paste', accelerator: 'Cmd+V', selector: 'paste:' },
        ],
    },
];
const menu = electron_1.Menu.buildFromTemplate(template);
electron_1.Menu.setApplicationMenu(menu);
