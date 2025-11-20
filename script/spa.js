// Import các module cần thiết (giữ nguyên)
import {
    createNewsGrid,
    createGalleryGrid,
    createEventTimeline,
    newsdetailContent,
    gallerydetailContent,
    setupNewsCardEvents,
    pages
} from './templating.js';
import { renderEventTimeline, setupEventRegisterModal } from './modals.js';

window.fullNodeDataMap = new Map();


const d3 = window.d3;
if (!d3 || typeof d3.tree !== 'function') {
    console.error("D3.js chưa được tải. Vui lòng kiểm tra thẻ <script>.");
}

// Hàm hỗ trợ: Xử lý xuống dòng
/**
 * @param {d3.selection} text - Đối tượng D3 selection của thẻ <text>
 * @param {number} width - Chiều rộng tối đa (tính bằng pixel)
 * @returns {number} Số dòng đã được wrap (số thẻ tspan).
 */
function wrapText(text, width) {
    let maxLines = 1;

    text.each(function () {
        const text = d3.select(this);
        const words = text.text().split(/\s+/).reverse();
        let word;
        let line = [];
        let lineNumber = 0;
        const lineHeight = 0.5; // ems
        const y = text.attr("y");
        const x = text.attr("x");
        const dy = parseFloat(text.attr("dy"));

        // Xóa text gốc và tạo thẻ tspan đầu tiên
        let tspan = text.text(null).append("tspan")
            .attr("x", x) // Giữ X=0 để căn giữa
            .attr("y", y)
            .attr("dy", dy + "em");

        while (word = words.pop()) {
            line.push(word);
            tspan.text(line.join(" "));

            // Kiểm tra độ rộng của dòng hiện tại. 
            if (tspan.node().getComputedTextLength() > width) {
                line.pop();
                tspan.text(line.join(" "));
                line = [word];
                lineNumber++;

                // Tạo dòng mới (tspan)
                tspan = text.append("tspan")
                    .attr("x", x) // Giữ X=0 để căn giữa
                    .attr("y", y)
                    .attr("dy", lineNumber * lineHeight + dy + "em")
                    .text(word);
            }
        }
        maxLines = lineNumber + 1;
    });

    return maxLines;
}

/**
 * Tạo động các mục dropdown Giới hạn hiển thị dựa trên số thế hệ tối đa.
 * @param {number} maxGen - Số thế hệ tối đa trong cây phả đồ.
 */
function createLimitDropdown(maxGen) {
    const limitDropdownContainer = document.getElementById('limit-dropdown');

    // Đảm bảo container tồn tại và xóa nội dung cũ
    if (!limitDropdownContainer) return;
    limitDropdownContainer.innerHTML = '';

    // 1. Thêm tùy chọn "Toàn bộ" (Nếu cần)
    const allButton = document.createElement('button');
    allButton.className = 'dropdown-item-phido';
    allButton.textContent = 'Toàn bộ';
    allButton.dataset.limit = 0;
    limitDropdownContainer.appendChild(allButton);

    // 2. Thêm các tùy chọn Thế hệ (từ 1 đến Max Gen)
    for (let i = 1; i <= maxGen; i++) {
        const button = document.createElement('button');
        button.className = 'dropdown-item-phido';
        button.textContent = `${i} thế hệ`;
        button.dataset.limit = i; // Lưu giá trị giới hạn

        // 3. Đánh dấu nút mặc định (ví dụ: nút Max Gen)
        if (i === maxGen) {
            button.classList.add('is-default-limit'); // Dùng class để style hoặc logic mặc định
        }

        limitDropdownContainer.appendChild(button);
    }
}

