const scene = document.querySelector('.scene');
const licorne = document.querySelector('.licorne');

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.classList.add('sparkle');
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    scene.appendChild(sparkle);

    setTimeout(() => {
        sparkle.remove();
    }, 1000);
}

// Déplacement de la licorne
licorne.addEventListener('animationiteration', function() {
    setInterval(() => {
        const x = licorne.offsetLeft + 50;
        const y = licorne.offsetTop + (licorne.height / 2);
        createSparkle(x, y);
    }, 200);
});