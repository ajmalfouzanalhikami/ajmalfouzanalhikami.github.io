/* Talks: five slots. Each takes a YouTube id plus title, venue and date.
   Nothing is rendered until a real id arrives, so no empty cards are ever shown.
   Poster first, privacy-enhanced player only after the visitor clicks. */
(function () {
  var VIDEOS = [
    { id: 'y4o3Pgj9uJE',
      title: 'പുരോഗമന ജാഹിലിയത്ത്',
      desc: 'Wisdom Global TV',
      venue: 'Kerala Youth Conference 2024, Malappuram',
      date: '10 February 2024', length: '28:42' },
    { id: 'Kg37P5M5txA',
      title: 'ശിർക്കിൻ്റെ നാൾവഴികൾ',
      desc: 'Ajmal Fouzan Alhikami Official',
      venue: 'Kasaragod Mujahid Adarsha Sammelanam, S.P. Nagar, Uliyathaduka',
      date: '22 December 2024', length: '1:02:52' },
    { id: 'zav_urxelQI',
      title: 'ഇനിയെന്ത്!? റമദാൻ വിടപറഞ്ഞു',
      desc: 'Jamia Al Hind Al Islamiyya',
      venue: 'Juma khutbah, Masjidul Kousar, Jamia Al Hind',
      date: 'Published 28 March 2025; the khutbah date is not stated', length: '29:44' },
    { id: 'X7W7mmJqxmg',
      title: 'ഇതാണ് ഇസ്ലാമിനെ വ്യത്യസ്തമാക്കുന്നത്',
      desc: 'Unmasking Anomalies, Bayan series episode 7',
      venue: 'Studio recording; the venue is not stated',
      date: '28 May 2026', length: '17:35' },
    { id: '6qTvZTW57pA',
      title: 'മദീനയിലെ വിദ്യാർഥി അനുഭവങ്ങൾ',
      desc: 'Peace Radio, Vazhikaatti',
      venue: 'Peace Radio studio; the venue is not stated',
      date: '7 August 2026', length: '25:54' }
  ];
  var host = document.querySelector('[data-videos]');
  if (!host) return;
  /* the player swap is wired first, so the section works the moment ids arrive */
  host.addEventListener('click', onPlay);
  var live = VIDEOS.filter(function (v) { return v.id && /^[\w-]{11}$/.test(v.id); });
  if (!live.length) { host.hidden = true; return; }
  host.hidden = false;
  host.innerHTML = live.map(function (v, i) {
    return '<article class="vid" data-i="' + i + '">' +
      '<div class="vid-media" data-id="' + v.id + '">' +
      '<img class="vid-poster" src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360">' +
      '<button class="vid-play" type="button" aria-label="Play: ' + (v.title || 'talk').replace(/"/g, '') + '"><span></span></button>' +
      '</div>' +
      '<div class="vid-body">' +
      '<h3 class="vid-title">' + (v.title || '') + '</h3>' +
      '<p class="vid-desc">' + (v.desc || '') + '</p>' +
      '<p class="vid-meta">' + [v.venue, v.date, v.length].filter(Boolean).join(' &middot; ') + '</p>' +
      '</div></article>';
  }).join('');

  function onPlay(e) {
    var btn = e.target.closest('.vid-play');
    if (!btn) return;
    var media = btn.closest('.vid-media');
    var id = media.getAttribute('data-id');
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&modestbranding=1&playsinline=1&autoplay=1';
    f.title = media.parentElement.querySelector('.vid-title').textContent || 'Talk';
    f.allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.loading = 'lazy';
    f.setAttribute('frameborder', '0');
    media.innerHTML = '';
    media.appendChild(f);
    media.classList.add('playing');
  }
})();