export function setupPhadoLimitEvents() {
    const limitDropdown = document.getElementById('limit-dropdown');
    const toggleButton = document.getElementById('toggle-limit');

    if (!limitDropdown || !toggleButton) return;

    limitDropdown.querySelectorAll('.dropdown-item-phido').forEach(item => {
        const oldItem = item;
        const newItem = oldItem.cloneNode(true);
        oldItem.parentNode.replaceChild(newItem, oldItem);

        // Gắn sự kiện cho nút MỚI 
        newItem.addEventListener('click', function () {
            const newLimit = parseInt(this.dataset.limit);

            limitDropdown.classList.add('hidden');

            if (newLimit === 0) {
                toggleButton.textContent = "Toàn bộ Phả Đồ";
            } else {
                toggleButton.textContent = `Giới hạn: ${newLimit} thế hệ`;
            }

            limitDropdown.querySelectorAll('.dropdown-item-phido').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            const currentRootId = getCurrentRootId();
            loadAndDrawPhado(currentRootId, newLimit);

            window.currentGenerationLimit = newLimit;
            localStorage.setItem('phadoLimit', newLimit);
        });
    });
}

// Hàm lấy ID gốc 
function getCurrentRootId() {
    const hashParts = window.location.hash.substring(1).split('/');
    if (hashParts[0] === 'phido' && hashParts.length > 1) {
        return Number(hashParts[1]) || 1;
    }
    return 1;
}

// Xử lý dữ liệu thành cây D3
function stratifyData(data, idField, parentField) {
    if (!Array.isArray(data) || data.length === 0) return null;

    const dataMap = new Map();
    let minGen = Infinity;

    // Khởi tạo node và tìm thế hệ nhỏ nhất (gốc)
    data.forEach(item => {
        item.generation = Number(item.generation) || 0;
        if (item.generation > 0 && item.generation < minGen) minGen = item.generation;
        item.children = [];
        dataMap.set(item[idField], item);
    });

    const allNodes = Array.from(dataMap.values());

    // Nối cha-con (kể cả trường hợp cha là vợ/chồng)
    allNodes.forEach(item => {
        let parentId = item[parentField];
        if (parentId) {
            let parent = dataMap.get(parentId);
            if (!parent) {
                parent = Array.from(dataMap.values()).find(n => n.spid === parentId);
            }
            if (parent) {
                parent.children = parent.children || [];
                parent.children.push(item);
            }
        }
    });

    // Nối vợ chồng cùng tầng (để hiển thị cạnh nhau)
    allNodes.forEach(item => {
        if (item.spid) {
            const spouse = dataMap.get(item.spid);
            if (spouse) {
                item.spouse = spouse;
                spouse.spouse = item;
            }
        }
    });

    // Tìm node gốc (ông Tổ)
    const potentialRoots = allNodes.filter(item =>
        (!item[parentField] || item[parentField] === null) &&
        item.generation === minGen
    );

    let root = potentialRoots.length > 0
        ? potentialRoots.sort((a, b) => a.id - b.id)[0]
        : allNodes.sort((a, b) => a.generation - b.generation || a.id - b.id)[0];

    // Ẩn node vợ nếu là cùng gốc
    potentialRoots.forEach(item => {
        if (item.id !== root.id && item.spid === root.id) {
            item.children = undefined;
        }
    });

    return root;
}

// HÀM XỬ LÝ ẨN HÔN PHỐI
let isSpouseHidden = false; // Mặc định là hiện (false)

export function setupToggleNotes() {
    const toggleNotesButton = document.getElementById('toggle-notes');

    if (!toggleNotesButton) return;

    if (isSpouseHidden) {
        toggleNotesButton.classList.add('checked');
    } else {
        toggleNotesButton.classList.remove('checked');
    }

    toggleNotesButton.addEventListener('click', () => {
        isSpouseHidden = !isSpouseHidden;

        if (isSpouseHidden) {
            toggleNotesButton.classList.add('checked');
        } else {
            toggleNotesButton.classList.remove('checked');
        }

        const currentLimit = currentGenerationLimit();
        const currentRootId = getCurrentRootId(); // Lấy ID gốc hiện tại

        loadAndDrawPhado(currentRootId, currentLimit);
    });
}

function currentGenerationLimit() {
    const toggleButton = document.getElementById('toggle-limit');
    return toggleButton ? parseInt(toggleButton.dataset.currentLimit || 0) : 0;
}

// HIỂN THỊ TT CHI TIẾT
let activeMemberId = null;

/**
 * Hiển thị Context Menu (Bảng thông tin) khi click vào node.
 * @param {object} member - Dữ liệu của thành viên.
 * @param {number} x - Tọa độ X của chuột.
 * @param {number} y - Tọa độ Y của chuột.
 */
