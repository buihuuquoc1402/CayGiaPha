const newsData = [
    // Tin tức chung hoặc sự kiện/tin tức nổi bật
    { id: '1', title: 'Danh sách Công Đức xây dựng Nhà Thờ', date: '07/07/2025', image: '../images/tintuc-1.png', shortDesc: 'Danh sách công đức của các thành viên đóng góp xây dựng Nhà Thờ Tổ họ Nguyễn Việt Nam.', category: 'congduc' },
    { id: '2', title: 'Lời Ngỏ: Con người có tổ có tông', date: '17/06/2025', image: '../images/tintuc-2.png', shortDesc: 'Trích dẫn Lời Ngỏ ý nghĩa về cội nguồn và gia đình.', category: 'phaky' },
    { id: '3', title: 'Phả ký dòng họ Nguyễn', date: '17/06/2025', image: '../images/tintuc-3.png', shortDesc: 'Giới thiệu sơ lược về lịch sử và quy mô Phả Ký dòng họ Nguyễn.', category: 'phaky' },
    { id: '4', title: 'Nhà thờ họ Nguyễn đã được trùng tu', date: '28/03/2025', image: '../images/tintuc-4.png', shortDesc: 'Thông tin chi tiết về quá trình trùng tu và khánh thành Nhà Thờ Tổ.', category: 'sukien' },
    // Văn khấn và lễ nghi (có thể xếp vào chuyên đề hoặc tin tức chung)
    { id: '5', title: 'Văn Khấn Ngày Giỗ Ông Bà - Cha Mẹ', date: '05/09/2024', image: '../images/tintuc-5.png', shortDesc: 'Các bài văn khấn truyền thống cho các ngày giỗ.', category: 'chuyende' },
    { id: '6', title: 'Văn Khấn cúng gia tiên, thần linh ngày thường', date: '05/09/2024', image: '../images/tintuc-6.png', shortDesc: 'Hướng dẫn bài văn khấn đơn giản, hàng tháng.', category: 'chuyende' },

    // Thêm các mục khác trong hình ảnh bạn gửi (chưa có trong data cũ)
    { id: '7', title: 'Lễ Vinh Danh - Phát Thưởng Học Sinh Giỏi', date: '05/09/2024', image: '../images/tintuc-7.png', shortDesc: 'Vinh danh học sinh giỏi năm học 2023-2024.', category: 'sukien' },
    { id: '8', title: 'Họ Nguyễn Phúc Thân Trà Và Nam Từ Chức Kỷ Niệm', date: '05/09/2024', image: '../images/tintuc-8.png', shortDesc: 'Thông tin về lễ kỷ niệm 20 năm.', category: 'sukien' },
    { id: '9', title: 'Văn Khấn chuẩn đón ông bà tổ tiên về nhà ăn Tết', date: '30/12/2024', image: '../images/tintuc-9.png', shortDesc: 'Văn khấn truyền thống cho ngày Tết.', category: 'chuyende' },

    // Giả định: Thư viện là nơi chứa ảnh sự kiện cũ (nhưng chúng ta sẽ dùng category 'sukien' cho các mục trên)
    // Cần thêm giả định cho Thư Viện
    // { id: '10', title: 'Album ảnh Nhà Thờ Tổ', date: '01/01/2025', image: 'gallery_nhatra.jpg', shortDesc: 'Tuyển tập các hình ảnh đẹp về Nhà Thờ Tổ và Lăng Mộ.', category: 'thuvien' },
];

// Hàm mới: Tạo HTML cho lưới tin tức (Có thể dùng cho trang chủ và các trang danh mục)
function createNewsGrid(data) {
    if (!data || data.length === 0) {
        return `<p style="text-align: center; padding: 30px;">Hiện tại chưa có bài viết nào trong mục này.</p>`;
    }
    return `
        <div class="news-grid">
            ${data.map(item => `
                <div class="news-card" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.title}" class="news-image">
                    <div class="news-info">
                        <h3>${item.title}</h3>
                        <p class="news-date">${item.date}</p>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// --- HÀM RENDER (Gọi các hàm xử lý sự kiện) ---
