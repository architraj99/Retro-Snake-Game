const board = document.querySelector('#game-board')
const instructionText = document.querySelector('#instructions')
const logo = document.querySelector('#logo')
const score = document.querySelector('#score')
const highScoreElement = document.querySelector('#highScore')

const gridSize = 20
let snake = [{ x: 10, y: 10 }]
let food = generateFood()
let bonusFood = null
let foodsEaten = 0
let currentScore = 0

let bonusTimer = null
const bonusDuration = 5000
const bonusPoints = 3
const bonusFrequency = 5
const normalFoodPoints = 1

let direction = 'right'
let nextDirection = 'right'
let gameInterval;
let gameSpeed = 200
let gameStarted = false
let gameOver = false
let highScore = Number(localStorage.getItem('gameHighScore')) || 0;
highScoreElement.textContent = highScore.toString().padStart(3, '0');

function draw() {
    board.innerHTML = '';
    drawSnake();
    drawFood()
    drawBonusFood()
    updateScore();
}

function drawSnake() {
    snake.forEach((segment) => {
        const snakeElement = createGameElement('div', 'snake');
        setPosition(snakeElement, segment)
        board.appendChild(snakeElement)
    })
}

function createGameElement(tagName, className) {
    const element = document.createElement(tagName)
    element.className = className
    return element
}

function setPosition(element, position) {
    element.style.gridColumn = position.x
    element.style.gridRow = position.y
}

function drawFood() {
    if(!gameStarted) return

        const foodElement = createGameElement('div', 'food');
        setPosition(foodElement, food);
        board.appendChild(foodElement);
}

function drawBonusFood() {
    if(!gameStarted || !bonusFood) return
    const bonusElement = createGameElement('div', 'bonus-food')
    setPosition(bonusElement, bonusFood)
    board.appendChild(bonusElement)
}

function generateFood() {
    const x = Math.floor(Math.random() * gridSize) + 1
    const y = Math.floor(Math.random() * gridSize) + 1
    return { x, y }
}

function samePosition(first, second) {
    return first.x === second.x && first.y === second.y
}

function generateBonusFood() {
    let position = generateFood()
    while(samePosition(position, food)) {
        position = generateFood()
    }
    return position
}

function shouldSpawnBonus() {
    return foodsEaten > 0 && foodsEaten % bonusFrequency === 0 && !bonusFood
}

function spawnBonusFood() {
    clearBonusFood()
    bonusFood = generateBonusFood()
    bonusTimer = setTimeout(() => {
        bonusFood = null
        bonusTimer = null
        draw()
    }, bonusDuration)
}

function clearBonusFood() {
    if(bonusTimer) clearTimeout(bonusTimer)
    bonusTimer = null
    bonusFood = null
}

function move() {
    direction = nextDirection
    const head = { ...snake[0] };

    if(direction === 'up') head.y--
    if(direction === 'down') head.y++
    if(direction === 'left') head.x--
    if(direction === 'right') head.x++

    snake.unshift(head)

    const ateFood = samePosition(head, food)
    const ateBonus = bonusFood && samePosition(head, bonusFood)

    if(ateFood) {
        currentScore += normalFoodPoints
        foodsEaten += 1
        food = generateFood()

        if(shouldSpawnBonus()) spawnBonusFood()

        increaseSpeed()
        restartGameLoop()
    }
    else if(ateBonus) {
        currentScore += bonusPoints
        clearBonusFood()
    }
    else {
        snake.pop()
    }

}

function startGame() {

    if(gameStarted) return

    gameStarted = true
    gameOver = false
    instructionText.style.display = 'none'
    logo.style.display = 'none'
    restartGameLoop()
}

function restartGameLoop() {
    clearInterval(gameInterval)
    gameInterval = setInterval(gameTick, gameSpeed)
}

function gameTick() {
    move()
    checkCollision()
    if(gameStarted) draw()
}

function keyPressListener(event) {
    const key = event.key.toLowerCase()

    if(key === 'tab') {
        event.preventDefault()
        return
    }

    if(['enter', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
        event.preventDefault()
    }

    if(!gameStarted) {
        if(key === 'enter') startGame()
        return
    }

    switch(key) {

        case 'arrowup':
        case 'w':
            if(direction !== 'down') nextDirection = 'up'
        break

        case 'arrowdown':
        case 's':
            if(direction !== 'up') nextDirection = 'down'
        break

        case 'arrowleft':
        case 'a':
            if(direction !== 'right') nextDirection = 'left'
        break

        case 'arrowright':
        case 'd':
            if(direction !== 'left') nextDirection = 'right'
        break
    }
}

document.addEventListener('keydown', keyPressListener)

function increaseSpeed() {

    if(gameSpeed > 150) {
        gameSpeed -= 5;
    }
    else if(gameSpeed > 100) {
        gameSpeed -= 3;
    }
    else if(gameSpeed > 50) {
        gameSpeed -= 2;
    }
    else if(gameSpeed > 25) {
        gameSpeed -= 1;
    }
}

function checkCollision() {
    const head = snake[0];

    if(head.x < 1 || head.x > gridSize || head.y < 1 || head.y > gridSize) {
        resetGame();
    }

    for(let i = 1; i < snake.length; i++) {
        if(head.x === snake[i].x && head.y === snake[i].y) {
            resetGame();
        }
    }
}

function resetGame() {
    updateHighScore()
    stopGame()

    snake = [{ x: 10, y: 10 }]
    food = generateFood()
    clearBonusFood()
    foodsEaten = 0
    currentScore = 0
    direction = 'right'
    nextDirection = 'right'
    gameSpeed = 200
    gameOver = true
    updateScore()
}

function updateScore() {
    score.textContent = currentScore.toString().padStart(3, '0')
}

function stopGame() {
    clearInterval(gameInterval)
    clearBonusFood()
    gameStarted = false
    instructionText.textContent = 'Press Enter To Restart The Game'
    instructionText.style.display = 'block'
    logo.style.display = 'block'
}

function updateHighScore() {
    if(currentScore > highScore) {
        highScore = currentScore
        localStorage.setItem('gameHighScore', highScore)
        highScoreElement.textContent = highScore.toString().padStart(3, '0')
    }
}