export function showNodeContextMenu(member, x, y) {
    const container = document.getElementById("phado-chart-container");
    let menu = document.getElementById('node-context-menu');

    // Nếu menu chưa tồn tại, tạo mới
    if (!menu) {
        menu = document.createElement('div');
        menu.id = 'node-context-menu';
        menu.classList.add('node-context-menu'); // Thêm class để áp dụng CSS
        container.appendChild(menu);
    }

    // Nếu click lại node cũ, ẩn menu
    if (activeMemberId === member.id && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
        activeMemberId = null;
        return;
    }

    // Cập nhật nội dung menu
    menu.innerHTML = `
        <div class="menu-header">
            <span>Bảng thông tin</span>
            <span class="close-menu-button" onclick="closeNodeContextMenu()">×</span>
        </div>
        <div class="menu-item" onclick="handleMenuAction('detail', ${member.id})">
            Xem thông tin chi tiết
        </div>
        <div class="menu-item" onclick="handleMenuAction('children', ${member.id})">
            Xem đời sau
        </div>
        <div class="menu-item" onclick="handleMenuAction('root', ${member.id})">
            Trở về gốc
        </div>
    `;

    // Định vị menu gần node (sử dụng tọa độ click để ước lượng)
    const rect = container.getBoundingClientRect();

    // Điều chỉnh vị trí menu để nó hiển thị gần node
    menu.style.top = `${y - rect.top}px`;
    menu.style.left = `${x - rect.left + 15}px`; // Dịch sang phải một chút

    // Hiển thị menu và cập nhật trạng thái
    menu.classList.remove('hidden');
    activeMemberId = member.id;

    // Gắn sự kiện đóng menu khi click ra ngoài
    document.addEventListener('click', closeNodeContextMenu);
}

export function changePhadoRoot(memberId) {
    if (typeof memberId !== 'number' || memberId < 1) {
        console.error(`ID thành viên không hợp lệ: ${memberId}`);
        return;
    }

    // Lấy giới hạn thế hệ hiện tại
    const limit = currentGenerationLimit();

    // GỌI HÀM VẼ PHẢ ĐỒ CHÍNH với ID mới làm gốc
    if (typeof loadAndDrawPhado === 'function') {
        loadAndDrawPhado(memberId, limit);

        window.history.pushState({ page: 'phido', root: memberId, limit: limit }, "", `#phido/${memberId}`);

        console.log(`Đang tải lại cây phả đồ với ID gốc mới: ${memberId}`);
        window.closeNodeContextMenu();

    } else {
        console.error("Hàm loadAndDrawPhado chưa được định nghĩa hoặc chưa được import.");
    }
}

// Hàm xử lý hành động khi chọn menu
window.handleMenuAction = function (action, memberId) {
    window.closeNodeContextMenu();
    const defaultRootId = 1;

    switch (action) {
        case 'detail':
            showMemberDetailModal(fullNodeDataMap.get(memberId));
            break;

        case 'children':
            // Xem đời sau
            changePhadoRoot(memberId);
            break;

        case 'root':
            // Trở về gốc
            changePhadoRoot(defaultRootId);
            break;
    }
}
/**
 * @param {number} memberId - ID của thành viên (có thể là vợ hoặc chồng).
 * @param {Map} dataMap - Map chứa toàn bộ dữ liệu thành viên (fullNodeDataMap).
 * @returns {Array<object>} Mảng các thành viên là con.
 */
function findChildren(memberId, dataMap) {
    const children = [];
    const member = dataMap.get(memberId);
    if (!member) return [];
    const spouseId = member.spid;

    const parentIdsToMatch = new Set([memberId]);
    if (spouseId) {
        parentIdsToMatch.add(spouseId);
    }

    for (const child of dataMap.values()) {
        if (child.pid !== null && parentIdsToMatch.has(child.pid)) {
            children.push(child);
        }
    }

    const uniqueChildren = Array.from(new Set(children));
    return uniqueChildren.sort((a, b) => a.id - b.id);
}