function renderContent(pageKey, itemId = null) {
    // ... logic của hàm này ...

    // GẮN SỰ KIỆN CHO CÁC CARD TIN TỨC
    if (isNewsPage) {
        setupNewsCardEvents(); // Dòng này giờ sẽ hoạt động
    }
    // ...
}

// --- HÀM XỬ LÝ SỰ KIỆN (Cần được khai báo sớm) ---
function setupNewsCardEvents() {
    // 5. Xử lý sự kiện click vào Card Tin Tức
    const newsCards = document.querySelectorAll('.news-card');

    newsCards.forEach(card => {
        card.addEventListener('click', (event) => {
            const newsId = card.getAttribute('data-id');
            renderContent('newsdetail', newsId);
        });
    });
}

// THƯ VIỆN
const galleryData = [
    { id: 'g1', title: 'Tổ chức lễ phát thưởng con cháu (1/5/2025)', image: '../images/thuvien-1.png', date: '01/05/2025' },
    { id: 'g2', title: 'Nhà thờ tộc', image: '../images/thuvien-2.png', date: '01/01/2025' },
    { id: 'g3', title: 'Tết Giáp Thìn 2024', image: '../images/thuvien-3.png', date: '10/02/2024' },
    { id: 'g4', title: 'Gia đình ông Nguyễn Hiền', image: '../images/thuvien-4.png', date: '20/12/2024' },
    { id: 'g5', title: 'Đám cưới cháu Nguyễn Minh (29/2/2025)', image: '../images/thuvien-5.png', date: '29/02/2025' },
    { id: 'g6', title: 'Du lịch cùng nhau', image: '../images/thuvien-6.png', date: '05/06/2024' },
];

function createGalleryGrid(data) {
    if (!data || data.length === 0) {
        return `<p style="text-align: center; padding: 30px;">Hiện tại chưa có album nào trong Thư Viện.</p>`;
    }
    return `
        <div class="gallery-grid">
            ${data.map(item => `
                <div class="gallery-card" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.title}" class="gallery-image">
                    <div class="gallery-info">
                        <h3>${item.title}</h3>
                        <div class="album-tag">
                            <span class="date-tag">${item.date}</span>
                            <span class="tag-album">
                                <i class="fa fa-camera"></i> Album
                            </span>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// 6. Xử lý sự kiện click vào Card Album (MỚI)
function setupGalleryCardEvents() {
    const galleryCards = document.querySelectorAll('.gallery-card');

    galleryCards.forEach(card => {
        card.addEventListener('click', () => {
            const albumId = card.getAttribute('data-id');
            // Chuyển sang trang chi tiết album theo mô hình SPA
            renderContent('gallerydetail', albumId);
        });
    });
}

// SỰ KIỆN
const eventData = [
    {
        id: 'e1',
        title: 'Đám giỗ Cụ Nguyễn Khánh An',
        date: '24/04/2026',
        lunarDate: 'Nhằm 08/03/2026 âm lịch (Còn 190 ngày)',
        timeDetails: [
            '07:00 Đọc Kinh',
            '08:00 Thăm mộ Cụ',
            '09:00 Đọc Kinh'
        ],
        location: 'Địa điểm: 562 Điện Biên Phủ, Đà Nẵng',
        note: 'Ghi chú: Cụ Trần Khánh An do nhà Ông Trần Đại Nghĩa thờ phụng.'
    },
    {
        id: 'e2',
        title: 'Họp mặt đại gia đình',
        date: '30/10/2025',
        lunarDate: 'Nhằm 10/10/2025 âm lịch (Còn 14 ngày)',
        timeDetails: [
            'Họp tại nhà của ông Nguyễn Văn Cương.',
        ],
        location: 'Địa điểm: 535 Nguyễn Tất Thành, TP. Đà Nẵng',
        note: 'Ghi chú: Mọi thông tin chi tiết liên hệ ông Nguyễn Khắc Vương.'
    },
    {
        id: 'e3',
        title: 'Lễ Vinh Danh - Phát Thưởng Học Sinh Giỏi',
        date: '05/09/2026',
        lunarDate: 'Nhằm 15/07/2026 âm lịch',
        timeDetails: [
            '10:00 - 12:00 Tổ chức tại Nhà Thờ Tộc',
        ],
        location: 'Địa điểm: Nhà Thờ Nguyễn Tộc',
        note: 'Ghi chú: Đăng ký nhận thưởng qua ban tổ chức trước 31/08.'
    }
];

