import { createEventTimeline } from './templating.js';
// =======================
// Logic Đăng ký thêm Sự kiện
// =======================
export function setupEventRegisterModal() {
    const eventRegisterModal = document.getElementById('event-register-modal');
    const eventRegisterButton = document.querySelector('.register-event-button');

    const closeButtons = eventRegisterModal ? eventRegisterModal.querySelectorAll('.event-register-close-button') : null;
    const eventRegisterForm = eventRegisterModal?.querySelector('.event-register-form');

    // Logic Mở Modal
    if (eventRegisterButton && eventRegisterModal) {
        eventRegisterButton.onclick = null;
        eventRegisterButton.addEventListener('click', () => {
            eventRegisterModal.classList.add('is-visible');
        });
    }

    if (eventRegisterModal && eventRegisterForm) {
        // Logic Đóng Modal
        closeButtons?.forEach(btn => btn.addEventListener('click', () => {
            eventRegisterModal.classList.remove('is-visible');
            eventRegisterForm.reset();
        }));

        // Logic Đóng Modal (Click ra ngoài)
        eventRegisterModal.addEventListener('click', (event) => {
            if (event.target === eventRegisterModal) {
                eventRegisterModal.classList.remove('is-visible');
                eventRegisterForm.reset();
            }
        });

        // Logic Xử lý Submit
        eventRegisterForm.onsubmit = async (event) => {
            event.preventDefault();

            const data = {
                sender_name: document.getElementById('event-sender-name').value.trim(),
                event_name: document.getElementById('event-name').value.trim(),
                lunar_date: document.getElementById('event-lunar-date').value.trim(),
                gregorian_date: document.getElementById('event-gregorian-date').value.trim(),
                location: document.getElementById('event-location').value.trim(),
                time_details: document.getElementById('event-time').value.trim(),
                repeat: document.getElementById('event-repeat').value,
                notification: document.getElementById('event-notification').value,
                description: document.getElementById('event-description').value.trim(),
            };

            if (!data.sender_name || !data.event_name || (!data.lunar_date && !data.gregorian_date)) {
                alert('⚠️ Vui lòng nhập đầy đủ Tên người gửi, Tên sự kiện, và ít nhất một loại Ngày (âm hoặc dương)!');
                return;
            }

            try {
                const response = await fetch('../api/add_event.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                const result = await response.json();

                if (result.success) {
                    alert('🎉 Đề xuất Thêm Sự kiện đã được gửi thành công! Đang chờ duyệt.');
                    window.location.reload();
                } else {
                    alert(`❌ Lỗi gửi đề xuất: ${result.message}`);
                }

                // 3. Đóng Modal và Reset Form
                eventRegisterModal.classList.remove('is-visible');
                eventRegisterForm.reset();

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Đăng ký Sự kiện:', error);
                alert('Không thể gửi đề xuất. Vui lòng kiểm tra kết nối.');
            }
        };
    }
}

// =======================
// Logic Đăng ký người dùng 
// =======================
export function setupRegisterModal() {
    const registerModal = document.getElementById('dky-modal');
    const registerButton = document.querySelector('.register-button');
    const registerCloseButton = registerModal?.querySelector('.close-button');
    const registerForm = registerModal?.querySelector('.register-form');

    if (registerButton && registerModal) {
        registerButton.addEventListener('click', () => {
            console.log('✅ Nút Đăng ký được nhấn. Thêm class is-visible.');
            registerModal.classList.add('is-visible');
        });
    }

    if (registerModal && registerCloseButton && registerForm) {
        registerCloseButton.addEventListener('click', () => {
            registerModal.classList.remove('is-visible');
            registerForm.reset();
        });

        registerModal.addEventListener('click', (event) => {
            if (event.target === registerModal) {
                registerModal.classList.remove('is-visible');
                registerForm.reset();
            }
        });

        registerForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const username = document.getElementById('register-username')?.value.trim();
            const email = document.getElementById('register-email')?.value.trim();
            const password = document.getElementById('register-password')?.value.trim();
            const repassword = document.getElementById('register-repassword')?.value.trim();
            const role = document.getElementById('register-role')?.value;

            if (!username || !email || !password || !repassword) {
                alert('⚠️ Vui lòng nhập đầy đủ thông tin!');
                return;
            }

            if (password !== repassword) {
                alert('❌ Mật khẩu nhập lại không khớp. Vui lòng kiểm tra lại!');
                document.getElementById('register-password').value = '';
                document.getElementById('register-repassword').value = '';
                document.getElementById('register-password').focus();
                return;
            }

            try {
                // Chỉ gửi trường password, không gửi repassword
                const response = await fetch('../api/register.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password, role })
                });

                const text = await response.text();
                // console.log('🔍 Phản hồi server:', text); 

                let result;
                try {
                    result = JSON.parse(text);
                } catch (e) {
                    throw new Error('Phản hồi không hợp lệ (không phải JSON). Kiểm tra register.php.');
                }

                if (result.success) {
                    alert('🎉 ' + result.message);
                    registerModal.classList.remove('is-visible');
                    registerForm.reset();
                } else {
                    alert('❌ ' + result.message);
                }
            } catch (error) {
                console.error('🚫 Lỗi kết nối hoặc xử lý phản hồi:', error);
                alert('Không thể kết nối hoặc xử lý phản hồi từ máy chủ. Vui lòng thử lại.');
            }
        });
    }
}

// =======================
// Logic Đổi Mật Khẩu (theo chuẩn mẫu Đăng ký của bạn)
// =======================
export function setupChangePasswordModal() {

    const modal = document.getElementById('change-password-modal');
    const openBtn = document.getElementById('change-password-btn');
    const closeBtn = modal?.querySelector('.close-button');
    const form = modal?.querySelector('.change-password-form');
    const errorBox = document.getElementById('password-error');

    if (openBtn && modal) {
        openBtn.addEventListener('click', () => {
            console.log("🔓 Mở modal đổi mật khẩu");
            modal.classList.add('is-visible');
        });
    }

    if (modal && closeBtn && form) {

        closeBtn.addEventListener('click', () => {
            modal.classList.remove('is-visible');
            form.reset();
            errorBox.style.display = "none";
        });

        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.classList.remove('is-visible');
                form.reset();
                errorBox.style.display = "none";
            }
        });

        form.addEventListener('submit', async (event) => {
            event.preventDefault();

            const currentPass = document.getElementById('current-password')?.value.trim();
            const newPass = document.getElementById('new-password')?.value.trim();
            const confirmPass = document.getElementById('confirm-password')?.value.trim();

            // 1. Kiểm tra rỗng
            if (!currentPass || !newPass || !confirmPass) {
                alert("⚠️ Vui lòng nhập đầy đủ thông tin!");
                return;
            }

            // 2. Kiểm tra mật khẩu mới khớp
            if (newPass !== confirmPass) {
                errorBox.textContent = "❌ Mật khẩu nhập lại không khớp!";
                errorBox.style.display = "block";

                document.getElementById('new-password').value = '';
                document.getElementById('confirm-password').value = '';
                document.getElementById('new-password').focus();
                return;
            }

            errorBox.style.display = "none";

            // 3. Gửi API (giống cấu trúc đăng ký)
            try {
                const response = await fetch('../api/change_password.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        currentPassword: currentPass,
                        newPassword: newPass
                    })
                });

                const text = await response.text();
                console.log("🔍 Phản hồi đổi mật khẩu:", text);

                let result;
                try {
                    result = JSON.parse(text);
                } catch (e) {
                    throw new Error("Server trả về không phải JSON. Kiểm tra change_password.php.");
                }

                if (result.success) {
                    alert("🎉 " + result.message);
                    form.reset();
                    modal.classList.remove('is-visible');
                } else {
                    errorBox.textContent = "❌ " + (result.message || "Đổi mật khẩu thất bại.");
                    errorBox.style.display = "block";
                }

            } catch (error) {
                console.error("🚫 Lỗi đổi mật khẩu:", error);
                alert("Không thể kết nối máy chủ. Vui lòng thử lại.");
            }
        });
    }
}


// Hàm tra cứu ID Cá Nhân
async function lookupMemberByID(id) {
    const memberId = parseInt(id);
    if (isNaN(memberId) || memberId <= 0) {
        return { success: false, message: 'ID Cá Nhân không hợp lệ.' };
    }

    try {
        const response = await fetch(`../api/lookup_member.php?id=${memberId}`);

        if (!response.ok) {
            const errorResult = await response.json();
            return { success: false, message: errorResult.message || 'Lỗi tra cứu không xác định.' };
        }

        const result = await response.json();
        return result;

    } catch (error) {
        console.error('Lỗi kết nối API tra cứu:', error);
        return { success: false, message: 'Lỗi kết nối đến máy chủ API.' };
    }
}

// Hàm điền dữ liệu và kích hoạt form
function populateAndEnableEditForm(data) {
    document.getElementById('edit-id-canhan-hidden').value = data.IDCaNhan;

    document.getElementById('edit-id-giadinh').value = data.IDGiaDinh || '';
    document.getElementById('edit-name').value = data.Ten || '';
    document.getElementById('edit-gender').value = data.GioiTinh || 'Nam';
    document.getElementById('edit-generation').value = data.TheHe || '';
    document.getElementById('edit-noisinh').value = data.NoiSinh || '';
    document.getElementById('edit-dob').value = data.NgaySinh || '';
    document.getElementById('edit-dod').value = data.NgayMat || '';
    document.getElementById('edit-email').value = data.Email || '';
    document.getElementById('edit-sdt').value = data.SoDienThoai || '';
    document.getElementById('edit-image-url').value = data.URLAnh || '';

    const detailControls = document.querySelectorAll('#edit-member-form input:not(#edit-id-lookup), #edit-member-form select, #edit-member-form button[type="submit"]');
    detailControls.forEach(input => input.disabled = false);

    document.getElementById('edit-id-lookup').disabled = true;

    const detailHeader = document.getElementById('edit-details-header');
    if (detailHeader) {
        detailHeader.textContent = `Thông Tin Chi Tiết (Đã tìm thấy ID: ${data.IDCaNhan})`;
    }

    // alert(`✅ Đã tìm thấy thành viên ID: ${data.IDCaNhan} (${data.Ten}). Vui lòng chỉnh sửa và Lưu.`);
}

