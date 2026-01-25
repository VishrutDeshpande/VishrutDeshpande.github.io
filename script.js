// Mobile nav, smooth scroll, timeline load + IntersectionObserver, and progress indicator
document.addEventListener('DOMContentLoaded', function(){
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  if(toggle && links){
    toggle.addEventListener('click', () => links.classList.toggle('show'));
  }

  const fillYear = (id)=>{const el = document.getElementById(id); if(el) el.textContent = new Date().getFullYear();}
  fillYear('year'); fillYear('year2'); fillYear('year3'); fillYear('year4');

  // smooth scroll for in-page anchors
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if(href.length>1){
        e.preventDefault();
        const target = document.querySelector(href);
        if(target) target.scrollIntoView({behavior:'smooth', block:'start'});
        if(links && links.classList.contains('show')) links.classList.remove('show');
      }
    });
  });

  // Timeline: load JSON and render
  const timelineEl = document.getElementById('timeline');
  const progressBar = document.getElementById('timeline-progress-bar');
  if(timelineEl){
    fetch('/data/timeline.json').then(r=>r.json()).then(entries=>{
      entries.sort((a,b)=> (a.start < b.start ? 1 : -1));
      entries.forEach((ent, i)=>{
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML = `<h4>${ent.title} <span class='muted'>${ent.org ? '— ' + ent.org : ''}</span></h4><p class='muted small'>${ent.start}${ent.end ? ' — ' + ent.end : ''}${ent.location ? ' • ' + ent.location : ''}</p><p>${ent.description || ''}${ent.link ? ' <a href="'+ent.link+'" target="_blank">(link)</a>' : ''}</p>`;
        timelineEl.appendChild(item);
      });

      // IntersectionObserver to animate items
      const items = document.querySelectorAll('.timeline-item');
      const obs = new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting) entry.target.classList.add('active');
        });
      }, {threshold:0.2});
      items.forEach(it=>obs.observe(it));

      // progress indicator
      if(progressBar){
        window.addEventListener('scroll', ()=>{
          const first = items[0];
          const last = items[items.length-1];
          if(!first || !last) return;
          const top = first.getBoundingClientRect().top;
          const bottom = last.getBoundingClientRect().bottom;
          const full = bottom - top;
          const scrolled = Math.min(Math.max(0, window.innerHeight - top), full);
          const pct = Math.max(0, Math.min(1, scrolled / full));
          progressBar.style.height = (pct*100) + '%';
        });
      }
    }).catch(err=>{
      console.warn('Could not load timeline.json', err);
      timelineEl.innerHTML = '<p class="muted small">Could not load timeline data.</p>';
    });
  }

});
