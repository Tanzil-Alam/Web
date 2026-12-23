  (function () {
      'use strict';

      var $ = function (s, r) { return (r || document).querySelector(s); };
      var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
      var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var isMobile = window.matchMedia && window.matchMedia('(max-width: 860px)').matches;

      /* 1. Hamburger Menu & Smooth Scroll Active State */
      var menuToggle = $('#menuToggle');
      var navDrawer = $('#navDrawer');
      var navLinks = $$('.nav-link');

      function setMenuOpen(open) {
        menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        navDrawer.classList.toggle('open', open);
      }

      menuToggle.addEventListener('click', function () {
        var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!isOpen);
      });

      navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          setMenuOpen(false);
        });
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') setMenuOpen(false);
      });

      var sections = ['home', 'about', 'work', 'tools', 'certificates', 'contact']
        .map(function (id) { return document.getElementById(id); })
        .filter(Boolean);

      function updateActiveNav() {
        var scrollPos = window.scrollY + 140;
        var currentId = 'home';
        sections.forEach(function (sec) {
          if (sec.offsetTop <= scrollPos) currentId = sec.id;
        });
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('data-nav') === currentId);
        });
      }

      /* 2. Navigator Pill Cursor-Following Glow + Tap-Glow Fallback */
      $$('[data-glow-btn]').forEach(function (btn) {
        btn.addEventListener('pointermove', function (e) {
          var rect = btn.getBoundingClientRect();
          var x = ((e.clientX - rect.left) / rect.width) * 100;
          var y = ((e.clientY - rect.top) / rect.height) * 100;
          btn.style.setProperty('--mx', x.toFixed(1) + '%');
          btn.style.setProperty('--my', y.toFixed(1) + '%');
          btn.style.setProperty('--glow-opacity', '1');
        });
        btn.addEventListener('pointerleave', function () {
          btn.style.setProperty('--glow-opacity', '0');
          btn.classList.remove('is-glowing');
        });
        btn.addEventListener('touchstart', function () {
          btn.classList.add('is-glowing');
        }, { passive: true });
        btn.addEventListener('touchend', function () {
          setTimeout(function () { btn.classList.remove('is-glowing'); }, 450);
        }, { passive: true });
      });

      /* 3. Reveal on Scroll */
      var reveals = $$('.reveal');
      if ('IntersectionObserver' in window && !prefersReduced) {
        var revObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revObs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12 });
        reveals.forEach(function (el) {
          if (!el.classList.contains('is-visible')) revObs.observe(el);
        });
      } else {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
      }

      /* 4. Expandable Work Rows */
      $$('.work-trigger').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var row = btn.closest('.work-row');
          var expanded = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          row.classList.toggle('is-open', !expanded);
        });
      });

      /* 5. Skills & Tools 3D Globe (#tools) */
      var items = $$('#ring li'), spin = 0, vel = 0, drag = null, box = $('#ringbox');
      function place() {
        if (!box) return;
        var w = box.clientWidth;
        var rx = Math.min(470, w / 2 - 70);
        var ry = box.clientHeight / 2 - 50;
        var n = items.length;
        items.forEach(function (li, i) {
          var y = 1 - (i + 0.5) / n * 2;
          var r = Math.sqrt(1 - y * y * 0.8);
          var a = i * 2.39996 + spin * Math.PI / 180;
          var x = Math.sin(a) * r;
          var z = Math.cos(a) * r;
          var f = (z + 1) / 2;
          li.style.transform = 'translate3d(' + (x * rx) + 'px,' + (y * ry + z * 22) + 'px,0) scale(' + (0.55 + 0.55 * f) + ')';
          li.style.opacity = (0.3 + 0.7 * f).toFixed(2);
          li.style.zIndex = Math.round(f * 100);
        });
      }
      if (box) {
        box.addEventListener('pointerdown', function (e) {
          drag = e.clientX;
          try { box.setPointerCapture(e.pointerId); } catch (_) {}
        });
        box.addEventListener('pointermove', function (e) {
          if (drag === null) return;
          vel = (e.clientX - drag) * 0.25;
          spin += vel;
          drag = e.clientX;
          place();
        });
        box.addEventListener('pointerup', function () { drag = null; });
        box.addEventListener('pointercancel', function () { drag = null; });
        place();
      }

      /* 6. Certificates Coverflow (#certificates) */
      var certs = $$('.cert'), cur = 0;
      function resetCertTilt(c) {
        c.classList.remove('is-tilting');
        c.style.setProperty('--tilt-x', '0deg');
        c.style.setProperty('--tilt-y', '0deg');
        c.style.setProperty('--tilt-z', '0px');
        c.style.setProperty('--glow-x', '50%');
        c.style.setProperty('--glow-y', '50%');
      }
      function lay() {
        var n = certs.length;
        certs.forEach(function (c, i) {
          var d = ((i - cur) % n + n) % n;
          if (d > n / 2) d -= n;
          var a = Math.abs(d);
          c.style.transform = 'translateX(' + (d * 62) + '%) translateZ(' + (-a * 320) + 'px) rotateY(' + (-d * 38) + 'deg)';
          c.style.opacity = a > 1 ? 0.15 : 1;
          c.style.zIndex = 10 - Math.round(a * 2);
          c.classList.toggle('on', d === 0);
          resetCertTilt(c);
        });
      }
      function go(k) { cur = (cur + k + certs.length) % certs.length; lay(); }
      $('#prev').onclick = function () { go(-1); };
      $('#next').onclick = function () { go(1); };
      certs.forEach(function (c, i) {
        var shot = c.querySelector('.shot');
        c.onclick = function () { cur = i; lay(); };
        c.addEventListener('pointermove', function (e) {
          if (prefersReduced || e.pointerType === 'touch') return;
          var target = shot || c;
          var rect = target.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var nx = (e.clientX - rect.left) / rect.width;
          var ny = (e.clientY - rect.top) / rect.height;
          var clampedX = Math.max(0, Math.min(1, nx));
          var clampedY = Math.max(0, Math.min(1, ny));
          // Tilt back away from the cursor while brightening only the border ring
          var tiltY = (clampedX - 0.5) * -18;
          var tiltX = (clampedY - 0.5) * 16;
          c.classList.add('is-tilting');
          c.style.setProperty('--tilt-x', tiltX.toFixed(2) + 'deg');
          c.style.setProperty('--tilt-y', tiltY.toFixed(2) + 'deg');
          c.style.setProperty('--tilt-z', '-14px');
          c.style.setProperty('--glow-x', (clampedX * 100).toFixed(1) + '%');
          c.style.setProperty('--glow-y', (clampedY * 100).toFixed(1) + '%');
        });
        c.addEventListener('pointerleave', function () { resetCertTilt(c); });
        c.addEventListener('pointercancel', function () { resetCertTilt(c); });
        c.addEventListener('blur', function () { resetCertTilt(c); }, true);
        var im = c.querySelector('img');
        if (im) {
          im.draggable = false;
          im.onerror = function () {
            var s = im.parentNode;
            s.textContent = im.alt;
          };
        }
      });
      var sx = null;
      var certsBox = $('#certs');
      if (certsBox) {
        certsBox.addEventListener('pointerdown', function (e) { sx = e.clientX; });
        certsBox.addEventListener('pointerup', function (e) {
          if (sx !== null && Math.abs(e.clientX - sx) > 50) go(e.clientX < sx ? 1 : -1);
          sx = null;
        });
        certsBox.addEventListener('pointercancel', function () {
          sx = null;
          certs.forEach(resetCertTilt);
        });
      }
      lay();

      /* 7. Three.js RF Wave Background (Home Section Only) */
      var rfWrap = $('#rf-canvas-wrap');
      var rfState = null;
      var mouseTarget = { x: 0, y: 0 };
      var mouseCurrent = { x: 0, y: 0 };

      window.addEventListener('pointermove', function (e) {
        mouseTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        mouseTarget.y = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      }, { passive: true });

      function initRFWave() {
        if (!rfWrap || typeof THREE === 'undefined') return;
        try {
          var scene = new THREE.Scene();
          var camera = new THREE.PerspectiveCamera(45, rfWrap.clientWidth / Math.max(1, rfWrap.clientHeight), 0.1, 100);
          camera.position.set(0, 3.2, 9.5);
          camera.lookAt(0, -1.2, -1.5);

          var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(rfWrap.clientWidth, rfWrap.clientHeight);
          renderer.setClearColor(0x000000, 0);
          rfWrap.appendChild(renderer.domElement);

          var group = new THREE.Group();
          group.position.set(0, -1.6, -1.5);
          if (isMobile) group.scale.set(0.78, 0.85, 0.85);
          scene.add(group);

          var geom = new THREE.PlaneGeometry(18, 12, 48, 34);
          geom.rotateX(-Math.PI / 2);

          var basePos = new Float32Array(geom.attributes.position.array);

          var wireMat = new THREE.MeshBasicMaterial({
            color: 0xF03A17,
            wireframe: true,
            transparent: true,
            opacity: 0.30
          });
          var wireMesh = new THREE.Mesh(geom, wireMat);
          group.add(wireMesh);

          var pointsMat = new THREE.PointsMaterial({
            color: 0xF03A17,
            size: isMobile ? 0.08 : 0.11,
            transparent: true,
            opacity: 0.52
          });
          var points = new THREE.Points(geom, pointsMat);
          group.add(points);

          rfState = {
            scene: scene,
            camera: camera,
            renderer: renderer,
            group: group,
            geom: geom,
            basePos: basePos
          };
        } catch (err) {
          rfState = null;
        }
      }

      function resizeRFWave() {
        if (!rfState || !rfWrap) return;
        var w = rfWrap.clientWidth;
        var h = Math.max(1, rfWrap.clientHeight);
        rfState.camera.aspect = w / h;
        rfState.camera.updateProjectionMatrix();
        rfState.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        rfState.renderer.setSize(w, h);
      }

      /* 8. Unified Animation Loop */
      var lastTime = performance.now();
      var elapsed = 0;

      function animate(now) {
        var dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        elapsed += dt;

        var toolsSec = document.getElementById('tools');
        var inToolsView = false;
        if (toolsSec) {
          var r = toolsSec.getBoundingClientRect();
          inToolsView = r.bottom > 0 && r.top < window.innerHeight;
        }
        if (inToolsView && drag === null) {
          vel *= 0.94;
          spin += vel + (prefersReduced ? 0 : dt * 7);
          place();
        }

        if (rfState) {
          var posAttr = rfState.geom.attributes.position;
          var arr = posAttr.array;
          var base = rfState.basePos;
          var t = prefersReduced ? 0 : elapsed;

          for (var i = 0; i < arr.length; i += 3) {
            var x = base[i];
            var z = base[i + 2];
            arr[i + 1] =
              Math.sin(x * 0.55 + t * 1.6) * 0.48 +
              Math.cos(z * 0.65 + t * 1.2) * 0.36 +
              Math.sin((x + z) * 0.35 - t * 1.1) * 0.22;
          }
          posAttr.needsUpdate = true;

          rfState.group.rotation.y = Math.sin(t * 0.12) * 0.18;

          mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.05;
          mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.05;
          rfState.camera.position.x = mouseCurrent.x * 1.1;
          rfState.camera.position.y = 3.2 - mouseCurrent.y * 0.55;
          rfState.camera.lookAt(0, -1.2, -1.5);

          rfState.renderer.render(rfState.scene, rfState.camera);
        }

        requestAnimationFrame(animate);
      }

      /* 9. Copy Email & Contact Form Feedback */
      var copyBtn = $('#copyEmailBtn');
      var copyFeedback = $('#copyFeedback');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var email = 'xiamcommunity@gmail.com';
          var copied = false;
          try {
            var ta = document.createElement('textarea');
            ta.value = email;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (_) {
            copied = false;
          }
          copyFeedback.textContent = copied ? 'Copied xiamcommunity@gmail.com' : 'Email: xiamcommunity@gmail.com';
        });
      }

      var contactForm = $('#contactForm');
      var formStatus = $('#formStatus');
      if (contactForm) {
        contactForm.addEventListener('submit', function () {
          formStatus.textContent = 'Opening your mail client for xiamcommunity@gmail.com...';
        });
      }

      window.addEventListener('resize', function () {
        isMobile = window.matchMedia && window.matchMedia('(max-width: 860px)').matches;
        place();
        resizeRFWave();
      });
      window.addEventListener('scroll', updateActiveNav, { passive: true });

      window.addEventListener('load', function () {
        initRFWave();
        updateActiveNav();
        requestAnimationFrame(animate);
      });
    })();