// Hàm tra cứu Quan Hệ Hôn Nhân
async function lookupMarriageRelation(identifier) {
    const isID = !isNaN(identifier) && identifier.trim() !== '';
    let apiEndpoint;

    if (isID) {
        apiEndpoint = `../api/lookup_marriage_relation.php?id=${encodeURIComponent(identifier)}`;
    } else {
        apiEndpoint = `../api/lookup_marriage_relation.php?name=${encodeURIComponent(identifier)}`;
    }

    try {
        const response = await fetch(apiEndpoint);

        if (!response.ok) {
            const errorResult = await response.json();
            return { success: false, message: errorResult.message || 'Lỗi kết nối hoặc API không tìm thấy.' };
        }

        const result = await response.json();
        return result;

    } catch (error) {
        console.error('Lỗi kết nối API tra cứu hôn nhân:', error);
        return { success: false, message: 'Lỗi kết nối đến máy chủ API.' };
    }
}

// Hàm Điền dữ liệu và Kích hoạt form Sửa Quan Hệ Hôn Nhân
function populateAndEnableEditMarriageForm(data) {
    const detailControls = document.querySelectorAll('#edit-marriage-form input:not(#edit-marriage-lookup-identifier), #edit-marriage-form select');

    detailControls.forEach(input => input.disabled = false);
    document.getElementById('edit-marriage-submit-button').disabled = false;
    document.getElementById('edit-id-kethon-hidden').value = data.IDKetHon || '';
    document.getElementById('edit-spouse1-id').value = data.IDVoChong1 || '';
    document.getElementById('edit-spouse2-id').value = data.IDVoChong2 || '';
    document.getElementById('edit-marriage-date').value = data.NgayBatDau || '';
    document.getElementById('edit-marriage-status').value = data.TrangThai || '';
    document.getElementById('edit-marriage-details-header').textContent = `Thông Tin Chi Tiết (ID Hôn Nhân: ${data.IDKetHon})`;
}

