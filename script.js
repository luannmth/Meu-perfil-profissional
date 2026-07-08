// ==========================================
// 1. CONFIGURAÇÕES E REFERÊNCIAS
// ==========================================
const MODO_EVENTO = true; // TRUE = Regressiva | FALSE = 
const DATA_CONVERSA_ORIGINAL = "2026-07-15T00:00:00";
const DATA_ENCONTRO = "2030-07-15T11:00:00"; 

// Firebase e Elementos da Interface
const streakRef = database.ref('streak_data');
const heartBtn = document.getElementById('heart-btn');
const counterDisplay = document.getElementById('streak-counter');
const msgDisplay = document.getElementById('streak-msg');

// ==========================================
// 2. FUNÇÕES DE DATA E TEMPO (Fuso Horário BR)
// ==========================================

function getToday() {
    // Garante que o dia vire exatamente à meia-noite de Brasília
    return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}

function getFullTime() { 
    return new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }); 
}

function atualizarRelogio() {
    const agora = new Date().getTime();
    let dataAlvo;
    const tituloElemento = document.getElementById("titulo-contador");

    if (MODO_EVENTO) {
        dataAlvo = new Date(DATA_ENCONTRO).getTime();
        if (tituloElemento) tituloElemento.innerText = "Contando as dias pro hexa!";
    } else {
        dataAlvo = new Date(DATA_CONVERSA_ORIGINAL).getTime();
        if (tituloElemento) tituloElemento.innerText = "Falta pouco!";
    }

    let diferenca = MODO_EVENTO ? dataAlvo - agora : agora - dataAlvo;

    if (MODO_EVENTO && diferenca < 0) {
        if (tituloElemento) tituloElemento.innerText = "Chegou a hora! ❤️";
        diferenca = 0;
    }

    // Cálculos básicos de tempo
    const segundos = Math.floor((diferenca / 1000) % 60);
    const minutos = Math.floor((diferenca / (1000 * 60)) % 60);
    const horas = Math.floor((diferenca / (1000 * 60 * 60)) % 24);
    
    // CORREÇÃO AQUI: Agora calcula anos, meses e dias para AMBOS os modos
    const totalDias = Math.floor(diferenca / (1000 * 60 * 60 * 24));
    const anos = Math.floor(totalDias / 365);
    const meses = Math.floor((totalDias % 365) / 30);
    const dias = (totalDias % 365) % 30;

    const setElement = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.innerText = val.toString().padStart(2, '0');
    };

    setElement("anos", anos);
    setElement("meses", meses);
    setElement("dias", dias);
    setElement("horas", horas);
    setElement("minutos", minutos);
    setElement("segundos", segundos);
}

// Inicia o loop do relógio
setInterval(atualizarRelogio, 1000);
atualizarRelogio();

// ==========================================
// 3. LÓGICA DO FIREBASE (CORAÇÃO/STREAK)
// ==========================================

streakRef.on('value', (snapshot) => {
    const data = snapshot.val() || { count: 0, lastDate: "" };
    if (counterDisplay) counterDisplay.innerText = data.count || 0;
    
    if (data.lastDate === getToday() && data.count > 0) {
        heartBtn?.classList.add('active');
    } else {
        heartBtn?.classList.remove('active');
    }
});

heartBtn?.addEventListener('click', () => {
    const today = getToday();
    streakRef.once('value').then((snapshot) => {
        const data = snapshot.val() || { count: 0, lastDate: "" };
        
        // A trava de segurança abaixo agora está ativa novamente:
        if (data.lastDate !== today) { 
            streakRef.update({
                count: (data.count || 0) + 1,
                lastDate: today,
                lastClickFull: getFullTime()
            });
            mostrarMensagemFlutuante("Sequência atualizada! ❤️");
        } else {
            mostrarMensagemFlutuante("Já clicou!");
        }
    });
});
function mostrarMensagemFlutuante(texto) {
    const msg = document.getElementById('heart-message');
    if (msg) {
        msg.innerText = texto;
        msg.classList.add('show');
        setTimeout(() => msg.classList.remove('show'), 3000);
    }
}

// ==========================================
// 4. INTERFACE (REVEAL E CHUVA)
// ==========================================

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('active');
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

setInterval(() => {
    const container = document.getElementById('hearts');
    if (!container) return;
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.innerHTML = '💻';
    heart.style.left = Math.random() * 100 + '%';
    heart.style.animationDuration = (Math.random() * 3 + 3) + 's';
    container.appendChild(heart);
    setTimeout(() => heart.remove(), 6000);
}, 500);

// ==========================================
// 5. CARROSSEL (AUTO + MANUAL + INDICADORES)
// ==========================================

let currentSlide = 0;
const carousel = document.getElementById('carousel');
const items = document.querySelectorAll('.carousel-item');
const totalSlides = items.length;
const indicatorsContainer = document.getElementById('carousel-indicators');

// --- CRIAÇÃO DINÂMICA DAS BOLINHAS ---
items.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (index === 0) dot.classList.add('active'); // Primeira começa ativa
    dot.addEventListener('click', () => {
        currentSlide = index;
        updateSlide();
        resetTimer();
    });
    indicatorsContainer?.appendChild(dot);
});

function updateSlide() {
    if (!carousel) return;
    
    // Move o carrossel
    carousel.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    // Atualiza as bolinhas
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
}

// Funções de navegação
function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateSlide();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    updateSlide();
}

// Intervalo Automático
let autoSlideInterval = setInterval(nextSlide, 5000);

function resetTimer() {
    clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(nextSlide, 5000);
}

// --- EVENTOS DE TOQUE E MOUSE (Igual ao anterior) ---
let touchStartX = 0;
let touchEndX = 0;

carousel?.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, {passive: true});
carousel?.addEventListener('touchend', (e) => { touchEndX = e.changedTouches[0].screenX; handleSwipe(); }, {passive: true});

carousel?.addEventListener('mousedown', (e) => { touchStartX = e.screenX; carousel.style.cursor = 'grabbing'; });
carousel?.addEventListener('mouseup', (e) => { touchEndX = e.screenX; carousel.style.cursor = 'grab'; handleSwipe(); });

function handleSwipe() {
    const threshold = 50;
    if (touchStartX - touchEndX > threshold) { nextSlide(); resetTimer(); }
    else if (touchEndX - touchStartX > threshold) { prevSlide(); resetTimer(); }
}

// ==========================================
// CONTROLE DE MÚSICA (VERSÃO FINAL E REAL)
// ==========================================
const player = document.getElementById('spotify-player');

if (player) {
    // O link extraído do seu iframe (entre aspas)
    const linkBase = "https://open.spotify.com/embed/track/1Z2CgJ3mxCRXnT4jacGxFf?utm_source=generator"; 
    
    // Como já tem um "?" no link, usamos o "&" para o controle de versão
    player.src = linkBase + "&v=" + Date.now();
}
