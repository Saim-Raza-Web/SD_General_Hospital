// Existing Functions
function scrollToBottom() {
  window.scrollTo({
    top: document.body.scrollHeight,
    behavior: "smooth"
  });
}

function scrollToSection() {
  const section = document.getElementById('more-info');
  section.scrollIntoView({ behavior: 'smooth' });
}

// Homepage Interactive Features
document.addEventListener('DOMContentLoaded', function() {
  // Mobile Navigation Toggle
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function() {
      navLinks.classList.toggle('active');
      hamburger.classList.toggle('active');
    });
  }

  // Smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '#!') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth'
        });
        
        // Close mobile menu if open
        if (navLinks && navLinks.classList.contains('active')) {
          navLinks.classList.remove('active');
          hamburger.classList.remove('active');
        }
      }
    });
  });

  // Navbar scroll effect
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    // Initialize scroll state
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    }
    
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // Counter animation
  function startCounter() {
    const counters = document.querySelectorAll('.counter');
    const speed = 200;

    function animateCounters() {
      counters.forEach(counter => {
        const target = +counter.getAttribute('data-count');
        const count = +counter.innerText.replace(/[^0-9]/g, '');
        const increment = target / speed;

        if (count < target) {
          counter.innerText = Math.ceil(count + increment).toLocaleString() + 
                            (counter.getAttribute('data-count') === '98' ? '%' : '+');
          setTimeout(animateCounters, 1);
        } else {
          counter.innerText = target.toLocaleString() + 
                            (counter.getAttribute('data-count') === '98' ? '%' : '+');
        }
      });
    }


    // Only start counter if counters exist on the page
    if (counters.length > 0) {
      animateCounters();
    }
  }


  // Intersection Observer for animations
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-show');
          
          // Start counter animation when stats section is in view
          if (entry.target.classList.contains('stats')) {
            startCounter();
          }
          
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.2
    });

    // Observe all sections with animate-on-scroll class
    document.querySelectorAll('.animate-on-scroll, .stats').forEach(el => {
      observer.observe(el);
    });
  }
});