// =======================
// Logic Đăng nhập, Đề xuất, Admin
// =======================
export function setupModal() {
    // 1. Logic Đăng nhập
    const modal = document.getElementById('login-modal');
    const loginButton = document.querySelector('.login-button');
    const closeButton = modal?.querySelector('.close-button');
    const loginForm = document.querySelector('.login-form');

    if (modal && loginButton && closeButton && loginForm) {
        loginButton.addEventListener('click', () => modal.classList.add('is-visible'));
        closeButton.addEventListener('click', () => modal.classList.remove('is-visible'));
        modal.addEventListener('click', (event) => {
            if (event.target === modal) modal.classList.remove('is-visible');
        });

        loginForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const username = loginForm.elements.username.value.trim();
            const password = loginForm.elements.password.value.trim();

            if (!username || !password) {
                alert('⚠️ Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!');
                return;
            }

            try {
                const response = await fetch('../api/login.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });

                const text = await response.text();
                console.log('🔍 Phản hồi login:', text);

                let result;
                try {
                    result = JSON.parse(text);
                } catch (e) {
                    throw new Error('Phản hồi không hợp lệ (không phải JSON). Kiểm tra login.php.');
                }

                if (result.success) {
                    // alert('✅ ' + result.message);
                    localStorage.setItem('user', JSON.stringify(result.user));

                    modal.classList.remove('is-visible');
                    loginForm.reset();

                    updateUserUI(result.user);
                } else {
                    alert('❌ ' + result.message);
                }
            } catch (error) {
                console.error('🚫 Lỗi kết nối đến máy chủ:', error);
                alert('Không thể kết nối đến máy chủ. Vui lòng thử lại.');
            }
        });
    }

    // 2. Logic Đề xuất
    const proposalModal = document.getElementById('proposal-modal');
    const proposalButton = document.querySelector('#proposal-button');
    const proposalCloseButton = proposalModal?.querySelector('.proposal-close-button');
    const proposalForm = document.querySelector('.proposal-form');

    // Hàm lấy ID người dùng từ Local Storage (nếu có)
    function getCurrentUserId() {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            return user ? user.id : null;
        } catch (e) {
            return null;
        }
    }

    if (proposalModal && proposalButton && proposalCloseButton && proposalForm) {
        proposalButton.addEventListener('click', () => proposalModal.classList.add('is-visible'));
        proposalCloseButton.addEventListener('click', () => proposalModal.classList.remove('is-visible'));
        proposalModal.addEventListener('click', (event) => {
            if (event.target === proposalModal) proposalModal.classList.remove('is-visible');
        });

        proposalForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitButton = proposalForm.querySelector('.submit-proposal-button');
            submitButton.disabled = true;
            submitButton.textContent = 'Đang gửi...';

            const proposerName = proposalForm.elements['proposer-name'].value.trim();
            const proposalIssue = proposalForm.elements['proposal-issue'].value.trim();
            const userId = getCurrentUserId(); // Lấy ID người dùng (có thể là null)

            if (!proposerName || !proposalIssue) {
                alert('⚠️ Vui lòng nhập đầy đủ Họ tên và Nội dung đề xuất.');
                submitButton.disabled = false;
                submitButton.textContent = 'Gửi';
                return;
            }

            try {
                const response = await fetch('../api/submit_proposal.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        proposerName: proposerName,
                        proposalIssue: proposalIssue,
                        userId: userId // Gửi ID người dùng đã đăng nhập (nếu có)
                    })
                });

                const result = await response.json();

                if (result.success) {
                    alert('✅ Đề xuất của bạn đã được gửi thành công và sẽ được quản trị viên xem xét.');
                    proposalModal.classList.remove('is-visible');
                    proposalForm.reset();
                } else {
                    alert('❌ Lỗi gửi đề xuất: ' + result.message);
                }

            } catch (error) {
                console.error('🚫 Lỗi kết nối hoặc xử lý đề xuất:', error);
                alert('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.');
            } finally {
                submitButton.disabled = false;
                submitButton.textContent = 'Gửi';
            }
        });
    }

    // 3. Các modal thêm/sửa/xóa
    const adminControls = [
        { button: '#add-member-button', modal: '#add-member-modal', close: '.add-close-button', form: '#add-member-form', name: 'Thêm' },
        { button: '#edit-member-button', modal: '#edit-member-modal', close: '.edit-close-button', form: '#edit-member-form', name: 'Sửa' },
        { button: '#delete-member-button', modal: '#delete-member-modal', close: '.delete-close-button', form: '#delete-member-form', name: 'Xóa' }
    ];

    adminControls.forEach(cfg => {
        const btn = document.querySelector(cfg.button);
        const modal = document.querySelector(cfg.modal);
        const closeBtns = modal?.querySelectorAll(cfg.close);
        const form = document.querySelector(cfg.form);

        if (btn && modal) {
            const dropdownWrapper = btn.closest('.dropdown-wrapper');
            const dropdownItems = dropdownWrapper?.querySelectorAll('.dropdown-item');

            if (dropdownItems) {
                dropdownItems.forEach(item => {
                    const targetModalSelector = item.dataset.target;
                    const targetModal = document.querySelector(targetModalSelector);

                    if (targetModalSelector && targetModal) {
                        item.addEventListener('click', (e) => {
                            e.stopPropagation();
                            document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.add('hidden'));
                            targetModal.classList.add('is-visible');
                        });
                    }
                });
            }

            closeBtns?.forEach(c => c.addEventListener('click', () => {
                modal.classList.remove('is-visible');
                form?.reset();
            }));
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('is-visible');
                    form?.reset();
                }
            });
        }
    });

    // 4. Logic Xử lý Submit Form Thêm Thành Viên
    const addModal = document.getElementById('add-member-modal');
    const closeButtons = addModal?.querySelectorAll('.add-close-button');
    const addForm = document.getElementById('add-member-form');

    if (addModal && addForm) {

        addForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const formData = new FormData(addForm);
            const data = Object.fromEntries(formData.entries());

            if (!data.Ten || !data.GioiTinh) {
                alert('⚠️ Vui lòng nhập đầy đủ Họ và Tên và Giới tính!');
                return;
            }

            const nullableFields = ['IDGiaDinh', 'NgayMat', 'NoiSinh', 'URLAnh', 'TheHe', 'Email', 'SoDienThoai'];

            nullableFields.forEach(field => {
                if (data[field] === '' || data[field] === '0') {
                    data[field] = null;
                }
            });

            try {
                const response = await fetch('../api/add_member.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    alert(`🎉 ${result.message} ID Thành viên mới: ${result.id_canhan}`);

                    addModal.classList.remove('is-visible');
                    addForm.reset();
                } else {
                    alert(`❌ Lỗi thêm dữ liệu: ${result.message}`);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Thêm Thành Viên:', error);
                alert('Không thể kết nối đến máy chủ hoặc xử lý yêu cầu. Vui lòng thử lại.');
            }
        });
    }
    // 5.Thêm quan hệ con cái
    const addChildModal = document.getElementById('add-child-modal');
    const addChildCloseButtons = addChildModal?.querySelectorAll('.add-child-close-button');
    const addChildForm = document.getElementById('add-child-form');

    if (addChildModal && addChildForm) {
        addChildCloseButtons?.forEach(btn => btn.addEventListener('click', () => {
            addChildModal.classList.remove('is-visible');
            addChildForm.reset();
        }));

        addChildModal.addEventListener('click', (event) => {
            if (event.target === addChildModal) {
                addChildModal.classList.remove('is-visible');
                addChildForm.reset();
            }
        });

        addChildForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const formData = new FormData(addChildForm);
            const data = Object.fromEntries(formData.entries());
            const idCha = parseInt(data.IDCha);
            const idMeInput = data.IDMe ? parseInt(data.IDMe) : null;
            // const idMe = parseInt(data.IDMe);
            const idCon = parseInt(data.IDCon);

            if (isNaN(idCha) || idCha <= 0 || isNaN(idCon) || idCon <= 0) {
                alert('⚠️ Vui lòng nhập ID Cá Nhân hợp lệ (là số nguyên dương) cho Cha và Con!');
                return;
            }
            if (idMeInput !== null && (isNaN(idMeInput) || idMeInput <= 0)) {
                alert('⚠️ ID Mẹ phải là số nguyên dương hợp lệ nếu được nhập!');
                return;
            }
            if (isNaN(idCha) && (idMeInput === null || isNaN(idMeInput))) {
                alert('⚠️ Phải cung cấp ít nhất ID Cha hoặc ID Mẹ!');
                return;
            }
            // if (isNaN(idCha) || idCha <= 0 || isNaN(idMe) || idMe <= 0 || isNaN(idCon) || idCon <= 0) {
            //     alert('⚠️ Vui lòng nhập ID Cá Nhân hợp lệ (là số nguyên dương) cho Cha, Mẹ và Con!');
            //     return;
            // }

            data.IDCha = idCha;
            data.IDMe = idMeInput;
            // data.IDMe = idMe;
            data.IDCon = idCon;

            if (data.LoaiQuanHe === '') {
                data.LoaiQuanHe = null;
            }

            try {
                const response = await fetch('../api/add_child.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    alert(`🎉 Thêm Quan hệ Con Cái thành công! ${result.message || ''}`);
                } else {
                    alert(`❌ Lỗi thêm quan hệ: ${result.message || 'Lỗi không xác định từ server.'}`);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Thêm Quan Hệ Con Cái:', error);
                alert('Không thể kết nối đến server để thêm quan hệ. Vui lòng kiểm tra lại đường truyền.');
            } finally {
                addChildModal.classList.remove('is-visible');
                addChildForm.reset();
            }
        });
    }

    // 6. Logic Thêm Quan Hệ Hôn Nhân 
    const addMarriageModal = document.getElementById('add-marriage-modal');
    const addMarriageCloseButtons = addMarriageModal?.querySelectorAll('.add-marriage-close-button');
    const addMarriageForm = document.getElementById('add-marriage-form');

    if (addMarriageModal && addMarriageForm) {
        // Logic Đóng Modal (Nút đóng/Hủy bỏ)
        addMarriageCloseButtons?.forEach(btn => btn.addEventListener('click', () => {
            addMarriageModal.classList.remove('is-visible');
            addMarriageForm.reset();
        }));

        // Logic Đóng Modal (Click ra ngoài)
        addMarriageModal.addEventListener('click', (event) => {
            if (event.target === addMarriageModal) {
                addMarriageModal.classList.remove('is-visible');
                addMarriageForm.reset();
            }
        });

        // Logic Xử lý Submit Form Thêm Quan Hệ 
        addMarriageForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const formData = new FormData(addMarriageForm);
            const data = Object.fromEntries(formData.entries());
            const idVC1 = parseInt(data.IDVC1);
            const idVC2 = parseInt(data.IDVC2);
            const trangThai = data.TrangThai;

            // Kiểm tra các trường BẮT BUỘC
            if (isNaN(idVC1) || idVC1 <= 0 || isNaN(idVC2) || idVC2 <= 0 || !trangThai) {
                alert('⚠️ Vui lòng nhập ID Cá Nhân hợp lệ (là số nguyên dương) cho cả hai người và chọn Trạng Thái!');
                return;
            }

            if (idVC1 === idVC2) {
                alert('⚠️ ID Vợ/Chồng 1 và Vợ/Chồng 2 không được trùng nhau!');
                return;
            }

            data.IDVC1 = idVC1;
            data.IDVC2 = idVC2;

            const nullableFields = ['NgayBatDau', 'NgayKetThuc'];
            nullableFields.forEach(field => {
                if (data[field] === '') {
                    data[field] = null;
                }
            });

            try {
                const response = await fetch('../api/add_marriage.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    alert(`🎉 Thêm Quan hệ Hôn nhân thành công! ${result.message || ''}`);
                } else {
                    alert(`❌ Lỗi thêm quan hệ: ${result.message || 'Lỗi không xác định từ server.'}`);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Thêm Quan Hệ Hôn Nhân:', error);
                alert('Không thể kết nối đến server để thêm quan hệ. Vui lòng kiểm tra lại đường truyền.');
            } finally {
                addMarriageModal.classList.remove('is-visible');
                addMarriageForm.reset();
            }
        });
    }

    // 7. Logic Thêm Gia Đình
    const addFamilyModal = document.getElementById('add-family-modal');
    const addFamilyCloseButtons = addFamilyModal?.querySelectorAll('.add-family-close-button');
    const addFamilyForm = document.getElementById('add-family-form');

    if (addFamilyModal && addFamilyForm) {
        // Logic Đóng Modal (Nút đóng/Hủy bỏ)
        addFamilyCloseButtons?.forEach(btn => btn.addEventListener('click', () => {
            addFamilyModal.classList.remove('is-visible');
            addFamilyForm.reset();
        }));

        // Logic Đóng Modal (Click ra ngoài)
        addFamilyModal.addEventListener('click', (event) => {
            if (event.target === addFamilyModal) {
                addFamilyModal.classList.remove('is-visible');
                addFamilyForm.reset();
            }
        });

        // Logic Xử lý Submit Form Thêm Gia Đình
        addFamilyForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            // Thu thập dữ liệu từ form
            const formData = new FormData(addFamilyForm);
            const data = Object.fromEntries(formData.entries());

            // Kiểm tra các trường BẮT BUỘC
            const tenGiaDinh = data.Ten?.trim();
            const noiSinh = data.NoiSinh?.trim();

            if (!tenGiaDinh || !noiSinh) {
                alert('⚠️ Vui lòng nhập đầy đủ Tên Gia Đình và Nơi Khởi Thủy!');
                return;
            }

            // Xử lý trường tùy chọn TenNhanh rỗng thành null
            if (data.TenNhanh === '') {
                data.TenNhanh = null;
            }

            try {
                const response = await fetch('../api/add_family.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    alert(`🎉 Thêm Gia Đình thành công! ID Gia Đình mới: ${result.newId || 'Không rõ'}.`);
                } else {
                    alert(`❌ Lỗi thêm Gia Đình: ${result.message || 'Lỗi không xác định từ server.'}`);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Thêm Gia Đình:', error);
                alert('Không thể kết nối đến server để thêm Gia Đình. Vui lòng kiểm tra lại đường truyền.');
            } finally {
                addFamilyModal.classList.remove('is-visible');
                addFamilyForm.reset();
            }
        });
    }
    // 8. Logic Sửa Thông Tin Thành Viên
    const editMemberModal = document.getElementById('edit-member-modal');
    const editMemberForm = document.getElementById('edit-member-form');
    const lookupButton = document.getElementById('lookup-member-button');
    const idLookupInput = document.getElementById('edit-id-lookup');
    const idCaNhanHidden = document.getElementById('edit-id-canhan-hidden');
    const editSubmitButton = editMemberForm?.querySelector('.submit-button');
    const editCloseButtons = editMemberModal?.querySelectorAll('.edit-close-button');
    const detailControls = document.querySelectorAll('#edit-member-form input:not(#edit-id-lookup), #edit-member-form select');

    const toggleDetailControls = (disabled) => {
        detailControls.forEach(input => input.disabled = disabled);

        if (editSubmitButton) {
            editSubmitButton.disabled = disabled;
        }
    };

    if (editMemberModal && editMemberForm) {
        toggleDetailControls(true);

        editCloseButtons?.forEach(btn => btn.addEventListener('click', () => {
            editMemberModal.classList.remove('is-visible');
            editMemberForm.reset();
            idCaNhanHidden.value = '';
            idLookupInput.disabled = false;
            lookupButton.disabled = false;
            toggleDetailControls(true);
        }));


        lookupButton?.addEventListener('click', async () => {
            const id = idLookupInput.value.trim();

            if (!id) {
                alert('⚠️ Vui lòng nhập ID Cá Nhân để tra cứu.');
                return;
            }

            lookupButton.disabled = true;

            const result = await lookupMemberByID(id);

            if (result.success) {
                populateAndEnableEditForm(result.data);
                idLookupInput.disabled = false;
                lookupButton.disabled = false;

            } else {
                alert('❌ ' + result.message);
                editMemberForm.reset();
                idCaNhanHidden.value = '';
                idLookupInput.disabled = false;
                lookupButton.disabled = false;
            }
        });

        editMemberForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const idCaNhan = idCaNhanHidden.value;
            const formData = new FormData(editMemberForm);
            let data = Object.fromEntries(formData.entries());
            data.IDCaNhan = idCaNhan;

            const nullableFields = [
                'IDGiaDinh', 'TheHe', 'NoiSinh', 'NgaySinh', 'NgayMat',
                'Email', 'SoDienThoai', 'URLAnh', 'NoID'
            ];
            nullableFields.forEach(field => {
                if (data[field] === '' || data[field] === '0') {
                    data[field] = null;
                }
            });

            if (data.IDGiaDinh !== null) {
                data.IDGiaDinh = parseInt(data.IDGiaDinh);
            }

            delete data.IDLookup;
            delete data.NgayTao;
            delete data.NgayCapNhat;

            try {
                const response = await fetch('../api/update_member.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await response.json();

                if (result.success) {
                    alert(`🎉 Đã cập nhật thành công thông tin thành viên ID: ${idCaNhan}!`);
                } else {
                    alert('🚫 Lỗi khi cập nhật: ' + result.message);
                    toggleDetailControls(false);
                    return;
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Sửa Thành Viên:', error);
                alert('Không thể gửi yêu cầu. Lỗi kết nối.');
            }
            editMemberModal.classList.remove('is-visible');
            editMemberForm.reset();
            idLookupInput.disabled = false;
            lookupButton.disabled = false;
            idCaNhanHidden.value = '';
            toggleDetailControls(true);
        });
    }

    // Logic Sửa Quan Hệ Con Cái
    const editChildModal = document.getElementById('edit-child-modal');
    const editChildForm = document.getElementById('edit-child-form');
    const lookupChildRelationButton = document.getElementById('lookup-child-relation-button');
    const idConInput = document.getElementById('edit-lookup-identifier');
    const idQuanHeHidden = document.getElementById('edit-id-quanhe-hidden');
    const editChildSubmitButton = document.getElementById('edit-child-submit-button');
    const editChildCloseButtons = editChildModal?.querySelectorAll('.edit-child-close-button');

    // Hàm tra cứu Quan Hệ Con Cái
    async function lookupChildRelation(identifier) {
        const isConID = !isNaN(identifier) && identifier.trim() !== '';
        let apiEndpoint;

        if (isConID) {
            apiEndpoint = `../api/lookup_child_relation.php?con_id=${encodeURIComponent(identifier)}`;
        } else {
            apiEndpoint = `../api/lookup_child_relation.php?name=${encodeURIComponent(identifier)}`;
        }

        try {
            const response = await fetch(apiEndpoint);
            if (!response.ok) {
                const errorResult = await response.json();
                return { success: false, message: errorResult.message || 'Lỗi tra cứu không xác định.' };
            }

            const result = await response.json();
            if (Array.isArray(result.data)) {
                if (result.data.length > 0) {
                    return { success: true, data: result.data[0] };
                } else {
                    return { success: false, message: 'Không tìm thấy quan hệ nào cho ID này.' };
                }
            }
            return result;
        } catch (error) {
            console.error('Lỗi kết nối API tra cứu quan hệ:', error);
            return { success: false, message: 'Lỗi kết nối đến máy chủ API.' };
        }
    }

    // Hàm điền dữ liệu và kích hoạt form 
    function populateAndEnableEditChildForm(data) {
        document.getElementById('edit-id-quanhe-hidden').value = data.IDQuanHe || '';
        document.getElementById('edit-id-cha').value = data.IDCha || '';
        document.getElementById('edit-id-me').value = data.IDMe || '';
        document.getElementById('edit-id-con').value = data.IDCon || '';
        document.getElementById('edit-loaiquanhe').value = data.LoaiQuanHe || '';

        const detailHeader = document.getElementById('edit-child-details-header');
        if (detailHeader) {
            detailHeader.textContent = `Thông Tin Chi Tiết (ID Quan Hệ: ${data.IDQuanHe})`;
        }
    }

    if (editChildModal && editChildForm) {
        const resetChildFormState = () => {
            editChildModal.classList.remove('is-visible');
            editChildForm.reset();
            idConInput.disabled = false;
            if (lookupChildRelationButton) lookupChildRelationButton.disabled = false;
            if (editChildSubmitButton) editChildSubmitButton.disabled = false;
            idQuanHeHidden.value = '';
            document.getElementById('edit-child-details-header').textContent = 'Sửa Thông Tin Quan Hệ Con Cái';
        };
        editChildCloseButtons?.forEach(btn => btn.addEventListener('click', resetChildFormState));


        // LOGIC TRA CỨU
        lookupChildRelationButton?.addEventListener('click', async () => {
            const conId = idConInput.value.trim();

            if (!conId || isNaN(parseInt(conId))) {
                alert('⚠️ Vui lòng nhập ID Cá Nhân Con (số) để tra cứu.');
                return;
            }

            lookupChildRelationButton.disabled = true;

            const result = await lookupChildRelation(conId);

            if (result.success) {
                populateAndEnableEditChildForm(result.data);
                // alert(`✅ Đã tìm thấy quan hệ đầu tiên cho ID Con: ${conId}.`);
            } else {
                alert('❌ ' + result.message);
                editChildForm.reset();
                idConInput.value = conId;
                document.getElementById('edit-child-details-header').textContent = 'Sửa Thông Tin Quan Hệ Con Cái';
            }

            lookupChildRelationButton.disabled = false;
        });

        // LOGIC SUBMIT
        editChildForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const idQuanHe = idQuanHeHidden.value;

            if (!idQuanHe) {
                alert('⚠️ Vui lòng Tra cứu Quan Hệ trước khi Lưu thay đổi!');
                return;
            }

            if (editChildSubmitButton) {
                editChildSubmitButton.disabled = true;
            }

            let updateData = {
                IDQuanHe: parseInt(idQuanHe),
                IDCha: document.getElementById('edit-id-cha').value,
                IDMe: document.getElementById('edit-id-me').value,
                IDCon: document.getElementById('edit-id-con').value,
                LoaiQuanHe: document.getElementById('edit-loaiquanhe').value
            };

            const idFields = ['IDCha', 'IDMe', 'IDCon'];
            idFields.forEach(field => {
                const value = updateData[field]?.trim();

                if (!value || value === '0') {
                    updateData[field] = null;
                } else {
                    const parsedInt = parseInt(value);
                    updateData[field] = isNaN(parsedInt) ? null : parsedInt;
                }
            });

            updateData.LoaiQuanHe = updateData.LoaiQuanHe?.trim() || null;

            try {
                const response = await fetch('../api/update_child.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updateData)
                });

                const result = await response.json();

                if (result.success) {
                    alert(`🎉 Đã cập nhật thành công Quan hệ ID: ${updateData.IDQuanHe}.`);
                    resetChildFormState();
                } else {
                    alert('🚫 Lỗi khi cập nhật: ' + result.message);
                    if (editChildSubmitButton) {
                        editChildSubmitButton.disabled = false;
                    }
                    return;
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Sửa Quan Hệ Con Cái:', error);
                if (editChildSubmitButton) {
                    editChildSubmitButton.disabled = false;
                }
                return;
            }
        });
    }

    // 10. Sửa quan hệ hôn nhân
    const editMarriageModal = document.getElementById('edit-marriage-modal');
    const editMarriageForm = document.getElementById('edit-marriage-form');
    const lookupMarriageRelationButton = document.getElementById('lookup-marriage-relation-button');
    const idMarriageInput = document.getElementById('edit-marriage-lookup-identifier');
    const idKetHonHidden = document.getElementById('edit-id-kethon-hidden');
    const editMarriageSubmitButton = document.getElementById('edit-marriage-submit-button');
    const editMarriageCloseButtons = editMarriageModal?.querySelectorAll('.edit-marriage-close-button');

    const marriageDetailControls = document.querySelectorAll(
        '#edit-marriage-form input:not(#edit-marriage-lookup-identifier), #edit-marriage-form select'
    );

    const toggleMarriageDetailControls = (disabled) => {
        marriageDetailControls.forEach(control => control.disabled = disabled);
        if (editMarriageSubmitButton) {
            editMarriageSubmitButton.disabled = disabled;
        }
    };

    if (editMarriageModal && editMarriageForm) {
        toggleMarriageDetailControls(true);
        lookupMarriageRelationButton?.addEventListener('click', async () => {
            const identifier = idMarriageInput.value.trim();

            if (!identifier || isNaN(parseInt(identifier))) {
                alert('⚠️ Vui lòng nhập ID Kết Hôn (số) để tra cứu.');
                return;
            }

            lookupMarriageRelationButton.disabled = true;

            const result = await lookupMarriageRelation(identifier);

            if (result.success) {
                populateAndEnableEditMarriageForm(result.data);
                alert(`✅ Đã tìm thấy quan hệ hôn nhân ID: ${identifier}.`);
            } else {
                alert('❌ ' + result.message);
                editMarriageForm.reset();
                toggleMarriageDetailControls(true);
                idMarriageInput.disabled = false;
            }

            lookupMarriageRelationButton.disabled = false;
        });

        editMarriageForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const idKetHon = idKetHonHidden.value;

            if (!idKetHon) {
                alert('⚠️ Vui lòng Tra cứu ID Hôn Nhân trước khi Lưu thay đổi!');
                toggleMarriageDetailControls(false);
                return;
            }

            toggleMarriageDetailControls(true);

            let updateData = {
                IDKetHon: parseInt(idKetHon),
                IDChong: document.getElementById('edit-spouse1-id').value,
                IDVo: document.getElementById('edit-spouse2-id').value,
                NgayBatDau: document.getElementById('edit-marriage-date').value,
                TrangThai: document.getElementById('edit-marriage-status').value
            };

            const idFields = ['IDChong', 'IDVo'];
            idFields.forEach(field => {
                const value = updateData[field]?.trim();
                if (!value || value === '0') {
                    updateData[field] = null;
                } else {
                    const parsedInt = parseInt(value);
                    updateData[field] = isNaN(parsedInt) ? null : parsedInt;
                }
            });

            updateData.NgayBatDau = updateData.NgayBatDau?.trim() || null;
            updateData.TrangThai = updateData.TrangThai?.trim();

            try {
                const response = await fetch('../api/update_marriage.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updateData)
                });

                const result = await response.json();

                if (result.success) {
                    alert(`🎉 Sửa Quan hệ Hôn nhân ID ${idKetHon} thành công!`);
                    editMarriageModal.classList.remove('is-visible');
                    editMarriageForm.reset();
                    idMarriageInput.disabled = false;
                    lookupMarriageRelationButton.disabled = false;
                    idKetHonHidden.value = '';
                    toggleMarriageDetailControls(true);
                } else {
                    alert('🚫 Lỗi khi cập nhật: ' + result.message);
                    toggleMarriageDetailControls(false);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Sửa Quan Hệ Hôn Nhân:', error);
                alert('Không thể gửi yêu cầu sửa đổi. Lỗi kết nối.');
                toggleMarriageDetailControls(false);
            }
        });

        // 4. LOGIC ĐÓNG/HỦY
        const resetMarriageFormState = () => {
            editMarriageModal.classList.remove('is-visible');
            editMarriageForm.reset();
            idMarriageInput.disabled = false;
            lookupMarriageRelationButton.disabled = false;
            idKetHonHidden.value = '';
            toggleMarriageDetailControls(true);
        };

        editMarriageCloseButtons?.forEach(btn => btn.addEventListener('click', resetMarriageFormState));

        editMarriageModal.addEventListener('click', (event) => {
            if (event.target === editMarriageModal) {
                resetMarriageFormState();
            }
        });
    }
    // 11. Logic Sửa Gia Đình

    const editFamilyModal = document.getElementById('edit-family-modal');
    const editFamilyForm = document.getElementById('edit-family-form');
    const lookupFamilyButton = document.getElementById('lookup-family-button');
    const idGiaDinhInput = document.getElementById('edit-family-lookup-identifier');
    const editFamilyCloseButtons = editFamilyModal?.querySelectorAll('.edit-family-close-button');

    const resetFamilyFormState = () => {
        if (editFamilyModal && editFamilyForm) {
            editFamilyModal.classList.remove('is-visible');
            editFamilyForm.reset();

            if (lookupFamilyButton) {
                lookupFamilyButton.disabled = false;
            }
            document.getElementById('edit-family-details-header').textContent = 'Sửa Thông Tin Gia Đình';
        }
    };


    // Hàm Tra Cứu Thông Tin Gia Đình
    async function lookupFamily(idGiaDinh) {
        const apiEndpoint = `../api/lookup_family.php?lookup_id=${encodeURIComponent(idGiaDinh)}`;

        try {
            const response = await fetch(apiEndpoint);
            const result = await response.json();

            if (!response.ok || !result.success) {
                return { success: false, message: result.message || 'Không tìm thấy ID Gia Đình hoặc lỗi kết nối.' };
            }
            return result;

        } catch (error) {
            console.error('Lỗi kết nối API tra cứu Gia Đình:', error);
            return { success: false, message: 'Lỗi kết nối đến máy chủ API.' };
        }
    }


    // Hàm Điền dữ liệu và Kích hoạt form Sửa Gia Đình
    function populateAndEnableEditFamilyForm(data) {
        document.getElementById('edit-id-giadinh-hidden').value = data.IDGiaDinh || '';
        document.getElementById('edit-family-name').value = data.Ten || '';
        document.getElementById('edit-family-birthplace').value = data.NoiSinh || '';
        document.getElementById('edit-family-branchname').value = data.TenNhanh || '';
        document.getElementById('edit-family-details-header').textContent = `Thông Tin Chi Tiết (ID Gia Đình: ${data.IDGiaDinh})`;
    }

    if (editFamilyModal && editFamilyForm) {
        lookupFamilyButton?.addEventListener('click', async () => {
            const identifier = idGiaDinhInput.value.trim();

            if (!identifier || isNaN(parseInt(identifier))) {
                alert('⚠️ Vui lòng nhập ID Gia Đình (số) để tra cứu.');
                return;
            }

            lookupFamilyButton.disabled = true;

            const result = await lookupFamily(identifier);

            if (result.success && result.data) {
                populateAndEnableEditFamilyForm(result.data);
                // alert(`✅ Đã tìm thấy Gia Đình ID: ${identifier}. Vui lòng chỉnh sửa và Lưu.`);
            } else {
                alert('❌ ' + result.message);
                editFamilyForm.reset();
                document.getElementById('edit-family-details-header').textContent = 'Sửa Thông Tin Gia Đình';
                idGiaDinhInput.disabled = false;
            }
            lookupFamilyButton.disabled = false;
        });

        //  Xử lý Submit Form Sửa Gia Đình
        editFamilyForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const idGiaDinh = document.getElementById('edit-id-giadinh-hidden').value;

            if (!idGiaDinh) {
                alert('⚠️ Vui lòng Tra cứu Gia Đình trước khi Lưu thay đổi!');
                return;
            }

            const tenValue = document.getElementById('edit-family-name').value;
            const noiSinhValue = document.getElementById('edit-family-birthplace').value;
            const tenNhanhValue = document.getElementById('edit-family-branchname').value;

            let data = {
                IDGiaDinh: parseInt(idGiaDinh),

                Ten: tenValue?.trim() || '',
                NoiSinh: noiSinhValue?.trim() || '',
                TenNhanh: tenNhanhValue?.trim() || ''
            };

            try {
                const response = await fetch('../api/update_family.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (result.success) {
                    alert(`🎉 Sửa Gia Đình ID ${idGiaDinh} thành công!`);
                    resetFamilyFormState();
                } else {
                    alert('🚫 Lỗi khi sửa đổi: ' + result.message);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Sửa Gia Đình:', error);
                alert('Không thể gửi yêu cầu sửa đổi. Lỗi kết nối.');
            }
        });

        editFamilyCloseButtons?.forEach(btn => btn.addEventListener('click', resetFamilyFormState));

        editFamilyModal.addEventListener('click', (event) => {
            if (event.target === editFamilyModal) {
                resetFamilyFormState();
            }
        });
    }
    // 12. Logic Xóa Thông Tin Thành Viên
    const deleteMemberModal = document.getElementById('delete-member-modal');
    const deleteMemberForm = document.getElementById('delete-member-form');
    const deleteMemberCloseButtons = deleteMemberModal?.querySelectorAll('.delete-close-button');
    const deleteMemberIdentifierInput = document.getElementById('delete-member-identifier');
    const deleteSubmitButton = deleteMemberForm?.querySelector('.delete-button');

    const resetDeleteFormState = () => {
        deleteMemberForm.reset();
        if (deleteSubmitButton) {
            deleteSubmitButton.disabled = false;
            deleteSubmitButton.textContent = 'XÁC NHẬN XÓA';
        }
        if (deleteMemberModal) {
            deleteMemberModal.classList.remove('is-visible');
        }
    };


    if (deleteMemberModal && deleteMemberForm) {
        deleteMemberCloseButtons?.forEach(c => c.addEventListener('click', resetDeleteFormState));
        deleteMemberModal.addEventListener('click', (e) => {
            if (e.target === deleteMemberModal) {
                resetDeleteFormState();
            }
        });

        deleteMemberForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const identifier = deleteMemberForm.elements.identifier.value.trim();
            const personId = parseInt(identifier);

            if (isNaN(personId) || personId <= 0) {
                alert('⚠️ Vui lòng nhập ID Cá Nhân (là một số nguyên dương) để xác nhận xóa.');
                return;
            }

            const confirmed = confirm(`⚠️ CẢNH BÁO KHÔNG THỂ HOÀN TÁC:\n\nBạn có chắc chắn muốn xóa vĩnh viễn Thành Viên ID: ${personId} không?`);

            if (!confirmed) return;

            if (deleteSubmitButton) {
                deleteSubmitButton.disabled = true;
                deleteSubmitButton.textContent = 'ĐANG XÓA...';
            }

            try {
                const response = await fetch('../api/delete_member.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ IDCaNhan: personId })
                });

                const result = await response.json();

                if (result.success) {
                    alert(`🎉 Đã xóa thành công Thành viên ID: ${personId}.`);
                    resetDeleteFormState();

                } else {
                    alert('🚫 Lỗi khi xóa: ' + result.message);
                    if (deleteSubmitButton) {
                        deleteSubmitButton.disabled = false;
                        deleteSubmitButton.textContent = 'XÁC NHẬN XÓA';
                    }
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Xóa Thành Viên:', error);
                alert('Không thể gửi yêu cầu xóa. Lỗi kết nối.');
                if (deleteSubmitButton) {
                    deleteSubmitButton.disabled = false;
                    deleteSubmitButton.textContent = 'XÁC NHẬN XÓA';
                }
            }
        });
    }
    // 13.Logic Xóa Quan Hệ Con Cái 
    const deleteChildModal = document.getElementById('delete-child-modal');
    const deleteChildForm = document.getElementById('delete-child-form');
    const deleteChildCloseButtons = deleteChildModal?.querySelectorAll('.delete-child-close-button');

    if (deleteChildModal && deleteChildForm) {
        deleteChildCloseButtons?.forEach(c => c.addEventListener('click', () => {
            deleteChildModal.classList.remove('is-visible');
            deleteChildForm.reset();
        }));
        deleteChildModal.addEventListener('click', (e) => {
            if (e.target === deleteChildModal) {
                deleteChildModal.classList.remove('is-visible');
                deleteChildForm.reset();
            }
        });

        deleteChildForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const identifier = deleteChildForm.elements.identifier.value.trim();

            if (!identifier) {
                alert('⚠️ Vui lòng nhập ID Quan Hệ hoặc Tên Con để Xóa!');
                return;
            }

            const relationshipId = parseInt(identifier);

            if (isNaN(relationshipId) || relationshipId <= 0) {
                alert('⚠️ ID Quan Hệ phải là một số nguyên dương hợp lệ.');
                return;
            }

            const confirmed = confirm(`Bạn có chắc chắn muốn XÓA Quan hệ: ${identifier} không?`);
            if (!confirmed) return;

            try {
                const response = await fetch('../api/delete_child.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ IDQuanHe: relationshipId }),
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    alert(`✅ Xóa Quan hệ (ID: ${relationshipId}) thành công! ${result.message || ''}`);
                } else {
                    alert(`❌ Lỗi xóa quan hệ (ID: ${relationshipId}): ${result.message || 'Lỗi không xác định từ server.'}`);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Xóa Quan Hệ Con Cái:', error);
                alert('Không thể kết nối đến server hoặc lỗi phản hồi. Vui lòng kiểm tra Console/Network tab.');
            }
        });
    }
    // 14.Logic Xóa Quan Hệ Hôn Nhân
    const deleteMarriageModal = document.getElementById('delete-marriage-modal');
    const deleteMarriageForm = document.getElementById('delete-marriage-form');
    const deleteMarriageCloseButtons = deleteMarriageModal?.querySelectorAll('.delete-marriage-close-button');

    if (deleteMarriageModal && deleteMarriageForm) {
        deleteMarriageCloseButtons?.forEach(c => c.addEventListener('click', () => {
            deleteMarriageModal.classList.remove('is-visible');
            deleteMarriageForm.reset();
        }));
        deleteMarriageModal.addEventListener('click', (e) => {
            if (e.target === deleteMarriageModal) {
                deleteMarriageModal.classList.remove('is-visible');
                deleteMarriageForm.reset();
            }
        });

        deleteMarriageForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const identifier = deleteMarriageForm.elements.identifier.value.trim();

            if (!identifier) {
                alert('⚠️ Vui lòng nhập ID Quan Hệ Hôn Nhân để Xóa!');
                return;
            }

            const marriageId = parseInt(identifier);

            if (isNaN(marriageId) || marriageId <= 0) {
                alert('⚠️ ID Quan Hệ Hôn Nhân phải là một số nguyên dương hợp lệ.');
                return;
            }

            const confirmed = confirm(`Bạn có chắc chắn muốn XÓA Quan hệ Hôn Nhân ID: ${identifier} không?`);
            if (!confirmed) return;

            try {
                const response = await fetch('../api/delete_marriage.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ IDKetHon: marriageId }),
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    alert(`✅ Xóa Quan hệ Hôn Nhân (ID: ${marriageId}) thành công! ${result.message || ''}`);
                } else {
                    alert(`❌ Lỗi xóa quan hệ Hôn Nhân (ID: ${marriageId}): ${result.message || 'Lỗi không xác định từ server.'}`);
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Xóa Quan Hệ Hôn Nhân:', error);
                alert('Không thể kết nối đến server hoặc lỗi phản hồi. Vui lòng kiểm tra Console/Network tab.');
            } finally {
                // Chỉ đóng và reset form nếu thành công
                if (response && response.ok && result.success) {
                    deleteMarriageModal.classList.remove('is-visible');
                    deleteMarriageForm.reset();
                }
            }
        });
    }
    // 15. Logic Xóa Gia Đình
    const deleteFamilyModal = document.getElementById('delete-family-modal');
    const deleteFamilyForm = document.getElementById('delete-family-form');
    const deleteFamilyIdentifierInput = document.getElementById('delete-family-identifier');
    const deleteFamilySubmitButton = deleteFamilyForm?.querySelector('.delete-button');
    const deleteFamilyCloseButtons = deleteFamilyModal?.querySelectorAll('.delete-family-close-button');

    const resetDeleteFamilyFormState = () => {
        deleteFamilyForm.reset();
        if (deleteFamilySubmitButton) {
            deleteFamilySubmitButton.disabled = false;
            deleteFamilySubmitButton.textContent = 'XÁC NHẬN XÓA';
        }
        if (deleteFamilyModal) {
            deleteFamilyModal.classList.remove('is-visible');
        }
    };

    if (deleteFamilyModal && deleteFamilyForm && deleteFamilyIdentifierInput) {
        deleteFamilyCloseButtons?.forEach(c => c.addEventListener('click', resetDeleteFamilyFormState));
        deleteFamilyModal.addEventListener('click', (e) => {
            if (e.target === deleteFamilyModal) {
                resetDeleteFamilyFormState();
            }
        });

        deleteFamilyForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const identifier = deleteFamilyIdentifierInput.value.trim();
            const familyId = parseInt(identifier);

            if (isNaN(familyId) || familyId <= 0) {
                alert('Để đảm bảo an toàn, vui lòng nhập ID Gia Đình (là một số nguyên dương) để xác nhận xóa.');
                return;
            }

            const confirmed = confirm(`CẢNH BÁO NGUY HIỂM:\n\nBạn có chắc chắn muốn xóa vĩnh viễn Gia Đình ID: ${familyId} không? Hành động này sẽ xóa cấu trúc gia đình và KHÔNG THỂ HOÀN TÁC!`);

            if (!confirmed) return;

            if (deleteFamilySubmitButton) {
                deleteFamilySubmitButton.disabled = true;
                deleteFamilySubmitButton.textContent = 'ĐANG XÓA...';
            }

            try {
                const response = await fetch('../api/delete_family.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ IDGiaDinh: familyId })
                });

                const result = await response.json();

                if (result.success) {
                    alert(`🎉 Đã xóa thành công Gia Đình ID: ${familyId}.`);
                    resetDeleteFamilyFormState();

                } else {
                    alert('🚫 Lỗi khi xóa: ' + result.message);
                    if (deleteFamilySubmitButton) {
                        deleteFamilySubmitButton.disabled = false;
                        deleteFamilySubmitButton.textContent = 'XÁC NHẬN XÓA';
                    }
                }

            } catch (error) {
                console.error('🚫 Lỗi xử lý form Xóa Gia Đình:', error);
                alert('Lỗi kết nối khi cố gắng xóa Gia Đình.');
                if (deleteFamilySubmitButton) {
                    deleteFamilySubmitButton.disabled = false;
                    deleteFamilySubmitButton.textContent = 'XÁC NHẬN XÓA';
                }
            }
        });
    }

    // Danh sách thành viên
    const listMemberButton = document.getElementById('list-member-button');
    const listMemberModal = document.getElementById('list-member-modal');
    const memberListBody = document.getElementById('member-list-body');
    const memberCountSpan = document.getElementById('member-count');
    const listMemberCloseButton = listMemberModal?.querySelector('.list-member-close-button');

    const closeListMemberModal = () => {
        listMemberModal.classList.remove('is-visible');
        memberListBody.innerHTML = ''; // Xóa dữ liệu cũ khi đóng
        memberCountSpan.textContent = '0';
    };

    listMemberCloseButton?.addEventListener('click', closeListMemberModal);
    listMemberModal?.addEventListener('click', (e) => {
        if (e.target === listMemberModal) {
            closeListMemberModal();
        }
    });

    // Tải và Hiển thị Danh sách Thành viên
    const loadMemberList = async () => {
        memberListBody.innerHTML = '<tr><td colspan="12" style="text-align: center;">Đang tải dữ liệu...</td></tr>';
        listMemberModal.classList.add('is-visible');

        try {
            const response = await fetch('../api/list_member.php');
            const result = await response.json();

            if (result.success) {
                memberListBody.innerHTML = '';
                memberCountSpan.textContent = result.data.length;

                result.data.forEach(member => {
                    const row = memberListBody.insertRow();

                    row.innerHTML = `
                
                    <td>${member.IDCaNhan}</td>
                    <td>${member.IDGiaDinh ?? ''}</td>
                    <td>${member.Ten}</td>
                    <td>${member.GioiTinh}</td>
                    <td>${member.TheHe}</td>
                    <td>${member.IDKetHon ?? ''}</td>
                    <td>${member.IDDoiTac ?? ''}</td>
                    
                    <td>${member.ParentIDCha ?? ''}</td>
                    <td>${member.ParentIDMe ?? ''}</td>`;
                    // <td>${member.NgaySinh ?? ''}</td>
                    // <td>${member.NgayMat ?? ''}</td>
                    // <td>${member.Email ?? ''}</td>
                    // <td>${member.SoDienThoai ?? ''}</td>
                    // <td>${member.NoiSinh ?? ''}</td>
                    // <td>${member.TrangThaiHonNhan ?? ''}</td>
                    // <td>${member.LoaiQuanHe ?? ''}</td>`;
                });

            } else {
                memberListBody.innerHTML = `<tr><td colspan="18" style="color: red; text-align: center;">Lỗi tải dữ liệu: ${result.message}</td></tr>`;
                memberCountSpan.textContent = 'Lỗi';
            }

        } catch (error) {
            console.error('Lỗi fetch danh sách:', error);
            memberListBody.innerHTML = `<tr><td colspan="12" style="color: red; text-align: center;">Lỗi kết nối API.</td></tr>`;
            memberCountSpan.textContent = 'Lỗi';
        }
    };
    listMemberButton?.addEventListener('click', loadMemberList);

    // THÊM QUYỀN ADMIN
    {
        const modal = document.getElementById('add-admin-modal');
        const closeButton = modal?.querySelector('.close-button');
        const form = document.getElementById('add-admin-form');
        const addAdminSubmitButton = form?.querySelector('button[type="submit"]');

        if (modal && form) {
            const resetAddAdminFormState = () => {
                form.reset();
                modal.classList.remove('is-visible');
                if (addAdminSubmitButton) {
                    addAdminSubmitButton.disabled = false;
                    addAdminSubmitButton.textContent = 'Cấp Quyền Admin';
                }
            };

            // Logic Mở/Đóng Modal
            // Logic này đã được xử lý chung ở mục 3 nhưng vẫn cần đảm bảo nút đóng hoạt động
            closeButton?.addEventListener('click', resetAddAdminFormState);
            modal.addEventListener('click', (event) => {
                if (event.target === modal) resetAddAdminFormState();
            });

            // Logic Xử lý Submit Form
            form.addEventListener('submit', async (event) => {
                event.preventDefault();

                const userIdInput = document.getElementById('admin-user-id');
                const userId = userIdInput.value.trim();

                if (!userId) {
                    alert('⚠️ Vui lòng nhập ID Người Dùng!');
                    return;
                }

                if (addAdminSubmitButton) {
                    addAdminSubmitButton.disabled = true;
                    addAdminSubmitButton.textContent = 'Đang xử lý...';
                }

                const data = {
                    id: userId,
                    role: 'Admin'
                };

                try {
                    const response = await fetch('../api/update_user_role.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data),
                    });

                    const responseText = await response.text();
                    let result;

                    try {
                        result = JSON.parse(responseText);
                    } catch (jsonError) {
                        console.error('🚫 Lỗi Parse JSON:', jsonError);
                        console.error('🚫 Phản hồi Server Thô:', responseText);
                        throw new Error('Server trả về dữ liệu không hợp lệ. Vui lòng kiểm tra Console (F12).');
                    }

                    if (response.ok && result.success) {
                        alert(`🎉 Đã cấp quyền thành công Người dùng ID: ${userId} thành Admin.`);
                        resetAddAdminFormState();
                    } else {
                        alert('🚫 Lỗi cấp quyền: ' + result.message);

                        if (addAdminSubmitButton) {
                            addAdminSubmitButton.disabled = false;
                            addAdminSubmitButton.textContent = 'Cấp Quyền Admin';
                        }
                    }

                } catch (error) {
                    console.error('🚫 Lỗi xử lý form Cấp Quyền Admin:', error);
                    alert('Lỗi kết nối khi cố gắng cấp quyền Admin.');

                    if (addAdminSubmitButton) {
                        addAdminSubmitButton.disabled = false;
                        addAdminSubmitButton.textContent = 'Cấp Quyền Admin';
                    }
                }
            });
        }
    }


    // XÓA QUYỀN ADMIN
    {
        const modal = document.getElementById('delete-admin-modal');
        const closeButton = modal?.querySelector('.delete-admin-close-button');
        const form = document.getElementById('delete-admin-form');
        const deleteAdminSubmitButton = form?.querySelector('button[type="submit"]');

        if (modal && form) {
            const resetDeleteAdminFormState = () => {
                form.reset();
                modal.classList.remove('is-visible');
                if (deleteAdminSubmitButton) {
                    deleteAdminSubmitButton.disabled = false;
                    deleteAdminSubmitButton.textContent = 'XÁC NHẬN HẠ QUYỀN';
                }
            };

            // Logic Đóng Modal
            closeButton?.addEventListener('click', resetDeleteAdminFormState);
            modal.addEventListener('click', (event) => {
                if (event.target === modal) resetDeleteAdminFormState();
            });

            // Logic Xử lý Submit Form
            form.addEventListener('submit', async (event) => {
                event.preventDefault();

                const userIdInput = document.getElementById('delete-admin-user-id');
                const userId = userIdInput.value.trim();

                if (!userId) {
                    alert('⚠️ Vui lòng nhập ID Người Dùng Admin!');
                    return;
                }

                if (!confirm(`Bạn có chắc chắn muốn hạ quyền Admin (ID: ${userId}) về Thành Viên không?`)) {
                    return;
                }

                if (deleteAdminSubmitButton) {
                    deleteAdminSubmitButton.disabled = true;
                    deleteAdminSubmitButton.textContent = 'Đang xử lý...';
                }

                const data = {
                    id: userId,
                    role: 'Thành viên'
                };

                try {
                    const response = await fetch('../api/update_user_role.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data),
                    });

                    const responseText = await response.text();
                    let result;

                    try {
                        result = JSON.parse(responseText);
                    } catch (jsonError) {
                        console.error('🚫 Lỗi Parse JSON:', jsonError);
                        console.error('🚫 Phản hồi Server Thô:', responseText);
                        throw new Error('Server trả về dữ liệu không hợp lệ. Vui lòng kiểm tra Console (F12).');
                    }

                    if (response.ok && result.success) {
                        alert(`🎉 Đã hạ quyền thành công Người dùng ID: ${userId} về Thành Viên.`);
                        resetDeleteAdminFormState();
                    } else {
                        alert('🚫 Lỗi hạ quyền: ' + result.message);

                        if (deleteAdminSubmitButton) {
                            deleteAdminSubmitButton.disabled = false;
                            deleteAdminSubmitButton.textContent = 'XÁC NHẬN HẠ QUYỀN';
                        }
                    }

                } catch (error) {
                    console.error('🚫 Lỗi xử lý form Hạ Quyền Admin:', error);
                    alert('Lỗi kết nối khi cố gắng hạ quyền Admin.');

                    if (deleteAdminSubmitButton) {
                        deleteAdminSubmitButton.disabled = false;
                        deleteAdminSubmitButton.textContent = 'XÁC NHẬN HẠ QUYỀN';
                    }
                }
            });
        }
    }
}