/**
 * Hiển thị Modal/Form thông tin chi tiết của thành viên với cấu trúc tab.
 * @param {object} member - Dữ liệu của thành viên được click.
 */
export function showMemberDetailModal(member) {
    const childrenList = findChildren(member.id, fullNodeDataMap);

    let modal = document.getElementById('member-detail-modal');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'member-detail-modal';
        modal.classList.add('custom-modal', 'hidden');
        document.body.appendChild(modal);
        modal.innerHTML = `<div class="modal-dialog"><div class="modal-content"></div></div>`;
    }

    const modalContentHTML = `
        <div class="modal-header">
            <h3 class="modal-title">${member.name}</h3>
            <span class="close-button" id="close-detail-modal-btn">×</span>
        </div>
        
        <div class="modal-body-container">
            <div class="member-profile">
                <img src="${member.image || '../images/default.png'}" alt="${member.name}" class="member-detail-image">
            </div>

            <div class="tab-controls">
                <button class="tab-button active" data-tab="thongtin">Thông tin</button>
                <button class="tab-button" data-tab="phuthe">Phu thê</button>
                <button class="tab-button" data-tab="con">Con</button>
            </div>

            <div id="tab-content">
                </div>
        </div>
        
        <div class="modal-footer" id="modal-footer-con"> 
            <button class="view-more-button" id="view-more-children" onclick="loadMoreChildren()">Xem thêm</button>
        </div>
    `;

    modal.querySelector('.modal-content').innerHTML = modalContentHTML;
    modal.classList.remove('hidden');
    modal.style.display = 'flex';

    setupTabs(member, childrenList);
    loadTabContent('thongtin', member, childrenList);

    const closeBtn = document.getElementById('close-detail-modal-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', window.closeModal);
    }

    const modalDialog = modal.querySelector('.modal-dialog');
    if (modalDialog) {
        modalDialog.onclick = function (event) {
            event.stopPropagation();
        };
    }
    document.addEventListener('click', window.handleOutsideClickForModal);
}

// Hàm xử lý Tab và tải nội dung
function setupTabs(member, childrenList) {
    const tabButtons = document.querySelectorAll('#member-detail-modal .tab-button');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const tabKey = button.getAttribute('data-tab');
            loadTabContent(tabKey, member, childrenList);
        });
    });
}

// Hàm tải nội dung tab
function loadTabContent(tabKey, member, childrenList) {
    const contentContainer = document.getElementById('tab-content');
    const viewMoreButton = document.getElementById('view-more-children');
    contentContainer.innerHTML = '';
    viewMoreButton.style.display = 'none';

    if (tabKey === 'thongtin') {
        contentContainer.innerHTML = `
            <p><strong>ID:</strong> ${member.id}</p>
            <p><strong>Thế hệ:</strong> ${member.generationText || member.generation}</p>
            <p><strong>Giới tính:</strong> ${member.gender}</p>
            <p><strong>Năm sinh:</strong> ${member.dob || 'Chưa rõ'}</p>
            <p><strong>Năm mất:</strong> ${member.dod || 'Chưa rõ'}</p>
            <p><strong>Tiểu sử:</strong> ${member.bio || 'Không có.'}</p>
        `;
    } else if (tabKey === 'con') {
        // Tải danh sách con cái 
        const initialChildrenCount = 4;
        let childrenHtml = childrenList.slice(0, initialChildrenCount).map((child, index) => `
            <div class="child-item">
                <span class="child-number">${index + 1}.</span> 
                <span class="child-name">${child.name}</span>
            </div>
        `).join('');

        if (childrenList.length > initialChildrenCount) {
            viewMoreButton.style.display = 'block';
        }

        contentContainer.innerHTML = `<div class="children-list">${childrenHtml}</div>`;
    } else if (tabKey === 'phuthe') {
        const spouseId = member.spid;
        const spouse = spouseId ? fullNodeDataMap.get(spouseId) : null;
        contentContainer.innerHTML = spouse
            ? `<p><strong>Họ và Tên:</strong> ${spouse.name}</p>`
            : '<p>Chưa có thông tin hôn phối.</p>';
    }
}

