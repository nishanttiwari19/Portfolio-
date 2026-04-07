console.log('Main script loaded');

const updateProfileColors = () => {
    const profileImageSrc = localStorage.getItem('profileImage');
    const accentColor = localStorage.getItem('accentColor');

    if (profileImageSrc) {
        document.querySelectorAll('.profile-img').forEach(img => {
            img.src = profileImageSrc;
        });
    }

    if (accentColor) {
        document.documentElement.style.setProperty('--accent-color', accentColor);
    }
};

const updateProfileInfo = () => {
    const name = localStorage.getItem('profileName');
    const role = localStorage.getItem('profileRole');
    const email = localStorage.getItem('profileEmail');

    if (name) {
        document.querySelectorAll('.headline').forEach(el => {
            el.innerHTML = `I'm ${name}<span class='dot'>.</span>`;
        });
        const footerLogo = document.querySelector('.footer-logo');
        if (footerLogo) footerLogo.innerText = name;
    }

    if (role) {
        const subheadlineElements = document.querySelectorAll('.subheadline');
        subheadlineElements.forEach(el => {
            el.innerText = role;
        });
    }

    if (email) {
        const contactEmailLink = document.querySelector('a[href^="mailto:"]');
        if (contactEmailLink) contactEmailLink.href = `mailto:${email}`;
        
        const emailText = document.querySelector('.contact-item p');
        if (emailText && emailText.innerText.includes('@')) {
            emailText.innerText = email;
        }
    }
};

// Scroll Reveal Observer
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('show');
        }
    });
}, { threshold: 0.1 });

// Initialize everything on page load
document.addEventListener('DOMContentLoaded', () => {
    updateProfileColors();
    updateProfileInfo();

    document.querySelectorAll('section').forEach(section => {
        if (!section.classList.contains('show')) {
            section.classList.add('hidden');
        }
        revealObserver.observe(section);
    });

    // Form Handling for Contact
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const btn = this.querySelector('button');
            const originalText = btn.innerHTML;
            
            btn.innerHTML = 'Sending...';
            btn.disabled = true;

            try {
                const formData = new FormData(this);
                const response = await fetch(this.action, {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                const data = await response.json();

                if (response.ok && data.ok) {
                    btn.innerHTML = 'Message Sent!';
                    btn.style.backgroundColor = '#10b981';
                    this.reset();
                } else {
                    // Handle Formspree specific errors
                    console.log('Formspree Error:', data);
                    throw new Error(data.error || 'Something went wrong');
                }
            } catch (error) {
                console.error('Submission Error:', error);
                btn.innerHTML = 'Action Required!';
                btn.style.backgroundColor = '#ef4444';
                alert('Please check your Gmail inbox and click the activation link from Formspree.io to enable your contact form.');
            } finally {
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.backgroundColor = '';
                    btn.disabled = false;
                }, 5000);
            }
        });
    }

    // Smooth Scroll for Nav Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Navbar Highlights on Scroll
    window.addEventListener('scroll', () => {
        const nav = document.querySelector('.navbar');
        if (window.scrollY > 50) nav.classList.add('scrolled');
        else nav.classList.remove('scrolled');

        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-links a');
        let scrollPos = window.scrollY + 100;

        sections.forEach(section => {
            if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${section.id}`) link.classList.add('active');
                });
            }
        });
    });
});

// Update profile when modified in dashboard
window.addEventListener('storage', (e) => {
    if (['profileImage', 'accentColor', 'profileName', 'profileRole', 'profileEmail'].includes(e.key)) {
        updateProfileColors();
        updateProfileInfo();
    }
});