// Hàm Xử Lý Bên Trong Button Hoạt Động
function setupAdminTabs() {
    document.querySelectorAll('.admin-tabs .tab-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const targetTabId = e.target.dataset.tab;

            // 1. Ẩn tất cả các nút và nội dung (Xóa class active)
            document.querySelectorAll('.admin-tabs .tab-button').forEach(btn => btn.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

            // 2. Hiện nút và nội dung tương ứng (Thêm class active)
            e.target.classList.add('active');
            document.getElementById(targetTabId)?.classList.add('active');

            // 3. Tải dữ liệu tùy theo tab
            if (targetTabId === 'event-review' && typeof fetchPendingEvents === 'function') {
                fetchPendingEvents();
            }
            else if (targetTabId === 'user-review' && typeof fetchPendingUsers === 'function') {
                fetchPendingUsers();
            }
            else if (targetTabId === 'proposal-review' && typeof fetchPendingProposals === 'function') {
                fetchPendingProposals();
            }
        });
    });
}


async function fetchEventData() {
    try {
        const response = await fetch('../api/event.php');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const eventData = await response.json();

        if (Array.isArray(eventData)) {
            return eventData;
        } else {
            console.error("Dữ liệu sự kiện từ API không phải là mảng:", eventData);
            return [];
        }

    } catch (error) {
        console.error("🚫 Lỗi khi lấy dữ liệu sự kiện từ CSDL:", error);
        return [];
    }
}