// Hàm đóng Modal
window.closeModal = function () {
    const modal = document.getElementById('member-detail-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
        document.removeEventListener('click', window.handleOutsideClickForModal);
    }
};

// Hàm đóng menu
window.closeNodeContextMenu = function () {
    const menu = document.getElementById('node-context-menu');
    if (menu) {
        menu.classList.add('hidden');
    }
    // Quan trọng: Gỡ bỏ listener để tránh gọi hàm đóng nhiều lần
    document.removeEventListener('click', closeNodeContextMenu);
    activeMemberId = null;
}

let i = 0;
function drawD3Phado(nodeDataArray, chartContainer) {
    if (!d3 || typeof d3.tree !== 'function') {
        chartContainer.textContent = "Không tìm thấy thư viện D3.js.";
        return;
    }

    chartContainer.textContent = "";
    chartContainer.classList.add("d3-phado-container");

    const margin = { top: 40, right: 90, bottom: 40, left: 90 };
    const chartWidth = chartContainer.clientWidth - margin.left - margin.right;
    const defaultHeight = 1000;

    // Thông số node
    const imageSize = 50; // ảnh
    const nodeBox = { width: 90, height: 120 }; // Kích thước hcn
    // const nodeSize = { width: 160, height: 180 }; // Khoảng cách node cha-con

    const rectOffset = nodeBox.height / 2;
    const imageClipRadius = imageSize / 2;

    const boxHalfWidth = nodeBox.width / 2;
    const boxHalfHeight = nodeBox.height / 2;

    // Vị trí cố định của ảnh
    const imageY = -boxHalfHeight + 5;
    const imageX = -imageClipRadius;

    const textWrapWidth = nodeBox.width - 10; //Chiều rộng text

    // DY khởi tạo cho Tên 
    const baseNameDY = 1.0; // em
    const lineHeight = 1.1; // ems (Đồng bộ với hàm wrapText)
    const paddingNameGen = 1.7; // Khoảng cách giữa Tên và Thế hệ

    const svg = d3.select(chartContainer).append("svg")
        .attr("width", chartWidth + margin.left + margin.right)
        .attr("height", defaultHeight + margin.top + margin.bottom);

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const rootData = stratifyData(nodeDataArray, 'id', 'pid');
    if (!rootData || typeof rootData !== 'object') {
        chartContainer.textContent = "Không có dữ liệu gốc để vẽ cây.";
        return;
    }

    // Cập nhật khoảng cách node
    const treeLayout = d3.tree()
        .size([chartWidth, defaultHeight - margin.top - margin.bottom])
        .separation((a, b) => {
            return (a.parent === b.parent ? 2.0 : 2.5);
        });
    let nodes = treeLayout(d3.hierarchy(rootData, d => d.children));

    const nodePositionMap = new Map(nodes.descendants().map(d => [d.data.id, d]));
    const drawnNodeIds = new Set(nodePositionMap.keys());

    // Vẽ các node trong cây chính
    const node = g.selectAll(".d3-node")
        .data(nodes.descendants())
        .enter().append("g")
        .attr("class", d => `d3-node ${d.data.gender === "Nam" ? 'male' : 'female'}`)
        .attr("transform", d => `translate(${d.x},${d.y})`)
        .on('click', function (event, d) {
            event.stopPropagation();
            showNodeContextMenu(d.data, event.clientX, event.clientY);
        });


    // 1. Hình chữ nhật (Rect)
    node.append("rect")
        .attr("width", nodeBox.width).attr("height", nodeBox.height)
        .attr("x", -boxHalfWidth).attr("y", -boxHalfHeight).attr("rx", 5)
        .style("fill", "#fff").style("stroke", d => d.data.genderColor);

    // 2. Ảnh đại diện (Căn giữa theo X)
    node.append("image")
        .attr("xlink:href", d => d.data.image)
        .attr("x", -imageClipRadius) // Căn giữa ảnh theo X
        .attr("y", imageY) // Gần cạnh trên
        .attr("width", imageSize)
        .attr("height", imageSize)
    // .attr("clip-path", `circle(${imageClipRadius}px at ${imageClipRadius}px ${imageClipRadius}px)`); // Giữ nguyên comment

    // 3. Văn bản Tên (Căn giữa theo X)
    const nameText = node.append("text")
        // DY sẽ được điều chỉnh cho dòng đầu tiên
        .attr("dy", baseNameDY + "em")
        .attr("x", 0) // Căn giữa
        .style("text-anchor", "middle") // Căn giữa
        .attr("class", "d3-name")
        .text(d => d.data.name);

    // 4. Văn bản Thế hệ (Tạm thời, căn giữa theo X)
    const genText = node.append("text")
        .attr("dy", "3em") // DY sẽ được cập nhật sau
        .attr("x", 0) // Căn giữa
        .style("text-anchor", "middle") // Căn giữa
        .attr("class", "d3-gen")
        .text(d => d.data.generationText);

    // 5. Áp dụng hàm xuống dòng và cập nhật vị trí thế hệ
    node.each(function (d, i) {
        const lines = wrapText(d3.select(this).select(".d3-name"), textWrapWidth);
        const totalNameHeight = baseNameDY + (lines - 1) * lineHeight;
        const newGenDY = totalNameHeight + paddingNameGen;

        d3.select(this).select(".d3-gen")
            .attr("dy", newGenDY + "em");
    });

    if (!isSpouseHidden) {
        const extraNodes = nodeDataArray.filter(m => !drawnNodeIds.has(m.id) && m.spid);

        extraNodes.forEach(member => {
            const spouseNode = nodePositionMap.get(member.spid);
            if (!spouseNode) return;

            // Vị trí node vợ/chồng 
            const x = spouseNode.x + nodeBox.width + 10;
            const y = spouseNode.y;

            const gNode = g.append("g")
                .attr("class", `d3-node spouse-node ${member.gender === "Nam" ? 'male' : 'female'}`)
                .attr("transform", `translate(${x},${y})`)

                .on('click', function (event) {
                    event.stopPropagation();
                    showNodeContextMenu(member, event.clientX, event.clientY);
                });

            // Hình chữ nhật, Ảnh, Tên, Thế hệ 
            gNode.append("rect")
                .attr("width", nodeBox.width).attr("height", nodeBox.height)
                .attr("x", -boxHalfWidth).attr("y", -boxHalfHeight).attr("rx", 5)
                .style("fill", "#fff").style("stroke", member.genderColor);

            gNode.append("image")
                .attr("xlink:href", member.image || "../images/default.png")
                .attr("x", -imageClipRadius).attr("y", imageY)
                .attr("width", imageSize).attr("height", imageSize);

            const spouseNameText = gNode.append("text").attr("dy", baseNameDY + "em")
                .attr("x", 0).style("text-anchor", "middle")
                .attr("class", "d3-name").text(member.name);

            const spouseGenText = gNode.append("text").attr("dy", "3em")
                .attr("x", 0).style("text-anchor", "middle")
                .attr("class", "d3-gen").text(member.generationText);

            const lines = wrapText(spouseNameText, textWrapWidth);
            const totalNameHeight = baseNameDY + (lines - 1) * lineHeight;
            const newGenDY = totalNameHeight + paddingNameGen;
            spouseGenText.attr("dy", newGenDY + "em");

            nodePositionMap.set(member.id, { x, y });
        });
    }

    // Vẽ đường nối cha-con 
    g.selectAll(".link")
        .data(nodes.links())
        .enter().append("path")
        .attr("class", "d3-link")
        .attr("d", d => {
            const y_start = d.source.y + rectOffset; // Cạnh dưới node cha
            const y_end = d.target.y - rectOffset;
            const y_mid = (y_start + d.target.y) / 2;
            return `M${d.source.x},${y_start}V${y_mid}H${d.target.x} V${y_end} `;
        });



    // Vẽ đường nối vợ/chồng 
    const partnerLinks = [];
    nodeDataArray.forEach(member => {
        const { id, spid } = member;
        const node1 = nodePositionMap.get(id);
        const node2 = nodePositionMap.get(spid);
        if (spid && node1 && node2) {
            if (id < spid) {
                const linkY = node1.y;
                partnerLinks.push({
                    source: { x: node1.x + boxHalfWidth, y: linkY },
                    target: { x: node2.x - boxHalfWidth, y: linkY }
                });
            }
        }
    });

    g.selectAll(".partner-link")
        .data(partnerLinks)
        .enter().append("path")
        .attr("class", "d3-partner-link")
        .attr("d", d => `M${d.source.x},${d.source.y} L${d.target.x},${d.target.y}`);

    const xMin = d3.min(nodes.descendants(), d => d.x);
    const xMax = d3.max(nodes.descendants(), d => d.x);
    const yMax = d3.max(nodes.descendants(), d => d.y);
    const horizontalShift = (chartWidth / 2) - (xMin + xMax) / 2;
    const actualHeight = yMax + margin.top + margin.bottom + 50;

    svg.attr("height", actualHeight);
    g.attr("transform", `translate(${margin.left + horizontalShift},${margin.top})`);

    const zoom = d3.zoom().scaleExtent([0.1, 4])
        .on('zoom', event => g.attr('transform', event.transform));
    svg.call(zoom);
    svg.call(zoom.transform, d3.zoomIdentity.translate(margin.left + horizontalShift, margin.top));
}

