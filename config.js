/* One switchboard for every effect. Flip a flag to false and that layer does not load.
   Nothing here needs a build step; it is read before any other script. */
window.SITE_CONFIG = {
  /* the one place the public address lives. Change this and everything follows. */
  siteUrl: 'https://ajmalfouzanalhikami.github.io/',
  features: {
    /* experience layer */
    world3d: false,        /* the persistent WebGL scene behind the page */
    smoothScroll: false,   /* Lenis */
    spine: false,          /* the journey rail with its stops */
    reveals: false,        /* staged scroll arrivals */
    odometers: false,      /* rolling numbers */
    routeMap: false,       /* self-drawing Kerala to Madinah route */
    classChart: false,     /* the 103-bar field */
    skillsOrbit: false,    /* draggable 3D ring of his subjects */
    popCards: false,       /* cards that pop in */
    videos: true,         /* the five talk embeds */
    pointerFx: false,      /* desktop spotlight and magnetic buttons */
    magnetic: false,
    grain: false,         /* off: it cost paint time and added nothing on a phone */
    pwa: true,            /* install prompt, only when the browser offers it */
    scramble: false,      /* off: it reads as broken text on a phone */
    tilt: false,           /* phone tilt, asks permission on first tap */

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
    nameRing: false,       /* rotating name ring above the footer */
    fillHead: false,       /* outline headings that fill on arrival */
    extrude: false,        /* layered numerals on the hero stats */
    glass: false,          /* frosted panels on the talk cards */
    cursorTrail: false,    /* desktop pointer trail */
    particleWave: false,   /* dot wave in the contact band */
    stickers: false,      /* cut in the reading-first pass */
    beforeAfter: true,    /* untreated / treated comparison in the gallery */
    haptics: false,        /* short tap feedback where the phone supports it */
    editPanel: true,      /* ?edit=1 opens the copy-editing panel */
    galleryCylinder: false, /* the ten photographs arranged in a turning ring */
    projects: true,       /* the carousel of the work, with case-study sheets */
    ripple: false,         /* ripple distortion on the gallery photographs */
    bento: false,          /* bento grid holding the subjects orbit and the numbers */
    reel: false,          /* cut in the reading-first pass: it interrupted reading */
    timeOfDay: true,      /* the page tint follows the hour in Madinah */
    mesh: false,           /* slow animated gradient mesh behind the page */
    morph: false,         /* cut in the reading-first pass */
    easter: false,         /* typing his family name sets off confetti */
    qr: true,             /* scannable card for the site address */
    dissolve: false,      /* cut in the reading-first pass: decoration without meaning */
    progress: true,       /* reading progress bar, CSS scroll-driven with a fallback */
    numeral3d: false,      /* WebGL extruded hero numerals */
    recruiterMode: true
  },
  videoSlots: 5,
  version: '3.3-scrollfix'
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
