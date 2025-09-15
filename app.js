// Add JS for heart icon toggle
document.querySelectorAll('.fav-icon').forEach(icon => {
  icon.addEventListener('click', () => {
    icon.classList.toggle('fas');
    icon.classList.toggle('far');
  });
});

document.querySelectorAll('.heart').forEach(heart => {
  heart.addEventListener('click', () => {
    heart.classList.toggle('saved');
  });
});

// Carousel functionality - handles multiple carousels
function initializeCarousels() {
  const carousels = document.querySelectorAll('.listing-section');

  carousels.forEach(section => {
    const track = section.querySelector('.carousel-track');
    const prevBtn = section.querySelector('.prev-btn');
    const nextBtn = section.querySelector('.next-btn');
    
    if (!track || !prevBtn || !nextBtn) return;

    let currentPosition = 0;
    let cardWidth = 0;
    let visibleCards = 0;
    let maxScroll = 0;

    // Calculate dimensions
    function calculateDimensions() {
      const card = track.querySelector('.carousel-card');
      if (!card) return;

      const cardStyle = window.getComputedStyle(card);
      cardWidth = card.offsetWidth + parseInt(cardStyle.marginLeft) + parseInt(cardStyle.marginRight);
      
      const wrapper = section.querySelector('.carousel-wrapper');
      const wrapperWidth = wrapper.offsetWidth;
      visibleCards = Math.floor(wrapperWidth / cardWidth);
      
      const totalCards = track.children.length;
      maxScroll = Math.max(0, (totalCards - visibleCards) * cardWidth);
      
      // Reset position if it's beyond the new max
      if (Math.abs(currentPosition) > maxScroll) {
        currentPosition = -maxScroll;
        track.style.transform = `translateX(${currentPosition}px)`;
      }
      
      updateButtons();
    }

    function updateButtons() {
      // Update prev button
      if (currentPosition >= 0) {
        prevBtn.disabled = true;
        prevBtn.classList.add('disabled');
      } else {
        prevBtn.disabled = false;
        prevBtn.classList.remove('disabled');
      }

      // Update next button
      if (Math.abs(currentPosition) >= maxScroll) {
        nextBtn.disabled = true;
        nextBtn.classList.add('disabled');
      } else {
        nextBtn.disabled = false;
        nextBtn.classList.remove('disabled');
      }
    }

    // Next button - scroll by visible cards or remaining cards
    nextBtn.addEventListener('click', () => {
      const scrollAmount = Math.min(visibleCards * cardWidth, maxScroll - Math.abs(currentPosition));
      currentPosition -= scrollAmount;
      
      // Ensure we don't go beyond the maximum
      if (Math.abs(currentPosition) > maxScroll) {
        currentPosition = -maxScroll;
      }
      
      track.style.transform = `translateX(${currentPosition}px)`;
      updateButtons();
    });

    // Previous button - scroll back by visible cards
    prevBtn.addEventListener('click', () => {
      const scrollAmount = Math.min(visibleCards * cardWidth, Math.abs(currentPosition));
      currentPosition += scrollAmount;
      
      // Ensure we don't go beyond the start
      if (currentPosition > 0) {
        currentPosition = 0;
      }
      
      track.style.transform = `translateX(${currentPosition}px)`;
      updateButtons();
    });

    // Initialize
    calculateDimensions();

    // Recalculate on window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        calculateDimensions();
      }, 250);
    });
  });
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeCarousels);
} else {
  initializeCarousels();
}

// Touch/swipe support for mobile
function addTouchSupport() {
  const tracks = document.querySelectorAll('.carousel-track');
  
  tracks.forEach(track => {
    let startX = 0;
    let currentX = 0;
    let isDragging = false;
    let initialTransform = 0;

    track.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDragging = true;
      
      // Get current transform value
      const transform = track.style.transform;
      const match = transform.match(/translateX\((-?\d+(?:\.\d+)?)px\)/);
      initialTransform = match ? parseFloat(match[1]) : 0;
      
      track.style.transition = 'none';
    });

    track.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      
      e.preventDefault();
      currentX = e.touches[0].clientX;
      const diffX = currentX - startX;
      
      track.style.transform = `translateX(${initialTransform + diffX}px)`;
    });

    track.addEventListener('touchend', () => {
      if (!isDragging) return;
      
      isDragging = false;
      track.style.transition = 'transform 0.5s ease';
      
      const diffX = currentX - startX;
      const threshold = 50; // Minimum swipe distance
      
      if (Math.abs(diffX) > threshold) {
        // Find the carousel section
        const section = track.closest('.listing-section');
        if (diffX > 0) {
          // Swiped right - go to previous
          const prevBtn = section.querySelector('.prev-btn');
          if (prevBtn && !prevBtn.disabled) {
            prevBtn.click();
          }
        } else {
          // Swiped left - go to next
          const nextBtn = section.querySelector('.next-btn');
          if (nextBtn && !nextBtn.disabled) {
            nextBtn.click();
          }
        }
      } else {
        // Snap back to current position
        const section = track.closest('.listing-section');
        const wrapper = section.querySelector('.carousel-wrapper');
        const card = track.querySelector('.carousel-card');
        
        if (card) {
          const cardStyle = window.getComputedStyle(card);
          const cardWidth = card.offsetWidth + parseInt(cardStyle.marginLeft) + parseInt(cardStyle.marginRight);
          const wrapperWidth = wrapper.offsetWidth;
          const visibleCards = Math.floor(wrapperWidth / cardWidth);
          const totalCards = track.children.length;
          const maxScroll = Math.max(0, (totalCards - visibleCards) * cardWidth);
          
          // Get current position and snap to nearest valid position
          const transform = track.style.transform;
          const match = transform.match(/translateX\((-?\d+(?:\.\d+)?)px\)/);
          let currentPos = match ? parseFloat(match[1]) : 0;
          
          // Clamp to valid range
          currentPos = Math.max(-maxScroll, Math.min(0, currentPos));
          track.style.transform = `translateX(${currentPos}px)`;
        }
      }
    });
  });
}

// Add touch support when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addTouchSupport);
} else {
  addTouchSupport();
}