export async function renderEventTimeline() {
    const eventContainer = document.querySelector('#event-timeline-container');
    const eventData = await fetchEventData();

    const timelineHtml = createEventTimeline(eventData);

    if (eventContainer) {
        eventContainer.innerHTML = timelineHtml;
        setupEventRegisterModal();
    } else {
        console.error("🚫 Không tìm thấy phần tử #event-timeline-container để chèn sự kiện.");
    }

}
// window.renderEvents = renderEventTimeline;

async function fetchPendingEvents() {
    const listContainer = document.getElementById('pending-events-list');
    listContainer.innerHTML = '<p>Đang tải danh sách...</p>';

    try {
        const response = await fetch('../api/get_pending_events.php');

        if (!response.ok) {
            throw new Error(`Lỗi HTTP: ${response.status}`);
        }

        const data = await response.json();

        listContainer.innerHTML = ''; // Xóa trạng thái tải

        if (data.length === 0) {
            listContainer.innerHTML = '<p>🎉 **Không có sự kiện nào đang chờ duyệt.**</p>';
            return;
        }

        data.forEach(event => {
            const item = document.createElement('div');
            item.className = 'pending-event-item card';
            item.innerHTML = `
                    <div class="event-details">
                        <h4>${event.title} (${event.date} DL)</h4>
                        <p><strong>Ngày Âm:</strong> ${event.lunarDate}</p>
                        <p><strong>Địa điểm:</strong> ${event.location}</p>
                        <p><strong>Mô tả:</strong> ${event.note}</p>
                    </div>
                    <div class="action-buttons">
                        <button class="approve-btn submit-button" data-id="${event.id}">✅ Duyệt</button>
                        <button class="reject-btn cancel-button" data-id="${event.id}">❌ Từ chối</button>
                    </div>
                `;
            listContainer.appendChild(item);
        });

        setupAdminReviewListeners();
    } catch (error) {
        console.error('🚫 Lỗi khi tải sự kiện chờ duyệt:', error);
        listContainer.innerHTML = `<p style="color: red;">Lỗi tải dữ liệu: ${error.message}</p>`;
    }
}

