document.addEventListener('DOMContentLoaded', () => {
    const gameContainer = document.getElementById('game-container');
    const player = document.getElementById('player');
    const scoreDisplay = document.getElementById('score-display');
    const lifeContainer = document.getElementById('life-container');
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalScoreDisplay = document.getElementById('final-score');
    const restartButton = document.getElementById('restart-button');
    const leftButton = document.getElementById('left-button');
    const rightButton = document.getElementById('right-button');
    const startScreen = document.getElementById('start-screen');
    const startButton = document.getElementById('start-button');
    const gameBGM = document.getElementById('game-bgm');
    const badSound = document.getElementById('bad-sound');
    const paradisoChars = document.querySelectorAll('.paradiso-char');

    let score = 0;
    let lives = 3;
    let gameLoopIntervalId = null;
    let objectGenerationIntervalId = null;
    let paradisoTimeoutId = null;
    let hideParadisoTimeoutId = null;

    let moveLeftIntervalId = null;
    let moveRightIntervalId = null;
    const playerSpeed = 5;

    let playerWidth = 60;
    let playerHeight = 60;
    let scoreMilestone = 0;

    function startGame() {
        startScreen.style.display = 'none';
        score = 0;
        lives = 3;
        scoreDisplay.textContent = 'Score: 0';
        updateLivesDisplay();
        gameOverScreen.style.display = 'none';

        const existingObjects = document.querySelectorAll('.game-object.obstacle, .game-object.point');
        existingObjects.forEach(obj => obj.remove());

        if (gameLoopIntervalId) clearInterval(gameLoopIntervalId);
        if (objectGenerationIntervalId) clearInterval(objectGenerationIntervalId);
        if (paradisoTimeoutId) clearTimeout(paradisoTimeoutId);
        if (hideParadisoTimeoutId) clearTimeout(hideParadisoTimeoutId);
        
        playerWidth = 60;
        playerHeight = 60;
        player.style.width = playerWidth + 'px';
        player.style.height = playerHeight + 'px';
        // 中央に配置
        player.style.left = (gameContainer.offsetWidth / 2 - playerWidth / 2) + 'px';
        scoreMilestone = 0;
        
        gameLoopIntervalId = setInterval(gameLoop, 16);
        objectGenerationIntervalId = setInterval(() => {
            if (Math.random() < 0.7) {
                createObject('obstacle');
            } else {
                createObject('point');
            }
        }, 1000);

        if (gameBGM) {
            gameBGM.currentTime = 0;
            gameBGM.play().catch(error => {
                console.log("BGMの再生に失敗しました。", error);
            });
        }
        
        paradisoTimeoutId = setTimeout(() => {
            let delay = 0;
            paradisoChars.forEach((char) => {
                setTimeout(() => {
                    char.style.opacity = 1;
                }, delay);
                delay += 400;
            });

            hideParadisoTimeoutId = setTimeout(() => {
                paradisoChars.forEach((char) => {
                    char.style.opacity = 0;
                });
            }, 800 + (paradisoChars.length - 1) * 400);
        }, 20000);
    }

    function updateLivesDisplay() {
        const hearts = lifeContainer.querySelectorAll('.life-heart');
        hearts.forEach((heart, index) => {
            if (index < lives) {
                heart.style.color = '#ff0000';
            } else {
                heart.style.color = '#000000';
            }
            if (index >= lives) {
                 heart.style.filter = 'grayscale(100%)';
                 heart.style.webkitFilter = 'grayscale(100%)';
            } else {
                 heart.style.filter = 'grayscale(0%)';
                 heart.style.webkitFilter = 'grayscale(0%)';
            }
        });
    }

    function movePlayer(direction) {
        const gameContainerWidth = gameContainer.offsetWidth;
        const playerCurrentWidth = player.offsetWidth;
        let playerLeft = parseFloat(player.style.left); // float値として取得
        let newLeft;

        if (direction === 'left') {
            newLeft = playerLeft - playerSpeed;
            // 左端の制限：左端が0pxより小さくならないように
            if (newLeft < 0) newLeft = 0;
        } else if (direction === 'right') {
            newLeft = playerLeft + playerSpeed;
            // 右端の制限：右端がコンテナの幅を超えないように
            if (newLeft > gameContainerWidth - playerCurrentWidth) newLeft = gameContainerWidth - playerCurrentWidth;
        }
        player.style.left = newLeft + 'px';
    }

    // PCでのキーボード操作
    document.addEventListener('keydown', (e) => {
        if (gameLoopIntervalId === null) return;
        if (e.key === 'ArrowLeft' && moveLeftIntervalId === null) {
            moveLeftIntervalId = setInterval(() => movePlayer('left'), 20);
        } else if (e.key === 'ArrowRight' && moveRightIntervalId === null) {
            moveRightIntervalId = setInterval(() => movePlayer('right'), 20);
        }
    });
    document.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft') {
            clearInterval(moveLeftIntervalId);
            moveLeftIntervalId = null;
        } else if (e.key === 'ArrowRight') {
            clearInterval(moveRightIntervalId);
            moveRightIntervalId = null;
        }
    });

    // スマホでのボタン操作
    leftButton.addEventListener('mousedown', () => {
        if (gameLoopIntervalId === null) return;
        if (moveLeftIntervalId === null) {
            moveLeftIntervalId = setInterval(() => movePlayer('left'), 20);
        }
    });
    leftButton.addEventListener('mouseup', () => {
        clearInterval(moveLeftIntervalId);
        moveLeftIntervalId = null;
    });
    leftButton.addEventListener('mouseleave', () => {
        clearInterval(moveLeftIntervalId);
        moveLeftIntervalId = null;
    });
    rightButton.addEventListener('mousedown', () => {
        if (gameLoopIntervalId === null) return;
        if (moveRightIntervalId === null) {
            moveRightIntervalId = setInterval(() => movePlayer('right'), 20);
        }
    });
    rightButton.addEventListener('mouseup', () => {
        clearInterval(moveRightIntervalId);
        moveRightIntervalId = null;
    });
    rightButton.addEventListener('mouseleave', () => {
        clearInterval(moveRightIntervalId);
        moveRightIntervalId = null;
    });
    leftButton.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameLoopIntervalId === null) return;
        if (moveLeftIntervalId === null) {
            moveLeftIntervalId = setInterval(() => movePlayer('left'), 20);
        }
    });
    leftButton.addEventListener('touchend', () => {
        clearInterval(moveLeftIntervalId);
        moveLeftIntervalId = null;
    });
    rightButton.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (gameLoopIntervalId === null) return;
        if (moveRightIntervalId === null) {
            moveRightIntervalId = setInterval(() => movePlayer('right'), 20);
        }
    });
    rightButton.addEventListener('touchend', () => {
        clearInterval(moveRightIntervalId);
        moveRightIntervalId = null;
    });

    function createObject(type) {
        const obj = document.createElement('img');
        if (type === 'obstacle') {
            obj.src = 'obstacle.png';
            obj.className = 'game-object obstacle';
        } else {
            obj.src = 'point.png';
            obj.className = 'game-object point';
        }
        const randomX = Math.random() * (gameContainer.offsetWidth - 50);
        obj.style.left = randomX + 'px';
        obj.style.top = '0px';
        gameContainer.appendChild(obj);
    }

    function moveObjects() {
        const objects = document.querySelectorAll('.game-object.obstacle, .game-object.point');
        const speed = 3;
        objects.forEach(obj => {
            const top = parseInt(obj.style.top);
            obj.style.top = (top + speed) + 'px';
            if (top > gameContainer.offsetHeight) {
                obj.remove();
            }
        });
    }

    function checkCollision() {
        const obstacles = document.querySelectorAll('.obstacle');
        const points = document.querySelectorAll('.point');
        const playerRect = player.getBoundingClientRect();

        obstacles.forEach(obstacle => {
            const obstacleRect = obstacle.getBoundingClientRect();
            if (playerRect.left < obstacleRect.right && playerRect.right > obstacleRect.left &&
                playerRect.top < obstacleRect.bottom && playerRect.bottom > obstacleRect.top) {
                
                obstacle.remove();
                lives--;
                updateLivesDisplay();

                badSound.currentTime = 0;
                badSound.play().catch(error => {
                    console.log("bad.mp3の再生に失敗しました。", error);
                });
                
                if (lives <= 0) {
                    endGame();
                }
            }
        });

        points.forEach(point => {
            const pointRect = point.getBoundingClientRect();
            if (playerRect.left < pointRect.right && playerRect.right > pointRect.left &&
                playerRect.top < pointRect.bottom && playerRect.bottom > pointRect.top) {
                
                point.remove();
                score += 10;
                scoreDisplay.textContent = 'Score: ' + score;

                if (score > scoreMilestone && score % 100 === 0) {
                    playerWidth += 10;
                    playerHeight += 10;
                    player.style.width = playerWidth + 'px';
                    player.style.height = playerHeight + 'px';
                    scoreMilestone = score;
                    // サイズ変更後も位置を再調整して中心を保つ
                    player.style.left = (parseFloat(player.style.left) - 5) + 'px'; 
                }
            }
        });
    }

    function endGame() {
        clearInterval(gameLoopIntervalId);
        clearInterval(objectGenerationIntervalId);
        clearTimeout(paradisoTimeoutId);
        clearTimeout(hideParadisoTimeoutId);
        gameLoopIntervalId = null;
        finalScoreDisplay.textContent = score;
        gameOverScreen.style.display = 'flex';
        if (gameBGM) {
            gameBGM.pause();
            gameBGM.currentTime = 0;
        }
    }

    restartButton.addEventListener('click', () => {
        startGame();
    });

    startButton.addEventListener('click', () => {
        startGame();
    });

    function gameLoop() {
        moveObjects();
        checkCollision();
    }
});