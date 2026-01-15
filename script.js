let slideIndex = 1;
// Only initialize carousel if slides exist
if (document.getElementsByClassName("carousel-slide").length > 0) {
  showSlides(slideIndex);
}

// Next/previous controls
function moveSlide(n) {
  showSlides(slideIndex += n);
}

function showSlides(n) {
  let i;
  let slides = document.getElementsByClassName("carousel-slide");

  if (slides.length === 0) return;

  if (n > slides.length) { slideIndex = 1 }
  if (n < 1) { slideIndex = slides.length }

  for (i = 0; i < slides.length; i++) {
    slides[i].style.display = "none";
    slides[i].className = slides[i].className.replace(" active", "");
  }

  slides[slideIndex - 1].style.display = "block";
  slides[slideIndex - 1].className += " active";
}

// Optional: Auto play
// setInterval(() => { moveSlide(1); }, 5000);

// Chatbot Logic
const chatToggle = document.getElementById('chatToggle');
const chatWindow = document.getElementById('chatWindow');
const chatClose = document.getElementById('chatClose');
const chatBody = document.getElementById('chatBody');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const typingIndicator = document.getElementById('typingIndicator');

if (chatToggle && chatWindow && chatClose) {
  chatToggle.addEventListener('click', () => {
    chatWindow.classList.toggle('hidden');
    chatToggle.classList.toggle('active');
    if (!chatWindow.classList.contains('hidden')) {
      chatInput.focus();
    }
  });

  chatClose.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
    chatToggle.classList.remove('active');
  });

  // Knowledge Base with Rich Cards
  const createGuideCard = (name, specialty, phone, email) => `
    <div class="guide-card">
      <div class="guide-info">
        <i class="fas fa-user-circle"></i>
        <div>
          <h5>${name}</h5>
          <span>${specialty}</span>
        </div>
      </div>
      <div class="guide-contact">
        <div><i class="fas fa-phone"></i> ${phone}</div>
        <div><i class="fas fa-envelope"></i> ${email}</div>
      </div>
    </div>
  `;

  const botAnswers = {
    "مرحبا": "أهلاً بك! أنا مساعد جذور، كيف يمكنني مساعدتك اليوم؟",
    "العلا": "بالتأكيد! إليك بعض المرشدين السياحيين المتخصصين في آثار العلا:<br>" +
      createGuideCard("أحمد بن سعد المالكي", "متخصص في آثار العلا والدرعية", "+966 50 123 4567", "ahmed.malki@guides.sa") +
      createGuideCard("فهد الشمري", "خبير في مسارات جبال العلا", "+966 55 222 3333", "fahad.s@guides.sa"),
    "الدرعية": "في الدرعية، نوصي بهؤلاء المرشدين لرحلة تاريخية مميزة:<br>" +
      createGuideCard("سعد بن محمد", "متخصص في تاريخ حي الطريف", "+966 54 321 0000", "saad.m@guides.sa"),
    "جدة": "لزيارة جدة التاريخية (البلد)، إليك أفضل الخبراء:<br>" +
      createGuideCard("سارة عبدالله", "متخصصة في العمارة الحجازية والرواشين", "+966 55 987 6543", "sara.a@guides.sa"),
    "مساعدة": "يمكنني تزويدك بمعلومات عن المواقع التاريخية، توجيهك للمرشدين السياحيين، أو شرح كيفية استخدام أقسام الموقع.",
    "مرشد": "نوفر لك قائمة بمرشدين مرخصين ومحترفين في كل مناطق المملكة. هل تبحث عن مرشد في (العلا، جدة، الدرعية، أو منطقة أخرى)؟",
    "الواقع المعزز": "تتيح لك تقنية الواقع المعزز تصوير المعالم التاريخية من حولك ليتعرف البوت عليها ويزودك بمعلومات تاريخية مفصلة عنها!",
    "شكرا": "العفو! أنا دائماً هنا لخدمتك في رحلة اكتشاف جذورنا.",
    "default": "عذراً، لم أفهم سؤالك تماماً. يمكنك سؤالي عن (العلا، الدرعية، جدة، المساعدة، أو الواقع المعزز)."
  };

  const appendMessage = (text, type) => {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}-message`;
    msgDiv.innerHTML = text; // Changed to innerHTML for rich cards
    chatBody.insertBefore(msgDiv, typingIndicator);
    chatBody.scrollTop = chatBody.scrollHeight;
  };

  const handeSubmit = () => {
    const text = chatInput.value.trim();
    if (!text) return;

    appendMessage(text, 'user');
    chatInput.value = '';

    // Show Typing
    typingIndicator.style.display = 'flex';
    chatBody.scrollTop = chatBody.scrollHeight;

    setTimeout(() => {
      typingIndicator.style.display = 'none';
      let response = botAnswers["default"];
      for (let key in botAnswers) {
        if (text.includes(key)) {
          response = botAnswers[key];
          break;
        }
      }
      appendMessage(response, 'bot');
    }, 1500);
  };

  chatSend.addEventListener('click', handeSubmit);
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handeSubmit();
  });
}

// ================== MAP PAGE LOGIC ==================

// === SPA Navigation ===
function showSection(sectionId) {
  // Hide all sections
  const sections = document.querySelectorAll('.spa-section');
  if (sections.length === 0) return; // Not on map page

  sections.forEach(sec => {
    sec.classList.remove('active-section');
  });

  // Show target section
  const target = document.getElementById(sectionId);
  if (target) {
    target.classList.add('active-section');
  }

  // Refresh Map if showing map (Leaflet needs this to handle container resize)
  if (sectionId === 'map-interface' && typeof map !== 'undefined' && map) {
    setTimeout(() => map.invalidateSize(), 100);
  }
}

// === Map Initialization ===
let map;

const sites = [
  {
    id: 'alula',
    name: 'العلا',
    coords: [26.3190, 30],
    desc: 'العلا لم تكن موطناً لحضارة واحدة، بل كانت محطة رئيسية لأكثر من 7,000 عام من الاستيطان البشري.',
    image: 'images/alula.png',
  },
  {
    id: 'diriyah',
    name: 'الدرعية',
    coords: [23.15, 45.5750],
    desc: 'مهد الدولة السعودية الأولى ومنارة الثقافة والتراث.',
    image: 'images/diriyah.jpg',
  },
  {
    id: 'jeddah',
    name: 'جدة التاريخية',
    coords: [22.7858, 39.9925],
    desc: 'حي "البلد" التاريخي، مركز جدة القديم والمدرج ضمن قائمة اليونسكو، يشتهر بعمارته الحجازية الفريدة ورواشينه الخشبية العريقة.',
    image: 'images/jeddah.jpg',
  },
  {
    id: 'alahsa',
    name: 'واحة الأحساء',
    coords: [23.9294, 49.6226],
    desc: 'أكبر واحة نخيل في العالم، تجمع بين التراث الزراعي والطبيعة الساحرة.',
    image: 'images/alahsa.jpg',
  },
  {
    id: 'jubbah',
    name: 'جبة وشويمس',
    coords: [26.0333, 41.3167],
    desc: 'متحف مفتوح للفنون الصخرية يعود لآلاف السنين.',
    image: 'images/jubbah_preview.png',
  },
  {
    id: 'alfaw',
    name: 'قرية الفاو',
    coords: [20.2801, 45.6481],
    desc: 'عاصمة مملكة كندة الأثرية، تقع على حافة الربع الخالي.',
    image: 'images/alfaw.jpg',
  },
  {
    id: 'masmak',
    name: 'قصر المصمك',
    coords: [23.6312, 45.3134],
    desc: 'شاهد على استعادة الرياض وتوحيد المملكة.',
    image: 'images/masmak.jpg',
  },
  {
    id: 'rijal',
    name: 'رجال ألمع',
    coords: [19.9166, 42.3013],
    desc: 'قرية تراثية تتميز بمبانيها الحجرية الملونة وسط الجبال.',
    image: 'images/rijal.jpg',
  }
];

async function initMap() {
  if (!document.getElementById('map')) return;

  // Initialize map
  map = L.map('map', {
    zoomControl: false,
    attributionControl: false,
    minZoom: 5,
    maxZoom: 8,
    crs: L.CRS.EPSG3857
  }).setView([24.0, 45.0], 6);

  // Define bounds for Saudi Arabia
  const imageBounds = [[15.5, 34.0], [32.5, 56.0]];

  // Add the user's stylized map image
  L.imageOverlay('images/saudi_map_wooden.png', imageBounds).addTo(map);
  map.fitBounds(imageBounds);

  // Markers
  sites.forEach(site => {
    const icon = L.divIcon({
      className: 'custom-pin',
      html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="40" height="40" fill="#006C35" stroke="white" stroke-width="2" style="filter: drop-shadow(0 4px 4px rgba(0,0,0,0.4));">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                <circle cx="12" cy="9" r="2.5" fill="white"/>
            </svg>`,
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      tooltipAnchor: [0, -35]
    });

    const marker = L.marker(site.coords, { icon: icon }).addTo(map);
    marker.setZIndexOffset(1000);

    marker.on('click', () => {
      openPreviewModal(site);
    });

    marker.bindTooltip(site.name, {
      permanent: false,
      direction: 'top',
      offset: [0, 0],
      className: 'site-tooltip'
    });
  });
}

