/* One switchboard for every effect. Flip a flag to false and that layer does not load.
   Nothing here needs a build step; it is read before any other script. */
window.SITE_CONFIG = {
  /* the one place the public address lives. Change this and everything follows. */
  siteUrl: 'https://ajmalfouzanalhikami.github.io/',
  features: {
    /* experience layer */
    world3d: true,        /* the persistent WebGL scene behind the page */
    smoothScroll: true,   /* Lenis */
    spine: true,          /* the journey rail with its stops */
    reveals: true,        /* staged scroll arrivals */
    odometers: true,      /* rolling numbers */
    routeMap: true,       /* self-drawing Kerala to Madinah route */
    classChart: true,     /* the 103-bar field */
    skillsOrbit: true,    /* draggable 3D ring of his subjects */
    popCards: true,       /* cards that pop in */
    videos: true,         /* the five talk embeds */
    pointerFx: true,      /* desktop spotlight and magnetic buttons */
    magnetic: true,
    grain: false,         /* off: it cost paint time and added nothing on a phone */
    pwa: true,            /* install prompt, only when the browser offers it */
    scramble: false,      /* off: it reads as broken text on a phone */
    tilt: true,           /* phone tilt, asks permission on first tap */

    /* built, switched off until the material or the account exists */
    guestbook: false,     /* needs a backend or a third-party service */
    visitorGlobe: false,  /* needs a backend; stores nothing personal */
    analytics: false,     /* needs an account he does not have */
    testimonials: false,  /* needs real quotes and permission */
    certificates: false,  /* needs the certificates themselves */
    splat: false,         /* needs a Gaussian splat scan */
    askMe: true,          /* local answer engine, no key, no external call */
    sound: true,          /* silent until the speaker button is tapped */
    commandMenu: true,    /* Cmd/Ctrl-K jump menu */
    radialMenu: false,    /* replaced by the menu sheet on phones: it said nothing */
    nameRing: true,       /* rotating name ring above the footer */
    fillHead: true,       /* outline headings that fill on arrival */
    extrude: true,        /* layered numerals on the hero stats */
    glass: true,          /* frosted panels on the talk cards */
    cursorTrail: true,    /* desktop pointer trail */
    particleWave: true,   /* dot wave in the contact band */
    stickers: false,      /* cut in the reading-first pass */
    beforeAfter: true,    /* untreated / treated comparison in the gallery */
    haptics: true,        /* short tap feedback where the phone supports it */
    editPanel: true,      /* ?edit=1 opens the copy-editing panel */
    galleryCylinder: true, /* the ten photographs arranged in a turning ring */
    projects: true,       /* the carousel of the work, with case-study sheets */
    ripple: true,         /* ripple distortion on the gallery photographs */
    bento: true,          /* bento grid holding the subjects orbit and the numbers */
    reel: false,          /* cut in the reading-first pass: it interrupted reading */
    timeOfDay: true,      /* the page tint follows the hour in Madinah */
    mesh: true,           /* slow animated gradient mesh behind the page */
    morph: false,         /* cut in the reading-first pass */
    easter: true,         /* typing his family name sets off confetti */
    qr: true,             /* scannable card for the site address */
    feeds: true,          /* latest posts, shipped as static JSON */
    dissolve: false,      /* cut in the reading-first pass: decoration without meaning */
    progress: true,       /* reading progress bar, CSS scroll-driven with a fallback */
    numeral3d: true,      /* WebGL extruded hero numerals */
    recruiterMode: true
  },
  /* live widgets read public feeds, no account, cached in the browser */
  feeds: {
    blogger: 'https://deewanbyfouzan.blogspot.com/feeds/posts/default?alt=json',
    youtubeChannelId: '',
    githubUser: '',
    cacheMinutes: 60
  },
  videoSlots: 5,
  version: '3.2'
};

/* Debug overrides, useful for checking the fallbacks:
   ?nofx=world3d,reveals  switches those features off
   ?onlyfx=world3d        switches everything else off
   Nothing here changes the shipped defaults. */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    var off = (q.get('nofx') || '').split(',').filter(Boolean);
    var only = (q.get('onlyfx') || '').split(',').filter(Boolean);
    var f = window.SITE_CONFIG.features;
    if (only.length) Object.keys(f).forEach(function (k) { f[k] = only.indexOf(k) !== -1; });
    off.forEach(function (k) { if (k in f) f[k] = false; });
  } catch (e) {}
})();
