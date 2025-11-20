// // js/app.js

// import { initializeSPA } from './spa.js';

// // Chạy hàm khởi tạo khi DOM đã được tải
// document.addEventListener('DOMContentLoaded', initializeSPA);

// import { setupRegisterModal } from './modals.js';

// document.addEventListener('DOMContentLoaded', () => {
//     setupModal();
//     setupRegisterModal();
// });
// js/app.js
import { initializeSPA } from './spa.js';
import { setupModal, setupEventRegisterModal } from './modals.js'; // ✅ thêm setupModal

document.addEventListener('DOMContentLoaded', () => {
    initializeSPA();
    setupModal();
    setupEventRegisterModal();
});
