document.addEventListener('DOMContentLoaded', () => {

    // === CÁC PHẦN TỬ GIAO DIỆN (DOM Elements) ===
    const planets = document.querySelectorAll('.planet');
    const infoBox = document.getElementById('info-box');
    const closeBtn = document.getElementById('close-btn');
    const infoTitle = document.getElementById('info-title');
    const infoDescription = document.getElementById('info-description');
    const overlayScreen = document.getElementById('overlay-screen');
    const startGameBtn = document.getElementById('start-game-btn');
    const winMessage = document.getElementById('win-message');
    const introMessage = document.getElementById('intro-message');
    const cursor = document.getElementById('cursor'); // THÊM để điều khiển con trỏ tùy chỉnh
    
    // === PHẦN TỬ ÂM THANH & NGƯỜI CHƠI ===
    const audio = document.getElementById('audio');
    const soundButton = document.getElementById('soundButton');
    const volumeIcon = document.getElementById('volumeIcon');
    const volumeSlider = document.getElementById('volume-slider');
    const playerNameInput = document.getElementById('player-name-input');
    const playerNameWinSpan = document.getElementById('player-name-win');
    
    // === PHẦN TỬ NÚT MỚI (NEW) ===
    const continueExploringBtn = document.getElementById('continue-exploring-btn');
    const travelToEarthBtn = document.getElementById('travel-to-earth-btn');

    // === BIẾN TRẠNG THÁI ===
    let selectedPlanet = null;
    const earthId = 'earth';
    let playerName = '';
    let lastVolume = 1;
    let earthFound = false; // <-- Cờ để đánh dấu đã tìm thấy Trái Đất
    let dynamicTrailText = ''; // <-- MỚI: Biến để lưu chữ sẽ rơi theo chuột, ban đầu là rỗng

    const planetData = {
        mercury: { title: "Sao Thủy (Mercury)", description: "Hành tinh gần Mặt Trời nhất. Bề mặt đầy những hố va chạm." },
        venus: { title: "Sao Kim (Venus)", description: "Là hành tinh nóng nhất trong Hệ Mặt Trời do hiệu ứng nhà kính." },
        earth: { title: "Trái Đất (Earth)", description: "Chính nó! Ngôi nhà của chúng ta. Bạn đã tìm thấy nó rồi!" },
        moon: { title: "Mặt Trăng (Moon)", description: "Vệ tinh tự nhiên duy nhất của Trái Đất." },
        mars: { title: "Sao Hỏa (Mars)", description: "Hành tinh Đỏ, nổi tiếng với các cơn bão bụi và chỏm băng ở hai cực." },
        jupiter: { title: "Sao Mộc (Jupiter)", description: "Gã khổng lồ khí của Hệ Mặt Trời với Vết Đỏ Lớn nổi tiếng." },
        saturn: { title: "Sao Thổ (Saturn)", description: "Nổi tiếng với hệ thống vành đai ngoạn mục làm từ băng và đá." },
        uranus: { title: "Sao Thiên Vương (Uranus)", description: "Người khổng lồ băng giá này quay nghiêng gần 98 độ." },
        neptune: { title: "Sao Hải Vương (Neptune)", description: "Hành tinh xa nhất, một thế giới tối, lạnh và đầy gió." }
    };
    
    // === HÀM XỬ LÝ ÂM THANH (KHÔNG ĐỔI) ===
    function updateVolumeIcon(volume) {
        if (volume === 0 || audio.muted) volumeIcon.className = 'fas fa-volume-mute';
        else volumeIcon.className = 'fas fa-volume-up';
    }
    function handleVolumeChange(event) {
        const newVolume = parseFloat(event.target.value);
        audio.volume = newVolume;
        audio.muted = newVolume === 0;
        lastVolume = newVolume;
        updateVolumeIcon(newVolume);
    }
    function toggleMute() {
        if (audio.muted || audio.volume === 0) {
            audio.muted = false;
            audio.volume = lastVolume > 0 ? lastVolume : 0.5;
            volumeSlider.value = audio.volume;
        } else {
            lastVolume = audio.volume;
            audio.muted = true;
            volumeSlider.value = 0;
        }
        updateVolumeIcon(audio.volume);
    }
    
    // === MỚI: HÀM TẠO CHỮ VIẾT TẮT ===
    function createInitials(name) {
        // Tách chuỗi tên thành các từ, lọc bỏ các chuỗi rỗng (nếu người dùng gõ nhiều dấu cách)
        const words = name.split(' ').filter(word => word.length > 0);
        // Với mỗi từ, lấy chữ cái đầu, nối chúng lại, rồi viết hoa
        const initials = words.map(word => word[0]).join('');
        return initials.toUpperCase();
    }

    // === LOGIC CHÍNH CỦA TRÒ CHƠI ===
    function startGame() {
        // Lấy giá trị từ ô input và loại bỏ khoảng trắng thừa
        const playerNameValue = playerNameInput.value.trim();

        // **VALIDATE TÊN:** Kiểm tra nếu tên trống
        if (playerNameValue === '') {
            alert("Bạn chưa nhập tên. Hãy cho chúng tôi biết tên của bạn!");
            playerNameInput.focus(); // Đưa con trỏ vào lại ô nhập liệu
            return; // Thoát khỏi hàm, không làm gì thêm
        }

        // Lưu tên người chơi
        playerName = playerNameValue;

        // **CÁ NHÂN HÓA HIỆU ỨNG:**
        // 1. Tạo tên viết tắt
        const initials = createInitials(playerName);
        // 2. Cập nhật biến dynamicTrailText để hiệu ứng onmousemove sử dụng
        dynamicTrailText = `${initials} đáng yêu`; 
        
        // Bắt đầu trò chơi
        audio.play().catch(error => console.warn("Autoplay bị chặn bởi trình duyệt:", error));
        overlayScreen.classList.remove('visible');
        planets.forEach(planet => planet.addEventListener('click', handlePlanetClick));
    }

    function handlePlanetClick(event) {
        event.stopPropagation();
        const clickedPlanet = event.currentTarget;
        const planetId = clickedPlanet.dataset.planetId;
        if (!planetId || clickedPlanet.classList.contains('discovered')) {
            if (planetId === earthId && earthFound) {
                handleWin();
            }
            return;
        }
        clickedPlanet.classList.add('discovered');
        showInfo(planetId, clickedPlanet);
        if (planetId === earthId) {
            earthFound = true; // Đặt cờ là đã tìm thấy
            handleWin(); // Gọi hàm xử lý thắng cuộc
        }
    }

    function showInfo(planetId, planetElement) {
        if (selectedPlanet) selectedPlanet.classList.remove('highlight');
        const data = planetData[planetId];
        infoTitle.textContent = data.title;
        infoDescription.textContent = data.description;
        infoBox.classList.remove('hidden');
        planetElement.classList.add('highlight');
        selectedPlanet = planetElement;
    }

    function hideInfo() {
        if (infoBox.classList.contains('hidden')) return;
        infoBox.classList.add('hidden');
        if (selectedPlanet) {
            selectedPlanet.classList.remove('highlight');
            selectedPlanet = null;
        }
    }
    
    // === HÀM XỬ LÝ CHIẾN THẮNG (ĐÃ CẤU TRÚC LẠI HOÀN TOÀN) ===
    function handleWin() {
        playerNameWinSpan.textContent = playerName;
        introMessage.classList.add('hidden');
        winMessage.classList.remove('hidden');
        overlayScreen.classList.add('visible');
    }   

    // === HÀM XỬ LÝ CHO CÁC NÚT MỚI ===
    function continueExploring() {
        overlayScreen.classList.remove('visible');
    }
    
    // **SỬA LỖI:** HÀM travelToEarth CŨ NÀY BÂY GIỜ KHÔNG CÒN ĐƯỢC DÙNG NỮA
    /* 
    function travelToEarth() {
        winMessage.querySelector('p').textContent = 'Tuyệt vời! Đang chuyển bạn đến ngôi nhà mới...'; 
        winMessage.querySelector('.win-buttons-container').style.display = 'none'; 
        
        setTimeout(() => {
            window.location.href = 'http://127.0.0.1:5500/Project_t%E1%BB%B1%20l%C3%A0m/2-cute1.html%20-%20Copy/cute.html'; // !!! THAY BẰNG LINK CỦA BẠN !!!
        }, 2000); 
    }
    */
    
    // === HỢP NHẤT: LOGIC HIỆU ỨNG CON TRỎ CHUỘT TỪ FILE HTML ===
    document.onmousemove = function(e) {
        // Di chuyển con trỏ tùy chỉnh
        cursor.style.top = e.pageY + 'px';
        cursor.style.left = e.pageX + 'px';

        // Chỉ chạy hiệu ứng chữ bay khi dynamicTrailText đã có giá trị (tức là sau khi bắt đầu game)
        if (dynamicTrailText) {
            // Tạo một phần tử div mới
            let element = document.createElement('div');
            element.className = 'element';
            
            // Gán toàn bộ cụm từ đã được cá nhân hóa
            element.innerHTML = dynamicTrailText;
        
            // Thêm phần tử vào đầu thẻ body
            document.body.prepend(element);
        
            // Đặt vị trí ban đầu của phần tử tại vị trí con trỏ
            element.style.left = cursor.getBoundingClientRect().x + 'px';
            element.style.top = cursor.getBoundingClientRect().y + 'px';
        
            // Đặt hẹn giờ để thực hiện hoạt ảnh và xóa phần tử
            setTimeout(function() {
              // Di chuyển ngẫu nhiên
              let directionX = Math.random() < 0.5 ? -1 : 1;
              let directionY = Math.random() < 0.5 ? -1 : 1;
              element.style.left = parseInt(element.style.left) - (directionX * (Math.random() * 200)) + 'px';
              element.style.top = parseInt(element.style.top) - (directionY * (Math.random() * 200)) + 'px';
        
              // Làm mờ và thu nhỏ
              element.style.opacity = 0;
              element.style.transform = 'translate(-50%,-50%) scale(0.25)'; // Căn giữa và thu nhỏ
        
              // Xóa phần tử sau khi hoạt ảnh kết thúc
              setTimeout(function() {
                element.remove();
              }, 3000); // Tăng thời gian chờ lên 3s để hiệu ứng đẹp hơn, giống code gốc của bạn
            }, 100); // Độ trễ ban đầu 100ms
        }

        
    
    }

    // === MỚI: HÀM ĐỂ LƯU ẢNH VÀ CHUYỂN TRANG ===
     async function saveImagesAndNavigate() {
        const fileInputs = document.querySelectorAll('.image-input');
        travelToEarthBtn.textContent = 'Đang chuẩn bị hành trình...';
        travelToEarthBtn.disabled = true; // Vô hiệu hóa nút để tránh click nhiều lần

        const readerPromises = [];

        // Đọc từng file ảnh
        fileInputs.forEach((input, index) => {
            if (input.files && input.files[0]) {
                const file = input.files[0];
                const promise = new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        // Lưu trữ với một key duy nhất
                        sessionStorage.setItem(`userImage${index + 1}`, event.target.result);
                        resolve(); // Báo hiệu Promise này đã hoàn thành
                    };
                    reader.onerror = (error) => reject(error);
                    reader.readAsDataURL(file); // Chuyển ảnh thành Base64
                });
                readerPromises.push(promise);
            }
        });
        
        try {
            // Chờ tất cả các file được đọc và lưu xong
            await Promise.all(readerPromises);
            // Sau khi tất cả đã xong, mới chuyển trang
            // !!! THAY BẰNG ĐỊA CHỈ WEB 2 CỦA BẠN !!!
            window.location.href = 'http://127.0.0.1:5500/Project_t%E1%BB%B1%20l%C3%A0m/2-cute1.html%20-%20Copy/cute.html';
        } catch (error) {
            console.error("Lỗi khi đọc file ảnh:", error);
            alert("Đã xảy ra lỗi khi tải ảnh lên. Vui lòng thử lại.");
            travelToEarthBtn.textContent = 'Di chuyển đến Trái Đất';
            travelToEarthBtn.disabled = false;
        }
    }

    // === GÁN SỰ KIỆN (EVENT LISTENERS) ===
    startGameBtn.addEventListener('click', startGame);
    closeBtn.addEventListener('click', hideInfo);
    document.body.addEventListener('click', hideInfo);
    infoBox.addEventListener('click', (event) => event.stopPropagation());
    
    soundButton.addEventListener('click', toggleMute); 
    volumeSlider.addEventListener('input', handleVolumeChange);
    
    // Gán sự kiện cho các nút mới
    continueExploringBtn.addEventListener('click', continueExploring);
    
    // **SỬA LỖI QUAN TRỌNG NHẤT:**
    // CHỈ gán MỘT sự kiện 'click' cho nút này và nó sẽ gọi hàm xử lý ảnh
    travelToEarthBtn.addEventListener('click', saveImagesAndNavigate);
});