function createEventTimeline(data) {
    if (!data || data.length === 0) {
        return `<p style="text-align: center; padding: 30px;">Hiện tại chưa có sự kiện nào được lên lịch.</p>`;
    }

    // Nút đăng ký nhận thông báo nằm ở đầu trang
    const header = `
        <div class="event-header">
            <button class="register-event-button">Đăng ký thông báo sự kiện</button>
        </div>
    `;

    const timelineHtml = data.map((item, index) => {
        // Class cho phần nội dung (dựa trên index để căn trái/phải đối xứng)
        const contentClass = index % 2 === 0 ? 'content-right' : 'content-left';

        // Chi tiết thời gian (các gạch đầu dòng)
        const timeDetailsHtml = item.timeDetails.map(detail => `<li>- ${detail}</li>`).join('');

        return `
            <div class="timeline-item">
                <div class="date-box ${index % 2 !== 0 ? 'date-box-left' : ''}">
                    <span class="date-gregorian">${item.date}</span>
                    <span class="date-lunar">${item.lunarDate}</span>
                </div>
                
                <div class="timeline-dot"></div>

                <div class="content-box ${contentClass}">
                    <h3>${item.title}</h3>
                    <ul>
                        ${timeDetailsHtml}
                    </ul>
                    <p class="event-location">${item.location}</p>
                    <p class="event-note">${item.note}</p>
                </div>
            </div>
        `;
    }).join('');

    return `${header}<div class="timeline-container">${timelineHtml}</div>`;
}

