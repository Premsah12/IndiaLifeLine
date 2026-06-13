(function () {
  document.documentElement.classList.add("site-ready");

  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");
  var heroInner = document.querySelector(".hero .container");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  var preloader = document.createElement("div");
  preloader.className = "site-preloader";
  preloader.innerHTML = '<div class="preloader-core"><img src="images/lifelinelogo.png" alt="Life Line Security & System logo"></div>';
  document.body.prepend(preloader);

  window.addEventListener("load", function () {
    window.setTimeout(function () {
      preloader.classList.add("is-hidden");
      window.setTimeout(function () {
        if (preloader.parentNode) {
          preloader.parentNode.removeChild(preloader);
        }
      }, 650);
    }, 450);
  });

  function updateScrollState() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var progress = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));

    document.body.style.setProperty("--scroll-progress", progress + "%");
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }
  }

  updateScrollState();
  window.addEventListener("scroll", updateScrollState, { passive: true });

  if (finePointer && !reduceMotion) {
    document.body.classList.add("has-pointer");
    var trails = [];
    for (var t = 0; t < 5; t += 1) {
      var trail = document.createElement("span");
      trail.className = "cursor-trail";
      trail.style.transitionDelay = (t * 18) + "ms";
      document.body.appendChild(trail);
      trails.push(trail);
    }

    var pointerX = window.innerWidth / 2;
    var pointerY = window.innerHeight / 2;
    var trailPoints = trails.map(function () {
      return { x: pointerX, y: pointerY };
    });

    window.addEventListener("mousemove", function (event) {
      pointerX = event.clientX;
      pointerY = event.clientY;
      document.body.style.setProperty("--cursor-x", pointerX + "px");
      document.body.style.setProperty("--cursor-y", pointerY + "px");

      if (hero) {
        var xRatio = (pointerX / window.innerWidth - 0.5);
        var yRatio = (pointerY / window.innerHeight - 0.5);
        hero.style.setProperty("--hero-x", (xRatio * -18).toFixed(2) + "px");
        hero.style.setProperty("--hero-y", (yRatio * -14).toFixed(2) + "px");
        if (heroInner) {
          heroInner.style.transform = "translate3d(" + (xRatio * 16).toFixed(2) + "px, " + (yRatio * 10).toFixed(2) + "px, 0)";
        }
      }
    }, { passive: true });

    function animateTrail() {
      var followX = pointerX;
      var followY = pointerY;
      trailPoints.forEach(function (point, index) {
        point.x += (followX - point.x) * 0.22;
        point.y += (followY - point.y) * 0.22;
        trails[index].style.transform = "translate(" + point.x + "px, " + point.y + "px) translate(-50%, -50%) scale(" + (1 - index * 0.1) + ")";
        trails[index].style.opacity = String(0.58 - index * 0.08);
        followX = point.x;
        followY = point.y;
      });
      window.requestAnimationFrame(animateTrail);
    }

    animateTrail();
  }

  var typeTitles = document.querySelectorAll(".type-title");
  typeTitles.forEach(function (title) {
    var text = title.getAttribute("data-type-text") || title.textContent;
    if (reduceMotion) {
      title.textContent = text;
      return;
    }

    title.textContent = "";
    var index = 0;
    var speed = text.length > 22 ? 44 : 70;

    function typeNext() {
      title.textContent = text.slice(0, index);
      index += 1;
      if (index <= text.length) {
        window.setTimeout(typeNext, speed);
      }
    }

    window.setTimeout(typeNext, 280);
  });

  var animated = document.querySelectorAll("[data-animate]");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = Math.min(240, Array.prototype.indexOf.call(animated, entry.target) * 25) + "ms";
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    animated.forEach(function (item) { observer.observe(item); });
  } else {
    animated.forEach(function (item) { item.classList.add("is-visible"); });
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll("main .hero, main .section"));
  if (sections.length > 1) {
    var dotNav = document.createElement("nav");
    dotNav.className = "section-dots";
    dotNav.setAttribute("aria-label", "Section progress");

    sections.forEach(function (section, index) {
      var dot = document.createElement("button");
      dot.className = "section-dot";
      dot.type = "button";
      dot.setAttribute("aria-label", "Go to section " + (index + 1));
      dot.addEventListener("click", function () {
        section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
      dotNav.appendChild(dot);
    });

    document.body.appendChild(dotNav);
    var dots = Array.prototype.slice.call(dotNav.querySelectorAll(".section-dot"));

    function setActiveDot() {
      var active = 0;
      sections.forEach(function (section, index) {
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.42) {
          active = index;
        }
      });
      dots.forEach(function (dot, index) {
        dot.classList.toggle("is-active", index === active);
      });
    }

    setActiveDot();
    window.addEventListener("scroll", setActiveDot, { passive: true });
  }

  var tiltItems = document.querySelectorAll(".media-frame, .feature-card, .operation-card, .client-card, .roadmap-card, .command-card, .contact-card");
  if (finePointer && !reduceMotion) {
    tiltItems.forEach(function (item) {
      item.addEventListener("mousemove", function (event) {
        var rect = item.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        item.style.transform = "perspective(900px) rotateX(" + (y * -5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-4px)";
      });

      item.addEventListener("mouseleave", function () {
        item.style.transform = "";
      });
    });
  }

  var navCollapse = document.getElementById("siteNav");
  if (navCollapse && window.jQuery) {
    window.jQuery(navCollapse).on("shown.bs.collapse", function () {
      document.body.classList.add("nav-open");
    });
    window.jQuery(navCollapse).on("hidden.bs.collapse", function () {
      document.body.classList.remove("nav-open");
    });
  }

  Array.prototype.slice.call(document.querySelectorAll(".site-nav a")).forEach(function (link) {
    link.addEventListener("click", function () {
      if (navCollapse && navCollapse.classList.contains("show") && window.jQuery) {
        window.jQuery(navCollapse).collapse("hide");
      }
    });
  });

  var form = document.getElementById("contactForm");
  if (!form) {
    return;
  }

  if (window.emailjs) {
    window.emailjs.init("pC_-YisaWn3ssK2ZG");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var params = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phno").value,
      message: document.getElementById("message").value
    };

    if (!window.emailjs) {
      window.location.href = "mailto:mail@indialifeline.in?subject=Website inquiry from " + encodeURIComponent(params.name) + "&body=" + encodeURIComponent(params.message + "\n\nEmail: " + params.email + "\nPhone: " + params.phone);
      return;
    }

    window.emailjs.send("service_oonuchr", "template_set697i", params)
      .then(function () {
        form.reset();
        alert("Your message was sent successfully.");
      })
      .catch(function () {
        alert("We could not send the message automatically. Please email mail@indialifeline.in.");
      });
  });
}());
