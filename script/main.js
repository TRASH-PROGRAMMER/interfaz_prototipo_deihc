(function(){
    // Utilidades
    const qs = s => document.querySelector(s);
    const qsa = s => Array.from(document.querySelectorAll(s));
    
    // Inicialización del año actual
    const yearEl = qs('#year'); 
    if(yearEl) yearEl.textContent = new Date().getFullYear();
    
    // Manejo del menú
    const menuButtons = qsa('.menu-button');
    let activeMenu = null;
    
    menuButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const menuItem = button.closest('.menu-item');
            const wasActive = menuItem.classList.contains('active');
            
            // Cerrar menú activo si existe
            if (activeMenu && activeMenu !== menuItem) {
                activeMenu.classList.remove('active');
            }
            
            // Toggle menú actual
            menuItem.classList.toggle('active');
            activeMenu = wasActive ? null : menuItem;
            
            // Prevenir cierre inmediato al hacer click en el botón
            e.stopPropagation();
        });
    });
    
    // Cerrar menú al hacer click fuera
    document.addEventListener('click', () => {
        if (activeMenu) {
            activeMenu.classList.remove('active');
            activeMenu = null;
        }
    });

    // Gestión del foco para el modal (trap focus)
    const modal = qs('#modal');
    const modalDialog = modal && modal.querySelector('.modal');
    let lastFocused = null;
    const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

    function openModal(){
      lastFocused = document.activeElement;
      modal.style.display = 'flex';
      modal.setAttribute('aria-hidden', 'false');
      
      // Focus al primer elemento interactivo
      const firstFocusable = modalDialog.querySelector(focusableElements);
      if (firstFocusable) {
        setTimeout(() => firstFocusable.focus(), 50);
      }
      
      document.body.style.overflow = 'hidden';
    }
    function closeModal(){
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden','true');
      document.body.style.overflow = '';
      if(lastFocused && lastFocused.focus) lastFocused.focus();
    }

    // Open modal when clicking "Reservar" buttons
    qsa('button[data-guide]').forEach(btn=>{
      btn.addEventListener('click', e=>{
        const guide = JSON.parse(btn.getAttribute('data-guide'));
        qs('#selectedGuide').textContent = `${guide.name} — ${guide.community}`;
        openModal();
        // store in dataset for booking
        qs('#bookingForm').dataset.guideId = guide.id;
      });
    });

    qs('#closeModal').addEventListener('click', closeModal);
    qs('#cancelBooking').addEventListener('click', closeModal);

    // Close modal with Esc
    document.addEventListener('keydown', (e)=>{
      if(e.key === 'Escape' && modal.style.display === 'flex') {
        closeModal();
      }
    });

    // Click fuera para cerrar
    modal.addEventListener('mousedown', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
    
    // Manejo del foco dentro del modal
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        const focusableModalElements = modalDialog.querySelectorAll(focusableElements);
        const firstFocusable = focusableModalElements[0];
        const lastFocusable = focusableModalElements[focusableModalElements.length - 1];
        
        // Si presiona Shift+Tab y está en el primer elemento, ir al último
        if (e.shiftKey && document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
        // Si presiona Tab y está en el último elemento, ir al primero
        else if (!e.shiftKey && document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    });

    // Simple form validation & mock submit (bookingForm)
    const bookingForm = qs('#bookingForm');
    const bookingError = qs('#bookingError');

    if(bookingForm){
      bookingForm.addEventListener('submit', (e)=>{
        e.preventDefault();
        bookingError.style.display = 'none';
        bookingError.textContent = '';

        const name = qs('#name').value.trim();
        const email = qs('#email').value.trim();
        const guideId = bookingForm.dataset.guideId || '';
        if(!name || !email){
          bookingError.style.display = 'block';
          bookingError.textContent = 'Por favor ingresa tu nombre y correo electrónico.';
          qs('#name').focus();
          return;
        }
        // email simple check
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRe.test(email)){
          bookingError.style.display = 'block';
          bookingError.textContent = 'Correo no válido.';
          qs('#email').focus();
          return;
        }

        // Aquí iría la llamada a la API para crear la reserva.
        // Simulamos éxito:
        bookingForm.querySelector('button[type="submit"]').disabled = true;
        bookingForm.querySelector('button[type="submit"]').textContent = 'Reservando...';

        setTimeout(()=>{
          bookingForm.querySelector('button[type="submit"]').disabled = false;
          bookingForm.querySelector('button[type="submit"]').textContent = 'Confirmar reserva';
          // Mostrar confirmación accesible
          const msg = `Reserva confirmada con el guía ${qs('#selectedGuide').textContent}. Hemos enviado un correo a ${email}.`;
          alert(msg);
          closeModal();
        }, 900);
      });
    }

    // Search form behavior: validates and shows a mock list
    const searchForm = qs('#searchForm');
    const formStatus = qs('#formStatus');

    searchForm.addEventListener('submit', function(e){
      e.preventDefault();
      const comunidad = qs('#comunidad').value;
      const fecha = qs('#fecha').value;
      const personas = qs('#personas').value;

      formStatus.textContent = '';

      if(!comunidad){
        formStatus.textContent = 'Selecciona una comunidad antes de buscar.';
        qs('#comunidad').focus();
        return;
      }
      if(!fecha){
        formStatus.textContent = 'Selecciona una fecha.';
        qs('#fecha').focus();
        return;
      }
      if(Number(personas) < 1){
        formStatus.textContent = 'El número de personas debe ser 1 o más.';
        qs('#personas').focus();
        return;
      }

      // Mock: filtrar guías que coinciden con la comunidad
      const cards = qsa('.card');
      cards.forEach(card=>{
        const name = card.querySelector('h3').textContent.toLowerCase();
        if(name.includes(comunidad.toLowerCase()) || comunidad === '') {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });

      // Mensaje accesible
      formStatus.textContent = `Resultados para "${comunidad}" en ${fecha} — mostramos guías disponibles.`;
      // Focus al listado
      const firstVisible = cards.find(c => c.style.display !== 'none');
      if(firstVisible) firstVisible.scrollIntoView({behavior:'smooth', block:'center'});
      // guardamos la búsqueda (ejemplo)
      localStorage.setItem('lastSearch', JSON.stringify({comunidad, fecha, personas, when: new Date().toISOString()}));
    });

    // Quick calendar check
    // Quick calendar check
    qs('#checkDate').addEventListener('click', ()=>{
      const d = qs('#quickDate').value;
      const el = qs('#dateResult');
      if(!d){ el.textContent = 'Selecciona una fecha para comprobar.'; return; }
      // Mock: if date is weekend say ocupado
      const day = new Date(d).getUTCDay(); // 0 dom .. 6 sab
      if(day === 0 || day === 6) el.textContent = `El ${d} hay alta demanda; recomendamos reservar con anticipación.`;
      else el.textContent = `El ${d} tiene disponibilidad general.`;
    });

    // View calendar button: focus and scroll to the quick date picker; provide accessible hint
    const verCalendarioBtn = qs('#verCalendario');
    if (verCalendarioBtn) {
      verCalendarioBtn.addEventListener('click', ()=>{
        const quick = qs('#quickDate');
        const dateResult = qs('#dateResult');
        if(!quick) return;
        quick.focus();
        quick.scrollIntoView({behavior:'smooth', block:'center'});
        // If no date selected, prompt the user (aria-live already set on dateResult parent)
        if(!quick.value && dateResult) {
          dateResult.textContent = 'Selecciona una fecha para ver disponibilidad.';
        }
      });
    }

    // Clear filters button: reset search, restore all cards and clear stored search
    const clearBtn = qs('#clearFilters');
    if (clearBtn) {
      clearBtn.addEventListener('click', ()=>{
        const sf = qs('#searchForm');
        if (sf) sf.reset();

        // Restore all cards
        const cards = qsa('.card');
        cards.forEach(c => c.style.display = '');

        // Clear status and quick date
        if (formStatus) formStatus.textContent = '';
        const quick = qs('#quickDate');
        if (quick) quick.value = '';
        const dateResult = qs('#dateResult');
        if (dateResult) dateResult.textContent = '';

        // Remove stored last search
        try { localStorage.removeItem('lastSearch'); } catch (err) { /* ignore */ }

        // Small accessible announcement
        if (formStatus) {
          formStatus.textContent = 'Filtros limpiados.';
          setTimeout(()=> { if(formStatus) formStatus.textContent = ''; }, 1400);
        }
      });
    }

    // Formaria small improvements: ensure inputs have placeholders accessible
    qsa('input,select,textarea,button').forEach(el=>{
      el.addEventListener('focus', ()=> el.classList.add('focus-visible'));
      el.addEventListener('blur', ()=> el.classList.remove('focus-visible'));
    });

    // Simple keyboard navigation: allow Enter on card buttons
    qsa('.card button').forEach(btn=>{
      btn.addEventListener('keydown',(e)=>{
        if(e.key === 'Enter') btn.click();
      });
    });

    // Validación para el campo de personas con mejoras progresivas
    const personasInput = qs('#personas');
    if (personasInput) {
        personasInput.addEventListener('input', (e) => {
            const val = Number(e.target.value);
            if (isNaN(val) || val < 1) {
                e.target.value = 1;
            } else if (val > 20) {
                e.target.value = 20;
            }
            // Actualizar aria-invalid según validez
            e.target.setAttribute('aria-invalid', val < 1 || val > 20 ? 'true' : 'false');
        });
    }
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));


    // Try to focus main content after skip link action
    // When skip link clicked, it jumps to #main which has tabindex=-1 for focus
    // No additional code necessary.
  })();