// Tải dữ liệu và vẽ cây
export function loadAndDrawPhado(rootId = 1, generationLimit = 0) {
    const chartContainer = document.getElementById("phado-chart-container");
    if (!chartContainer) {
        console.error("Không tìm thấy phần tử #phado-chart-container.");
        return;
    }

    chartContainer.textContent = "Đang tải phả đồ...";

    const getYearFromDate = (dateString) => {
        if (!dateString || dateString.toLowerCase() === 'null') return 'Chưa rõ';

        if (dateString.includes('-')) {
            return dateString.split('-')[0];
        }
        if (dateString.includes('/')) {
            const parts = dateString.split('/');
            return parts[parts.length - 1];
        }
        return dateString;
    };


    //  URL Ảnh mặc định 
    const defaultMaleImage = "../images/default-avatar.jpg";
    const defaultFemaleImage = "../images/default-avatar-female.jpg";

    fetch(`../api/member.php?rootId=${rootId}`)
        .then(res => res.ok ? res.json() : Promise.reject(res.statusText))
        .then(data => {
            if (!Array.isArray(data) || data.length === 0) {
                chartContainer.textContent = "Chưa có dữ liệu thành viên.";
                return;
            }


            const nodeDataArray = data.map(m => {
                const generation = Number(m.generation) || 0;
                let name = m.name || m.Ten || "Không rõ tên";
                const gender = m.GioiTinh || m.gioitinh || "Nam";
                const pid = m.pid !== null ? Number(m.pid) : null;
                const spid = m.spouse_id ? Number(m.spouse_id) : null;

                let memberImage = m.image_url;
                if (!memberImage || memberImage === "" || memberImage.toLowerCase() === "null") {
                    memberImage = (gender === "Nam") ? defaultMaleImage : defaultFemaleImage;
                }

                const birthYear = getYearFromDate(m.NgaySinh);
                const deathYear = getYearFromDate(m.NgayMat);

                return {
                    id: Number(m.id),
                    pid,
                    spid,
                    name,
                    gender,
                    generation,
                    generationText: `Thế hệ ${generation || "?"}`,
                    image: memberImage,
                    genderColor: gender === "Nam" ? "#2196F3" : "#FF4081",

                    birthYear: birthYear,
                    deathYear: deathYear,
                    dob: m.NgaySinh,
                    dod: m.NgayMat,
                };
            });
            const totalMembers = nodeDataArray.length;
            const generations = nodeDataArray.map(m => m.generation || 0);
            const maxGeneration = generations.length > 0 ? Math.max(...generations) : 0;

            createLimitDropdown(maxGeneration);
            setupPhadoLimitEvents();

            const memberCountEl = document.getElementById("total-members-count");
            const generationCountEl = document.getElementById("total-generation-count");
            if (memberCountEl && generationCountEl) {
                memberCountEl.textContent = totalMembers;
                generationCountEl.textContent = maxGeneration;
            }

            let dataToDraw = nodeDataArray;
            if (generationLimit > 0) {
                dataToDraw = nodeDataArray.filter(m => m.generation <= generationLimit);
            }
            window.fullNodeDataMap = new Map(nodeDataArray.map(m => [m.id, m]));
            const isSpouseHidden = window.isSpouseHidden || false;
            drawD3Phado(dataToDraw, chartContainer, isSpouseHidden);
        })
        .catch(err => {
            console.error("Lỗi tải dữ liệu:", err);
            chartContainer.textContent = `Lỗi: Không thể tải dữ liệu (${err})`;
        });
}
// async function renderEventTimeline() {
//     const eventContainer = document.querySelector('#event-timeline-container');
//     const eventData = await fetchEventData();