function setupAdminReviewListeners() {
    document.querySelectorAll('#pending-events-list .approve-btn, #pending-events-list .reject-btn').forEach(button => {
        button.onclick = null;

        button.addEventListener('click', async (e) => {
            const eventId = e.target.dataset.id;
            const newStatus = e.target.classList.contains('approve-btn') ? 'Đã Duyệt' : 'Từ Chối';

            // vô hiệu hóa các nút 
            e.target.disabled = true;

            try {
                const response = await fetch('../api/update_event_status.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: eventId, status: newStatus }),
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('🚫 Phản hồi HTTP không thành công:', response.status, response.statusText);
                    console.error('🚫 Phản hồi Server Thô:', errorText);
                    throw new Error(`Server trả về lỗi HTTP ${response.status}: ${errorText.substring(0, 100)}`);
                }

                const responseText = await response.text();

                if (!responseText) {
                    throw new Error('Server trả về phản hồi trống. Kiểm tra file log PHP.');
                }

                let result;
                try {
                    result = JSON.parse(responseText);
                } catch (jsonError) {
                    console.error('🚫 Lỗi Parse JSON:', jsonError);
                    console.error('🚫 Phản hồi Server Gây Lỗi Thô:', responseText);
                    alert('❌ Lỗi định dạng dữ liệu từ máy chủ. Vui lòng kiểm tra Console (F12) để xem phản hồi thô.');
                    return;
                }

                if (result.success) {
                    // alert(`✅ ${result.message}`);
                    await fetchPendingEvents();
                } else {
                    alert(`❌ Lỗi cập nhật: ${result.message}`);
                    e.target.disabled = false;
                    updateAllAdminCounts();
                }
            } catch (error) {
                console.error('🚫 Lỗi xử lý duyệt sự kiện:', error);
                alert(`Không thể kết nối đến máy chủ để cập nhật trạng thái. Chi tiết: ${error.message || 'Lỗi mạng không xác định'}`);
                e.target.disabled = false;
            }
        });
    });
}

