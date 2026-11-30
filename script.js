/* ALONZA 26 - STATIC CLOUDFLARE PAGES JAVASCRIPT */

const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbykhecNHw1ATePB0GpZQWFm-iVIh4reb12zBJ6l9zFQF36xxOCANSsTCTsBbn1ALRE9Tw/exec";

document.addEventListener("DOMContentLoaded", function() {

  /* 1. SMOOTH SECTION NAVIGATION & ACTIVE LINK HIGHLIGHT */
  const navLinks = document.querySelectorAll("nav a[data-page]");
  const sections = document.querySelectorAll("main > section[id]");

  function setActiveNav(pageId) {
    navLinks.forEach(function(link) {
      link.classList.toggle("active", link.dataset.page === pageId);
    });
  }

  // Convert any leftover ?page=... links inside sections to smooth hash scrolling
  document.querySelectorAll('a[href^="?page="]').forEach(function(link) {
    const pageName = link.getAttribute("href").replace("?page=", "");
    link.setAttribute("href", "#" + pageName);
  });

  // Smooth scroll when clicking section links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener("click", function(e) {
      const targetId = this.getAttribute("href").substring(1);
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth" });
        history.replaceState(null, "", "#" + targetId);
        setActiveNav(targetId);
      }
    });
  });

  // Update active navbar link automatically while scrolling
  if (sections.length > 0) {
    window.addEventListener("scroll", function() {
      let currentId = "home";
      sections.forEach(function(sec) {
        const top = sec.offsetTop - 140;
        if (window.scrollY >= top) {
          currentId = sec.getAttribute("id");
        }
      });
      setActiveNav(currentId);
    }, { passive: true });
  }

  // Highlight initial section on page load
  const initialHash = window.location.hash.replace("#", "") || "home";
  setActiveNav(initialHash);

  /* 2. CORNER GEOMETRIC ANIMATION UPWARD GLIDE ON SCROLL */
  const geoTopRight = document.getElementById("geoTopRight");
  const geoBottomLeft = document.getElementById("geoBottomLeft");

  if (geoTopRight || geoBottomLeft) {
    let ticking = false;

    window.addEventListener("scroll", function() {
      if (!ticking) {
        window.requestAnimationFrame(function() {
          const scrollY = window.scrollY;
          const moveUp = scrollY * 0.45;
          const opacity = Math.max(0, 1 - scrollY / 520);

          if (geoTopRight) {
            geoTopRight.style.transform = `translateY(-${moveUp}px)`;
            geoTopRight.style.opacity = opacity;
          }

          if (geoBottomLeft) {
            geoBottomLeft.style.transform = `translateY(-${moveUp * 1.2}px)`;
            geoBottomLeft.style.opacity = opacity;
          }

          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* 3. COUNTDOWN TIMER (DECEMBER 14, 2026 - 9:00 AM IST) */
  const countdownEl = document.getElementById("countdown");
  if (countdownEl) {
    const eventDate = new Date("2026-12-14T09:00:00+05:30").getTime();
    let timerInterval = null;

    function updateCountdown() {
      const now = new Date().getTime();
      const distance = eventDate - now;

      if (distance <= 0) {
        countdownEl.innerHTML =
          '<div class="countdown-live">🎉 ALONZA 26 is Live Today!</div>';
        if (timerInterval) clearInterval(timerInterval);
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const daysEl = document.getElementById("cd-days");
      const hoursEl = document.getElementById("cd-hours");
      const minutesEl = document.getElementById("cd-minutes");
      const secondsEl = document.getElementById("cd-seconds");

      if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
      if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, "0");
      if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, "0");
    }

    updateCountdown();
    timerInterval = setInterval(updateCountdown, 1000);
  }

  /* 4. REGISTRATION FORM SUBMISSION TO GOOGLE SHEETS VIA FETCH */
  const form = document.getElementById("registrationForm");
  if (form) {
    form.addEventListener("submit", function(e) {
      e.preventDefault();

      const btn = document.getElementById("submitButton");
      const msg = document.getElementById("formMessage");

      const selectedEvents = Array.from(
        document.querySelectorAll('input[name="events"]:checked')
      ).map(function(cb) {
        return cb.value;
      });

      if (selectedEvents.length === 0) {
        msg.style.color = "#dc2626";
        msg.textContent = "Please select at least one event before submitting.";
        return;
      }

      btn.disabled = true;
      btn.textContent = "Submitting...";
      msg.textContent = "";

      const formData = {
        fullName: document.getElementById("fullName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        email: document.getElementById("email").value.trim(),
        college: document.getElementById("college").value.trim(),
        department: document.getElementById("department").value.trim(),
        events: selectedEvents
      };

      fetch(WEB_APP_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(formData)
      })
        .then(function(response) {
          return response.json();
        })
        .then(function(result) {
          if (result.status === "success") {
            msg.style.color = "#16a34a";
            msg.textContent = result.message;
            form.reset();
          } else {
            msg.style.color = "#dc2626";
            msg.textContent = "Error: " + (result.message || "Registration failed.");
          }
          btn.disabled = false;
          btn.textContent = "Submit Registration";
        })
        .catch(function(error) {
          msg.style.color = "#dc2626";
          msg.textContent = "Network error. Please check your connection and try again.";
          btn.disabled = false;
          btn.textContent = "Submit Registration";
        });
    });
  }

});