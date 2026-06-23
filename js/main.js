document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 0. MENU MOBILE (Hambúrguer)
    // ==========================================
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const closeMenuBtn = document.getElementById('closeMenuBtn');
    const mobileMenuSidebar = document.getElementById('mobileMenuSidebar');
    const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
    const navLinks = document.querySelectorAll('.nav-link');

    const openMenu = () => {
        mobileMenuOverlay.classList.remove('hidden');
        // Pequeno delay para a animação de opacidade funcionar
        setTimeout(() => {
            mobileMenuOverlay.classList.remove('opacity-0');
            mobileMenuSidebar.classList.remove('-translate-x-full');
        }, 10);
        document.body.style.overflow = 'hidden'; // Impede scroll do body
    };

    const closeMenu = () => {
        mobileMenuSidebar.classList.add('-translate-x-full');
        mobileMenuOverlay.classList.add('opacity-0');
        setTimeout(() => {
            mobileMenuOverlay.classList.add('hidden');
        }, 300); // Tempo da transição
        document.body.style.overflow = '';
    };

    if (mobileMenuBtn && closeMenuBtn) {
        mobileMenuBtn.addEventListener('click', openMenu);
        closeMenuBtn.addEventListener('click', closeMenu);
        mobileMenuOverlay.addEventListener('click', closeMenu);
        
        // Fecha o menu ao clicar num link
        navLinks.forEach(link => {
            link.addEventListener('click', closeMenu);
        });
    }

    // ==========================================
    // 1. ANIMAÇÕES DE SCROLL
    // ==========================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    animatedElements.forEach(el => scrollObserver.observe(el));


    // ==========================================
    // 2. LÓGICA DO CARROSSEL
    // ==========================================
    const track = document.getElementById('carouselTrack');
    const slides = track ? Array.from(track.children) : [];
    const nextButton = document.getElementById('nextBtn');
    const prevButton = document.getElementById('prevBtn');
    const dotsNav = document.getElementById('carouselDots');
    
    if (track && slides.length > 0) {
        const dots = Array.from(dotsNav.children);
        let currentSlideIndex = 0;
        let autoPlayInterval;

        let isDragging = false;
        let startPos = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;
        let animationID;

        const updateSlidePosition = () => {
            currentTranslate = currentSlideIndex * -100;
            prevTranslate = currentTranslate;
            track.style.transform = `translateX(${currentTranslate}%)`;
            
            dots.forEach(dot => {
                dot.classList.remove('bg-brand-DEFAULT', 'scale-110');
                dot.classList.add('bg-white/60');
            });
            dots[currentSlideIndex].classList.remove('bg-white/60');
            dots[currentSlideIndex].classList.add('bg-brand-DEFAULT', 'scale-110'); 
        };

        const nextSlide = () => {
            currentSlideIndex = (currentSlideIndex === slides.length - 1) ? 0 : currentSlideIndex + 1;
            updateSlidePosition();
        };

        const prevSlide = () => {
            currentSlideIndex = (currentSlideIndex === 0) ? slides.length - 1 : currentSlideIndex - 1;
            updateSlidePosition();
        };

        nextButton.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });

        prevButton.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });

        dotsNav.addEventListener('click', e => {
            const targetDot = e.target.closest('button');
            if (!targetDot) return;
            currentSlideIndex = parseInt(targetDot.dataset.index);
            updateSlidePosition();
            resetAutoPlay();
        });

        const touchStart = (index) => (event) => {
            isDragging = true;
            startPos = getPositionX(event);
            animationID = requestAnimationFrame(animation);
            track.classList.add('is-dragging');
            clearInterval(autoPlayInterval);
        };

        const touchMove = (event) => {
            if (isDragging) {
                const currentPosition = getPositionX(event);
                const diff = currentPosition - startPos;
                const viewportWidth = track.clientWidth;
                const diffPercent = (diff / viewportWidth) * 100;
                
                let newTranslate = prevTranslate + diffPercent;
                if(newTranslate > 10) newTranslate = 10; 
                if(newTranslate < -((slides.length-1)*100) - 10) newTranslate = -((slides.length-1)*100) - 10; 
                
                track.style.transform = `translateX(${newTranslate}%)`;
            }
        };

        const touchEnd = () => {
            isDragging = false;
            cancelAnimationFrame(animationID);
            track.classList.remove('is-dragging');

            const transformMatrix = window.getComputedStyle(track).getPropertyValue('transform');
            let currentXPos = 0;
            if (transformMatrix !== 'none') {
                currentXPos = parseInt(transformMatrix.split(',')[4].trim());
            }
            
            const viewportWidth = track.clientWidth;
            const movedByPercent = (currentXPos / viewportWidth) * 100;

            const diff = movedByPercent - prevTranslate;

            if (diff < -20 && currentSlideIndex < slides.length - 1) currentSlideIndex += 1;
            if (diff > 20 && currentSlideIndex > 0) currentSlideIndex -= 1;

            updateSlidePosition();
            startAutoPlay();
        };

        const getPositionX = (event) => {
            return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
        };

        const animation = () => {
            if (isDragging) requestAnimationFrame(animation);
        };

        track.addEventListener('touchstart', touchStart(currentSlideIndex), {passive: true});
        track.addEventListener('touchmove', touchMove, {passive: true});
        track.addEventListener('touchend', touchEnd);
        
        track.addEventListener('mousedown', touchStart(currentSlideIndex));
        track.addEventListener('mousemove', touchMove);
        track.addEventListener('mouseup', touchEnd);
        track.addEventListener('mouseleave', () => { if(isDragging) touchEnd() });

        const startAutoPlay = () => {
            autoPlayInterval = setInterval(nextSlide, 5000); 
        };

        const resetAutoPlay = () => {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        };

        startAutoPlay();
    }


    // ==========================================
    // 3. LÓGICA DA VITRINE DE PRODUTOS
    // ==========================================
    const treatmentCards = document.querySelectorAll('.treatment-card');
    
    treatmentCards.forEach(card => {
        card.addEventListener('click', function() {
            treatmentCards.forEach(c => c.classList.remove('selected'));
            this.classList.add('selected');

            const treatmentName = this.dataset.treatment;
            const selectTratamento = document.getElementById('tratamento');
            
            if (selectTratamento) {
                selectTratamento.value = treatmentName;
                selectTratamento.classList.remove('input-error');
            }

            const formSection = document.getElementById('agendar');
            if (formSection) {
                const headerHeight = 80; 
                const elementPosition = formSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                setTimeout(() => {
                    const nomeInput = document.getElementById('nome');
                    nomeInput.focus();
                    nomeInput.classList.add('ring-4', 'ring-brand-DEFAULT/50');
                    setTimeout(() => nomeInput.classList.remove('ring-4', 'ring-brand-DEFAULT/50'), 1500);
                }, 600);
            }
        });
    });


    // ==========================================
    // 4. LÓGICA DO FORMULÁRIO (WhatsApp)
    // ==========================================
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        const inputs = contactForm.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                input.classList.remove('input-error');
            });
            input.addEventListener('change', () => {
                input.classList.remove('input-error');
            });
        });

        contactForm.addEventListener('submit', function(event) {
            event.preventDefault();

            const nomeInput = document.getElementById('nome');
            const tratamentoSelect = document.getElementById('tratamento');
            const dataEventoInput = document.getElementById('data_evento');
            
            const nome = nomeInput.value.trim();
            const tratamento = tratamentoSelect.value;
            const dataEvento = dataEventoInput.value;
            
            let hasError = false;

            if (!nome) {
                nomeInput.classList.add('input-error');
                hasError = true;
            }

            if (!tratamento) {
                tratamentoSelect.classList.add('input-error');
                hasError = true;
            }

            if (!dataEvento) {
                dataEventoInput.classList.add('input-error');
                hasError = true;
            }

            if (hasError) {
                if(!nome) nomeInput.focus();
                else if(!tratamento) tratamentoSelect.focus();
                else dataEventoInput.focus();
                return;
            }

            // Formata data de AAAA-MM-DD para DD/MM/AAAA
            const dataParts = dataEvento.split('-');
            const dataFormatada = `${dataParts[2]}/${dataParts[1]}/${dataParts[0]}`;

            // Mensagem personalizada para Confeitaria
            const mensagemBase = `Olá! Meu nome é *${nome}* e gostaria de encomendar: *${tratamento}*.\nA data do evento/retirada é: *${dataFormatada}*.\nPodemos conversar sobre os detalhes?`;
            const encodedMessage = encodeURIComponent(mensagemBase);
            const phone = "5511999999999"; 
            
            const whatsappUrl = `https://api.whatsapp.com/send?phone=${phone}&text=${encodedMessage}`;
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const textoOriginal = submitBtn.innerHTML;
            
            submitBtn.innerHTML = `<svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Conectando ao WhatsApp...`;
            submitBtn.classList.add('opacity-90', 'cursor-not-allowed');
            
            setTimeout(() => {
                window.open(whatsappUrl, '_blank');
                setTimeout(() => {
                    submitBtn.innerHTML = textoOriginal;
                    submitBtn.classList.remove('opacity-90', 'cursor-not-allowed');
                    treatmentCards.forEach(c => c.classList.remove('selected'));
                    this.reset();
                }, 1000);
            }, 800);
        });
    }

});
