// Main Application Logic - Things Nobody Tells You About Solo Travel

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  lucide.createIcons();

  // 2. Preloader Fade Out
  window.addEventListener('load', () => {
    const preloader = document.getElementById('preloader');
    setTimeout(() => {
      preloader.classList.add('fade-out');
      // Trigger entrance animations for Hero
      animateHeroElements();
    }, 1200);
  });

  // 3. Begin Journey Navigation Scroll
  const beginBtn = document.getElementById('begin-btn');
  if (beginBtn) {
    beginBtn.addEventListener('click', () => {
      const introSection = document.getElementById('intro');
      if (introSection) {
        introSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // 4. Dark / Light Mode Toggle
  const themeBtn = document.getElementById('theme-btn');
  const currentTheme = localStorage.getItem('theme') || 'dark';

  if (currentTheme === 'light') {
    document.body.classList.add('light-mode');
    updateThemeIcon(true);
  } else {
    updateThemeIcon(false);
  }

  themeBtn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-mode');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    updateThemeIcon(isLight);
  });

  function updateThemeIcon(isLight) {
    const icon = themeBtn.querySelector('i');
    if (icon) {
      if (isLight) {
        icon.setAttribute('data-lucide', 'moon');
      } else {
        icon.setAttribute('data-lucide', 'sun');
      }
      lucide.createIcons();
    }
  }

  // 5. Reading Progress Bar & Interactive Timeline Tracker
  const progressBar = document.getElementById('reading-progress');
  const timelineProgress = document.getElementById('timeline-scroll-progress');
  const timelineItems = document.querySelectorAll('.timeline-item');

  window.addEventListener('scroll', () => {
    const windowScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (windowScroll / height) * 100;
    
    // Update main progress bar
    if (progressBar) {
      progressBar.style.width = scrolled + '%';
    }

    // Update timeline progress bar and items activation
    updateTimelineOnScroll();
  });

  function updateTimelineOnScroll() {
    const timeline = document.getElementById('timeline');
    if (!timeline) return;

    const rect = timeline.getBoundingClientRect();
    const timelineTop = rect.top + window.scrollY;
    const timelineHeight = rect.height;
    const viewportHeight = window.innerHeight;
    
    // Calculate progress through timeline section
    const startOffset = timelineTop - viewportHeight / 2;
    const endOffset = timelineTop + timelineHeight - viewportHeight / 2;
    const currentScroll = window.scrollY;
    
    let progressPercent = 0;
    if (currentScroll > startOffset) {
      progressPercent = ((currentScroll - startOffset) / (endOffset - startOffset)) * 100;
      progressPercent = Math.min(Math.max(progressPercent, 0), 100);
    }
    
    if (timelineProgress) {
      timelineProgress.style.height = progressPercent + '%';
    }

    // Activate timeline cards as they enter center screen
    timelineItems.forEach(item => {
      const itemRect = item.getBoundingClientRect();
      const triggerPoint = viewportHeight * 0.6; // 60% down screen
      
      if (itemRect.top < triggerPoint) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }

  // 6. Ambient Audio Synth Pad (Web Audio API)
  const audioToggle = document.getElementById('audio-toggle');
  const audioBanner = document.getElementById('audio-banner');
  let audioCtx = null;
  let synthNodes = [];
  let isAudioPlaying = false;

  function initSynth() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Create base oscillators for a minor-major ambient pad progression
    const freqs = [110, 165, 220, 293.66, 329.63]; // A2, E3, A3, D4, E4
    
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.04, audioCtx.currentTime); // keep it soft
    
    // Lowpass filter for warm tone
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, audioCtx.currentTime);
    filter.Q.setValueAtTime(1.5, audioCtx.currentTime);
    
    freqs.forEach(freq => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      // Detune slightly for lush sound
      osc.detune.setValueAtTime((Math.random() - 0.5) * 15, audioCtx.currentTime);
      
      // Fade osc gains individually
      oscGain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      
      // Route
      osc.connect(oscGain);
      oscGain.connect(filter);
      
      osc.start();
      synthNodes.push({ osc, oscGain });
    });

    // LFO to modulate filter frequency (slow ocean breeze effect)
    const lfo = audioCtx.createOscillator();
    const lfoGain = audioCtx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.08, audioCtx.currentTime); // very slow modulation
    lfoGain.gain.setValueAtTime(150, audioCtx.currentTime);   // modulate filter by 150hz
    
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    synthNodes.push({ osc: lfo, oscGain: lfoGain });

    filter.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    
    synthNodes.push({ masterGain });
  }

  audioToggle.addEventListener('click', () => {
    if (!audioCtx) {
      initSynth();
    }
    
    if (isAudioPlaying) {
      // Mute / Pause Context
      audioCtx.suspend();
      isAudioPlaying = false;
      audioToggle.querySelector('i').setAttribute('data-lucide', 'volume-x');
      audioBanner.classList.remove('show');
    } else {
      // Play / Resume Context
      audioCtx.resume();
      isAudioPlaying = true;
      audioToggle.querySelector('i').setAttribute('data-lucide', 'volume-2');
      audioBanner.classList.add('show');
      
      // Hide banner after 5 seconds
      setTimeout(() => {
        audioBanner.classList.remove('show');
      }, 5000);
    }
    lucide.createIcons();
  });

  // 7. GSAP ScrollTrigger Entrance Animations
  function animateHeroElements() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero title revealing
    gsap.from('.hero-tagline', { opacity: 0, y: 20, duration: 1, ease: 'power3.out' });
    gsap.from('.hero-title', { opacity: 0, y: 30, duration: 1.2, delay: 0.3, ease: 'power3.out' });
    gsap.from('.hero-subheadline', { opacity: 0, y: 20, duration: 1.2, delay: 0.6, ease: 'power3.out' });
    gsap.from('.btn-primary', { opacity: 0, y: 15, duration: 1, delay: 0.9, ease: 'power3.out' });

    // Scroll trigger fade triggers for chapters
    const fadeUps = document.querySelectorAll('.fade-in-up');
    fadeUps.forEach(element => {
      gsap.fromTo(element, 
        { opacity: 0, y: 40 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 1.2, 
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            toggleActions: 'play none none none'
          }
        }
      );
    });
  }

  // 8. Chapter 3 Canvas Rain Effect
  const canvas = document.getElementById('rain-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let drops = [];
    const maxDrops = 100;

    function resizeCanvas() {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Drop constructor
    class RainDrop {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * -100;
        this.length = 10 + Math.random() * 20;
        this.speed = 4 + Math.random() * 6;
        this.opacity = 0.1 + Math.random() * 0.3;
      }
      update() {
        this.y += this.speed;
        if (this.y > canvas.height) {
          this.reset();
        }
      }
      draw() {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(142, 154, 175, ${this.opacity})`;
        ctx.lineWidth = 1;
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, this.y + this.length);
        ctx.stroke();
      }
    }

    // Populate drops
    for (let i = 0; i < maxDrops; i++) {
      drops.push(new RainDrop());
    }

    function animateRain() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw background tint matching dark mode
      ctx.fillStyle = 'rgba(7, 11, 25, 0.4)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drops.forEach(drop => {
        drop.update();
        drop.draw();
      });
      requestAnimationFrame(animateRain);
    }
    animateRain();
  }

  // 9. Chapter 4 Interactive Map Path Toggler
  const btnPlanned = document.getElementById('btn-show-planned');
  const btnLost = document.getElementById('btn-show-lost');
  const routePlanned = document.getElementById('route-planned');
  const routeLost = document.getElementById('route-lost');
  const discoveryMarker = document.getElementById('discovery-marker');
  const mapInfoText = document.getElementById('map-info-text');

  if (btnPlanned && btnLost) {
    btnPlanned.addEventListener('click', () => {
      btnPlanned.classList.add('active');
      btnLost.classList.remove('active');
      
      routePlanned.style.display = 'block';
      routeLost.style.display = 'none';
      discoveryMarker.style.display = 'none';
      
      mapInfoText.innerHTML = "The Planned Route represents the clean, linear path you see in brochures and guides. Perfect, straight, and thoroughly predictable.";
    });

    btnLost.addEventListener('click', () => {
      btnLost.classList.add('active');
      btnPlanned.classList.remove('active');
      
      routePlanned.style.display = 'none';
      routeLost.style.display = 'block';
      discoveryMarker.style.display = 'block';
      
      mapInfoText.innerHTML = "<strong>The 'Wrong' Route:</strong> Detouring off path leads you down winding, unplanned lanes. At coordinate (180, 230), you stumble upon a hidden courtyard garden café, totally omitted from Google reviews. The mistake became the trip's highlight.";
    });
  }

  // 10. Chapter 5 Decision Tree Logic
  const decisionResult = document.getElementById('decision-result');
  const decisionBtns = document.querySelectorAll('.decision-btn');

  const scenarios = {
    ask: {
      title: "Choice: Speak to the Local Conductor",
      text: "You take a deep breath, approach a conductor holding a ledger, and point to your ticket. He doesn't speak a word of English, but his eyes soften. He smiles, grabs your hand, and walks you over to the platform opposite. He calls out in Czech to a boarding traveler, asking them to guide you. You get on the train, share a packet of cookies with the friendly local, and arrive safely. <br><br><strong>Lesson:</strong> The world is full of strangers willing to help if you have the courage to ask."
    },
    follow: {
      title: "Choice: Follow the Boarding Crowd",
      text: "You rush along with a large family pushing heavy bags, assuming they must be going toward the capital. Two hours later, you look out the window to see dense forests and small houses. The train pulls into a rural valley terminal—you have taken the local commuter branch! Stranded in a beautiful mountain village, you check in to a small cabin inn and spend a perfect, quiet evening staring at stars. <br><br><strong>Lesson:</strong> Sometimes, the wrong destination is exactly where you needed to end up."
    },
    wait: {
      title: "Choice: Wait for the Ticket Office",
      text: "You decide to stay in the waiting lounge for the local information desk to open. As you sit, you start talking to an older traveler who is also waiting. She shares stories of her own solo trips in the 1980s, giving you survival tips and encouragement. When the desk opens, she helps you translate. <br><br><strong>Lesson:</strong> Patience is an active skill. Quiet waiting times are when connections are made."
    }
  };

  decisionBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const choice = e.target.getAttribute('data-choice');
      const response = scenarios[choice];

      if (response && decisionResult) {
        decisionResult.innerHTML = `<h4>${response.title}</h4><p style="margin-top: 8px;">${response.text}</p>`;
        decisionResult.classList.add('show');
      }
    });
  });

  // 11. Chapter 7 Comparison Slider (Instagram vs Reality)
  const slider = document.getElementById('comparison-slider');
  if (slider) {
    const beforeImg = slider.querySelector('.image-before');
    const sliderBar = slider.querySelector('.slider-bar');
    let active = false;

    function adjustSlider(x) {
      const rect = slider.getBoundingClientRect();
      const position = ((x - rect.left) / rect.width) * 100;
      const clampedPosition = Math.min(Math.max(position, 0), 100);
      
      beforeImg.style.width = clampedPosition + '%';
      sliderBar.style.left = clampedPosition + '%';
    }

    slider.addEventListener('mousedown', () => { active = true; });
    window.addEventListener('mouseup', () => { active = false; });
    
    slider.addEventListener('mousemove', (e) => {
      if (!active) return;
      adjustSlider(e.clientX);
    });

    // Touch Support for mobile
    slider.addEventListener('touchstart', () => { active = true; });
    window.addEventListener('touchend', () => { active = false; });
    slider.addEventListener('touchmove', (e) => {
      if (!active) return;
      adjustSlider(e.touches[0].clientX);
    });
  }

  // 12. Survival Guide Tabs & Checklist Interactivity
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const activePane = document.getElementById(`tab-${tabId}`);
      if (activePane) {
        activePane.classList.add('active');
      }
    });
  });

  // Expandable Tips (Accordion)
  window.toggleTip = function(element) {
    const tipContainer = element.parentElement;
    tipContainer.classList.toggle('open');
  };

  // Checklist Check/Uncheck toggle
  window.toggleChecklist = function(element) {
    element.classList.toggle('checked');
  };

  // 13. Photo Gallery Zoom Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');

  window.openLightbox = function(src, caption) {
    if (lightbox && lightboxImg && lightboxCaption) {
      lightboxImg.src = src;
      lightboxCaption.textContent = caption;
      lightbox.classList.add('open');
    }
  };

  window.closeLightbox = function(event) {
    if (lightbox) {
      // Close only if click is on backdrop or close button
      if (event.target === lightbox || event.target.classList.contains('lightbox-close') || event.target.tagName === 'BUTTON') {
        lightbox.classList.remove('open');
      }
    }
  };

  // 14. Comments System (localStorage Backend)
  const commentForm = document.getElementById('comment-form');
  const commentList = document.getElementById('comment-list');

  const defaultComments = [
    {
      name: "Julia R.",
      date: "June 2, 2026",
      body: "This website hits the nail on the head. My first night in Bangkok was spent crying in my hotel room wondering why I left home. But by day four, I met wonderful people on a food tour and had the time of my life. The loneliness phase is so real but it passes!"
    },
    {
      name: "Marc K.",
      date: "May 28, 2026",
      body: "I got lost in Lisbon without maps because my phone died. Ended up in a tiny Fado tavern listening to locals sing under candlelights. It remains my best travel memory ever. This story is so true."
    }
  ];

  function loadComments() {
    if (!commentList) return;
    
    let comments = JSON.parse(localStorage.getItem('travel_comments'));
    if (!comments) {
      comments = defaultComments;
      localStorage.setItem('travel_comments', JSON.stringify(comments));
    }

    commentList.innerHTML = '';
    comments.forEach(comment => {
      const item = document.createElement('div');
      item.className = 'comment-item';
      
      const initial = comment.name ? comment.name.charAt(0).toUpperCase() : 'U';
      
      item.innerHTML = `
        <div class="comment-user-header">
          <div class="comment-user-info">
            <div class="comment-avatar">${initial}</div>
            <span class="comment-author">${comment.name}</span>
          </div>
          <span class="comment-date">${comment.date}</span>
        </div>
        <p class="comment-text">${comment.body}</p>
      `;
      commentList.appendChild(item);
    });
  }

  if (commentForm) {
    commentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const nameInput = document.getElementById('comment-name');
      const bodyInput = document.getElementById('comment-body');
      
      if (!nameInput.value.trim() || !bodyInput.value.trim()) return;

      const dateOptions = { year: 'numeric', month: 'long', day: 'numeric' };
      const formattedDate = new Date().toLocaleDateString('en-US', dateOptions);

      const newComment = {
        name: nameInput.value.trim(),
        date: formattedDate,
        body: bodyInput.value.trim()
      };

      const comments = JSON.parse(localStorage.getItem('travel_comments')) || defaultComments;
      comments.unshift(newComment); // Add new comment at top
      localStorage.setItem('travel_comments', JSON.stringify(comments));

      loadComments();
      commentForm.reset();
    });
  }

  loadComments();

  // 15. AI Travel Assistant Floating Chat UI
  const aiLauncher = document.getElementById('ai-launcher-btn');
  const aiChatWindow = document.getElementById('ai-chat-window');
  const aiClose = document.getElementById('ai-close-btn');
  const aiForm = document.getElementById('ai-chat-form');
  const aiInput = document.getElementById('ai-input-text');
  const aiMessages = document.getElementById('ai-messages');

  if (aiLauncher && aiChatWindow && aiClose) {
    aiLauncher.addEventListener('click', () => {
      aiChatWindow.classList.toggle('open');
    });

    aiClose.addEventListener('click', () => {
      aiChatWindow.classList.remove('open');
    });
  }

  if (aiForm) {
    aiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const userText = aiInput.value.trim();
      if (!userText) return;

      // Append user message
      appendAiMessage(userText, 'user');
      aiInput.value = '';

      // Trigger bot response after brief delay
      setTimeout(() => {
        const botResponse = getAiTravelResponse(userText);
        appendAiMessage(botResponse, 'assistant');
      }, 700);
    });
  }

  function appendAiMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `ai-msg ai-msg-${sender}`;
    msgDiv.innerHTML = text;
    aiMessages.appendChild(msgDiv);
    
    // Scroll chat to bottom
    aiMessages.scrollTop = aiMessages.scrollHeight;
  }

  function getAiTravelResponse(query) {
    const q = query.toLowerCase();
    
    if (q.includes('safety') || q.includes('safe') || q.includes('danger')) {
      return "<strong>Safety Rule #1:</strong> Never let people know you're alone. If you feel uncomfortable, walk into a busy shop, hotel lobby, or café. Keep your phone charged (always pack a power bank!) and share location with a trusted contact.";
    }
    if (q.includes('lonely') || q.includes('loneliness') || q.includes('sad') || q.includes('miss')) {
      return "Loneliness is standard. When it hits, try to write in a journal, take a walk in a crowded park, or head to a hostel cafe. Joining a local group tour is the easiest way to naturally sit and chat with others!";
    }
    if (q.includes('money') || q.includes('budget') || q.includes('cheap') || q.includes('cost')) {
      return "For budget travel: Prepare your own light meals, use local public transit rather than taxis, and book your trains/flights a month in advance. Use cards like Wise or Revolut to get flat rates with zero transaction fees.";
    }
    if (q.includes('pack') || q.includes('bag') || q.includes('suitcase') || q.includes('gear')) {
      return "Pack light! You don't need 5 pairs of shoes. Pack a high-quality raincoat, a universal adapter, a power bank, comfortable walking sneakers, and two padlocks. Laundry can be easily done abroad.";
    }
    if (q.includes('food') || q.includes('eat') || q.includes('restaurant')) {
      return "Eating alone is a superpower. Start by taking a book to a cozy coffee shop. If restaurants feel awkward, sit at the bar or counter, or sign up for a local street food tour to eat with other travelers.";
    }
    
    return "That's a great question. Solo travel teaches us to trust our instincts. When dealing with " + query + ", try to research local customs in advance, remain observant, and remember that making mistakes is simply part of the journey!";
  }

});