// 1. Định nghĩa các nội dung (Content) cho từng trang (Dữ liệu cố định)
const pages = {
    trangchu: `
        <div class="content-section">
            
            <div class="intro-section">
                
                <div class="house-image-container">
                    <img src="../images/nha_tho.png" alt="Nhà Thờ Tổ Họ Nguyễn" class="house-image">
                </div>
                
                <div class="intro-text">
                    <h2>Lời Nói Đầu</h2>
                    <p>Trong thời đại công nghệ thông tin phát triển mạnh mẽ, Internet đã trở thành công cụ giới thiệu và dễ dàng tiếp cận. Nhiều dòng họ đã lựa chọn lưu giữ gia phả trực tuyến như một cách bảo tồn và lan tỏa giá trị truyền thống. Theo xu hướng đó, website www.honguyengiaphaviet.vn ra đời, là nơi lưu trữ gia phả trực tuyến dành riêng cho dòng họ Nguyễn. Đây là cầu nối giúp các thành viên dòng họ, dù ở bất kỳ nơi đâu, có thể tìm hiểu về lịch sử tổ tiên và quy trì mối quan hệ huyết thống.</p>
                    <p>Trang web này được xây dựng với tấm lòng biết ơn và kính trọng tổ tiên, khởi nguồn từ tâm huyết của anh Nguyễn Minh Nhàn - một hậu duệ đời thứ 14 của dòng họ Nguyễn. Tấm lòng cao đẹp này đã nhận được sự ủng hộ nhiệt tình từ các thành viên trong dòng họ, với kỳ vọng con cháu họ Nguyễn sẽ không ngừng phát triển và góp phần xây dựng quê hương đất nước ngày càng thịnh vượng.</p>
                </div>
            </div>

            <div class="summary-blocks">
                <div class="summary-block news">
                    <h2 class="block-title">Tin Tức</h2>
                    <p>Cập nhật những tin tức mới nhất về các hoạt động, sự kiện và thành tựu của con cháu trong dòng họ.</p>
                    <a href="#tintuc">Xem chi tiết &raquo;</a>
                </div>
                
                <div class="summary-block phaky">
                    <h2 class="block-title">Phả Ký</h2>
                    <p>Ghi chép lịch sử, thế phả chi tiết từ Khởi Tổ đến các thế hệ hiện tại. Khám phá nguồn cội dòng họ.</p>
                    <a href="#phaky">Xem chi tiết &raquo;</a>
                </div>
                
                <div class="summary-block congduc">
                    <h2 class="block-title">Công Đức</h2>
                    <p>Ghi nhận và vinh danh những cá nhân, tập thể có đóng góp vật chất và tinh thần cho việc xây dựng và duy trì dòng họ.</p>
                    <a href="#congduc">Xem chi tiết &raquo;</a>
                </div>
            </div>
            <h2>TIN TỨC</h2>
            ${createNewsGrid(newsData)}
            <h2>PHẢ KÝ</h2>
            ${createNewsGrid(newsData.filter(item => item.category === 'phaky'))}
            <h2>CÔNG ĐỨC</h2>
            ${createNewsGrid(newsData.filter(item => item.category === 'congduc'))}

        </div>
    `,
    phaky: `
        <div class="content-section">
            <hội Du2>Nng PHẢ KÝ</hội>
            ${createNewsGrid(newsData.filter(item => item.category === 'phaky'))}
        </div>
    `,
    phido: `
        <div class="content-section">
            <h2>Nội Dung PHẢ ĐỒ</h2>
            <p>Phả đồ là sơ đồ cây thể hiện mối quan hệ giữa các thành viên trong dòng họ, giúp người xem dễ dàng hình dung về các nhánh, thế hệ và mối liên kết. (Nội dung Phả Đồ)</p>
        </div>
    `,
    congduc: `
        <div class="content-section">
            <h2>Nội Dung CÔNG ĐỨC</h2>
            ${createNewsGrid(newsData.filter(item => item.category === 'congduc'))}
        </div>
    `,
    thuvien: `
        <div class="content-section">
            <h2 class="section-title">Thư Viện Hình Ảnh</h2>
            <p style="text-align: center;">Tuyển tập các album ảnh và tài liệu quý giá của dòng họ.</p>
            ${createGalleryGrid(galleryData)}
        </div>
    `,
    sukien: `
        <div class="content-section">
            <h2 class="section-title">Các Sự Kiện Quan Trọng Của Dòng Họ</h2>
            ${createEventTimeline(eventData)}
        </div>
    `,
    tintuc: `
        <div class="content-section">
            <h2>Tất Cả Tin Tức</h2>
            <p>Các tin tức mới nhất về dòng họ và cộng đồng.</p>
            ${createNewsGrid(newsData)} 
        </div>
    `,
    // Thêm nội dung Công Đức nếu bạn đã cập nhật HTML cho nút này
    // congduc: `... nội dung Công Đức ...` 
};

// 2. Hàm xử lý hiển thị nội dung (Core SPA Logic)
// Lưu ý: Đảm bảo function setupNewsCardEvents() được định nghĩa trước hàm này.