function openPreviewModal(site) {
  const modal = document.getElementById('preview-modal');
  if (!modal) return;
  document.getElementById('preview-title').innerText = site.name;
  document.getElementById('preview-desc').innerText = site.desc;
  document.getElementById('preview-img').src = site.image;
  modal.classList.add('open');
}

function closePreviewModal() {
  const modal = document.getElementById('preview-modal');
  if (modal) modal.classList.remove('open');
}

document.addEventListener('DOMContentLoaded', () => {
  initMap();
  // Default to map interface if on map page
  if (document.getElementById('map-interface')) {
    showSection('map-interface');
  }
});

// ================== ACCESSIBILITY LOGIC ==================

const accessToggle = document.getElementById('accessToggle');
const accessMenu = document.getElementById('accessMenu');

if (accessToggle && accessMenu) {
  accessToggle.addEventListener('click', () => {
    accessMenu.classList.toggle('show');
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!accessToggle.contains(e.target) && !accessMenu.contains(e.target)) {
      accessMenu.classList.remove('show');
    }
  });
}

// Accessibility Actions
function toggleContrast() {
  document.body.classList.toggle('high-contrast');
  localStorage.setItem('highContrast', document.body.classList.contains('high-contrast'));
}

function toggleFontSize() {
  document.body.classList.toggle('large-font');
  localStorage.setItem('largeFont', document.body.classList.contains('large-font'));
}


function readPage() {
  // Check if speaking
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    return;
  }

  // Get text from main content sections
  const sections = document.querySelectorAll('h1, h2, h3, p');
  let fullText = "";
  sections.forEach(s => {
    if (s.offsetParent !== null) { // only visible elements
      fullText += s.innerText + ". ";
    }
  });

  const utterance = new SpeechSynthesisUtterance(fullText);
  utterance.lang = 'ar-SA';
  utterance.rate = 0.9;
  window.speechSynthesis.speak(utterance);
}

// Load saved accessibility settings
document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('highContrast') === 'true') document.body.classList.add('high-contrast');
  if (localStorage.getItem('largeFont') === 'true') document.body.classList.add('large-font');
});


let lastScrollY = window.scrollY;
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
    if (window.scrollY > lastScrollY) {
        // نازل
        navbar.style.transform = "translate(-50%, -150%)";
    } else {
        // طالع
        navbar.style.transform = "translate(-50%, 0)";
    }
    lastScrollY = window.scrollY;
});

