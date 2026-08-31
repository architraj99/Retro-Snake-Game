const board = document.querySelector('#game-board')
const instructionText = document.querySelector('#instructions')
const logo = document.querySelector('#logo')
const score = document.querySelector('#score')
const highScoreElement = document.querySelector('#highScore')

const gridSize = 20
let snake = [{ x: 10, y: 10 }]
let food = generateFood()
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
    drawfood();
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

function drawfood() {
    if(gameStarted) {
        const foodElement = createGameElement('div', 'food');
        setPosition(foodElement, food);
        board.appendChild(foodElement);
    }
}

function generateFood() {
    const x = Math.floor(Math.random() * gridSize) + 1
    const y = Math.floor(Math.random() * gridSize) + 1
    return { x, y }
}

function move() {
    direction = nextDirection
    const head = { ...snake[0] };

    switch(direction) {
        case 'up': 
        head.y--;
        break;

        case 'down':
        head.y++;
        break;

        case 'left':
        head.x--;
        break;

        case 'right':
        head.x++;
        break;

    }

    snake.unshift(head)
    if(head.x === food.x && head.y === food.y) {
        food = generateFood();
        increaseSpeed();
        clearInterval(gameInterval);

        gameInterval = setInterval(() => {
            move()
            checkCollision()
            draw()
        }, gameSpeed);
    }

    else{
        snake.pop();
    }
}

function startGame() {

    if(gameStarted) return

    gameStarted = true
    gameOver = false
    instructionText.style.display = 'none'
    logo.style.display = 'none'
    gameInterval = setInterval(() => {
        move()
        checkCollision()
        draw()
    }, gameSpeed)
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

    console.log(gameSpeed)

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