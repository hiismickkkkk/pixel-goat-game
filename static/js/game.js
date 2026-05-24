const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gameOverScreen = document.getElementById('gameOverScreen');

// ==========================================
// 0. 圖片素材預載機制
// ==========================================
const imgDino = new Image();
imgDino.src = 'static/images/goat.png'; 

const imgEagle = new Image();
imgEagle.src = 'static/images/eagle.png';

const imgBg = new Image();
imgBg.src = 'static/images/background.png'; 

const background = {
    x: 0,
    y: 0,
    speed: 2 
};

// 使用陣列儲存不同顏色的汽車
const imgCars = [];
const carFiles = ['redcar.png', 'bluetruck.png', 'yellowbus.png', 'greencar.png']; 
carFiles.forEach(fileName => {
    const img = new Image();
    img.src = `static/images/${fileName}`;
    imgCars.push(img);
});

// ==========================================
// 1. 遊戲狀態機與全域變數
// ==========================================
let gameState = 'START'; 
let score = 0;
let obstacles = [];
let spawnTimer = 0;
let gameSpeed = 7; 
let nextSpawnInterval = 50; // ↩️ 還原：初始生成間隔 50

// ↩️ 還原：山羊回到原本的精緻小尺寸與 200 落地高度
const dino = {
    x: 50,
    y: 200,           // ↩️ 還原：落地 Y 軸
    width: 45,        // ↩️ 還原：寬度 45
    height: 40,       // ↩️ 還原：高度 40
    velocityY: 0,
    gravity: 0.6,
    jumpForce: -12,   // ↩️ 還原：原本的跳躍力 -12
    isJumping: false,
    isDucking: false, 
    color: '#535353'  
};

// ==========================================
// 2. 操作監聽事件
// ==========================================
window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowDown', 'ArrowUp'].includes(e.code)) {
        e.preventDefault();
    }
    if (e.code === 'Space') {
        if (gameState === 'START') {
            gameState = 'PLAYING'; 
        } else if (gameState === 'PLAYING') {
            if (!dino.isDucking) jump(); 
        } else if (gameState === 'GAMEOVER') {
            resetGame(); 
        }
    }
    // ↩️ 還原：原本山羊蹲下的高度與坐標
    if (e.code === 'ArrowDown' && gameState === 'PLAYING') {
        dino.isDucking = true;
        dino.height = 25; // ↩️ 還原：蹲下高度 25
        dino.y = 215;     // ↩️ 還原：蹲下 Y 軸 215
    }
});

window.addEventListener('keyup', (e) => {
    if (['Space', 'ArrowDown', 'ArrowUp'].includes(e.code)) {
        e.preventDefault();
    }
    if (e.code === 'ArrowDown') {
        dino.isDucking = false;
        dino.height = 40; // ↩️ 還原：站立高度 40
        dino.y = 200;     // ↩️ 還原：站立 Y 軸 200
    }
});

canvas.addEventListener('click', () => {
    if (gameState === 'START') {
        gameState = 'PLAYING';
    } else if (gameState === 'PLAYING') {
        jump();
    } else if (gameState === 'GAMEOVER') {
        resetGame();
    }
});

function jump() {
    if (!dino.isJumping && gameState === 'PLAYING') {
        dino.velocityY = dino.jumpForce;
        dino.isJumping = true;
    }
}

