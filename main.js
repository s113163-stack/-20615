const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const playAgainBtn = document.getElementById('playAgainBtn');

// Game state
let score = 0;
let gameOver = false;
let level = 1;
let nextLevelScore = 100;
let levelSpeedMultiplier = 1;

// Player
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    color: '#fff',
    speed: 7
};

// Bullets
const bullets = [];
const bulletSpeed = 10;

// Planets
const planets = [];
const planetTypes = [
    { type: 'moon', color: '#c0c0c0', score: 10, speed: 2 },
    { type: 'jupiter', color: '#d2a679', score: 20, speed: 2.5 },
    { type: 'saturn', color: '#8B4513', score: 30, speed: 3 }
];

// Meteorites
const meteorites = [];
const meteoriteColor = '#8B4513'; // Brown

// Background Stars
const stars = [];
const numStars = 100;

// Keyboard input handling
const keys = {
    right: false,
    left: false,
    up: false,
    down: false
};

function initStars() {
    for (let i = 0; i < numStars; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.5,
            speed: Math.random() * 0.5 + 0.2
        });
    }
}

function drawStars() {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < stars.length; i++) {
        ctx.beginPath();
        ctx.arc(stars[i].x, stars[i].y, stars[i].radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

function moveStars() {
    for (let i = 0; i < stars.length; i++) {
        stars[i].y += stars[i].speed;
        if (stars[i].y > canvas.height) {
            stars[i].y = 0;
            stars[i].x = Math.random() * canvas.width;
        }
    }
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(0, -player.height / 2);
    ctx.lineTo(player.width / 2, player.height / 2);
    ctx.lineTo(-player.width / 2, player.height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawBullets() {
    ctx.fillStyle = '#ff0';
    for (let i = 0; i < bullets.length; i++) {
        ctx.fillRect(bullets[i].x, bullets[i].y, bullets[i].width, bullets[i].height);
    }
}

function drawPlanets() {
    for (let i = 0; i < planets.length; i++) {
        const planet = planets[i];
        switch (planet.type) {
            case 'moon':
                drawDefaultPlanet(planet);
                break;
            case 'jupiter':
                drawJupiter(planet);
                break;
            case 'saturn':
                drawSaturn(planet);
                break;
            default:
                drawDefaultPlanet(planet);
                break;
        }
    }
}

function drawDefaultPlanet(planet) {
    const radius = planet.width / 2;
    const x = planet.x + radius;
    const y = planet.y + radius;

    // Create a radial gradient
    const gradient = ctx.createRadialGradient(x - radius / 4, y - radius / 4, radius / 8, x, y, radius);
    gradient.addColorStop(0, '#fff'); // Lighter highlight
    gradient.addColorStop(0.5, planet.color);
    gradient.addColorStop(1, shadeColor(planet.color, -50)); // Darker shadow

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Add some craters
    drawCraters(planet);
}

function drawJupiter(planet) {
    const radius = planet.width / 2;
    const x = planet.x + radius;
    const y = planet.y + radius;

    // Create a radial gradient for the base color
    const gradient = ctx.createRadialGradient(x - radius / 4, y - radius / 4, radius / 8, x, y, radius);
    gradient.addColorStop(0, '#fff'); // Lighter highlight
    gradient.addColorStop(0.5, planet.color);
    gradient.addColorStop(1, shadeColor(planet.color, -50)); // Darker shadow

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Draw stripes
    const numStripes = 5;
    ctx.save();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.clip();
    for (let i = 0; i < numStripes; i++) {
        const stripeY = y - radius + (i * 2 * radius / numStripes) + radius / numStripes;
        ctx.fillStyle = shadeColor(planet.color, -20 * (i % 2 === 0 ? 1 : -1) ); // Alternate dark and light stripes
        ctx.fillRect(x - radius, stripeY - radius / numStripes, radius * 2, radius * 2 / numStripes);
    }
    ctx.restore();
}

function drawSaturn(planet) {
    const radius = planet.width / 2;
    const x = planet.x + radius;
    const y = planet.y + radius;

    // Draw the rings first
    ctx.fillStyle = shadeColor(planet.color, -20);
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.8, radius * 0.4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = shadeColor(planet.color, 10);
    ctx.beginPath();
    ctx.ellipse(x, y, radius * 1.6, radius * 0.3, 0.2, 0, Math.PI * 2);
    ctx.fill();


    // Create a radial gradient for the base color
    const gradient = ctx.createRadialGradient(x - radius / 4, y - radius / 4, radius / 8, x, y, radius);
    gradient.addColorStop(0, '#fff'); // Lighter highlight
    gradient.addColorStop(0.5, planet.color);
    gradient.addColorStop(1, shadeColor(planet.color, -50)); // Darker shadow

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawCraters(planet) {
    const radius = planet.width / 2;
    const x = planet.x + radius;
    const y = planet.y + radius;

    for (let i = 0; i < planet.craters.length; i++) {
        const crater = planet.craters[i];
        const craterX = x + crater.x;
        const craterY = y + crater.y;
        
        ctx.fillStyle = shadeColor(planet.color, -30);
        ctx.beginPath();
        ctx.arc(craterX, craterY, crater.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawMeteorites() {
    for (let i = 0; i < meteorites.length; i++) {
        const meteorite = meteorites[i];
        ctx.save();
        ctx.translate(meteorite.x + meteorite.width / 2, meteorite.y + meteorite.height / 2);
        ctx.rotate(meteorite.angle * Math.PI / 180);
        ctx.fillStyle = meteorite.hit ? '#fff' : meteoriteColor;
        ctx.beginPath();
        ctx.moveTo(meteorite.shape[0].x, meteorite.shape[0].y);
        for (let j = 1; j < meteorite.shape.length; j++) {
            ctx.lineTo(meteorite.shape[j].x, meteorite.shape[j].y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

function drawHUD() {
    ctx.fillStyle = '#fff';
    ctx.font = '20px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 10, 25);
    ctx.textAlign = 'right';
    ctx.fillText(`Level: ${level}`, canvas.width - 10, 25);
    ctx.textAlign = 'left'; // Reset alignment
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.font = '50px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    ctx.font = '30px Arial';
    ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 30);
    ctx.textAlign = 'left'; // Reset alignment
    playAgainBtn.style.display = 'block';
}

function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function levelUp() {
    level++;
    nextLevelScore += 100;
    score += 50; // Level up bonus
    levelSpeedMultiplier += 0.2; // Increase speed multiplier
    planets.length = 0; // Clear screen for a break

    // Increase difficulty by shortening spawn interval for planets
    clearInterval(planetSpawner);
    const newInterval = Math.max(150, 800 - (level - 1) * 75);
    planetSpawner = setInterval(spawnPlanet, newInterval);

    // Start or increase difficulty for meteorites
    if (level === 2) {
        meteoriteSpawner = setInterval(spawnMeteorite, 2000); // Start spawning meteorites at level 2
    } else if (level > 2) {
        clearInterval(meteoriteSpawner);
        const newMeteoriteInterval = Math.max(500, 2000 - (level - 2) * 200);
        meteoriteSpawner = setInterval(spawnMeteorite, newMeteoriteInterval);
    }
}

function movePlayer() {
    if (keys.right && player.x < canvas.width - player.width) player.x += player.speed;
    if (keys.left && player.x > 0) player.x -= player.speed;
    if (keys.up && player.y > 0) player.y -= player.speed;
    if (keys.down && player.y < canvas.height - player.height) player.y += player.speed;
}

function moveBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bulletSpeed;
        if (bullets[i].y < 0) bullets.splice(i, 1);
    }
}

function movePlanets() {
    for (let i = planets.length - 1; i >= 0; i--) {
        planets[i].y += planets[i].speed;
        if (planets[i].y > canvas.height) planets.splice(i, 1);
    }
}

function moveMeteorites() {
    for (let i = meteorites.length - 1; i >= 0; i--) {
        meteorites[i].y += meteorites[i].speed;
        meteorites[i].angle += meteorites[i].rotationSpeed;
        if (meteorites[i].y > canvas.height) meteorites.splice(i, 1);
    }
}

function spawnPlanet() {
    const type = planetTypes[Math.floor(Math.random() * planetTypes.length)];
    const size = Math.random() * 30 + 20;
    const x = Math.random() * (canvas.width - size);
    const craters = [];
    if (type.type !== 'jupiter' && type.type !== 'saturn') { // No craters for Jupiter and Saturn
        const numCraters = Math.floor(Math.random() * 3) + 1; // 1 to 3 craters
        for (let i = 0; i < numCraters; i++) {
            const craterRadius = Math.random() * (size / 8) + (size / 16);
            const craterX = (Math.random() - 0.5) * (size - craterRadius * 2);
            const craterY = (Math.random() - 0.5) * (size - craterRadius * 2);
            craters.push({ x: craterX, y: craterY, radius: craterRadius });
        }
    }

    planets.push({
        x: x,
        y: -size,
        width: size,
        height: size,
        color: type.color,
        score: type.score,
        speed: type.speed * levelSpeedMultiplier, // Apply speed multiplier
        craters: craters,
        type: type.type // Add type property
    });
}

function spawnMeteorite() {
    const size = Math.random() * 40 + 30;
    const x = Math.random() * (canvas.width - size);
    const shape = [];
    const numVertices = Math.floor(Math.random() * 5) + 5; // 5 to 9 vertices
    for (let i = 0; i < numVertices; i++) {
        const angle = (i / numVertices) * Math.PI * 2;
        const radius = size / 2 * (Math.random() * 0.4 + 0.8); // 80% to 120% of radius
        shape.push({
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
        });
    }

    meteorites.push({
        x: x,
        y: -size,
        width: size,
        height: size,
        speed: 2,
        shape: shape,
        angle: 0,
        rotationSpeed: Math.random() * 2 - 1 // -1 to 1
    });
}

function detectCollisions() {
    // Bullet-Planet collision
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = planets.length - 1; j >= 0; j--) {
            if (bullets[i] && planets[j] &&
                bullets[i].x < planets[j].x + planets[j].width &&
                bullets[i].x + bullets[i].width > planets[j].x &&
                bullets[i].y < planets[j].y + planets[j].height &&
                bullets[i].y + bullets[i].height > planets[j].y) {
                score += planets[j].score;
                planets.splice(j, 1);
                bullets.splice(i, 1);

                if (score >= nextLevelScore) {
                    levelUp();
                }
            }
        }
    }

    // Player-Planet collision
    for (let i = planets.length - 1; i >= 0; i--) {
        if (player.x < planets[i].x + planets[i].width &&
            player.x + player.width > planets[i].x &&
            player.y < planets[i].y + planets[i].height &&
            player.y + player.height > planets[i].y) {
            gameOver = true;
        }
    }

    // Player-Meteorite collision
    for (let i = 0; i < meteorites.length; i++) {
        if (player.x < meteorites[i].x + meteorites[i].width &&
            player.x + player.width > meteorites[i].x &&
            player.y < meteorites[i].y + meteorites[i].height &&
            player.y + player.height > meteorites[i].y) {
            gameOver = true;
        }
    }

    // Bullet-Meteorite collision
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = 0; j < meteorites.length; j++) {
            if (bullets[i] && !meteorites[j].hit && // Check if not already hit
                bullets[i].x < meteorites[j].x + meteorites[j].width &&
                bullets[i].x + bullets[i].width > meteorites[j].x &&
                bullets[i].y < meteorites[j].y + meteorites[j].height &&
                bullets[i].y + bullets[i].height > meteorites[j].y) {
                bullets.splice(i, 1);
                score -= 5; // Deduct 5 points
                meteorites[j].hit = true; // Mark as hit
                setTimeout(() => {
                    if(meteorites[j]) meteorites[j].hit = false;
                }, 200); // Reset after 200ms
                break; 
            }
        }
    }
}

function update() {
    if (gameOver) {
        drawGameOver();
        clearInterval(planetSpawner);
        clearInterval(meteoriteSpawner);
        return;
    }

    // Logic Updates
    movePlayer();
    moveBullets();
    movePlanets();
    moveMeteorites();
    moveStars();
    detectCollisions();

    // Drawing
    clear();
    drawStars();
    drawPlayer();
    drawBullets();
    drawPlanets();
    drawMeteorites();
    drawHUD();

    requestAnimationFrame(update);
}

function keyDown(e) {
    if (gameOver) return;
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = true;
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = true;
    if (e.key === 'ArrowUp' || e.key === 'w') keys.up = true;
    if (e.key === 'ArrowDown' || e.key === 's') keys.down = true;

    if (e.key === ' ' || e.code === 'Space') {
        bullets.push({
            x: player.x + player.width / 2 - 2.5,
            y: player.y,
            width: 5,
            height: 10
        });
    }
}

function keyUp(e) {
    if (e.key === 'ArrowRight' || e.key === 'd') keys.right = false;
    if (e.key === 'ArrowLeft' || e.key === 'a') keys.left = false;
    if (e.key === 'ArrowUp' || e.key === 'w') keys.up = false;
    if (e.key === 'ArrowDown' || e.key === 's') keys.down = false;
}

// Start the game
initStars();
update();
document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);

let planetSpawner = setInterval(spawnPlanet, 800);
let meteoriteSpawner = null;

function restartGame() {
    // Reset game state
    score = 0;
    gameOver = false;
    level = 1;
    nextLevelScore = 100;
    levelSpeedMultiplier = 1; // Reset speed multiplier

    // Reset player position
    player.x = canvas.width / 2 - 25;
    player.y = canvas.height - 60;

    // Clear arrays
    bullets.length = 0;
    planets.length = 0;
    meteorites.length = 0;

    // Hide the button
    playAgainBtn.style.display = 'none';

    // Restart planet spawner
    clearInterval(planetSpawner);
    planetSpawner = setInterval(spawnPlanet, 800);

    // Clear meteorite spawner
    if (meteoriteSpawner) {
        clearInterval(meteoriteSpawner);
        meteoriteSpawner = null;
    }

    // Restart the game loop
    update();
}

playAgainBtn.addEventListener('click', restartGame);

// Helper function to shade a color
function shadeColor(color, percent) {
    let R = parseInt(color.substring(1, 3), 16);
    let G = parseInt(color.substring(3, 5), 16);
    let B = parseInt(color.substring(5, 7), 16);

    R = parseInt(R * (100 + percent) / 100);
    G = parseInt(G * (100 + percent) / 100);
    B = parseInt(B * (100 + percent) / 100);

    R = (R < 255) ? R : 255;
    G = (G < 255) ? G : 255;
    B = (B < 255) ? B : 255;

    const RR = ((R.toString(16).length === 1) ? '0' + R.toString(16) : R.toString(16));
    const GG = ((G.toString(16).length === 1) ? '0' + G.toString(16) : G.toString(16));
    const BB = ((B.toString(16).length === 1) ? '0' + B.toString(16) : B.toString(16));

    return '#' + RR + GG + BB;
}