function renderContent(pageKey, itemId = null) {
    const contentContainer = document.getElementById('spa-content');
    let content;
    let isGalleryPage = false; // Thêm biến cờ cho Gallery
    let isNewsPage = false;

    // 1. XỬ LÝ NỘI DUNG VÀ LỊCH SỬ (HISTORY)
    if (pageKey === 'newsdetail' && itemId) {
        content = pages.newsdetail(itemId);
        // Lưu trạng thái có ID tin tức vào lịch sử
        window.history.pushState({ page: pageKey, id: itemId }, '', `#${pageKey}/${itemId}`);
    }
    // Thêm xử lý cho gallerydetail
    else if (pageKey === 'gallerydetail' && itemId) {
        content = pages.gallerydetail(itemId);
        window.history.pushState({ page: pageKey, id: itemId }, '', `#${pageKey}/${itemId}`);
    } else {
        content = pages[pageKey] || pages['trangchu'];
        // Lưu trạng thái trang thường vào lịch sử
        window.history.pushState({ page: pageKey }, '', `#${pageKey}`);

        // Đặt cờ nếu là các trang có lưới tin tức (cần gắn lại sự kiện click)
        if (['trangchu', 'phaky', 'chuyende', 'congduc', 'thuvien', 'sukien', 'tintuc'].includes(pageKey)) {
            isNewsPage = true;
        }
        if (pageKey === 'thuvien') {
            isGalleryPage = true;
        }
    }

    // 2. RENDER NỘI DUNG VÀ GẮN SỰ KIỆN
    contentContainer.innerHTML = content;

    if (isNewsPage) {
        setupNewsCardEvents(); // Cần được gọi lại sau khi nội dung được render
    }
    if (isGalleryPage) {
        setupGalleryCardEvents(); // Gắn sự kiện cho các card album
    }

    // GẮN SỰ KIỆN CHO NÚT ĐĂNG KÝ SỰ KIỆN
    if (pageKey === 'sukien') {
        // ... (Giả định setupEventTimeline đã gọi) ...
        setupEventRegisterButton();
    }

    // 3. CẬP NHẬT NÚT ACTIVE
    // const activeKey = (pageKey === 'newsdetail' ? 'tintuc' : pageKey) || 'trangchu';
    // const navButtons = document.querySelectorAll('.nav-button');

    // navButtons.forEach(btn => btn.classList.remove('active'));
    // const activeButton = document.querySelector(`.nav-button[data-page="${activeKey}"]`);
    // if (activeButton) {
    //     activeButton.classList.add('active');
    // }
    // 3. CẬP NHẬT NÚT ACTIVE (Chỉ chạy MỘT LẦN)
    let activeKey;

    // Nếu là trang chi tiết (News hoặc Gallery), xác định nút cha
    if (pageKey === 'newsdetail') {
        activeKey = 'tintuc';
    } else if (pageKey === 'gallerydetail') {
        activeKey = 'thuvien'; // Chi tiết album active nút Thư Viện
    } else {
        // Nếu là trang thường, active nút tương ứng hoặc mặc định là trang chủ
        activeKey = pageKey || 'trangchu';
    }

    const navButtons = document.querySelectorAll('.nav-button');
    navButtons.forEach(btn => btn.classList.remove('active'));

    const activeButton = document.querySelector(`.nav-button[data-page="${activeKey}"]`);

    if (activeButton) {
        activeButton.classList.add('active');
    }

}

// 3. Xử lý sự kiện điều hướng trang
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-button');
    navButtons.forEach(button => {
        button.addEventListener('click', (event) => {
            const pageKey = event.target.getAttribute('data-page');

            // 1. Xóa class 'active' khỏi tất cả các nút
            navButtons.forEach(btn => btn.classList.remove('active'));

            // 2. Thêm class 'active' cho nút vừa click
            event.target.classList.add('active');

            renderContent(pageKey);
        });

        // Sửa: Xử lý nút Back/Forward của trình duyệt (Popstate)
        window.addEventListener('popstate', (event) => {
            const state = event.state;

            // Luôn phân tích URL hash hiện tại (sau khi popstate đã thay đổi nó)
            const currentHash = window.location.hash.substring(1) || 'trangchu';

            let pageKey, itemId = null;

            if (currentHash.startsWith('newsdetail/')) {
                // URL có dạng #newsdetail/ID
                const parts = currentHash.split('/');
                pageKey = parts[0]; // 'newsdetail'
                itemId = parts[1];  // ID
            } else {
                // URL có dạng #phaky, #trangchu, #tintuc, v.v.
                pageKey = currentHash;
            }

            // Gọi renderContent với các tham số đã phân tích
            renderContent(pageKey, itemId);
        });
    });

    // Xử lý nút Back/Forward của trình duyệt (Popstate)
    window.addEventListener('popstate', (event) => {
        const hash = window.location.hash.substring(1);
        renderContent(hash || 'trangchu');
    });
}