// XỬ LÝ HOẠT ĐỘNG DUYỆT SỰ KIỆN/THÀNH VIÊN
async function fetchPendingUsers() {
    const listContainer = document.getElementById('pending-users-list');
    if (!listContainer) return console.error('Không tìm thấy #pending-users-list');

    listContainer.innerHTML = '<p>Đang tải danh sách người dùng...</p>';

    try {
        const response = await fetch('../api/get_pending_users.php');

        if (!response.ok) {
            throw new Error(`Lỗi HTTP: ${response.status}`);
        }

        const data = await response.json();

        listContainer.innerHTML = '';

        if (data.length === 0) {
            listContainer.innerHTML = '<p>🎉 **Không có tài khoản nào đang chờ duyệt.**</p>';
            return;
        }



        data.forEach(user => {
            const item = document.createElement('div');
            item.className = 'pending-user-item card';

            item.innerHTML = `
                <div class="user-details">
                    <h4>
                        👤 ${user.TenNguoiDung} (ID: ${user.IDNguoiDung})
                    </h4>
                    <p><strong>Email:</strong> ${user.Email}</p>
                    <p><strong>Vai trò đề xuất:</strong> ${user.VaiTro}</p>
                    <p><strong>Ngày đăng ký:</strong> ${user.NgayTao}</p>
                </div>
                <div class="action-buttons">
                    <button class="approve-user-btn submit-button" data-id="${user.IDNguoiDung}">✅ Duyệt</button>
                    <button class="reject-user-btn cancel-button" data-id="${user.IDNguoiDung}">❌ Từ chối</button>
                </div>
            `;
            listContainer.appendChild(item);
        });

        setupUserReviewListeners();

    } catch (error) {
        console.error('🚫 Lỗi khi tải thành viên chờ duyệt:', error);
        listContainer.innerHTML = `<p style="color: red;">Lỗi tải dữ liệu: ${error.message}</p>`;
    }
}

