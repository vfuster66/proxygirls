// Bouton pour remonter en haut de la page
document.addEventListener("DOMContentLoaded", function() {
    let backToTopBtn = document.getElementById("backToTopBtn");

    if (backToTopBtn) {
        window.onscroll = function() {
            if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
                backToTopBtn.style.display = "block";
            } else {
                backToTopBtn.style.display = "none";
            }
        };

        backToTopBtn.onclick = function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };
    } else {
        console.error("Bouton 'Retour en haut' non trouvé !");
    }
});

// Effet machine à ecrire
document.addEventListener("DOMContentLoaded", function() {
    const text = "Ada Lovelace est une pionnière de la science informatique. Elle est principalement connue pour avoir réalisé le premier véritable programme informatique, lors de son travail sur un ancêtre de l’ordinateur : la machine analytique de Charles Babbage.";
    let index = 0;

    function typeWriter() {
        if (index < text.length) {
            document.querySelector('.left-content p').innerHTML += text.charAt(index);
            index++;
            setTimeout(typeWriter, 50);
        }
    }

    let observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                typeWriter();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    let section = document.querySelector('.femme');
    observer.observe(section);
});

// Modal
let modal = document.getElementById("myModal");
let modalImg = document.getElementById("img01");
let imgTrigger = document.querySelector(".budget-participatif");
let closeBtn = document.querySelector(".close");

modal.style.display = "none";

if (imgTrigger) {
    imgTrigger.onclick = function(e) {
        e.preventDefault();
        modal.style.display = "flex";
        modalImg.src = "./assets/img/bp_flyer.png";
    };
}

if (closeBtn) {
    closeBtn.onclick = function() {
        modal.style.display = "none";
    };
}

window.onclick = function(event) {
    if (event.target === modal) {
        modal.style.display = "none";
    }
};

// Gestion du formulaire de contact
document.querySelector("form").addEventListener("submit", function(e) {
    e.preventDefault();
    
    let name = document.getElementById("name").value.trim();
    let firstname = document.getElementById("firstname").value.trim();
    let email = document.getElementById("email").value.trim();
    let message = document.getElementById("message").value.trim();
    
    if (!name || !firstname || !email || !message) {
        alert("Tous les champs sont obligatoires.");
        return;
    }
    
    let emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    if (!emailPattern.test(email)) {
        alert("Veuillez entrer une adresse email valide.");
        return;
    }

    this.submit();
});

document.querySelector("form").addEventListener("submit", function(e) {
    e.preventDefault();

    let formData = new FormData(this);

    fetch("URL_DU_SERVEUR", {
        method: "POST",
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert("Votre message a été envoyé avec succès !");
            this.reset();
        } else {
            alert("Une erreur est survenue. Merci de réessayer.");
        }
    })
    .catch(error => {
        console.error("Erreur :", error);
        alert("Une erreur est survenue.");
    });
});

// licorne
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

licorne.addEventListener('animationiteration', function() {
    setInterval(() => {
        const x = licorne.offsetLeft + 50;
        const y = licorne.offsetTop + (licorne.height / 2);
        createSparkle(x, y);
    }, 200);
});

