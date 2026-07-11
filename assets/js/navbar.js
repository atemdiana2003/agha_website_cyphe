/**
 * AGHA Corporate Website - Navigation System
 * Handles sticky navbar, mobile menu, scroll effects
 */

class NavigationManager {
    constructor() {
        this.navbar = document.querySelector('.navbar');
        this.navbarToggle = document.querySelector('.navbar__toggle');
        this.navbarMenu = document.querySelector('.navbar__menu');
        this.navbarOverlay = document.querySelector('.navbar__overlay');
        this.lastScroll = 0;
        this.init();
    }
    
    init() {
        if (!this.navbar) return;
        
        this.initScrollEffect();
        this.initMobileMenu();
        this.initActiveLink();
        this.initSmoothScroll();
    }
    
    /**
     * Scroll Effect - Shrink navbar on scroll
     */
    initScrollEffect() {
        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;
            
            // Add scrolled class for styling
            if (currentScroll > 50) {
                this.navbar.classList.add('navbar--scrolled');
            } else {
                this.navbar.classList.remove('navbar--scrolled');
            }
            
            // Hide/show on scroll direction
            if (currentScroll > this.lastScroll && currentScroll > 100) {
                this.navbar.style.transform = 'translateY(-100%)';
            } else {
                this.navbar.style.transform = 'translateY(0)';
            }
            
            this.lastScroll = currentScroll;
        });
    }
    
    /**
     * Mobile Menu Toggle
     */
    initMobileMenu() {
        if (!this.navbarToggle || !this.navbarMenu) return;
        
        this.navbarToggle.addEventListener('click', () => {
            this.toggleMobileMenu();
        });
        
        // Close menu when clicking overlay
        if (this.navbarOverlay) {
            this.navbarOverlay.addEventListener('click', () => {
                this.closeMobileMenu();
            });
        }
        
        // Close menu when clicking a link
        const navLinks = this.navbarMenu.querySelectorAll('.navbar__link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                this.closeMobileMenu();
            });
        });
        
        // Close menu on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMobileMenu();
            }
        });
    }
    
    toggleMobileMenu() {
        this.navbarMenu.classList.toggle('navbar__menu--open');
        this.navbarToggle.classList.toggle('navbar__toggle--active');
        
        if (this.navbarOverlay) {
            this.navbarOverlay.classList.toggle('navbar__overlay--active');
        }
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = this.navbarMenu.classList.contains('navbar__menu--open') 
            ? 'hidden' 
            : '';
    }
    
    closeMobileMenu() {
        this.navbarMenu.classList.remove('navbar__menu--open');
        this.navbarToggle.classList.remove('navbar__toggle--active');
        
        if (this.navbarOverlay) {
            this.navbarOverlay.classList.remove('navbar__overlay--active');
        }
        
        document.body.style.overflow = '';
    }
    
    /**
     * Set Active Link Based on Current Page
     */
    initActiveLink() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.navbar__link');
        
        navLinks.forEach(link => {
            const linkPath = new URL(link.href).pathname;
            
            if (linkPath === currentPath) {
                link.classList.add('navbar__link--active');
            } else {
                link.classList.remove('navbar__link--active');
            }
        });
    }
    
    /**
     * Smooth Scroll for Anchor Links
     */
    initSmoothScroll() {
        const anchorLinks = document.querySelectorAll('a[href^="#"]');
        
        anchorLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href');
                
                if (targetId === '#') return;
                
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    e.preventDefault();
                    
                    const navbarHeight = this.navbar.offsetHeight;
                    const targetPosition = targetElement.offsetTop - navbarHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
    
    /**
     * Update active link manually (for SPA-like behavior)
     */
    updateActiveLink(path) {
        const navLinks = document.querySelectorAll('.navbar__link');
        
        navLinks.forEach(link => {
            const linkPath = new URL(link.href).pathname;
            
            if (linkPath === path) {
                link.classList.add('navbar__link--active');
            } else {
                link.classList.remove('navbar__link--active');
            }
        });
    }
}

// Initialize navigation manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new NavigationManager();
    });
} else {
    new NavigationManager();
}
