/**
 * AGHA Corporate Website - Animation System
 * Handles scroll reveal, intersection observer, and various animations
 */

class AnimationManager {
    constructor() {
        this.initScrollReveal();
        this.initMouseFollower();
        this.initParallax();
        this.initRippleEffect();
        this.initMagneticButtons();
    }
    
    /**
     * Scroll Reveal Animation
     * Uses Intersection Observer for performance
     */
    initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal');
        
        if (revealElements.length === 0) return;
        
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal--active');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        revealElements.forEach(element => {
            observer.observe(element);
        });
    }
    
    /**
     * Mouse Follower Effect
     * Creates a subtle cursor follower
     */
    initMouseFollower() {
        // Only enable on desktop
        if (window.innerWidth < 992) return;
        
        const follower = document.createElement('div');
        follower.className = 'mouse-follower';
        document.body.appendChild(follower);
        
        let mouseX = 0, mouseY = 0;
        let followerX = 0, followerY = 0;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            follower.classList.add('mouse-follower--active');
        });
        
        document.addEventListener('mouseleave', () => {
            follower.classList.remove('mouse-follower--active');
        });
        
        // Smooth animation loop
        const animate = () => {
            followerX += (mouseX - followerX) * 0.1;
            followerY += (mouseY - followerY) * 0.1;
            
            follower.style.left = followerX - 10 + 'px';
            follower.style.top = followerY - 10 + 'px';
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    /**
     * Parallax Effect for Hero Background
     */
    initParallax() {
        const heroBlobs = document.querySelectorAll('.hero__blob');
        
        if (heroBlobs.length === 0) return;
        
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            
            heroBlobs.forEach((blob, index) => {
                const speed = (index + 1) * 0.1;
                blob.style.transform = `translateY(${scrolled * speed}px)`;
            });
        });
    }
    
    /**
     * Ripple Effect for Buttons
     */
    initRippleEffect() {
        const rippleButtons = document.querySelectorAll('.ripple');
        
        rippleButtons.forEach(button => {
            button.addEventListener('click', function(e) {
                const rect = this.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const ripple = document.createElement('span');
                ripple.className = 'ripple__effect';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                
                this.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });
    }
    
    /**
     * Magnetic Button Effect
     * Buttons slightly follow cursor
     */
    initMagneticButtons() {
        const magneticButtons = document.querySelectorAll('.magnetic');
        
        magneticButtons.forEach(button => {
            button.addEventListener('mousemove', (e) => {
                const rect = button.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                button.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });
            
            button.addEventListener('mouseleave', () => {
                button.style.transform = 'translate(0, 0)';
            });
        });
    }
    
    /**
     * Add reveal class to elements dynamically
     */
    static addReveal(selector) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => el.classList.add('reveal'));
    }
}

// Initialize animation manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new AnimationManager();
    });
} else {
    new AnimationManager();
}