// 4. Xử lý Logic Modal Đăng nhập
function setupModal() {
    const loginButton = document.querySelector('.login-button');
    const modal = document.getElementById('login-modal');
    const closeButton = document.querySelector('.close-button');
    const loginForm = document.querySelector('.login-form');

    // --- Lấy các phần tử Đề xuất MỚI ---
    const proposalButton = document.querySelector('.admin-button:nth-child(4)'); // Nút Đề xuất (nút thứ 4 trong top-admin-controls)
    const proposalModal = document.getElementById('proposal-modal');
    const proposalCloseButton = document.querySelector('.proposal-close-button');
    const proposalForm = document.querySelector('.proposal-form');

    // --- Lấy phần tử Đăng Ký Sự Kiện (MỚI) ---
    const eventRegisterButton = document.querySelector('.register-event-button'); // Nút trên trang Sự Kiện
    const eventRegisterModal = document.getElementById('event-register-modal');
    const eventRegisterCloseButtons = document.querySelectorAll('.event-register-close-button');
    const eventRegisterForm = document.querySelector('.event-register-form');
    if (eventRegisterModal) {
        eventRegisterCloseButtons.forEach(button => {
            button.addEventListener('click', () => {
                eventRegisterModal.classList.remove('is-visible');
            });
        });

        eventRegisterModal.addEventListener('click', (event) => {
            if (event.target === eventRegisterModal) {
                eventRegisterModal.classList.remove('is-visible');
            }
        });

        eventRegisterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            alert('Yêu cầu thêm sự kiện đã được gửi. Quản trị viên sẽ xem xét và phản hồi sớm nhất!');
            eventRegisterModal.classList.remove('is-visible');
            eventRegisterForm.reset();
        });
    }


    // Mở Modal khi click nút Đăng nhập
    loginButton.addEventListener('click', () => {
        modal.classList.add('is-visible');
    });

    // Đóng Modal khi click nút X
    closeButton.addEventListener('click', () => {
        modal.classList.remove('is-visible');
    });

    // Đóng Modal khi click ra ngoài (lớp phủ)
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.classList.remove('is-visible');
        }
    });

    // Xử lý sự kiện submit form
    loginForm.addEventListener('submit', (event) => {
        event.preventDefault(); // Ngăn chặn tải lại trang
        alert('Đăng nhập thành công! (Demo)');
        modal.classList.remove('is-visible');
        // Logic gửi dữ liệu thực tế sẽ được thêm tại đây
    });

    // LOGIC ĐỀ XUẤT SỬA ĐỔI (MỚI)
    // ===================================

    // Mở Modal khi click nút Đề xuất
    proposalButton.addEventListener('click', () => {
        proposalModal.classList.add('is-visible');
    });

    // Đóng Modal Đề xuất khi click nút X
    proposalCloseButton.addEventListener('click', () => {
        proposalModal.classList.remove('is-visible');
    });

    // Đóng Modal Đề xuất khi click ra ngoài
    proposalModal.addEventListener('click', (event) => {
        if (event.target === proposalModal) {
            proposalModal.classList.remove('is-visible');
        }
    });

    // Xử lý sự kiện Gửi form Đề xuất
    proposalForm.addEventListener('submit', (event) => {
        event.preventDefault();
        alert('Đề xuất của bạn đã được gửi thành công! (Demo)');
        proposalModal.classList.remove('is-visible');
        // Logic gửi dữ liệu thực tế sẽ được thêm tại đây
    });
}

function setupEventRegisterButton() {
    const eventRegisterButton = document.querySelector('.register-event-button');
    const eventRegisterModal = document.getElementById('event-register-modal');

    if (eventRegisterButton && eventRegisterModal) {
        eventRegisterButton.addEventListener('click', () => {
            eventRegisterModal.classList.add('is-visible');
        });
    }
}

// 5. Khởi tạo ứng dụng
function initializeSPA() {
    setupNavigation(); // Thiết lập điều hướng
    setupModal();      // Thiết lập Modal

    // Tải nội dung ban đầu (dựa trên URL hash hoặc mặc định là trangchu)
    const initialPage = window.location.hash.substring(1) || 'trangchu';
    renderContent(initialPage);

    // THIẾT LẬP NÚT ACTIVE KHI KHỞI TẠO
    const initialButton = document.querySelector(`.nav-button[data-page="${initialPage}"]`);
    if (initialButton) {
        initialButton.classList.add('active');
    }
}

// Chạy hàm khởi tạo khi DOM đã được tải
document.addEventListener('DOMContentLoaded', initializeSPA);