function setupUserReviewListeners() {
    document.querySelectorAll('#pending-users-list .approve-user-btn, #pending-users-list .reject-user-btn').forEach(button => {

        button.onclick = null;

        button.addEventListener('click', async (e) => {
            const userId = e.target.dataset.id;
            const newStatus = e.target.classList.contains('approve-user-btn') ? 'Đã Duyệt' : 'Từ Chối';

            e.target.disabled = true;

            try {
                const response = await fetch('../api/update_user_status.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: userId, status: newStatus }),
                });

                const result = await response.json();

                if (result.success) {
                    // alert(`✅ ${result.message}`);
                    await fetchPendingUsers();
                } else {
                    alert(`❌ Lỗi cập nhật: ${result.message}`);
                    e.target.disabled = false;
                }
            } catch (error) {
                console.error('🚫 Lỗi xử lý duyệt thành viên:', error);
                e.target.disabled = false;
            }
        });
    });
}

// Đề xuất
// Tải và Render danh sách đề xuất
async function fetchPendingProposals() {
    const listContainer = document.getElementById('pending-proposals-list');
    if (!listContainer) return console.error('Không tìm thấy #pending-proposals-list');

    listContainer.innerHTML = '<p>Đang tải danh sách đề xuất...</p>';

    try {
        const response = await fetch('../api/get_pending_proposals.php');

        if (!response.ok) {
            throw new Error(`Lỗi HTTP: ${response.status}`);
        }

        const data = await response.json();

        listContainer.innerHTML = '';

        if (data.length === 0) {
            listContainer.innerHTML = '<p>🎉 **Không có đề xuất nào đang chờ duyệt.**</p>';
            return;
        }

        data.forEach(proposal => {
            const item = document.createElement('div');
            item.className = 'pending-proposal-item card';
            item.innerHTML = `
                <div class="proposal-details">
                    <h4>📝 Đề xuất từ: ${proposal.HoTenNguoiDeXuat} (ID: ${proposal.IDDeXuat})</h4>
                    ${proposal.IDNguoiDung ? `<p><strong>ID Người dùng:</strong> ${proposal.IDNguoiDung}</p>` : ''}
                    <p><strong>Ngày gửi:</strong> ${proposal.NgayDeXuat}</p>
                    <div class="proposal-issue-text">
                        <p><strong>Nội dung:</strong> ${proposal.NoiDungDeXuat}</p>
                    </div>
                </div>
                <div class="action-buttons">
                    <button class="approve-proposal-btn submit-button" data-id="${proposal.IDDeXuat}">✅ Duyệt</button>
                    <button class="reject-proposal-btn cancel-button" data-id="${proposal.IDDeXuat}">❌ Từ chối</button>
                </div>
            `;
            listContainer.appendChild(item);
        });

        setupProposalReviewDelegation();

    } catch (error) {
        console.error('🚫 Lỗi khi tải đề xuất chờ duyệt:', error);
        listContainer.innerHTML = `<p style="color: red;">Lỗi tải dữ liệu: ${error.message}</p>`;
    }
}

// Gắn Listener cho nút Duyệt/Từ chối Đề xuất
function setupProposalReviewDelegation() {
    const listContainer = document.getElementById('pending-proposals-list');
    if (!listContainer) return;

    listContainer.addEventListener('click', async (e) => {
        let button = e.target;

        if (!button.classList.contains('approve-proposal-btn') && !button.classList.contains('reject-proposal-btn')) {
            return;
        }

        const proposalId = button.dataset.id;
        const action = button.classList.contains('approve-proposal-btn') ? 'Duyệt' : 'Từ chối';
        const newStatus = (action === 'Duyệt') ? 'Đã Duyệt' : 'Từ Chối';

        button.disabled = true;

        try {
            const response = await fetch('../api/update_proposal_status.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: proposalId, status: newStatus }),
            });

            const result = await response.json();

            if (result.success) {
                // alert(`✅ ${result.message}`);
                await fetchPendingProposals();
            } else {
                alert(`❌ Lỗi cập nhật: ${result.message}`);
                button.disabled = false;
            }
        } catch (error) {
            console.error('🚫 Lỗi xử lý duyệt đề xuất:', error);
            button.disabled = false;
        }
    });
}

// Hàm chính xử lý click vào nút Hoạt Động
export function setupAdminActivitiesModal() {
    const modal = document.getElementById('admin-activities-modal');
    const activityButton = document.getElementById('admin-activities-button');
    const closeButton = modal?.querySelector('.admin-activities-close-button');

    // Khởi tạo các hàm phụ thuộc
    if (typeof setupAdminTabs !== 'function') {
        console.error('🚫 Hàm setupAdminTabs chưa được định nghĩa.');
        return;
    }

    if (modal && activityButton && closeButton) {

        // 1. Logic MỞ Modal
        activityButton.addEventListener('click', () => {
            modal.classList.add('is-visible');

            // 2. Kích hoạt Tabs và tải dữ liệu ngay khi Modal mở
            setupAdminTabs();

            if (typeof fetchPendingEvents === 'function') {
                fetchPendingEvents();
            } else {
                console.warn('🚫 Hàm fetchPendingEvents chưa sẵn sàng.');
            }
        });

        // 3. Logic ĐÓNG Modal (khi click nút X)
        closeButton.addEventListener('click', () => {
            modal.classList.remove('is-visible');
        });

        // 4. Logic ĐÓNG Modal (khi click ra ngoài)
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.classList.remove('is-visible');
            }
        });
    }
}

// =======================
// Hàm cập nhật giao diện người dùng
// =======================
function updateUserUI(user) {
    const userMenu = document.querySelector('.user-menu');
    const userName = document.getElementById('user-name');
    const userEmail = document.getElementById('user-email');
    const userRole = document.getElementById('user-role');

    // Các nút cần ẩn/hiện
    const loginButton = document.querySelector('.login-button');
    const registerButton = document.querySelector('.register-button');
    const proposalButton = document.querySelector('#proposal-button');
    const adminButtons = document.querySelectorAll('.admin-button'); // Thêm/Sửa/Xóa
    const eventRegisterButton = document.querySelector('.register-event-button');
    const changePasswordButton = document.getElementById('change-password-btn');


    // 1. Cập nhật trạng thái Đăng nhập/Đăng ký 
    loginButton?.classList.add('hidden');
    registerButton?.classList.add('hidden');
    userMenu.classList.remove('hidden');

    // 2. PHÂN QUYỀN: Mặc định ẩn tất cả, sau đó hiện theo vai trò
    adminButtons.forEach(btn => btn.classList.add('hidden'));
    proposalButton?.classList.add('hidden');
    eventRegisterButton?.classList.add('hidden');
    changePasswordButton?.classList.add('hidden');

    userMenu.classList.remove('hidden');
    userName.textContent = user.username;
    userEmail.textContent = user.email;
    userRole.textContent = 'Vai trò: ' + user.role;

    if (user.role === 'Admin') {
        adminButtons.forEach(btn => btn.classList.remove('hidden'));
        eventRegisterButton?.classList.remove('hidden');
        proposalButton?.classList.add('hidden');
        changePasswordButton?.classList.remove('hidden');

    } else if (user.role === 'Thành viên' || user.role === 'user') {
        proposalButton?.classList.remove('hidden');
        eventRegisterButton?.classList.remove('hidden');
        changePasswordButton?.classList.remove('hidden');

    } else if (user.role === 'Khách' || user.role === 'guest') {
        changePasswordButton?.classList.remove('hidden');
    } else {

    }
}

// =======================
// Tự động load user khi F5
// =======================
document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const userMenu = document.querySelector('.user-menu');
    const userDropdown = document.getElementById('user-dropdown');
    const logoutBtn = document.getElementById('logout-button');

    const loginButton = document.querySelector('.login-button');
    const registerButton = document.querySelector('.register-button');
    const changePasswordButton = document.getElementById('change-password-btn');

    document.querySelectorAll('.admin-button').forEach(btn => btn.classList.add('hidden'));
    document.querySelector('#proposal-button')?.classList.add('hidden'); // Nút Đề xuất
    document.querySelector('.register-event-button')?.classList.add('hidden'); // Nút ĐK Sự kiện
    document.querySelector('.notification-register-button')?.classList.add('hidden'); // Nút ĐK Thông báo

    changePasswordButton?.classList.add('hidden');

    if (user) {
        updateUserUI(user);

    } else {
        userMenu?.classList.add('hidden');
        loginButton?.classList.remove('hidden');
        registerButton?.classList.remove('hidden');
    }

    setupRegisterModal();
    setupChangePasswordModal();
    setupAdminActivitiesModal();

    userMenu?.addEventListener('click', () => {
        userDropdown.classList.toggle('hidden');
    });

    logoutBtn?.addEventListener('click', () => {
        localStorage.removeItem('user');
        userMenu.classList.add('hidden');
        loginButton?.classList.remove('hidden');
        registerButton?.classList.remove('hidden');
        changePasswordButton?.classList.add('hidden');
        document.querySelectorAll('.admin-button').forEach(btn => btn.classList.add('hidden'));
        document.querySelector('#proposal-button')?.classList.add('hidden');
        document.querySelector('.register-event-button')?.classList.add('hidden');
        document.querySelector('.notification-register-button')?.classList.add('hidden');

        // alert('👋 Đăng xuất thành công!');
    });

    const dropdownWrappers = document.querySelectorAll('.dropdown-wrapper');

    dropdownWrappers.forEach(wrapper => {
        const button = wrapper.querySelector('.nav-button');
        const dropdownMenu = wrapper.querySelector('.dropdown-menu');

        if (button && dropdownMenu) {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                document.querySelectorAll('.dropdown-menu').forEach(menu => {
                    if (menu !== dropdownMenu) {
                        menu.classList.add('hidden');
                    }
                });

                dropdownMenu.classList.toggle('hidden');
            });
        }
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.classList.add('hidden');
        });
    });
});