// ==========================================
// 3. 遊戲核心邏輯機制
// ==========================================
function spawnObstacle() {
    spawnTimer++;
    
    if (spawnTimer > nextSpawnInterval) { 
        let isAir = Math.random() > 0.7; 
        
        let obstacleImg = isAir 
            ? imgEagle 
            : imgCars[Math.floor(Math.random() * imgCars.length)];

        // ↩️ 還原：老鷹與汽車回到原版尺寸與高度
        let obsWidth = isAir ? 45 : 55;  // 老鷹 45，汽車 55
        let obsHeight = isAir ? 30 : 30; // 老鷹 30，汽車 30
        let obsY = isAir ? 160 : 210;    // 老鷹飛在 160，汽車在 210

        obstacles.push({
            x: canvas.width,
            y: obsY, 
            width: obsWidth,  
            height: obsHeight,
            speed: gameSpeed,     
            img: obstacleImg      
        });
        
        spawnTimer = 0;
        // ↩️ 還原：障礙物出現頻率改回原版的輕快節奏
        nextSpawnInterval = Math.floor(Math.random() * 40) + 35; 
    }
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// ==========================================
// 4. 遊戲主要運行循環 (Game Loop)
// ==========================================
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === 'PLAYING') {
        background.x -= background.speed;
        if (background.x <= -canvas.width) {
            background.x = 0;
        }
    }

    ctx.drawImage(imgBg, background.x, background.y, canvas.width, canvas.height);
    ctx.drawImage(imgBg, background.x + canvas.width, background.y, canvas.width, canvas.height);

    // 繪製主角山羊
    ctx.drawImage(imgDino, dino.x, dino.y, dino.width, dino.height);

    if (gameState === 'START') {
        ctx.fillStyle = '#333333';
        ctx.font = '20px "Courier New"';
        ctx.textAlign = 'center';
        ctx.fillText('按下 空白鍵 (Space) 開始遊戲', canvas.width / 2, canvas.height / 2);
        ctx.textAlign = 'left'; 
        
        requestAnimationFrame(gameLoop);
        return; 
    }

    if (gameState === 'GAMEOVER') {
        return; 
    }

    dino.velocityY += dino.gravity;
    dino.y += dino.velocityY;

    // ↩️ 還原：落地的碰撞邊界限制改回 200 與 215
    if (dino.y > 200 && !dino.isDucking) {
        dino.y = 200;
        dino.velocityY = 0;
        dino.isJumping = false;
    } else if (dino.y > 215 && dino.isDucking) {
        dino.y = 215;
        dino.velocityY = 0;
        dino.isJumping = false;
    }

    spawnObstacle();

    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.x -= obs.speed;

        ctx.drawImage(obs.img, obs.x, obs.y, obs.width, obs.height);

        if (checkCollision(dino, obs)) {
            endGame();
            return;
        }

        if (obs.x + obs.width < 0) {
            obstacles.splice(i, 1);
            score += 150; 
            if (gameSpeed < 16) {
                gameSpeed += 0.3;
            }
        }
    }

    ctx.fillStyle = '#333333';
    ctx.font = '20px "Courier New"';
    ctx.fillText(`SCORE: ${score}`, canvas.width - 150, 35);

    if (score >= 3000) {
        alert("恭喜你抵達終點！");
        goToStartScreen();
        return;
    }

    requestAnimationFrame(gameLoop);
}

// ==========================================
// 5. 遊戲狀態切換核心控制
// ==========================================
function endGame() {
    gameState = 'GAMEOVER';
    document.querySelector('#gameOverScreen h2').innerHTML = "GAME OVER<br><span style='font-size:14px; font-weight:normal; color:#666;'>按 空白鍵 重新開始</span>";
    gameOverScreen.classList.remove('hidden');
}

function resetGame() {
    gameState = 'START'; 
    score = 0;
    obstacles = [];
    spawnTimer = 0;
    gameSpeed = 7; 
    nextSpawnInterval = 50; 
    dino.y = 200;          // ↩️ 還原：重置落地高度
    dino.velocityY = 0;
    dino.isJumping = false;
    dino.isDucking = false;
    dino.height = 40;     // ↩️ 還原：重置初始高度
    background.x = 0; 
    gameOverScreen.classList.add('hidden');
    
    gameLoop(); 
}

function goToStartScreen() {
    gameState = 'START';
    score = 0;
    obstacles = [];
    spawnTimer = 0;
    gameSpeed = 7; 
    nextSpawnInterval = 50; 
    dino.y = 200;          // ↩️ 還原：重置落地高度
    dino.velocityY = 0;
    dino.isJumping = false;
    dino.isDucking = false;
    dino.height = 40;     // ↩️ 還原：重置初始高度
    background.x = 0; 
    gameOverScreen.classList.add('hidden');
    
    gameLoop(); 
}

gameLoop();