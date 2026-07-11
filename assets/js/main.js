/**
 * AGHA Corporate Website - Main JavaScript
 * Initializes all modules and handles global functionality
 */

class App {
    constructor() {
        this.init();
    }
    
    init() {
        this.initLoadingScreen();
        this.initScrollProgress();
        this.initBackToTop();
        this.initLazyLoading();
        this.initAccordion();
        this.initCarousel();
        this.initTabSystem();
        this.initModal();
    }
    
    /**
     * Loading Screen
     */
    initLoadingScreen() {
        const loadingScreen = document.querySelector('.loading-screen');
        
        if (!loadingScreen) return;
        
        window.addEventListener('load', () => {
            setTimeout(() => {
                loadingScreen.classList.add('loading-screen--hidden');
                
                // Remove from DOM after animation
                setTimeout(() => {
                    loadingScreen.remove();
                }, 500);
            }, 500);
        });
    }
    
    /**
     * Scroll Progress Indicator
     */
    initScrollProgress() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        document.body.appendChild(progressBar);
        
        window.addEventListener('scroll', () => {
            const scrollTop = window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = (scrollTop / docHeight) * 100;
            
            progressBar.style.width = scrollPercent + '%';
        });
    }
    
    /**
     * Back to Top Button
     */
    initBackToTop() {
        const backToTop = document.createElement('button');
        backToTop.className = 'back-to-top';
        backToTop.setAttribute('aria-label', 'Back to top');
        backToTop.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="18 15 12 9 6 15"/>
            </svg>
        `;
        document.body.appendChild(backToTop);
        
        // Show/hide based on scroll position
        window.addEventListener('scroll', () => {
            if (window.pageYOffset > 500) {
                backToTop.classList.add('back-to-top--visible');
            } else {
                backToTop.classList.remove('back-to-top--visible');
            }
        });
        
        // Scroll to top on click
        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
    
    /**
     * Lazy Loading for Images
     */
    initLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');
        
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            images.forEach(img => imageObserver.observe(img));
        } else {
            // Fallback for older browsers
            images.forEach(img => {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
            });
        }
    }
    
    /**
     * Accordion System
     */
    initAccordion() {
        const accordions = document.querySelectorAll('.accordion');
        
        accordions.forEach(accordion => {
            const items = accordion.querySelectorAll('.accordion__item');
            
            items.forEach(item => {
                const header = item.querySelector('.accordion__header');
                
                if (header) {
                    header.addEventListener('click', () => {
                        const isOpen = item.classList.contains('accordion__item--open');
                        
                        // Close all items (if accordion behavior)
                        items.forEach(i => i.classList.remove('accordion__item--open'));
                        
                        // Open clicked item (if it wasn't open)
                        if (!isOpen) {
                            item.classList.add('accordion__item--open');
                        }
                    });
                }
            });
        });
    }
    
    /**
     * Carousel/Slider System
     */
    initCarousel() {
        const carousels = document.querySelectorAll('.carousel');
        
        carousels.forEach(carousel => {
            const container = carousel.querySelector('.carousel__container');
            const items = carousel.querySelectorAll('.carousel__item');
            const prevBtn = carousel.querySelector('.carousel__prev');
            const nextBtn = carousel.querySelector('.carousel__next');
            const dots = carousel.querySelector('.carousel__dots');
            
            if (!container || items.length === 0) return;
            
            let currentIndex = 0;
            const itemWidth = items[0].offsetWidth;
            const totalItems = items.length;
            
            // Create dots
            if (dots) {
                for (let i = 0; i < totalItems; i++) {
                    const dot = document.createElement('button');
                    dot.className = 'carousel__dot' + (i === 0 ? ' carousel__dot--active' : '');
                    dot.addEventListener('click', () => goToSlide(i));
                    dots.appendChild(dot);
                }
            }
            
            function goToSlide(index) {
                currentIndex = index;
                container.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
                
                // Update dots
                if (dots) {
                    const dotElements = dots.querySelectorAll('.carousel__dot');
                    dotElements.forEach((dot, i) => {
                        dot.classList.toggle('carousel__dot--active', i === currentIndex);
                    });
                }
            }
            
            function nextSlide() {
                currentIndex = (currentIndex + 1) % totalItems;
                goToSlide(currentIndex);
            }
            
            function prevSlide() {
                currentIndex = (currentIndex - 1 + totalItems) % totalItems;
                goToSlide(currentIndex);
            }
            
            if (prevBtn) prevBtn.addEventListener('click', prevSlide);
            if (nextBtn) nextBtn.addEventListener('click', nextSlide);
            
            // Auto-play
            let autoPlayInterval = setInterval(nextSlide, 5000);
            
            carousel.addEventListener('mouseenter', () => {
                clearInterval(autoPlayInterval);
            });
            
            carousel.addEventListener('mouseleave', () => {
                autoPlayInterval = setInterval(nextSlide, 5000);
            });
        });
    }
    
    /**
     * Tab System
     */
    initTabSystem() {
        const tabGroups = document.querySelectorAll('.tabs');
        
        tabGroups.forEach(group => {
            const tabButtons = group.querySelectorAll('.tabs__button');
            const tabPanels = group.querySelectorAll('.tabs__panel');
            
            tabButtons.forEach((button, index) => {
                button.addEventListener('click', () => {
                    // Remove active class from all buttons and panels
                    tabButtons.forEach(b => b.classList.remove('tabs__button--active'));
                    tabPanels.forEach(p => p.classList.remove('tabs__panel--active'));
                    
                    // Add active class to clicked button and corresponding panel
                    button.classList.add('tabs__button--active');
                    tabPanels[index].classList.add('tabs__panel--active');
                });
            });
        });
    }
    
    /**
     * Modal System
     */
    initModal() {
        const modals = document.querySelectorAll('.modal');
        
        modals.forEach(modal => {
            const openButtons = document.querySelectorAll(`[data-modal="${modal.id}"]`);
            const closeButton = modal.querySelector('.modal__close');
            const overlay = modal.querySelector('.modal__overlay');
            
            openButtons.forEach(button => {
                button.addEventListener('click', () => {
                    modal.classList.add('modal--open');
                    document.body.style.overflow = 'hidden';
                });
            });
            
            const closeModal = () => {
                modal.classList.remove('modal--open');
                document.body.style.overflow = '';
            };
            
            if (closeButton) closeButton.addEventListener('click', closeModal);
            if (overlay) overlay.addEventListener('click', closeModal);
            
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && modal.classList.contains('modal--open')) {
                    closeModal();
                }
            });
        });
    }
    
    /**
     * Utility: Debounce function
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    /**
     * Utility: Throttle function
     */
    static throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new App();
    });
} else {
    new App();
}

// Export for module usage (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}