//     const timelineHtml = createEventTimeline(eventData);

//     if (eventContainer) {
//         eventContainer.innerHTML = timelineHtml;
//         setupEventRegisterModal();
//     } else {
//         console.error("🚫 Không tìm thấy phần tử #event-timeline-container để chèn sự kiện.");
//     }

// }
// window.renderEvents = renderEventTimeline;

export function renderContent(pageKey, itemId = null) {
    const contentContainer = document.getElementById("spa-content");
    const content = (pageKey === "newsdetail" || pageKey === "gallerydetail") && itemId
        ? pages[pageKey](itemId)
        : pages[pageKey] || pages["trangchu"];

    window.history.pushState({ page: pageKey, id: itemId }, "", `#${pageKey}${itemId ? `/${itemId}` : ""}`);
    contentContainer.innerHTML = content;

    // Xử lý trang tương ứng
    if (["trangchu", "phaky", "congduc", "tintuc", "newsdetail"].includes(pageKey)) {
        setupNewsCardEvents();
    }

    if (pageKey === "sukien") {
        setupEventRegisterModal();
        renderEventTimeline();
    }

    //  Gọi lại hàm vẽ phả đồ nếu đang ở trang "phido"
    if (pageKey === "phido") {
        loadAndDrawPhado();
        setupToggleNotes();
        const toggleLimitButton = document.getElementById('toggle-limit');
        const limitDropdown = document.getElementById('limit-dropdown');

        if (toggleLimitButton && limitDropdown) {
            const oldButton = toggleLimitButton;
            const newButton = oldButton.cloneNode(true);
            oldButton.parentNode.replaceChild(newButton, oldButton);

            newButton.addEventListener('click', (event) => {
                event.stopPropagation();
                limitDropdown.classList.toggle('hidden');
            });

            document.addEventListener('click', () => {
                limitDropdown.classList.add('hidden');
            });
        }
    }

    let activeKey;
    if (pageKey === "newsdetail") activeKey = "tintuc";
    else if (pageKey === "gallerydetail") activeKey = "thuvien";
    else activeKey = pageKey || "trangchu";

    const navButtons = document.querySelectorAll(".nav-button");
    navButtons.forEach((btn) => btn.classList.remove("active"));
    const activeButton = document.querySelector(`.nav-button[data-page="${activeKey}"]`);
    if (activeButton) activeButton.classList.add("active");
}


// Điều hướng SPA (Back/Next)
export function setupNavigation() {
    const navButtons = document.querySelectorAll(".nav-button");

    navButtons.forEach((button) => {
        button.addEventListener("click", (event) => {
            const pageKey = event.currentTarget.getAttribute("data-page");
            renderContent(pageKey);
        });
    });

    window.addEventListener("popstate", () => {
        const currentHash = window.location.hash.substring(1) || "trangchu";
        let pageKey, itemId = null;

        if (currentHash.includes("/")) {
            const parts = currentHash.split("/");
            pageKey = parts[0];
            itemId = parts[1];
        } else {
            pageKey = currentHash;
        }

        renderContent(pageKey, itemId);
    });
}

// Khởi tạo ứng dụng chính
export function initializeSPA() {
    setupNavigation();

    const initialHash = window.location.hash.substring(1);
    let initialPage, initialId = null;

    if (initialHash.includes("/")) {
        const parts = initialHash.split("/");
        initialPage = parts[0];
        initialId = parts[1];
    } else {
        initialPage = initialHash || "trangchu";
    }

    renderContent(initialPage, initialId);
}