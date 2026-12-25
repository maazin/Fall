(function(){
  "use strict";

  /* ---------------- save version ---------------- */
  /* Bumping SAVE_VERSION starts every phone over: squad book, badges, bests, saved runs */
  const SAVE_VERSION = '2';
  const KEEP_KEYS = ['squishMuted', 'squishNoFlash', 'squishDiff', 'squishPlayer', 'squishSave', 'squishKey'];
  try{
    if(localStorage.getItem('squishSave') !== SAVE_VERSION){
      const doomed = [];
      for(let k = 0; k < localStorage.length; k++){
        const key = localStorage.key(k);
        if(key && key.indexOf('squish') === 0 && KEEP_KEYS.indexOf(key) < 0) doomed.push(key);
      }
      doomed.forEach(function(key){ localStorage.removeItem(key); });
      localStorage.setItem('squishSave', SAVE_VERSION);
    }
  }catch(e){}

  /* The roster. Add a buddy by dropping a .webp in assets/buddies and
     listing it here; order matters, the picker shows them in this order. */
  const CHARS = [
    { name: 'Mooni', src: 'assets/buddies/mooni.webp' },
    { name: 'Omar', src: 'assets/buddies/omar.webp' },
    { name: 'Mamu', src: 'assets/buddies/mamu.webp' },
    { name: 'Pineapple', src: 'assets/buddies/pineapple.webp' },
    { name: 'Blueberry Cow', src: 'assets/buddies/blueberry-cow.webp' },
    { name: 'Bessie', src: 'assets/buddies/bessie.webp' },
    { name: 'Mel', src: 'assets/buddies/mel.webp' },
    { name: 'Cheryl', src: 'assets/buddies/cheryl.webp' },
    { name: 'Ronnie', src: 'assets/buddies/ronnie.webp' },
    { name: 'Connor', src: 'assets/buddies/connor.webp' },
    { name: 'Lazy Harp Seal', src: 'assets/buddies/lazy-harp-seal.webp' },
    { name: 'ME', src: 'assets/buddies/me.webp' },
    { name: 'Devin', src: 'assets/buddies/devin.webp' },
    { name: 'Grandpa Herbie', src: 'assets/buddies/grandpa-herbie.webp' },
    { name: 'Sophie', src: 'assets/buddies/sophie.webp' },
    { name: 'Carrie', src: 'assets/buddies/carrie.webp' },
    { name: 'Butt Nugget', src: 'assets/buddies/butt-nugget.webp' },
    { name: 'Pip', src: 'assets/buddies/pip.webp' },
    { name: 'Pep', src: 'assets/buddies/pep.webp' },
    /* Appended, not slotted in beside Ronnie. The squad book and the per-buddy
       bests are keyed by position in this array, so inserting anywhere but the
       end would silently re-label everybody's saved records. He lives behind
       Ronnie's tile instead, which is where you find him anyway. */
    { name: "Ronnie's Milk", src: 'assets/buddies/ronnies-milk.webp' },
    { name: 'Poppy', src: 'assets/buddies/poppy.webp' },
    { name: 'Prissy', src: 'assets/buddies/prissy.webp' },
    { name: 'Harmony', src: 'assets/buddies/harmony.webp' },
    // limited time: only playable during his event, see EVENTS
    { name: 'Harvest', src: 'assets/buddies/harvest.webp' },
    // limited time, Snowy Village: Santa Omar is free, the other two are bought and kept
    { name: 'Santa Omar', src: 'assets/buddies/santa-omar.webp' },
    { name: 'Candy Cane Cow', src: 'assets/buddies/candy-cane-cow.webp' },
    { name: 'Peppermint Reindeer', src: 'assets/buddies/peppermint-reindeer.webp' },
    { name: 'Hannibal', src: 'assets/buddies/hannibal.webp' }
  ];

  /* ---------------- buddy perks ----------------
     each field is read by the game loop; missing field = no effect */
  /* Perks are permanent and small; power-ups are short and loud.
     Where the two would overlap, the perk makes that power-up BETTER for that
     buddy instead of duplicating it, so picking Mel still means something
     even in a round full of shield bubbles. */
  /* Every buddy gets its own VERB, not the same number with a new label.
     No two of these touch the same system. */
  const PERKS = {
    'Mooni':          { t:'Rainbow Rush',   d:'Dash catches pay +2, dash through rain',
                        speed:1.7, snap:2.4, trail:1, dashPay:2, dashDodge:1,
                        long:'The fastest thing in the sky. She moves 70% faster on the keyboard and tracks your finger more than twice as tightly as anyone else. Whenever she is dashing, every friend or star she catches pays 2 extra, and rain clouds cannot touch her at all: she rushes straight through them in a rainbow blur. Stand still and she is as easy to hit as anybody, so the trick is to never stop moving.' },

    'Omar':           { t:'Bear Hug',       d:'Every friend pays 1 extra',
                        friendBonus:1,
                        long:'Every ordinary friend pays one extra point on top of your multiplier. The bonus is flat rather than multiplied, so it rewards steady volume instead of compounding into a runaway streak.' },

    'Mamu':           { t:'Lucky Bun',      d:'Multipliers arrive early',
                        tiers:[4, 10, 16], window:1.5,
                        long:'You hit x2 at 4 catches, x3 at 10 and x4 at 16, instead of 5, 12 and 20. Your streak also survives 50% longer between catches, so she lives at a high multiplier while everyone else is still building one.' },

    'Pineapple':      { t:'Sunshine',       d:'20 seconds of clear sky to start',
                        grace:20,
                        long:'Every round opens with 20 seconds of sunshine: no rain, no lightning and no bus until then, so you get a free run at building a streak before the weather can touch you. Connor only pushes the storm back; she is the only buddy who keeps the sky completely clear.' },

    'Blueberry Cow':  { t:'Centre Stage',   d:'Dead-centre catches pay 2 extra',
                        centre:2,
                        long:'Blueberry Cow loves the spotlight. Catch a friend or a star right in the middle of her, rather than on the edge of her reach, and it pays 2 extra on top of everything else, with a little fan of sparkle to show it. Sloppy catches still count; they just do not get the bonus.' },

    'Bessie':         { t:'Storm Eater',    d:'Eats lightning for 2 points',
                        boltImmune:1, boltPay:2,
                        long:'She eats lightning. Bolts do her no damage at all and each one she swallows pays 2 points and keeps her streak going, so the late storm turns from the worst hazard in the game into her best scoring window. Rain still costs a heart.' },

    'Mel':            { t:'Melon Shell',    d:'Holds two shields',
                        shield:1, shieldMax:2,
                        long:'You start with a shield and can stack two at once, where everyone else caps at one, so each bubble is two free hits, which in a round that only ends when your hearts do is worth more than it sounds.' },

    'Cheryl':         { t:'Sticky Web',     d:'Web saves missed friends for +1',
                        webTime:1.7,
                        long:'Friends you miss land in a web on the ground and wait 1.7 seconds instead of vanishing, so you can stroll over and collect them. Each one you rescue out of the web pays 1 extra point. She is the only buddy who gets a second chance at a drop.' },

    'Ronnie':         { t:'Moo Muscle',     d:'One extra heart, and his milk',
                        hearts:1, heartLuck:2.4, pairOnly:1, pairPay:3,
                        long:'You start with one heart more than the difficulty gives, and heart bubbles are far more likely to drop whenever you are hurt. The squad stays home for Ronnie: the only thing that falls for him is his own milk, every carton pays 3 on top of your streak, and nobody playing anybody else will ever see one. He does not turn up in their skies either. Rain, lightning, stars and bubbles come down as usual. It is only the friends that are all milk.' },

    'Connor':         { t:'Storm Chaser',   d:'Late storm, long blaster',
                        storm:14, blastBoost:1.6,
                        long:'The storm phase and its lightning arrive 14 seconds later than normal, so you get a much longer calm stretch to build a score before anything gets dangerous. He also holds a blaster bubble 60% longer than anyone else, which is 8 seconds of popping instead of 5, so when the clouds finally show up he shoots his way through them.' },

    'Lazy Harp Seal': { t:"Can't Be Bothered", d:'Widest reach, slowest waddle',
                        reach:1.42, speed:0.82, snap:0.85, nearBonus:2,
                        long:'She refuses to chase anything, so the squad has to come to her. Her catch area is 42% wider than normal, the biggest in the game, but she waddles 18% slower, so you pick a good spot and let things land. Brushing past a hazard pays 2 instead of 1, because she never panics.' },

    'ME':             { t:'Sparkle Thief',  d:'Double bubbles, own mimics',
                        pwLuck:2.0, purseLuck:2.0, mimicAlly:1, mimicPay:3, mimicTaunt:'teehee!',
                        long:'Bubbles drop twice as often for her and rhinestone purses are twice as likely again, which makes her the power-up buddy by a mile. Her sparkle mimics appear when you play as her, disguised as one of the cows, and each one you catch pays 3. Double tap her on the buddy screen and see who turns up.' },

    'Devin':          { t:'Twin Trouble',   d:'Hunts his sister\u2019s mimics',
                        mimicAlly:1, mimicPay:5, mimicRate:1.9, mimicTaunt:'gotcha!', night:1,
                        long:'ME\u2019s twin brother, and the two of them cannot stand each other. Her sparkle mimics turn up almost twice as often when you play as him, and every one you catch pays 5 instead of 3, because nothing in the world makes him happier than catching his sister out. No bubble luck though: he is here for her, not for the loot. His side of the plush is the night one, so the whole round plays under a dark sky with the stars out and everything falling lit up at the edges. It is the same game, it just looks like his half of it.' },

    'Grandpa Herbie': { t:'Weather Ears',   d:'Hears one cloud at a time',
                        veer:1, blind:1, speed:0.80, snap:0.75,
                        long:'The old dragon cannot see a thing, and neither can you while you play him: all you get is the patch of sky he can hear around himself, and past that it is near enough black. What he can hear is rain, and only once it is nearly on top of him, and only one cloud at a time. That one leans away and misses, and then his ears need a couple of seconds before they pick anything up again, so a squall mostly gets through him. Lightning is far too fast to hear at all, so it drops on him exactly as it does on everybody else with no warning. Anything falling dead overhead makes no sound to either side either, so he cannot tell which way to duck and it lands on his nose. He waddles 20% slower on top of all that.' },

    'Sophie':         { t:'Little Flock',   d:'Friends fall two at a time',
                        flock:0.40, speed:0.94,
                        long:'A lamb never goes anywhere on her own, so four friend drops out of ten bring a second friend down beside them. Twice the squad in the sky means a much easier streak, as long as you can decide which one to run for. She ambles a little slower than the others.' },

    'Carrie':         { t:'Carrot Gold',    d:'Stars pay 7 and fall more often',
                        star:7, starLuck:1.8,
                        long:'Stars are her thing. Every star pays 7 instead of 5, still multiplied by your streak, and they fall almost twice as often. Nothing else about her round changes, so the whole game becomes about spotting the gold and getting under it. She is the only buddy who touches what a star is worth.' },

    'Butt Nugget':    { t:'Slow Day',       d:'Fewer, slower rain clouds',
                        rain:0.75, rainFall:0.72, speed:0.92,
                        long:'A sloth does not do weather. A quarter of the rain clouds never bother turning up, and the ones that do drift down 28% slower than everything around them, so there is always time to step out from under one. Lightning is as fast as ever, and he shuffles 8% slower himself, so the trade is fewer scares for a lazier buddy.' },

    'Pip':            { t:'Power Nap',      d:'Everything falls slower, deeper slow-mo',
                        fall:0.92, slowBoost:1.8, slowDeep:0.5,
                        long:'She is half asleep and somehow the sky is too. Everything falls 8% slower for her all round long, and a slow-mo bubble is a proper nap: it lasts 80% longer and slows the world to half speed instead of two thirds. Nothing pays more, you just get more time to think.' },

    'Pep':            { t:'Bounce Back',    d:'Losing a heart starts 3s of x2',
                        rally:3.0,
                        long:'Getting hit only makes her try harder. Every time she loses a heart, a three second burst of double points kicks in on the spot, the same one the x2 bubble gives you, so a bad moment turns straight into a scoring window if you keep catching through it. Shields do not count: it has to hurt.' },

    "Ronnie's Milk":  { t:'Cream of the Crop', d:'Ronnie comes running, and pays',
                        pairOnly:1, pairPay:4, heartLuck:1.6,
                        long:'A carton of milk is no good on its own, so it calls Ronnie and nobody else: every single friend that falls is him, and each one pays 4 on top of your streak. Playing the milk is the only way to see him fall at all, the same way he is the only one who ever sees a carton. Hazards and bubbles are unchanged, so the sky still has everything in it except other squishmallows.' },

    'Poppy':          { t:'Sky High',       d:'A fifth multiplier, x5 at 30',
                        top:30,
                        long:'Everybody else tops out at x4. Poppy is a pegasus, so her streak keeps flying higher: hold it to 30 catches and every catch pays x5. It is the highest multiplier in the game, but nothing about getting there is easier, so it only pays off if you can keep a streak alive through the storm.' },

    'Prissy':         { t:'Magnetic Beauty', d:'Friends cannot help drifting her way',
                        pull:1, magnetBoost:1.7,
                        long:'Nobody can take their eyes off a peacock. Friends near her drift toward her all round long without any bubble, and magnet bubbles last 70% longer and pull 35% harder in her hands.' },

    'Harmony':        { t:'Owl Eyes',       d:'Sees where clouds will land',
                        shadows:1, busProof:1,
                        long:'An owl sees everything. Every rain cloud, lightning cloud and bus throws a shadow on the ground beneath it that darkens as it gets closer, so you always know where the trouble is going to land. She sees in the dark too, so Herbie\u2019s bus can still knock her streak down but it cannot blind her.' },

    'Harvest':        { t:'Bountiful',      d:'Mallows fall 50% more often',
                        mallowLuck:1.5,
                        long:'A turkey who only visits for Thanksgiving week, and he brings the feast with him: mallows fall half as often again whenever you play him, so his week is the best time there is to save up. He is free for everybody while he is here and gone again after the 3rd of December, but anything you buy with his mallows is yours to keep.' },

    'Santa Omar':     { t:'Ho Ho Hug',      d:'Friends pay 1 extra, cocoa falls 25% more',
                        friendBonus:1, mallowLuck:1.25,
                        long:'Omar in his Santa suit, free for everybody while the snow is here. Every friend pays one extra point, like his everyday hug, and cocoa falls a quarter as often again, so he is the easiest way to save up for the other holiday friends.' },

    'Candy Cane Cow': { t:'Sweet Pull',     d:'A little magnetic, and more stars',
                        pull:1, magnetBoost:1.4, starLuck:1.5,
                        long:'Striped like a candy cane and just as sticky: friends drift toward her a little all the time, magnets pull harder, and stars fall half as often again. Only around for the holidays, but once you buy her she is yours to keep.' },

    'Hannibal':       { t:'Cheek Pouches',  d:'Every 3rd mallow counts twice',
                        cheeks:3,
                        long:'Hanni the hamster stuffs his cheeks with everything he finds. Every third mallow he catches in a run is tucked away as two, so he saves up faster than anybody else in his tier.' },

    'Peppermint Reindeer': { t:'Sleigh Team', d:'Quick hooves, never blinded by the sleigh',
                        speed:1.25, snap:1.3, busProof:1,
                        long:'He pulls Herbie\u2019s sleigh for a living, so it can knock his streak down but it can never leave him in the whiteout. He moves a quarter faster than most buddies too. Only around for the holidays, but once you buy him he is yours to keep.' }
  };

  const NO_PERK = { t:'Squishy', d:'A good all-rounder' };
  const ME_INDEX = CHARS.map(function(c){ return c.name; }).indexOf('ME');
  const DEVIN_INDEX = CHARS.map(function(c){ return c.name; }).indexOf('Devin');
  // ME is envious of the cows specifically, so those are the only faces she wears
  // Ronnie is off this list: he falls only for his milk, so a mimic wearing his
  // face would be the one way to see him in anybody else's sky
  const COWS = ['Mooni', 'Blueberry Cow', 'Connor'];
  const COW_IDS = COWS.map(function(n){
    return CHARS.map(function(c){ return c.name; }).indexOf(n);
  }).filter(function(i){ return i >= 0; });
  /* The twins are two faces of one flip plush, so only one of them is ever out.
     Neither of them ever falls from the sky either: whichever one you are not
     playing is folded away inside the one you are. */
  const TWIN_IDS = [ME_INDEX, DEVIN_INDEX].filter(function(i){ return i >= 0; });

  const RONNIE_INDEX = CHARS.map(function(c){ return c.name; }).indexOf('Ronnie');
  const MILK_INDEX = CHARS.map(function(c){ return c.name; }).indexOf("Ronnie's Milk");
  /* Ronnie and his milk fall for each other and for nobody else. Neither of
     them is in the pool everyone draws from, so the only player who ever sees
     the milk is Ronnie, and the only player who ever sees Ronnie is the milk.
     Each one reaches the other through pairRate in spawn(). */
  const PRIVATE_IDS = [RONNIE_INDEX, MILK_INDEX].filter(function(i){ return i >= 0; });

  /* Tiles that hide a second character behind them: two taps swaps which one
     is out. The twins share a plush; Ronnie and his milk come as a set. */
  const SWAP_PAIRS = [[ME_INDEX, DEVIN_INDEX], [RONNIE_INDEX, MILK_INDEX]]
    .filter(function(p){ return p[0] >= 0 && p[1] >= 0; });
  // the one of each pair that gets no tile of its own
  const HIDDEN_IDS = SWAP_PAIRS.map(function(p){ return p[1]; });
  function swapPartner(i){
    for(let k = 0; k < SWAP_PAIRS.length; k++){
      if(SWAP_PAIRS[k][0] === i) return SWAP_PAIRS[k][1];
      if(SWAP_PAIRS[k][1] === i) return SWAP_PAIRS[k][0];
    }
    return -1;
  }

  /* ---------------- limited-time events ---------------- */
  /* An event runs off the player's own clock from start to end. */
  // the holiday update (price cuts, gift odds, Snowy Village) went live at 11:50 pm Eastern on 7 December
  const LAUNCH = Date.UTC(2026, 11, 8, 4, 50);
  const EVENTS = [
    {
      id: 'thanksgiving2026',
      name: 'Thanksgiving',
      start: Date.UTC(2026, 10, 26, 0, 0),
      end: Date.UTC(2026, 11, 4, 8, 0),
      buddies: ['Harvest'],
      sale: 0.30,
      theme: 'autumn',
      greeting: 'Happy Thanksgiving!',
      banner: 'Harvest is here for one week only, and every buddy is 30% off!'
    },
    {
      id: 'christmas2026',
      name: 'Snowy Village',
      start: LAUNCH,
      end: Date.UTC(2027, 0, 15, 5, 0),   // midnight Eastern, start of 15 January
      buddies: ['Santa Omar', 'Candy Cane Cow', 'Peppermint Reindeer'],
      // free unless priced here; bought ones are kept after the event
      prices: { 'Candy Cane Cow': 40, 'Peppermint Reindeer': 60 },
      sale: 0.30,
      theme: 'winter',
      greeting: 'Happy holidays!',
      banner: 'Snow has reached the village! Santa Omar is free, two more holiday friends are here for a limited time, and every buddy is 30% off.'
    }
  ];
  // on localhost only, ?event=<id> shows that event early so it can be tested
  const PREVIEW_EVENT = (function(){
    try{
      if(!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return '';
      return new URLSearchParams(location.search).get('event') || '';
    }catch(e){ return ''; }
  })();
  const EVENT = EVENTS.filter(function(e){
    if(PREVIEW_EVENT) return e.id === PREVIEW_EVENT;
    const now = Date.now();
    return now >= e.start && now < e.end;
  })[0] || null;
  const WINTER = !!(EVENT && EVENT.theme === 'winter');
  const UPDATE_LIVE = Date.now() >= LAUNCH || PREVIEW_EVENT === 'christmas2026';
  // the winter village swaps the rain for a sprinkle cloud, Herbie's bus for his sleigh and the chest for a present
  const SPRITE = { rain: WINTER ? 'sprinkles' : 'rain', bus: WINTER ? 'sleigh' : 'bus' };
  const CHEST_WORDS = WINTER ? {
    float: 'PRESENT!', away: 'the present got away!', tally: 'Present', title: 'A present!',
    inside: 'Something is rattling around inside.', full: 'A present full of mallows!',
    fullText: 'You already own everyone you can buy right now, so it was packed with mallows instead.'
  } : {
    float: 'TREASURE!', away: 'the chest got away!', tally: 'Treasure chest', title: 'Treasure chest!',
    inside: 'Something is rattling around inside\u2026', full: 'A chest full of mallows!',
    fullText: 'You already own everyone you can buy right now, so it was packed with mallows instead.'
  };
  /* A teaser for the next event: a few small hints, gone once it ends or a winter event starts */
  const TEASER = {
    start: Date.UTC(2026, 11, 1, 0, 0),
    end: Date.UTC(2026, 11, 26, 8, 0),
    note: 'Something snowy is on its way.',
    gift: 'Still wrapped. Check back soon.',
    lines: ['Psst. Something is wrapped up for December.', 'Did you see a snowflake out there?', 'A new buddy is getting ready for the cold.']
  };
  const TEASING = Date.now() >= TEASER.start && Date.now() < TEASER.end && !(EVENT && EVENT.theme === 'winter');
  const EVENT_IDS = [];         // every event buddy there has ever been
  EVENTS.forEach(function(e){
    e.buddies.forEach(function(n){
      const i = CHARS.map(function(c){ return c.name; }).indexOf(n);
      if(i > -1) EVENT_IDS.push(i);
    });
  });
  const LIVE_EVENT_IDS = EVENT ? EVENT_IDS.filter(function(i){ return EVENT.buddies.indexOf(CHARS[i].name) > -1; }) : [];
  function isEventBuddy(i){ return EVENT_IDS.indexOf(i) > -1; }
  function isLiveEventBuddy(i){ return LIVE_EVENT_IDS.indexOf(i) > -1; }
  // a live event buddy with a price is bought; one without is free while the event runs
  function eventPrice(i){ return (isLiveEventBuddy(i) && EVENT.prices && EVENT.prices[CHARS[i].name]) || 0; }

  const FALLABLE = CHARS.map(function(c, i){ return i; })
    .filter(function(i){ return TWIN_IDS.indexOf(i) < 0 && PRIVATE_IDS.indexOf(i) < 0; })
    .filter(function(i){ return !isEventBuddy(i) || LIVE_EVENT_IDS.indexOf(i) > -1; });
  function perkOf(i){ return PERKS[CHARS[i].name] || NO_PERK; }

  /* ---------------- starters, tiers and mallows ---------------- */
  /* You start by choosing one of three starters, and everybody else is locked. */
  const TIERS = [
    { name: 'Starters',    price: 15,   buddies: ['Omar', 'Sophie', 'Pep'] },
    { name: 'Squishlings', price: 25,   buddies: ['Lazy Harp Seal', 'Butt Nugget', 'Grandpa Herbie', 'Hannibal'] },
    { name: 'Sprouts',     price: 90,   buddies: ['Pip', 'Cheryl', 'Prissy'] },
    { name: 'Snugglers',   price: 130,  buddies: ['Harmony', 'Connor', 'Carrie'] },
    { name: 'Champions',   price: 180,  buddies: ['Pineapple', 'Mel', 'Blueberry Cow'] },
    { name: 'Legends',     price: 240,  buddies: ['Bessie', 'Mamu', 'Ronnie'] },
    { name: 'Mythic',      price: 320,  buddies: ['Mooni', 'ME', 'Poppy'] }
  ];
  const STARTERS = TIERS[0].buddies;
  const TIER_GATE = 2;            // owned in the tier below to open the next
  const MALLOW_RATE = 0.055;     // share of spawns that are a mallow, after the first few seconds

  const CHAR_NAMES = CHARS.map(function(c){ return c.name; });
  /* tier index for every character; a pair's hidden half sits with its tile */
  const TIER_OF = CHARS.map(function(c, i){
    for(let t = 0; t < TIERS.length; t++) if(TIERS[t].buddies.indexOf(c.name) > -1) return t;
    const m = swapPartner(i);
    if(m >= 0) for(let t = 0; t < TIERS.length; t++) if(TIERS[t].buddies.indexOf(CHARS[m].name) > -1) return t;
    return TIERS.length - 1;
  });
  /* the tiles each tier shows, in order; anybody unlisted joins the last one */
  const TIER_TILES = TIERS.map(function(t){
    return t.buddies.map(function(n){ return CHAR_NAMES.indexOf(n); })
      .filter(function(i){ return i > -1 && HIDDEN_IDS.indexOf(i) < 0; });
  });
  CHARS.forEach(function(c, i){
    if(HIDDEN_IDS.indexOf(i) > -1 || isEventBuddy(i)) return;
    if(!TIER_TILES.some(function(list){ return list.indexOf(i) > -1; })) TIER_TILES[TIERS.length - 1].push(i);
  });
  const TILE_ORDER = [].concat.apply([], TIER_TILES);

  // the holiday update cuts every tier for good, more the higher you go
  const TIER_CUTS = [5, 10, 15, 30, 45, 60, 80];
  function tierPrice(t){ return TIERS[t].price - (UPDATE_LIVE ? (TIER_CUTS[t] || 0) : 0); }
  function basePriceOf(i){ return isEventBuddy(i) ? eventPrice(i) : tierPrice(TIER_OF[i]); }
  /* the sale price: rounded to a tidy 5, never below 5 */
  function salePrice(p){ return EVENT && EVENT.sale ? Math.max(5, Math.round(p * (1 - EVENT.sale) / 5) * 5) : p; }
  function priceOf(i){ return salePrice(basePriceOf(i)); }
  function priceHtml(p){
    const now = salePrice(p);
    return now === p ? String(p) : '<s>' + p + '</s> <em>' + now + '</em>';
  }

  checkSeal();
  let mallows = Math.max(0, parseInt(loadJSON('squishMallows', 0), 10) || 0);
  let unlocked = loadJSON('squishUnlocked', {});
  if(!unlocked || typeof unlocked !== 'object') unlocked = {};
  function isUnlocked(i){
    if(isEventBuddy(i)) return !!unlocked[i] || (isLiveEventBuddy(i) && !eventPrice(i));
    if(unlocked[i]) return true;
    const m = swapPartner(i);
    return m >= 0 && !!unlocked[m];
  }
  function ownedIn(t){
    return TIER_TILES[t].filter(isUnlocked).length;
  }
  /* what the tier below needs before tier t opens: two of it, or all of it
     if it ever has fewer than two */
  function gateFor(t){ return t === 0 ? 0 : Math.min(TIER_GATE, TIER_TILES[t - 1].length); }
  function tierOpen(t){ return t === 0 || ownedIn(t - 1) >= gateFor(t); }
  // whether this buddy can be bought right now: its tier is open, or it is a priced event buddy
  function canBuy(i){ return isEventBuddy(i) ? eventPrice(i) > 0 : tierOpen(TIER_OF[i]); }
  // event buddies do not count: everybody still chooses a starter first
  function hasStarter(){ return TILE_ORDER.some(isUnlocked); }

  /* a little marshmallow with a face; outline white in the sky, pink on a card */
  function santaHat(){
    return '<path d="M35 33c2-14 12-22 26-23 6 0 10 4 10 9-4-2-8-1-9 3l-2 11z" fill="#E5484D" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<rect x="31" y="28" width="38" height="9" rx="4.5" fill="#fff"/><circle cx="71" cy="21" r="5.5" fill="#fff"/>';
  }
  function mallowArt(edge, hat){
    return '<path d="M22 40v30c0 7 12.5 12 28 12s28-5 28-12V40" fill="#FFF3F8" stroke="' + edge + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<ellipse cx="50" cy="40" rx="28" ry="11" fill="#FFC9E1" stroke="' + edge + '" stroke-width="5"/>' +
      '<circle cx="41" cy="60" r="3.6" fill="#4B2A55"/><circle cx="59" cy="60" r="3.6" fill="#4B2A55"/>' +
      '<path d="M45 67c2.5 3 7.5 3 10 0" stroke="#4B2A55" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="34" cy="66" rx="4.5" ry="2.6" fill="#FF9EC7" opacity=".85"/><ellipse cx="66" cy="66" rx="4.5" ry="2.6" fill="#FF9EC7" opacity=".85"/>' + (hat ? santaHat() : '');
  }
  /* ---------------- treasure chests ---------------- */
  /* Very rarely a little treasure chest falls instead of a friend: at most one a run, never in the first CHEST_AFTER seconds */
  // after the update the gaps between gifts grow: 1 run before the first, then 10, 50, and 100 after that
  const CHEST_STEPS = [1, 10, 50, 100];
  const CHEST_RATE = UPDATE_LIVE ? 0.004 : 0.0008;  // share of spawns once the gap is over, about one run in seven
  const CHEST_AFTER = 20;         // seconds into a run before one can fall
  const CHEST_GAP = 15;           // the old fixed gap, until the update
  function chestGap(){
    if(!UPDATE_LIVE) return CHEST_GAP;
    let found = 0; try{ found = parseInt(localStorage.getItem('squishChestFound') || '0', 10) || 0; }catch(e){}
    return CHEST_STEPS[Math.min(found, CHEST_STEPS.length - 1)];
  }
  const CHEST_MALLOWS = 60;       // the prize when every buyable buddy is owned
  let chestSeen = false;          // one has fallen this run (or the cooldown is still running)
  let runChest = false;           // and you caught it
  function presentArt(lidClass){
    return '<rect x="18" y="46" width="64" height="39" rx="8" fill="#FF9EC7" stroke="#fff" stroke-width="5"/>' +
      '<g fill="#fff" opacity=".55"><circle cx="26" cy="78" r="2.6"/><circle cx="75" cy="77" r="2.6"/><circle cx="74" cy="54" r="2"/><circle cx="27" cy="54" r="2"/></g>' +
      '<rect x="44" y="48" width="12" height="35" fill="#8FE3C0"/>' +
      '<circle cx="34" cy="63" r="3.4" fill="#4B2A55"/><circle cx="66" cy="63" r="3.4" fill="#4B2A55"/>' +
      '<circle cx="35.2" cy="61.8" r="1.2" fill="#fff"/><circle cx="67.2" cy="61.8" r="1.2" fill="#fff"/>' +
      '<ellipse cx="28" cy="71" rx="4.2" ry="2.5" fill="#FF6FA6" opacity=".6"/><ellipse cx="72" cy="71" rx="4.2" ry="2.5" fill="#FF6FA6" opacity=".6"/>' +
      '<path d="M45 70q5 5 10 0" stroke="#4B2A55" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<g class="' + (lidClass || '') + '">' +
        '<path d="M50 34c-7-15-28-17-25-5 2 6 13 7 25 5zM50 34c7-15 28-17 25-5-2 6-13 7-25 5z" fill="#8FE3C0" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>' +
        '<rect x="13" y="32" width="74" height="17" rx="7" fill="#FFB8D8" stroke="#fff" stroke-width="5"/>' +
        '<rect x="44" y="34" width="12" height="13" fill="#8FE3C0"/>' +
      '</g>';
  }
  /* during the village a mallow falls as a marshmallow bobbing in a mug of cocoa */
  function cocoaArt(hat){
    return '<path d="M28 26q-5-6 0-11t0-11M72 24q-5-6 0-11" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>' +
      '<path d="M76 56h5a10 10 0 0 1 0 20h-5" stroke="#fff" stroke-width="10" fill="none"/>' +
      '<path d="M76 56h5a10 10 0 0 1 0 20h-5" stroke="#9CC8FF" stroke-width="5" fill="none"/>' +
      '<ellipse cx="50" cy="51" rx="28" ry="6.5" fill="#8A5A44" stroke="#fff" stroke-width="4"/>' +
      '<rect x="34" y="27" width="32" height="27" rx="9" fill="#FFF3F8" stroke="#F2B8D2" stroke-width="3"/>' +
      '<ellipse cx="50" cy="29.5" rx="13" ry="3" fill="#FFC9E1"/>' +
      '<circle cx="44" cy="40" r="2.8" fill="#4B2A55"/><circle cx="56" cy="40" r="2.8" fill="#4B2A55"/>' +
      '<path d="M47 45q3 3 6 0" stroke="#4B2A55" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="39" cy="45" rx="3" ry="1.8" fill="#FF9EC7"/><ellipse cx="61" cy="45" rx="3" ry="1.8" fill="#FF9EC7"/>' +
      (hat ? '<g transform="translate(5 1) scale(.9)">' + santaHat() + '</g>' : '') +
      '<path d="M21 55h58v19c0 9-9 13-29 13s-29-4-29-13z" fill="#9CC8FF" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="' + HEART_PATH + '" transform="translate(41 63) scale(.18)" fill="#fff" opacity=".85"/>' +
      '<path d="M27 61v12" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>';
  }
  function chestArt(lidClass){
    if(WINTER) return presentArt(lidClass);
    return '<g class="' + (lidClass || '') + '">' +
        '<path d="M16 47V39Q16 22 50 22Q84 22 84 39V47Z" fill="#FF9CC8" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="27" y="23" width="8" height="24" fill="#FFC53C"/><rect x="65" y="23" width="8" height="24" fill="#FFC53C"/>' +
      '</g>' +
      '<rect x="16" y="45" width="68" height="40" rx="8" fill="#FF7FB5" stroke="#fff" stroke-width="5"/>' +
      '<rect x="27" y="47" width="8" height="36" fill="#FFC53C"/><rect x="65" y="47" width="8" height="36" fill="#FFC53C"/>' +
      '<rect x="41" y="40" width="18" height="17" rx="4" fill="#FFD84D" stroke="#fff" stroke-width="3"/>' +
      '<circle cx="50" cy="47" r="2.8" fill="#8A3D12"/><rect x="49" y="48" width="2" height="5" rx="1" fill="#8A3D12"/>' +
      '<circle cx="42" cy="68" r="3.2" fill="#4B2A55"/><circle cx="58" cy="68" r="3.2" fill="#4B2A55"/>' +
      '<path d="M45 74c2.5 3 7.5 3 10 0" stroke="#4B2A55" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  }

  /* The lucky chest: the same chest in mint and gold with a marshmallow for a
     lock, so it never gets mistaken for a treasure chest. */
  function luckyArt(lidClass){
    return '<g class="' + (lidClass || '') + '">' +
        '<path d="M16 47V39Q16 22 50 22Q84 22 84 39V47Z" fill="#8FEBDD" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect x="27" y="23" width="8" height="24" fill="#FFD84D"/><rect x="65" y="23" width="8" height="24" fill="#FFD84D"/>' +
      '</g>' +
      '<rect x="16" y="45" width="68" height="40" rx="8" fill="#2FCBBD" stroke="#fff" stroke-width="5"/>' +
      '<rect x="27" y="47" width="8" height="36" fill="#FFD84D"/><rect x="65" y="47" width="8" height="36" fill="#FFD84D"/>' +
      '<rect x="40" y="38" width="20" height="18" rx="7" fill="#FFF3F8" stroke="#fff" stroke-width="3"/>' +
      '<ellipse cx="50" cy="41" rx="7" ry="2" fill="#FFC9E1"/>' +
      '<circle cx="42" cy="68" r="3.2" fill="#1E6F68"/><circle cx="58" cy="68" r="3.2" fill="#1E6F68"/>' +
      '<path d="M45 74c2.5 3 7.5 3 10 0" stroke="#1E6F68" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="36" cy="73" rx="3.6" ry="2.2" fill="#FF9EC7" opacity=".8"/><ellipse cx="64" cy="73" rx="3.6" ry="2.2" fill="#FF9EC7" opacity=".8"/>';
  }

  /* Small icons drawn in the same style as the sprites, used wherever the UI
     needs a symbol: buttons, the rules, badges, locks. */
  const STAR_PATH = 'M50 6l12.6 25.6 28.3 4.1-20.5 20 4.9 28.2L50 70.6 24.7 83.9l4.9-28.2-20.5-20 28.3-4.1z';
  const HEART_PATH = 'M50 84S16 62 16 40a17 17 0 0 1 34-8 17 17 0 0 1 34 8c0 22-34 44-34 44z';
  const BOLT_PATH = 'M58 8L22 56h22l-8 36 40-52H52z';
  function bubble(inner){
    return '<circle cx="50" cy="50" r="44" fill="rgba(160,220,255,.35)" stroke="#9FD8F5" stroke-width="5"/>' +
      '<path d="M27 34a27 27 0 0 1 15-12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(20 20) scale(.6)">' + inner + '</g>';
  }
  const ICONS = {
    star:    '<path d="' + STAR_PATH + '" fill="#FFC53C" stroke="#E0A21C" stroke-width="5" stroke-linejoin="round"/>',
    heart:   '<path d="' + HEART_PATH + '" fill="#FF4F9A" stroke="#D22A78" stroke-width="5" stroke-linejoin="round"/>',
    bolt:    '<path d="' + BOLT_PATH + '" fill="#FFD84D" stroke="#E0A21C" stroke-width="5" stroke-linejoin="round"/>',
    storm:   '<path d="M26 62a16 16 0 0 1 2-32 22 22 0 0 1 42-4 18 18 0 0 1 4 36z" fill="#8E9BB0" stroke="#6B7C90" stroke-width="5" stroke-linejoin="round"/>' +
             '<path d="M54 56L42 74h10l-4 18 16-24H54z" fill="#FFD84D" stroke="#E0A21C" stroke-width="3.5" stroke-linejoin="round"/>',
    squad:   '<circle cx="30" cy="58" r="20" fill="#FF8CC6" stroke="#fff" stroke-width="5"/><circle cx="70" cy="58" r="20" fill="#2FCBBD" stroke="#fff" stroke-width="5"/>' +
             '<circle cx="50" cy="38" r="22" fill="#FFC53C" stroke="#fff" stroke-width="5"/>',
    timer:   '<circle cx="50" cy="54" r="34" fill="#2FCBBD" stroke="#1E9C91" stroke-width="5"/><rect x="42" y="8" width="16" height="10" rx="3" fill="#1E9C91"/>' +
             '<path d="M50 34v22l14 9" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>',
    sparkle: '<path d="M50 6Q56 44 94 50Q56 56 50 94Q44 56 6 50Q44 44 50 6z" fill="#FF8CE6" stroke="#E25BC8" stroke-width="4" stroke-linejoin="round"/>',
    bubble:  bubble(''),
    twins:   '<circle cx="50" cy="50" r="38" fill="#FF8CC6" stroke="#fff" stroke-width="5"/><path d="M50 12a38 38 0 0 1 0 76z" fill="#2B3A7A"/>' +
             '<circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-width="5"/>',
    swirl:   '<path d="M16 22h68M24 40h52M32 58h36M40 76h20M46 92h8" stroke="#8E9BB0" stroke-width="9" stroke-linecap="round"/>',
    flame:   '<path d="M50 92c-20 0-32-14-32-30 0-16 12-24 16-38 6 10 10 14 14 14 0-12 6-24 16-32 0 18 18 30 18 54 0 18-12 32-32 32z" fill="#FF8A3D" stroke="#E0641C" stroke-width="5" stroke-linejoin="round"/>' +
             '<path d="M50 84c-9 0-14-6-14-13s6-11 9-18c3 6 7 8 9 8 3 4 10 8 10 13 0 6-5 10-14 10z" fill="#FFD84D"/>',
    pause:   '<rect x="26" y="20" width="16" height="60" rx="6" fill="currentColor"/><rect x="58" y="20" width="16" height="60" rx="6" fill="currentColor"/>',
    sound:   '<path d="M16 38h16l20-16v56L32 62H16z" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>' +
             '<path d="M64 36a20 20 0 0 1 0 28M74 26a34 34 0 0 1 0 48" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/>',
    mute:    '<path d="M16 38h16l20-16v56L32 62H16z" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>' +
             '<path d="M64 38l22 24M86 38L64 62" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>',
    lock:    '<path d="M32 44V32a18 18 0 0 1 36 0v12" stroke="currentColor" stroke-width="9" fill="none"/><rect x="20" y="42" width="60" height="46" rx="10" fill="currentColor"/>',
    leaf:    '<path d="M50 6l9 20 17-8-4 20 20 4-16 14 8 16-20-4-4 22-10-16-10 16-4-22-20 4 8-16L8 42l20-4-4-20 17 8z" fill="currentColor"/><path d="M50 40v56" stroke="rgba(0,0,0,.25)" stroke-width="4" stroke-linecap="round"/>',
    snow:    '<g stroke="currentColor" stroke-width="7" stroke-linecap="round" fill="none"><path d="M50 8v84M14 29l72 42M14 71l72-42"/>' +
             '<path d="M40 14l10 10 10-10M40 86l10-10 10 10M14 43l14-4-4-14M86 57l-14 4 4 14M24 75l4-14-14-4M76 25l-4 14 14 4"/></g>',
    gift:    '<rect x="14" y="42" width="72" height="48" rx="6" fill="#E5484D" stroke="#B8323A" stroke-width="4"/>' +
             '<rect x="8" y="30" width="84" height="16" rx="5" fill="#F05A60" stroke="#B8323A" stroke-width="4"/>' +
             '<rect x="44" y="30" width="12" height="60" fill="#FFD84D"/>' +
             '<path d="M50 30c-6-14-26-18-24-6 1 6 12 7 24 6zM50 30c6-14 26-18 24-6-1 6-12 7-24 6z" fill="#FFD84D" stroke="#E0A21C" stroke-width="3.5" stroke-linejoin="round"/>',
    rain:    '<image href="assets/weather/' + SPRITE.rain + '.svg" x="0" y="0" width="100" height="100"/>',
    cloudbolt: '<image href="assets/weather/bolt.svg" x="0" y="0" width="100" height="100"/>',
    bus:     '<image href="assets/weather/' + SPRITE.bus + '.svg" x="0" y="0" width="100" height="100"/>'
  };
  function icon(name, cls){
    return '<svg class="ico-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 100 100" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function mallowIcon(){
    return '<svg class="mlw" viewBox="14 24 72 64" aria-hidden="true">' + mallowArt('#E9A6C6') + '</svg>';
  }
  function renderWallets(){
    const html = mallowIcon() + '<b>' + mallows + '</b> mallow' + (mallows === 1 ? '' : 's');
    ['titleWallet', 'pickWallet'].forEach(function(id){
      const el = document.getElementById(id);
      if(el) el.innerHTML = html;
    });
  }

  const app = document.getElementById('app');
  const world = document.getElementById('world');
  const stage = document.getElementById('stage');
  const fx = document.getElementById('fx');
  const ctx = fx.getContext('2d');
  const hud = document.getElementById('hud');
  const scoreVal = document.getElementById('scoreVal');
  const timeVal = document.getElementById('timeVal');
  const timePill = document.getElementById('timePill');
  const heartsEl = document.getElementById('hearts');
  const countdown = document.getElementById('countdown');
  const screenTitle = document.getElementById('screenTitle');
  const screenPick = document.getElementById('screenPick');
  const screenOver = document.getElementById('screenOver');
  const screenBoard = document.getElementById('screenBoard');
  const screenSquad = document.getElementById('screenSquad');
  const screenHelp = document.getElementById('screenHelp');
  const buddyGrid = document.getElementById('buddyGrid');
  const stormEl = document.getElementById('storm');
  const flashEl = document.getElementById('flash');
  const waveEl = document.getElementById('wave');
  const pauseEl = document.getElementById('pause');
  const pauseBtn = document.getElementById('pauseBtn');
  const nightEl = document.getElementById('night');
  const starsEl = document.getElementById('stars');
  const blindEl = document.getElementById('blind');
  let blindOn = false, lastBlindX = -999;
  /* The overlay used to be a full-screen CSS gradient whose centre moved with
     you, so every step repainted the whole screen at full resolution. It is
     a soft gradient, so it is drawn at a quarter of the size on its own
     canvas and stretched to fit: the same picture for a sixteenth of the work. */
  const BLIND_RES = 0.25;
  const blindCv = document.createElement('canvas');
  blindCv.className = 'blindcv';
  blindEl.appendChild(blindCv);
  const blindCtx = blindCv.getContext('2d');
  let blindRX = 180, blindRY = 330, blindX = 0, blindY = 0;
  function drawBlind(){
    const w = Math.max(1, Math.ceil(W * BLIND_RES)), h = Math.max(1, Math.ceil(H * BLIND_RES));
    if(blindCv.width !== w || blindCv.height !== h){ blindCv.width = w; blindCv.height = h; }
    const c = blindCtx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    // an ellipse is a circle of radius RY squashed sideways to RX
    c.setTransform(BLIND_RES * blindRX / blindRY, 0, 0, BLIND_RES, blindX * BLIND_RES, blindY * BLIND_RES);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, blindRY);
    const stops = WINTER
      ? [[0, 'rgba(250,247,255,0)'], [.33, 'rgba(250,247,255,.2)'], [.6, 'rgba(246,242,255,.74)'], [.8, 'rgba(246,242,255,.95)'], [1, '#F6F2FF']]
      : [[0, 'rgba(4,6,18,0)'], [.33, 'rgba(4,6,18,.14)'], [.6, 'rgba(4,6,18,.62)'], [.8, 'rgba(4,6,18,.89)'], [1, 'rgba(4,6,18,.94)']];
    stops.forEach(function(s){ g.addColorStop(s[0], s[1]); });
    c.fillStyle = g;
    // big enough to cover the screen from wherever the pocket is
    const span = (W + H) * 2 * blindRY / Math.min(blindRX, blindRY);
    c.fillRect(-span, -span, span * 2, span * 2);
  }
  const moonEl = document.getElementById('moon');
  const sunEl = document.getElementById('sun');
  const comboPill = document.getElementById('comboPill');
  const comboVal = document.getElementById('comboVal');
  const comboBarFill = document.querySelector('#comboBar i');
  const pwRow = document.getElementById('pwRow');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ROUND = 60;
  function roundLen(){ return ROUND + (perk.extraTime || 0); }

  /* ---------------- modes and difficulty ---------------- */
  /* heartPay is what one heart carried to the end of a full round is worth. */
  const DIFFS = {
    chill:  { hearts:5, pace:0.70, boltAt:34, heartPay:7,  label:'Chill'  },
    normal: { hearts:3, pace:1.00, boltAt:22, heartPay:12, label:'Normal' },
    storm:  { hearts:2, pace:1.34, boltAt:16, heartPay:20, label:'Storm'  }
  };
  /* Endless is the only mode now: nobody played the 60 second one. The round
     code paths are left in place rather than torn out, so runs saved under it
     still label themselves "60s" on the scores screen. */
  let mode = 'endless';
  let diffKey = 'normal';

  /* Easy hour: until EASY_UNTIL every difficulty plays gentler. A round
     started inside the window stays easy to its end; after it, nothing
     changes and the code can stay or go. Judged by the phone's clock. */
  const EASY_UNTIL = Date.UTC(2026, 11, 25, 11, 15);    // 6:15 am Eastern, 25 December
  const EASY = { hearts: 2, pace: 0.75, boltLater: 12, rain: 0.6 };
  function easyNow(){ return Date.now() < EASY_UNTIL; }
  let easyDiff = null;                                    // set at the start of an easy round
  /* and points are doubled, for a round started inside the window, until
     that round's score reaches DOUBLE_CAP. The pop-ups and the results screen
     show the doubled numbers. */
  const DOUBLE_CAP = 1000;
  let scoreX = 1;
  function dbl(){ return (scoreX > 1 && score < DOUBLE_CAP) ? scoreX : 1; }

  function diff(){ return easyDiff || DIFFS[diffKey]; }
  function isEndless(){ return mode === 'endless'; }
  try{
    if(DIFFS[localStorage.getItem('squishDiff')]) diffKey = localStorage.getItem('squishDiff');
  }catch(e){}

  let W = 0, H = 0, groundY = 0;
  let picked = 0;
  let player = null, playerShadow = null;
  let px = 0, targetX = 0, keyDir = 0;
  let fallers = [], particles = [], blasts = [];
  let score = 0, hearts = 3, timeLeft = ROUND, combo = 0;
  let running = false, lastT = 0, spawnT = 0, elapsed = 0, raf = 0;
  let waveIdx = 0;
  let paused = false;
  let perk = NO_PERK, maxHearts = 3, shield = 0, shieldCap = 1, shieldEl = null;
  let lastPx = 0, trailT = 0;
  const RAINBOW = ['#FF5A7A', '#FF9F43', '#FFD84D', '#6FE08A', '#5CC8FF', '#A98BFF'];
  /* game feel: a trauma value that decays, squared into a shake, and a few
     frames of near-frozen time on the big moments. Both are the cheap half of
     what makes an arcade game feel like one. */
  let trauma = 0, shakeX = 0, shakeY = 0, shakeR = 0, shakeSeed = Math.random() * 1000;
  let hitStop = 0;
  /* the buddy leans into her own movement and breathes when she is still */
  let leanVel = 0, bobT = 0;
  let runCaught = {};
  let runMallows = 0;           // mallows caught in the sky this run
  let cheekCount = 0;           // mallow catches this run, for Hanni's pouches
  let bestCombo = 0, bossCleared = false, mimicsCaught = 0, purseUses = 0;
  let bossEl = null, bossState = 'none', bossT = 0, bossX = 0, bossDir = 1, bossShots = 0, bossHurt = false;
  const BOSS_AT = 44, BOSS_SHOTS = 8;
  /* Blaster: while it is up, your buddy pops bubbles straight up on her own.
     Auto-fire rather than a fire button, because most people play this with one
     thumb and there is nowhere on a phone to put a second control. */
  let shots = [], shotT = 0, cloudsPopped = 0;
  let mercyT = 0;               // seconds of grace after losing a heart
  const MERCY = 0.55;           // long enough to clear the cloud that just hit you
  let earT = 0;                 // Herbie's ears, recharging
  /* The bus.  Grandpa Herbie fell off a double-decker, his heart dropped, and he has not seen a thing since. */
  const BUS_BLIND = 5.0;        // seconds in the dark, fade in and out included
  let busBlindT = 0;
  const EAR_REST = 3.0;         // seconds before he can hear the next cloud
  const SHOT_GAP = 0.26;      // seconds between bubbles
  const SHOT_SPEED = 830;     // pixels a second, straight up
  const POP_PAY = { rain: 2, bolt: 3 };
  let nextBossAt = BOSS_AT;

  /* Mooni's dash: she counts as dashing while her smoothed speed is above
     this, which scales with the screen so a phone and a laptop feel alike. */
  function dashing(){ return !!perk.dashPay && Math.abs(leanVel) > Math.max(320, W * 0.85); }

  /* ---------------- combo + power-ups ---------------- */
  const COMBO_WINDOW = 3.6;          // base seconds to keep a streak alive
  function comboWindow(){ return COMBO_WINDOW * (perk.window || 1); }
  let comboT = 0;
  function multiplier(){
    const t = perk.tiers || [5, 12, 20];
    // Poppy's wings: one tier past everybody else's ceiling
    if(perk.top && combo >= perk.top) return 5;
    return combo >= t[2] ? 4 : combo >= t[1] ? 3 : combo >= t[0] ? 2 : 1;
  }

  /* a little pink clutch, crusted in rhinestones */
  const PURSE_SVG = (function(){
    let stones = '';
    for(let r = 0; r < 5; r++){
      for(let c = 0; c < 7; c++){
        const x = 30 + c * 6.8 + (r % 2 ? 3.4 : 0);
        const y = 50 + r * 6.4;
        if(x > 74) continue;
        stones += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.1" fill="#FFE9F7" opacity="' +
                  (0.55 + Math.random() * 0.45).toFixed(2) + '"/>';
      }
    }
    return '<path d="M34 44c0-11 7-18 16-18s16 7 16 18" fill="none" stroke="#FFD9F0" stroke-width="4.5" stroke-linecap="round"/>' +
           '<rect x="24" y="42" width="52" height="44" rx="9" fill="#FF3FB0" stroke="#fff" stroke-width="5"/>' +
           stones +
           '<rect x="43" y="38" width="14" height="9" rx="4" fill="#FFE9F7" stroke="#fff" stroke-width="3"/>';
  })();

  const PW = {
    magnet: { t:'Magnet',  dur:4.2, col:'#8C6BFF', ico:'<path d="M22 74V44a28 28 0 0 1 56 0v30H60V44a10 10 0 0 0-20 0v30z" fill="#8C6BFF" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M22 74h18v14H22zM60 74h18v14H60z" fill="#FF4F9A" stroke="#fff" stroke-width="5"/>' },
    slow:   { t:'Slow-mo', dur:3.6, col:'#2FCBBD', ico:'<circle cx="50" cy="52" r="34" fill="#2FCBBD" stroke="#fff" stroke-width="6"/><path d="M50 32v22l15 10" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>' },
    blaster:{ t:'Blaster', dur:5.0, col:'#FF4FC3', ico:'<rect x="14" y="46" width="44" height="27" rx="13" fill="#FF4FC3" stroke="#fff" stroke-width="6"/><path d="M29 72v13" stroke="#fff" stroke-width="8" stroke-linecap="round"/><rect x="55" y="52" width="17" height="15" rx="7" fill="#FF4FC3" stroke="#fff" stroke-width="5"/><circle cx="81" cy="39" r="11" fill="#FFB6E8" stroke="#fff" stroke-width="5"/><circle cx="60" cy="21" r="6" fill="#FFE9F9" stroke="#fff" stroke-width="3.5"/>' },
    x2:     { t:'Double',  dur:5.5, col:'#FFC53C', ico:'<circle cx="50" cy="50" r="36" fill="#FFC53C" stroke="#fff" stroke-width="6"/><text x="50" y="66" font-family="Baloo 2,sans-serif" font-size="44" font-weight="800" fill="#7A4F00" text-anchor="middle">x2</text>' }
  };
  const pw = { magnet:0, slow:0, x2:0, blaster:0 };
  function pwActive(k){ return pw[k] > 0; }
  const canVibrate = typeof navigator !== 'undefined' && !!navigator.vibrate;
  /* Short pulses only. A phone motor can't do "soft", so cuteness comes from
     brevity and rhythm. Anything over ~30ms reads as an alarm. */
  const HAPTIC = {
    gift:     [12, 45, 12],        // little double tap
    block:    [8, 28, 8],
    comboUp:  [8, 26, 8],
    rain:     [16],                // one small nudge
    zap:      [12, 28, 12, 28, 20],// stutter, like a crackle
    mimic:    [9, 34, 9, 34, 9],   // a giggle
    purse:    [14, 30, 14, 30, 26], // a satisfying clatter of rhinestones
    pop:      [9, 30, 9],          // a cloud bursting, same shape as the gift tap
    bossWin:  [10, 55, 10, 55, 18],
    gameOver: [24, 70, 16, 70, 9], // fading away, not a long buzz
    bus:      [26, 40, 18, 40, 30] // a crunch, then the lights going out
  };
  function buzz(pattern){
    if(!canVibrate || reduceMotion) return;
    try{ navigator.vibrate(pattern); }catch(e){}
  }

  /* ---------------- time of day ----------------
     the sky drifts from midday to night across the round */
  const SKY = [
    { at:0.00, c:[[143,222,255],[201,236,255],[255,226,241]] },  // bright noon
    { at:0.30, c:[[141,219,253],[203,234,250],[255,224,226]] },  // holds midday a while
    { at:0.58, c:[[127,198,240],[255,217,168],[255,201,160]] },  // golden hour
    { at:0.80, c:[[ 86,101,168],[176,133,175],[240,166,166]] },  // dusk
    { at:1.00, c:[[ 30, 42, 85],[ 58, 61,114],[107, 90,140]] }   // night
  ];
  function mix(a, b, k){ return [
    Math.round(a[0]+(b[0]-a[0])*k), Math.round(a[1]+(b[1]-a[1])*k), Math.round(a[2]+(b[2]-a[2])*k) ]; }
  function rgb(c){ return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  let skyT = 0, lastStormOp = '', lastSky = '';
  /* The sky used to be repainted onto #app, the element that contains the
     whole game, so every repaint invalidated everything inside it. It has its
     own leaf layer now: same picture, a fraction of the paint. */
  const skyEl = document.getElementById('sky');
  function paintSky(t){
    let i = 0;
    while(i < SKY.length - 2 && t > SKY[i+1].at) i++;
    const a = SKY[i], b = SKY[i+1];
    const k = Math.max(0, Math.min(1, (t - a.at) / (b.at - a.at)));
    const c0 = mix(a.c[0], b.c[0], k), c1 = mix(a.c[1], b.c[1], k), c2 = mix(a.c[2], b.c[2], k);
    const g = 'linear-gradient(180deg,' + rgb(c0) + ' 0%,' + rgb(c1) + ' 45%,' + rgb(c2) + ' 100%)';
    if(g !== lastSky){ lastSky = g; skyEl.style.background = g; }
    // ground and scenery follow the light
    const nOp = Math.max(0, t - 0.42) / 0.58 * 0.40;
    nightEl.style.opacity = nOp.toFixed(3);
    nightEl.style.visibility = nOp > 0 ? 'visible' : 'hidden';   // invisible overlays hold no layer
    const dusk = Math.max(0, Math.min(1, (t - 0.34) / 0.30));
    sunEl.style.opacity = (1 - dusk).toFixed(2);
    sunEl.style.transform = 'translate(' + (dusk * 70) + 'px,' + (dusk * 130) + 'px)';
    const nite = Math.max(0, Math.min(1, (t - 0.58) / 0.28));
    moonEl.style.opacity = nite.toFixed(2);
    starsEl.style.opacity = nite.toFixed(2);
  }
  function makeStars(){
    starsEl.innerHTML = '';
    for(let i=0;i<40;i++){
      const d = document.createElement('div');
      d.className = 'star-dot';
      const r = 1.5 + Math.random() * 2.2;
      d.style.width = r + 'px'; d.style.height = r + 'px';
      d.style.left = (Math.random() * 100) + '%';
      d.style.top = (Math.random() * 58) + '%';
      d.style.animationDelay = (Math.random() * 3) + 's';
      starsEl.appendChild(d);
    }
  }
  function resetSky(){
    skyT = 0; paintSky(0);
    skyEl.style.background = ''; lastSky = '';
    app.style.background = '';
    nightEl.style.opacity = 0; nightEl.style.visibility = 'hidden'; starsEl.style.opacity = 0; moonEl.style.opacity = 0;
    sunEl.style.opacity = 1; sunEl.style.transform = 'none';
  }

  /* ---------------- difficulty curve ----------------
     ramp: 0 at kickoff -> 1 by ~46s, so the last stretch is the peak. */
  function ramp(){
    const pace = diff().pace;
    // endless keeps pushing past the round cap, but with diminishing returns
    const t = elapsed * pace / 46;
    return isEndless() ? Math.min(1.6, t) : Math.min(1, t);
  }
  function boltAt(){ return diff().boltAt + stormDelay(); }
  function stormDelay(){ return perk.storm || 0; }
  function stormRamp(){ return Math.max(0, Math.min(1, (elapsed - boltAt()) / 26)); }
  const WAVES = [
    { at: 14, text: 'Picking up speed!' },
    { at: 26, text: 'Storm rolling in' },
    { at: 42, text: 'Final push!' }
  ];

  /* ---------------- sound ---------------- */
  /* Everything is sine and soft triangle, routed through a warm master chain with a small room reverb and a short shimmer delay */
  let ac = null, muted = false;
  let sfxBus = null, musicBus = null, musicDuck = null, noiseBuf = null, verbBuf = null;
  let resumePending = false;

  try{ muted = localStorage.getItem('squishMuted') === '1'; }catch(e){}

  function audio(){
    if(!ac){
      try{ ac = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return null; }
      buildChain();
    }
    /* resume() is a promise, and calling it from every single blip is hundreds
       of wasted calls a round. One in flight at a time is enough, and it still
       recovers if the context is suspended again later (a phone locking). */
    if(ac.state === 'suspended' && !resumePending){
      resumePending = true;
      const done = function(){ resumePending = false; };
      try{ const pr = ac.resume(); if(pr && pr.then) pr.then(done, done); else done(); }
      catch(e){ done(); }
    }
    return ac;
  }

  /* a small, bright room, generated rather than fetched. The only recorded
     sounds in the game are the buddies' voices, see speak(). */
  function makeImpulse(seconds, decay, bright){
    const n = (ac.sampleRate * seconds) | 0;
    const buf = ac.createBuffer(2, n, ac.sampleRate);
    for(let ch = 0; ch < 2; ch++){
      const d = buf.getChannelData(ch);
      let lp = 0;
      for(let i = 0; i < n; i++){
        const t = i / n;
        // a touch of early-reflection sparkle in the first 60ms
        const early = t < 0.04 ? 1 + Math.random() * 0.6 : 1;
        const white = Math.random() * 2 - 1;
        lp += (white - lp) * bright;       // one-pole tilt, keeps it from hissing
        d[i] = lp * Math.pow(1 - t, decay) * early;
      }
    }
    return buf;
  }

  function buildChain(){
    // final safety net, so overlapping voices compress instead of clipping
    const limiter = ac.createDynamicsCompressor();
    limiter.threshold.value = -9;
    limiter.knee.value = 8;
    limiter.ratio.value = 11;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.18;
    limiter.connect(ac.destination);

    // takes the glassy edge off every voice
    const warm = ac.createBiquadFilter();
    warm.type = 'lowpass'; warm.frequency.value = 6200; warm.Q.value = 0.4;
    warm.connect(limiter);

    const preMaster = ac.createGain(); preMaster.gain.value = 0.80;
    preMaster.connect(warm);

    // --- wet: a small room, plus the quiet shimmer echo the game had before
    const verb = ac.createConvolver();
    verbBuf = makeImpulse(1.5, 2.6, 0.32);
    verb.buffer = verbBuf;
    const verbWet = ac.createGain(); verbWet.gain.value = 0.26;
    verb.connect(verbWet); verbWet.connect(warm);

    const hp = ac.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 600;
    const dl = ac.createDelay(0.6); dl.delayTime.value = 0.115;
    const fb = ac.createGain(); fb.gain.value = 0.22;
    const dlWet = ac.createGain(); dlWet.gain.value = 0.16;
    hp.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dlWet); dlWet.connect(warm);

    // --- buses
    sfxBus = ac.createGain(); sfxBus.gain.value = 1.0;
    sfxBus.connect(preMaster);
    const sfxSend = ac.createGain(); sfxSend.gain.value = 0.42;
    sfxBus.connect(sfxSend); sfxSend.connect(verb); sfxSend.connect(hp);

    musicDuck = ac.createGain(); musicDuck.gain.value = 1;
    musicBus = ac.createGain(); musicBus.gain.value = 0.52;
    musicBus.connect(musicDuck); musicDuck.connect(preMaster);
    const musSend = ac.createGain(); musSend.gain.value = 0.30;
    musicDuck.connect(musSend); musSend.connect(verb);

    // a little noise for soft pops, shakers and airy sweeps
    const n = (ac.sampleRate * 0.5) | 0;
    noiseBuf = ac.createBuffer(1, n, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for(let k = 0; k < n; k++) d[k] = Math.random() * 2 - 1;
  }

  /* pull the music down for a moment so a big effect reads over the top of it.
     amount 0 is no duck, 1 is a full dip. */
  function duck(amount, hold){
    if(!musicDuck || muted) return;
    const t = ac.currentTime;
    const floorG = Math.max(0.28, 1 - amount * 0.72);
    musicDuck.gain.cancelScheduledValues(t);
    musicDuck.gain.setValueAtTime(musicDuck.gain.value, t);
    musicDuck.gain.linearRampToValueAtTime(floorG, t + 0.02);
    musicDuck.gain.setValueAtTime(floorG, t + (hold || 0.06));
    musicDuck.gain.linearRampToValueAtTime(1, t + (hold || 0.06) + 0.30);
  }

  /* where on screen a sound happened, as a stereo position. Sounds that have
     no place on screen pass nothing and stay in the middle. */
  function panFor(x){
    if(x === undefined || x === null || !W) return 0;
    return Math.max(-0.78, Math.min(0.78, (x / W) * 2 - 1) * 0.78);
  }

  /* one round bell-ish voice: sine body, quiet octave on top,
     optional scoop into the note, gentle vibrato and a stereo position */
  function blip(freq, at, dur, vol, opt){
    const a = audio(); if(!a || muted || !sfxBus) return;
    opt = opt || {};
    const t = a.currentTime + at;
    const bend = opt.bend === undefined ? 0.75 : opt.bend;
    // a few cents of drift stops a repeated note sounding machine-stamped
    const f0 = freq * (1 + (Math.random() - 0.5) * 0.006);

    let out = sfxBus;
    if(opt.pan && a.createStereoPanner){
      const p = a.createStereoPanner();
      p.pan.value = opt.pan;
      p.connect(sfxBus);
      out = p;
    }

    const osc = a.createOscillator(), g = a.createGain();
    osc.type = opt.type || 'sine';
    osc.frequency.setValueAtTime(f0, t);
    if(opt.to) osc.frequency.exponentialRampToValueAtTime(Math.max(30, opt.to), t + dur * bend);

    if(opt.vib){
      const lfo = a.createOscillator(), lg = a.createGain();
      lfo.frequency.value = opt.vib;
      lg.gain.value = f0 * 0.02;
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.06);
    }

    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (opt.attack || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(out);
    osc.start(t); osc.stop(t + dur + 0.07);

    // the octave is what reads as "toy xylophone" rather than "beep"
    if(opt.harm !== 0){
      const o2 = a.createOscillator(), g2 = a.createGain();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(f0 * 2, t);
      if(opt.to) o2.frequency.exponentialRampToValueAtTime(Math.max(60, opt.to * 2), t + dur * bend);
      g2.gain.setValueAtTime(0.0001, t);
      g2.gain.exponentialRampToValueAtTime(vol * 0.28, t + 0.009);
      g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.5);
      o2.connect(g2); g2.connect(out);
      o2.start(t); o2.stop(t + dur + 0.07);
    }
  }

  /* soft airy transient: the squish, the puff, the whoosh */
  function puff(at, dur, vol, f0, f1, pan){
    const a = audio(); if(!a || muted || !noiseBuf || !sfxBus) return;
    const t = a.currentTime + at;
    const src = a.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = 0.9 + Math.random() * 0.2;
    const bp = a.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.exponentialRampToValueAtTime(Math.max(60, f1), t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    let out = sfxBus;
    if(pan && a.createStereoPanner){
      const p = a.createStereoPanner(); p.pan.value = pan; p.connect(sfxBus); out = p;
    }
    src.connect(bp); bp.connect(g); g.connect(out);
    src.start(t); src.stop(t + dur + 0.05);
  }

  /* a low, round thump. Used for the kick and for anything that should land
     in your chest rather than your ears. */
  function thump(at, freq, dur, vol){
    const a = audio(); if(!a || muted || !sfxBus) return;
    const t = a.currentTime + at;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 2.6, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + dur * 0.45);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(sfxBus);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  // kept for the results screen's star pings
  function tone(freq, start, dur, type, vol){ blip(freq, start, dur, vol || 0.12, { type:'sine' }); }

  // C major pentatonic. Every catch lands on a consonant note, so a fast
  // chain of them sounds like a little tune instead of a rattle
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];

  const sfx = {
    // the sound you hear hundreds of times a round: soft marimba boop that
    // climbs the scale as your streak grows, and comes from where you caught it
    catch(c, x){
      const p = panFor(x);
      const f = PENTA[Math.min(Math.max(c, 1) - 1, PENTA.length - 1)];
      puff(0, 0.055, 0.085, 1900, 700, p);
      blip(f * 0.94, 0, 0.26, 0.115, { to: f, bend: 0.10, pan: p });
      blip(f * 1.5, 0.035, 0.16, 0.045, { harm: 0, pan: p });
      duck(0.25, 0.04);
    },
    // hitting a new multiplier tier
    comboUp(m){
      const base = 659.25 * Math.pow(1.1225, m);
      [0, 4, 7].forEach(function(st, i){
        blip(base * Math.pow(2, st / 12), i * 0.045, 0.34, 0.10, { vib: 6 });
      });
      duck(0.5, 0.12);
    },
    star(x){
      const p = panFor(x);
      [1046.50, 1318.51, 1567.98, 2093.00].forEach(function(f, i){
        blip(f, i * 0.055, 0.42 - i * 0.05, 0.105 - i * 0.012, { attack: 0.006, pan: p });
      });
      puff(0.02, 0.3, 0.065, 4200, 1400, p);
      duck(0.55, 0.16);
    },
    // a small disappointed "aww", not a buzz
    bad(x){
      const p = panFor(x);
      puff(0, 0.13, 0.105, 700, 220, p);
      blip(392.00, 0,     0.30, 0.115, { to: 349.23, type:'triangle', vib: 7, pan: p });
      blip(311.13, 0.145, 0.38, 0.100, { to: 277.18, type:'triangle', vib: 6, pan: p });
      thump(0, 90, 0.20, 0.10);
      duck(0.7, 0.2);
    },
    // lightning: a quick startled swoop plus a crackle, still soft
    zap(x){
      const p = panFor(x);
      puff(0, 0.17, 0.145, 3200, 500, p);
      blip(880, 0, 0.22, 0.110, { to: 220, bend: 0.45, type:'triangle', pan: p });
      blip(261.63, 0.11, 0.34, 0.080, { vib: 11, type:'triangle', pan: p });
      thump(0.01, 70, 0.28, 0.14);
      duck(0.8, 0.22);
    },
    // a friend slipping past: one soft descending note, quiet enough to ignore
    miss(x){
      const p = panFor(x);
      puff(0, 0.10, 0.035, 900, 380, p);
      blip(329.63, 0, 0.20, 0.045, { to: 261.63, bend: 0.6, harm: 0, pan: p });
    },
    tick(){
      puff(0, 0.030, 0.105, 2800, 1700);
      blip(1318.51, 0, 0.07, 0.075, { harm: 0 });
    },
    // the last few seconds: the same tick, but it leans on you
    tickHot(){
      puff(0, 0.035, 0.13, 3000, 1500);
      blip(1567.98, 0, 0.09, 0.095, { harm: 0 });
      blip(783.99, 0, 0.14, 0.050, { type:'triangle', harm: 0 });
      duck(0.35, 0.05);
    },
    go(){
      [523.25, 659.25, 783.99].forEach(function(f, i){ blip(f, i * 0.075, 0.24, 0.12); });
      blip(1046.50, 0.225, 0.55, 0.13, { vib: 5 });
      thump(0.225, 110, 0.35, 0.12);
    },
    tap(){
      puff(0, 0.045, 0.08, 2400, 950);
      blip(698.46, 0, 0.10, 0.085, { to: 1174.66, bend: 0.45 });
    },
    // near miss: pure air, no pitch, so it never competes with the music
    whoosh(x){
      const p = panFor(x);
      puff(0, 0.26, 0.20, 420, 2600, p);
      blip(392, 0.02, 0.2, 0.03, { to: 660, harm: 0, pan: p });
    },
    // firing a bubble: a tiny upward bloop. Quiet, because you hear it a lot,
    // and it wanders a little in pitch so a burst never machine-guns
    blast(x){
      const p = panFor(x);
      const w = 0.94 + Math.random() * 0.14;
      puff(0, 0.05, 0.040, 2400, 1300, p);
      blip(784 * w, 0, 0.09, 0.045, { to: 1318 * w, bend: 0.55, harm: 0, pan: p });
    },
    // a cloud bursting: wet pop, then a sweet little note on top
    popCloud(x){
      const p = panFor(x);
      puff(0, 0.10, 0.08, 1400, 380, p);
      blip(659.25, 0.01, 0.22, 0.095, { to: 987.77, bend: 0.2, pan: p });
    },
    // a bubble landing on the boss: soft tick, no melody, it happens in bursts
    bossPing(x){
      const p = panFor(x);
      puff(0, 0.06, 0.05, 1900, 900, p);
      blip(1046.5, 0, 0.07, 0.035, { harm: 0, pan: p });
    },
    // the big storm arriving: a low roll that swells
    bossIn(){
      puff(0, 1.1, 0.14, 180, 900);
      thump(0, 58, 0.9, 0.16);
      blip(146.83, 0.05, 0.9, 0.075, { to: 174.61, type:'triangle', vib: 4, harm: 0 });
      duck(0.85, 0.7);
    },
    /* The bus. A cheerful two-tone honk as it appears, so you hear it coming
       even before you spot it, and a crunch and a falling honk if it lands. */
    busHonk(){
      blip(392.00, 0,    0.16, 0.07, { type:'triangle', harm: 0 });
      blip(329.63, 0.17, 0.20, 0.07, { type:'triangle', harm: 0 });
    },
    busCrash(x){
      const p = panFor(x);
      thump(0, 52, 0.55, 0.20);
      puff(0, 0.40, 0.20, 1600, 160, p);
      blip(392.00, 0.04, 0.22, 0.10, { type:'triangle', harm: 0, pan: p });
      blip(261.63, 0.20, 0.55, 0.09, { to: 130.81, bend: 0.85, type:'triangle', vib: 7, harm: 0, pan: p });
      duck(1, 0.6);
    },
    // sight back, and a heart on its way down to you
    heartBack(){
      [659.25, 830.61, 987.77, 1318.51].forEach(function(f, i){
        blip(f, i * 0.07, 0.30, 0.09, { vib: 5 });
      });
      puff(0.05, 0.4, 0.05, 1200, 4200);
    },
    // power-up / shield: a rising sparkle
    shield(x){
      const p = panFor(x);
      [783.99, 1046.50, 1318.51].forEach(function(f, i){
        blip(f, i * 0.045, 0.36 - i * 0.04, 0.10, { to: f * 1.06, bend: 0.7, pan: p });
      });
      puff(0, 0.18, 0.065, 1600, 4000, p);
      duck(0.5, 0.14);
    },
    // the purse: a glittery sweep up into a fat chime
    purse(){
      puff(0, 0.42, 0.16, 600, 5200);
      [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach(function(f, i){
        blip(f, i * 0.045, 0.55 - i * 0.05, 0.105, { attack: 0.006 });
      });
      blip(1567.98, 0.24, 0.75, 0.085, { vib: 5.5 });
      blip(261.63, 0.02, 0.6, 0.06, { type:'triangle', harm: 0 });
      thump(0, 65, 0.5, 0.15);
      duck(1, 0.5);
    },
    // ME's giggle: a cheeky little run down, with a sparkle on top
    mischief(x){
      const p = panFor(x);
      [880.00, 783.99, 659.25, 587.33].forEach(function(f, i){
        blip(f, i * 0.062, 0.20, 0.10, { vib: 9, pan: p });
      });
      blip(1567.98, 0.03, 0.30, 0.05, { to: 1975.53, harm: 0, pan: p });
      puff(0.02, 0.22, 0.05, 3600, 1500, p);
      duck(0.45, 0.16);
    },
    wave(){
      blip(659.25, 0,     0.20, 0.11);
      blip(880.00, 0.135, 0.46, 0.12, { vib: 5 });
      duck(0.6, 0.2);
    },
    // a proper little tune rather than a run up the scale
    fanfare(){
      const mel = [[783.99,0,.15],[1046.50,.13,.15],[987.77,.26,.13],[1318.51,.38,.62]];
      mel.forEach(function(n, i){ blip(n[0], n[1], n[2], 0.125, i === 3 ? { vib: 5.5 } : {}); });
      [[261.63,0,.5],[329.63,.13,.5],[392.00,.26,.62]].forEach(function(n){
        blip(n[0], n[1], n[2], 0.055, { type:'triangle', harm: 0 });
      });
      thump(0, 98, 0.4, 0.10);
      thump(0.38, 65, 0.7, 0.12);
    }
  };

  /* ---------------- voices ---------------- */
  /* Voice actor recordings, one short sound each. The buddy you are playing
     says theirs when they catch a friend or a power-up. To add another, drop
     a .wav named like the buddy's picture in assets/voices, list the buddy
     here, and add the file to VOICES in sw.js. */
  const VOICED = ['Blueberry Cow', 'Ronnie', 'Connor', 'ME', 'Grandpa Herbie',
                  'Sophie', 'Butt Nugget', 'Poppy', 'Hannibal'];
  const VOICE_VOL = 0.85;
  const voiceBufs = {};        // by CHARS index: 'loading', or the decoded sound
  let voiceSrc = null;         // whoever is speaking right now

  function loadVoice(i){
    if(voiceBufs[i] || VOICED.indexOf(CHARS[i].name) < 0) return;
    const a = audio(); if(!a) return;
    voiceBufs[i] = 'loading';
    const fail = function(){ delete voiceBufs[i]; };   // tried again next run
    fetch(CHARS[i].src.replace('/buddies/', '/voices/').replace('.webp', '.wav'))
      .then(function(r){ if(!r.ok) throw new Error('voice ' + r.status); return r.arrayBuffer(); })
      .then(function(raw){ a.decodeAudioData(raw, function(buf){ voiceBufs[i] = buf; }, fail); })
      .catch(fail);
  }

  /* One at a time: a catch while the buddy is still speaking is left to the
     ordinary catch sound, so a fast streak never piles voices on each other. */
  function speak(x){
    const buf = voiceBufs[picked];
    if(!buf || buf === 'loading' || muted || voiceSrc) return;
    const a = audio(); if(!a || a.state !== 'running') return;
    const src = a.createBufferSource(), g = a.createGain();
    src.buffer = buf;
    g.gain.value = VOICE_VOL;
    src.connect(g);
    if(a.createStereoPanner){
      const p = a.createStereoPanner(); p.pan.value = panFor(x) * 0.5;
      g.connect(p); p.connect(sfxBus);
    } else g.connect(sfxBus);
    voiceSrc = src;
    src.onended = function(){ if(voiceSrc === src) voiceSrc = null; };
    src.start();
    duck(0.55, buf.duration);
  }
  function hushVoice(){
    if(voiceSrc){ try{ voiceSrc.stop(); }catch(e){} voiceSrc = null; }
  }

  /* ---------------- music ---------------- */
  /* A small procedural band rather than one arpeggio. */
  const PROG_DAY   = [ {root:0,  sc:[0,2,4,7,9,11]},     // C  major-ish
                       {root:9,  sc:[0,2,3,5,7,10]},     // Am
                       {root:5,  sc:[0,2,4,7,9,11]},     // F
                       {root:7,  sc:[0,2,4,7,9,10]} ];   // G
  const PROG_NIGHT = [ {root:9,  sc:[0,2,3,5,7,10]},     // Am
                       {root:5,  sc:[0,2,4,7,9,11]},     // F
                       {root:0,  sc:[0,2,4,7,9,11]},     // C
                       {root:7,  sc:[0,2,3,5,7,10]} ];   // Gm, the sour one
  const ARP_PATTERN = [0, 2, 4, 5, 4, 2, 3, 1];
  const ROOT = 261.63;                       // C4
  let musicTimer = null, nextNote = 0, step = 0;

  function noteHz(semis){ return ROOT * Math.pow(2, semis / 12); }

  /* a music voice. Separate from blip() so the band sits on its own bus and
     can be ducked without touching the effects. */
  function voice(freq, at, dur, vol, type, cut){
    const a = audio(); if(!a || muted || !musicBus) return;
    const osc = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, at);
    f.type = 'lowpass'; f.frequency.setValueAtTime(cut || 2200, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(f); f.connect(g); g.connect(musicBus);
    osc.start(at); osc.stop(at + dur + 0.04);
  }

  function shaker(at, vol){
    const a = audio(); if(!a || muted || !noiseBuf || !musicBus) return;
    const src = a.createBufferSource(); src.buffer = noiseBuf;
    src.playbackRate.value = 1.6 + Math.random() * 0.3;
    const hp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
    src.connect(hp); hp.connect(g); g.connect(musicBus);
    src.start(at); src.stop(at + 0.12);
  }

  function kick(at, vol){
    const a = audio(); if(!a || muted || !musicBus) return;
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, at);
    osc.frequency.exponentialRampToValueAtTime(48, at + 0.10);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.20);
    osc.connect(g); g.connect(musicBus);
    osc.start(at); osc.stop(at + 0.26);
  }

  function scheduleMusic(){
    const a = audio(); if(!a || !musicBus) return;
    const heat = Math.max(0, Math.min(1, ramp()));
    const dark = stormRamp();
    const prog = dark > 0.35 ? PROG_NIGHT : PROG_DAY;
    const stepDur = 0.288 - 0.092 * heat;    // 104bpm -> ~152bpm in 8ths

    while(nextNote < a.currentTime + 0.4){
      const at = Math.max(nextNote, a.currentTime + 0.02);
      const i = step % 8;                     // position in the bar
      const bar = (step / 8) | 0;
      const ch = prog[bar % prog.length];
      const sc = ch.sc;

      // arpeggio: the music box, always present
      const deg = ARP_PATTERN[i];
      voice(noteHz(ch.root + sc[deg % sc.length] + 12 + (deg >= sc.length ? 12 : 0)),
            at, stepDur * 1.6, 0.040 + 0.020 * heat, 'triangle', 2400 + 1400 * heat);

      // bass: root on 1, fifth on 5, so the loop has a floor
      if(i === 0) voice(noteHz(ch.root - 12), at, stepDur * 3.4, 0.055, 'sine', 900);
      if(i === 4) voice(noteHz(ch.root + sc[3] - 12), at, stepDur * 2.6, 0.042, 'sine', 900);

      // shaker on the offbeats once it has warmed up
      if(heat > 0.25 && i % 2 === 1) shaker(at, 0.016 + 0.018 * heat);

      // kick on 1 and 3 when things get serious
      if(heat > 0.50 && (i === 0 || i === 4)) kick(at, 0.10 + 0.05 * heat);

      // a counter-line over the top for the final stretch
      if(heat > 0.70 && (i === 2 || i === 6)){
        voice(noteHz(ch.root + sc[(i === 2 ? 4 : 2) % sc.length] + 24),
              at, stepDur * 1.2, 0.026, 'sine', 4000);
      }

      // the storm's sour drone
      if(i === 6 && dark > 0.5){
        voice(noteHz(ch.root + sc[2] - 5), at, stepDur * 2, 0.030, 'sawtooth', 1100);
      }

      nextNote += stepDur;
      step++;
    }
  }

  function startMusic(){
    const a = audio(); if(!a) return;
    stopMusic();
    step = 0;
    nextNote = a.currentTime + 0.1;
    musicTimer = setInterval(scheduleMusic, 80);
    scheduleMusic();
  }
  function stopMusic(){ if(musicTimer){ clearInterval(musicTimer); musicTimer = null; } }

  /* ---------------- layout ---------------- */
  function resize(){
    app.scrollLeft = 0; app.scrollTop = 0;
    const oldW = W;
    W = app.clientWidth; H = app.clientHeight;
    /* the effects canvas is backed at device resolution and then drawn in CSS
       pixels, so particles and blaster bubbles are crisp on a phone instead of
       a 2x upscale of a 1x render. Capped at 2.5 so a 3x phone does not pay
       for pixels nobody can see. */
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    fx.width = Math.round(W * dpr);
    fx.height = Math.round(H * dpr);
    fx.style.width = W + 'px';
    fx.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    groundY = H - Math.max(64, H * 0.11) - 26;
    // rotating the phone used to leave everything in flight off the new screen
    if(oldW && W && oldW !== W){
      const k = W / oldW;
      for(let i = 0; i < fallers.length; i++) fallers[i].x *= k;
      for(let i = 0; i < shots.length; i++) shots[i].x *= k;
      px *= k; targetX *= k; lastPx *= k;
    }
    if(player){
      const s = playerSize();
      player.style.width = s + 'px'; player.style.height = s + 'px';
      lastBlindX = -999;
      placePlayer();
    }
    sizeBlind();
  }
  function playerSize(){ return Math.max(84, Math.min(140, W * 0.16)); }
  /* the speed curve was tuned on a ~800px tall window; shorter screens get
     proportionally slower drops so the time-to-ground stays the same */
  function heightScale(){ return Math.max(0.78, Math.min(1.12, H / 800)); }
  /* a thumb is less precise than a mouse, so touch gets a little more reach */
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  function touchReach(){ return coarse ? 1.06 : 1; }

  function fallerSize(){ return Math.max(58, Math.min(104, W * 0.115)); }
  window.addEventListener('resize', resize);

  /* The event's look: a class on #app that the stylesheet themes, a greeting
     and banner on the title screen, and for autumn a few leaves drifting
     down behind the action. */
  function applyTeaser(){
    if(!TEASING) return;
    const banner = document.getElementById('eventBanner');
    const note = document.createElement('p');
    note.className = 'teaser';
    note.innerHTML = icon('snow', 'tiny') + TEASER.note;
    banner.parentNode.insertBefore(note, banner.nextSibling);
    if(reduceMotion) return;
    const holder = document.createElement('div');
    holder.id = 'snowhint';
    holder.setAttribute('aria-hidden', 'true');
    for(let n = 0; n < 5; n++){
      const f = document.createElement('span');
      f.className = 'flake';
      f.innerHTML = icon('snow');
      f.style.left = (8 + n * 19 + Math.random() * 8) + '%';
      f.style.fontSize = (9 + Math.random() * 6) + 'px';
      f.style.animationDuration = (16 + Math.random() * 10).toFixed(1) + 's, ' + (3 + Math.random() * 2).toFixed(1) + 's';
      f.style.animationDelay = (-Math.random() * 26).toFixed(1) + 's, ' + (-Math.random() * 4).toFixed(1) + 's';
      holder.appendChild(f);
    }
    world.insertBefore(holder, document.getElementById('stage'));
  }

  /* winter: a string of fairy lights across the top, steady snowfall, and the help screen's words */
  function applyWinter(){
    const aurora = document.createElement('div');
    aurora.id = 'aurora';
    aurora.setAttribute('aria-hidden', 'true');
    aurora.innerHTML = '<i class="ribbon r1"></i><i class="ribbon r2"></i><i class="ribbon r3"></i>';
    for(let k = 0; k < 26; k++){
      const st = document.createElement('span');
      st.className = 'twinkle';
      st.style.left = (Math.random() * 98) + '%';
      st.style.top = (Math.random() * 42) + '%';
      const z = 2 + Math.random() * 2.5;
      st.style.width = st.style.height = z.toFixed(1) + 'px';
      st.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      aurora.appendChild(st);
    }
    document.getElementById('sky').after(aurora);

    const n = Math.max(3, Math.round(window.innerWidth / 140)), per = 4;
    const lights = document.createElement('div');
    lights.id = 'fairylights';
    lights.setAttribute('aria-hidden', 'true');
    let wire = 'M0 4';
    for(let k = 0; k < n; k++) wire += 'Q' + ((k + 0.5) * 100 / n).toFixed(2) + ' 32 ' + ((k + 1) * 100 / n).toFixed(2) + ' 4';
    lights.innerHTML = '<svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="' + wire + '" stroke="#8D7FB8" stroke-width="1.6" fill="none" vector-effect="non-scaling-stroke"/></svg>';
    const colours = ['#FF8CC6', '#FFD84D', '#8FE3C0', '#9CC8FF', '#C9A7FF'];
    let c = 0;
    for(let k = 0; k < n; k++){
      for(let j = 0; j < per; j++){
        const u = (j + 0.5) / per;
        const b = document.createElement('span');
        b.className = 'bulb';
        b.style.left = ((k + u) * 100 / n).toFixed(2) + '%';
        b.style.top = (4 + 56 * u * (1 - u) - 1).toFixed(1) + 'px';
        b.style.setProperty('--c', colours[c % colours.length]);
        b.style.animationDelay = (-(c * 0.37) % 2.4).toFixed(2) + 's';
        c++;
        lights.appendChild(b);
      }
    }
    world.insertBefore(lights, document.getElementById('stage'));

    if(!reduceMotion){
      const holder = document.createElement('div');
      holder.id = 'snowfall';
      holder.setAttribute('aria-hidden', 'true');
      for(let k = 0; k < 22; k++){
        const f = document.createElement('span');
        // half are flakes, half are soft round snowballs
        f.className = 'flake' + (k % 2 ? ' puff' : '');
        f.innerHTML = k % 2 ? '' : icon('snow');
        f.style.left = (Math.random() * 98) + '%';
        f.style.fontSize = (k % 2 ? 5 + Math.random() * 5 : 9 + Math.random() * 9) + 'px';
        f.style.opacity = (0.55 + Math.random() * 0.4).toFixed(2);
        f.style.animationDuration = (11 + Math.random() * 12).toFixed(1) + 's, ' + (2.6 + Math.random() * 2.4).toFixed(1) + 's';
        f.style.animationDelay = (-Math.random() * 23).toFixed(1) + 's, ' + (-Math.random() * 4).toFixed(1) + 's';
        holder.appendChild(f);
      }
      world.insertBefore(holder, document.getElementById('stage'));
    }

    function ruleText(sel, words){
      const chip = document.querySelector(sel);
      const label = chip && chip.nextElementSibling;
      if(label && label.firstChild) label.firstChild.textContent = words;
    }
    ruleText('[data-icon="rain"]', 'Dodge the sprinkle cloud');
    ruleText('[data-icon="bus"]', 'Dodge Herbie\u2019s sleigh');
    ruleText('#ruleChest', 'Catch a present');
    ruleText('#ruleMallow', 'Catch a cocoa');
  }

  // the title screen says so while the easy hour is on, and tidies up after
  function applyEasyHour(){
    if(!easyNow()) return;
    const note = document.createElement('p');
    note.className = 'eventbanner easyhour';
    let until = '';
    try{ until = new Date(EASY_UNTIL).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }catch(e){}
    note.textContent = 'Easy hour! Double points up to 1000, two extra hearts, gentler weather and fewer rain clouds' +
      (until ? ' until ' + until : '') + '.';
    const after = document.getElementById('eventBanner');
    after.parentNode.insertBefore(note, after.nextSibling);
    const t = setInterval(function(){ if(!easyNow()){ note.remove(); clearInterval(t); } }, 20000);
  }
  applyEasyHour();

  function applyEvent(){
    if(!EVENT) return;
    app.classList.add('theme-' + EVENT.theme);
    const eb = document.querySelector('#screenTitle .eyebrow');
    if(eb) eb.textContent = EVENT.greeting;
    const banner = document.getElementById('eventBanner');
    if(banner){ banner.textContent = EVENT.banner; banner.classList.remove('hidden'); }
    if(WINTER) applyWinter();
    if(EVENT.theme === 'autumn' && !reduceMotion){
      const holder = document.createElement('div');
      holder.id = 'leaves';
      holder.setAttribute('aria-hidden', 'true');
      const tints = ['#E8692C', '#D9452B', '#F0A23A', '#C7622B'];
      for(let n = 0; n < 12; n++){
        const l = document.createElement('span');
        l.className = 'leaf';
        l.innerHTML = icon('leaf');
        l.style.color = tints[n % tints.length];
        l.style.left = (Math.random() * 96) + '%';
        l.style.fontSize = (16 + Math.random() * 14) + 'px';
        l.style.animationDuration = (9 + Math.random() * 9).toFixed(1) + 's, ' + (2.4 + Math.random() * 2).toFixed(1) + 's';
        l.style.animationDelay = (-Math.random() * 18).toFixed(1) + 's, ' + (-Math.random() * 4).toFixed(1) + 's';
        holder.appendChild(l);
      }
      world.insertBefore(holder, document.getElementById('stage'));
    }
  }

  /* the winter village: snowy cottages with lit windows, pine trees and candy canes along the snow line */
  const VILLAGE = {
    house: '<svg viewBox="0 0 60 60"><rect x="10" y="26" width="40" height="32" rx="5" fill="#D9965F" stroke="#fff" stroke-width="2.5"/>' +
      '<path d="M4 31L30 7l26 24z" fill="#FFB8D8" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M8 31q3 6 6 0 3 5 6 0 3 6 6 0 3 5 6 0 3 6 6 0 3 5 6 0 3 6 6 0" fill="#fff"/>' +
      '<circle cx="30" cy="7" r="3.4" fill="#8FE3C0" stroke="#fff" stroke-width="1.5"/><circle cx="20" cy="19" r="2.4" fill="#FFD84D"/><circle cx="40" cy="19" r="2.4" fill="#9CC8FF"/>' +
      '<circle cx="21" cy="39" r="5" fill="#FFE58A" stroke="#fff" stroke-width="2"/><circle cx="39" cy="39" r="5" fill="#FFE58A" stroke="#fff" stroke-width="2"/>' +
      '<circle cx="21" cy="40" r="2.2" fill="#4B2A55"/><circle cx="39" cy="40" r="2.2" fill="#4B2A55"/><circle cx="21.8" cy="39.2" r=".8" fill="#fff"/><circle cx="39.8" cy="39.2" r=".8" fill="#fff"/>' +
      '<ellipse cx="14.5" cy="47" rx="3" ry="1.8" fill="#FF8CB4" opacity=".8"/><ellipse cx="45.5" cy="47" rx="3" ry="1.8" fill="#FF8CB4" opacity=".8"/>' +
      '<path d="M27 46q3 3 6 0" stroke="#4B2A55" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M25 58v-5a5 5 0 0 1 10 0v5z" fill="#8A5A3B"/></svg>',
    tree: '<svg viewBox="0 0 40 60"><rect x="17" y="47" width="6" height="11" rx="2" fill="#fff"/><path d="M17 50h6M17 55h6" stroke="#FF6F91" stroke-width="2"/>' +
      '<path d="M20 9C29 22 36 35 36 44q-16 7-32 0C4 35 11 22 20 9z" fill="#8FE3C0" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M11 31q9-4 17-6M7 41q13-5 26-7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<g stroke-width="2.2" stroke-linecap="round"><path d="M14 24l2 2" stroke="#FF6F91"/><path d="M25 35l2-1" stroke="#FFD84D"/><path d="M16 38l1 2" stroke="#C9A7FF"/><path d="M27 27l-1 2" stroke="#5CC8FF"/></g>' +
      '<path d="M20 1l2.2 4.6 5 .7-3.6 3.5.9 5L20 12.4l-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#FFD84D" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    snowman: '<svg viewBox="0 0 40 58"><circle cx="20" cy="42" r="14" fill="#fff" stroke="#E3D7F2" stroke-width="2"/><circle cx="20" cy="20" r="11" fill="#fff" stroke="#E3D7F2" stroke-width="2"/>' +
      '<path d="M9 14a11 11 0 0 1 22 0" stroke="#FF8CC6" stroke-width="2.5" fill="none"/><circle cx="9" cy="17" r="4" fill="#FF8CC6" stroke="#fff" stroke-width="1.5"/><circle cx="31" cy="17" r="4" fill="#FF8CC6" stroke="#fff" stroke-width="1.5"/>' +
      '<circle cx="16" cy="20" r="1.7" fill="#4B2A55"/><circle cx="24" cy="20" r="1.7" fill="#4B2A55"/><path d="M20 22l5 1.5-5 1z" fill="#FF9F43"/>' +
      '<ellipse cx="13" cy="25" rx="2.4" ry="1.4" fill="#FF9EC7"/><ellipse cx="27" cy="25" rx="2.4" ry="1.4" fill="#FF9EC7"/>' +
      '<path d="M9 31q11 5 22 0" stroke="#8FE3C0" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M27 32l3 8" stroke="#8FE3C0" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="20" cy="40" r="1.6" fill="#C9A7FF"/><circle cx="20" cy="47" r="1.6" fill="#C9A7FF"/></svg>',
    mint: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12.5" fill="#fff" stroke="#fff" stroke-width="2"/><path d="M15 15L26.0 15.0A11 11 0 0 1 24.5 20.5z" fill="#FF6F91"/><path d="M15 15L20.5 24.5A11 11 0 0 1 15.0 26.0z" fill="#FF6F91"/><path d="M15 15L9.5 24.5A11 11 0 0 1 5.5 20.5z" fill="#FF6F91"/><path d="M15 15L4.0 15.0A11 11 0 0 1 5.5 9.5z" fill="#FF6F91"/><path d="M15 15L9.5 5.5A11 11 0 0 1 15.0 4.0z" fill="#FF6F91"/><path d="M15 15L20.5 5.5A11 11 0 0 1 24.5 9.5z" fill="#FF6F91"/><circle cx="15" cy="15" r="3" fill="#fff"/><circle cx="15" cy="15" r="12.5" fill="none" stroke="#FFD0DE" stroke-width="1.5"/></svg>',
    cane: '<svg viewBox="0 0 24 50"><path d="M15 48V14a6 6 0 0 0-12 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M15 48V14a6 6 0 0 0-12 0" stroke="#FF6F91" stroke-width="7" fill="none" stroke-dasharray="4 4" stroke-linecap="butt"/></svg>'
  };
  function makeFlowers(){
    const holder = document.getElementById('flowers');
    holder.innerHTML = '';
    if(WINTER){
      const row = ['house', 'mint', 'tree', 'snowman', 'house', 'cane', 'tree', 'mint', 'house'];
      row.forEach(function(kind, i){
        const v = document.createElement('div');
        v.className = 'village ' + kind;
        v.innerHTML = VILLAGE[kind];
        v.style.left = (2 + i * 11 + Math.random() * 4) + '%';
        holder.appendChild(v);
      });
      return;
    }
    for(let i=0;i<9;i++){
      const f = document.createElement('div');
      f.className = 'flower';
      f.style.left = (5 + i*11 + Math.random()*5) + '%';
      f.style.bottom = (1.5 + Math.random()*6) + 'vh';
      holder.appendChild(f);
    }
  }

  /* ---------------- setup screens ---------------- */
  document.getElementById('ruleFriend').innerHTML =
    '<img src="' + CHARS[0].src + '" alt="" style="width:100%;height:100%;object-fit:contain">';

  /* Devin gets no tile of his own. He lives behind his sister's and shoves her
     out of the way when you tap her twice, which is roughly how they get on. */
  function fillTile(b, i){
    const c = CHARS[i], pk = PERKS[c.name] || NO_PERK;
    const open = isUnlocked(i);
    const sealed = !open && !canBuy(i);
    b.dataset.ci = i;
    b.classList.toggle('locked', !open);
    b.classList.toggle('sealed', sealed);
    b.innerHTML = '<img src="' + c.src + '" alt=""><span>' + c.name + '</span>' +
      '<span class="perk"><b>' + pk.t + '</b>' + pk.d + '</span>' +
      (swapPartner(i) >= 0 ? '<span class="twin">2 taps</span>' : '') +
      (open ? '' : sealed ? '<span class="lock">' + icon('lock', 'tiny') + 'Tier ' + (TIER_OF[i] + 1) + '</span>'
                          : '<span class="lock' + (priceOf(i) < basePriceOf(i) ? ' sale' : '') + '">' + icon('lock', 'tiny') + mallowIcon() + priceOf(i) + '</span>');
  }

  function selectTile(b){
    const i = +b.dataset.ci;
    picked = i;
    [].forEach.call(buddyGrid.querySelectorAll('.buddy'), function(el){ el.classList.remove('sel'); });
    b.classList.add('sel');
    showPerk(i);
  }

  function makeTile(i){
    const b = document.createElement('button');
    b.className = 'buddy' + (i === picked ? ' sel' : '');
    b.type = 'button';
    fillTile(b, i);
    let lastTap = 0;
    b.addEventListener('click', function(){
      const cur = +b.dataset.ci;
      const now = performance.now();
      /* Two taps inside 420ms on a shared tile swaps whichever one is home:
         ME and Devin, Ronnie and his milk. Timed off clicks rather than
         dblclick, so a double tap on a phone works. */
      const mate = swapPartner(cur);
      if(mate >= 0 && now - lastTap < 420){
        lastTap = 0;
        fillTile(b, mate);
        selectTile(b);
        b.classList.remove('swap'); void b.offsetWidth; b.classList.add('swap');
        sfx.mischief(); buzz(HAPTIC.mimic);
        return;
      }
      lastTap = now;
      selectTile(b);
      sfx.tap();
    });
    return b;
  }

  /* The picker, tier by tier, each under a heading that says what it costs
     or what opens it. Rebuilt whole whenever an unlock changes what is open. */
  function buildPicker(){
    if(!isUnlocked(picked)){
      const own = TILE_ORDER.filter(isUnlocked);
      if(own.length) picked = own[0];
    }
    buddyGrid.innerHTML = '';
    if(EVENT && LIVE_EVENT_IDS.length){
      const eh = document.createElement('p');
      eh.className = 'tierhead event';
      eh.innerHTML = '<b>' + EVENT.name + ' \u00B7 limited</b><small>' + (EVENT.prices ? 'here for a limited time' : 'free for everyone this week') + '</small>';
      buddyGrid.appendChild(eh);
      LIVE_EVENT_IDS.forEach(function(i){
        const b = makeTile(i);
        b.classList.add('eventbuddy');
        buddyGrid.appendChild(b);
      });
    }
    const kept = EVENT_IDS.filter(function(i){ return !isLiveEventBuddy(i) && unlocked[i]; });
    if(kept.length){
      const kh = document.createElement('p');
      kh.className = 'tierhead event';
      kh.innerHTML = '<b>Limited editions</b><small>yours to keep</small>';
      buddyGrid.appendChild(kh);
      kept.forEach(function(i){
        const b = makeTile(i);
        b.classList.add('eventbuddy');
        buddyGrid.appendChild(b);
      });
    }
    if(TEASING){
      if(!(EVENT && LIVE_EVENT_IDS.length)){
        const th = document.createElement('p');
        th.className = 'tierhead event';
        th.innerHTML = '<b>Coming soon</b><small>keep an eye out</small>';
        buddyGrid.appendChild(th);
      }
      buddyGrid.appendChild(giftTile());
    }
    TIERS.forEach(function(t, k){
      const open = tierOpen(k);
      const h = document.createElement('p');
      h.className = 'tierhead' + (open ? '' : ' shut');
      h.innerHTML = '<b>Tier ' + (k + 1) + ' \u00B7 ' + t.name + '</b><small>' +
        (open ? mallowIcon() + priceHtml(tierPrice(k)) + ' each'
              : icon('lock', 'tiny') + 'own ' + gateFor(k) + ' from Tier ' + k + ' to open') + '</small>';
      buddyGrid.appendChild(h);
      TIER_TILES[k].forEach(function(i){ buddyGrid.appendChild(makeTile(i)); });
    });
  }

  /* the wrapped present in the picker: not a buddy yet, it just jiggles */
  function giftTile(){
    const b = document.createElement('button');
    b.className = 'buddy gifttile';
    b.type = 'button';
    b.setAttribute('aria-label', 'A wrapped present. ' + TEASER.gift);
    b.innerHTML = icon('gift', 'giftart') + '<span>???</span><span class="perk"><b>Wrapped</b>' + TEASER.gift + '</span>' +
      '<span class="lock">' + icon('snow', 'tiny') + 'Soon</span>';
    b.addEventListener('click', function(){
      b.classList.remove('jiggle'); void b.offsetWidth; b.classList.add('jiggle');
      sfx.tap();
    });
    return b;
  }

  buildPicker();

  /* The play button doubles as the shop: on a locked buddy it offers the
     unlock, or says how far off you are. */
  const startBtn = document.getElementById('startBtn');
  function updateStart(){
    startBtn.classList.remove('buy', 'short');
    if(isUnlocked(picked)){ startBtn.textContent = "Let's play!"; return; }
    const t = TIER_OF[picked];
    if(!canBuy(picked)){
      startBtn.classList.add('short');
      startBtn.textContent = 'Own ' + gateFor(t) + ' Tier ' + t + ' buddies first';
      return;
    }
    const p = priceOf(picked);
    startBtn.classList.add('buy');
    if(mallows >= p){
      startBtn.innerHTML = 'Unlock for ' + priceHtml(basePriceOf(picked)) + ' ' + mallowIcon();
    } else {
      startBtn.classList.add('short');
      startBtn.innerHTML = (p - mallows) + ' more ' + mallowIcon() + ' to unlock';
    }
  }
  function tryUnlock(){
    const p = priceOf(picked);
    if(mallows < p || !canBuy(picked)){
      sfx.bad(W / 2); buzz(HAPTIC.rain);
      startBtn.classList.remove('nope'); void startBtn.offsetWidth; startBtn.classList.add('nope');
      return;
    }
    const wasOpen = TIERS.map(function(t, k){ return tierOpen(k); });
    mallows -= p;
    unlocked[picked] = 1;
    saveJSON('squishMallows', mallows);
    saveJSON('squishUnlocked', unlocked);
    // this buy may have opened the next tier, so the whole picker is redrawn
    buildPicker();
    const tile = buddyGrid.querySelector('.buddy.sel');
    if(tile){ tile.classList.remove('swap'); void tile.offsetWidth; tile.classList.add('swap'); }
    // a tier that this buy just opened gets a little fanfare of its own
    const heads = buddyGrid.querySelectorAll('.tierhead:not(.event)');
    TIERS.forEach(function(t, k){
      if(tierOpen(k) && !wasOpen[k] && heads[k]) heads[k].classList.add('fresh');
    });
    renderWallets();
    updateStart();
    sfx.fanfare(); buzz(HAPTIC.comboUp);
  }

  const perkBox = document.getElementById('perkBox');
  const perkMore = document.getElementById('perkMore');
  function showPerk(i){
    const c = CHARS[i], pk = PERKS[c.name] || NO_PERK;
    document.getElementById('perkImg').src = c.src;
    document.getElementById('perkWho').textContent = c.name + ':';
    document.getElementById('perkTitle').textContent = pk.t;
    document.getElementById('perkLong').textContent = pk.long || pk.d;
    // a fresh buddy always starts collapsed, so the panel keeps its height
    perkBox.classList.remove('open');
    if(perkMore) perkMore.textContent = 'more';
    updateStart();
  }
  /* Clamped to three lines because it is a sticky header now and Herbie's
     write-up is a paragraph. Tap it for the rest. */
  perkBox.addEventListener('click', function(){
    const open = perkBox.classList.toggle('open');
    if(perkMore) perkMore.textContent = open ? 'less' : 'more';
    sfx.tap();
  });

  /* ---------------- choosing a starter ---------------- */
  const screenStarter = document.getElementById('screenStarter');
  const starterGrid = document.getElementById('starterGrid');
  const starterBtn = document.getElementById('starterBtn');
  let starterPick = -1;
  function buildStarters(){
    starterGrid.innerHTML = '';
    starterPick = -1;
    starterBtn.disabled = true;
    starterBtn.textContent = 'Tap a buddy';
    TIER_TILES[0].forEach(function(i){
      const c = CHARS[i], pk = perkOf(i);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'buddy starter';
      b.innerHTML = '<img src="' + c.src + '" alt=""><span>' + c.name + '</span>' +
        '<span class="perk"><b>' + pk.t + '</b>' + pk.d + '</span>';
      b.addEventListener('click', function(){
        starterPick = i;
        [].forEach.call(starterGrid.children, function(x){ x.classList.remove('sel'); });
        b.classList.add('sel');
        starterBtn.disabled = false;
        starterBtn.textContent = 'I choose ' + c.name + '!';
        document.getElementById('starterLong').textContent = pk.long || pk.d;
        sfx.tap();
      });
      starterGrid.appendChild(b);
    });
    document.getElementById('starterLong').textContent = 'The other two can be unlocked later with mallows.';
  }
  starterBtn.addEventListener('click', function(){
    if(starterPick < 0) return;
    unlocked = {};
    unlocked[starterPick] = 1;
    saveJSON('squishUnlocked', unlocked);
    picked = starterPick;
    buildPicker();
    sfx.fanfare(); buzz(HAPTIC.comboUp);
    showPerk(picked);
    show(screenPick);
  });
  function openPicker(){
    if(!hasStarter()){ buildStarters(); show(screenStarter); return; }
    showPerk(picked);
    show(screenPick);
  }

  function show(el){
    [screenTitle, screenPick, screenOver, screenBoard, screenSquad, screenHelp, screenStarter]
      .forEach(function(s){ s.classList.add('hidden'); });
    if(el) el.classList.remove('hidden');
  }
  document.getElementById('helpBtn').addEventListener('click', function(){ sfx.tap(); show(screenHelp); });
  document.getElementById('helpBackBtn').addEventListener('click', function(){ sfx.tap(); show(screenTitle); });

  document.getElementById('toPickBtn').addEventListener('click', function(){ audio(); sfx.tap(); openPicker(); });
  startBtn.addEventListener('click', function(){
    if(!isUnlocked(picked)){ tryUnlock(); return; }
    sfx.tap(); begin();
  });
  document.getElementById('againBtn').addEventListener('click', function(){ sfx.tap(); begin(); });
  document.getElementById('rePickBtn').addEventListener('click', function(){ sfx.tap(); openPicker(); });
  /* mode + difficulty pickers */
  function wireSeg(id, attr, get, set){
    const root = document.getElementById(id);
    [].forEach.call(root.children, function(b){
      b.classList.toggle('sel', b.dataset[attr] === get());
      b.addEventListener('click', function(){
        set(b.dataset[attr]);
        [].forEach.call(root.children, function(x){ x.classList.remove('sel'); });
        b.classList.add('sel');
        sfx.tap();
      });
    });
  }
  wireSeg('diffSeg', 'diff', function(){ return diffKey; }, function(v){
    diffKey = v; try{ localStorage.setItem('squishDiff', v); }catch(e){}
  });

  /* ---------------- best runs ---------------- */
  function loadBoard(){
    try{ return JSON.parse(localStorage.getItem('squishBoard') || '[]') || []; }catch(e){ return []; }
  }
  function saveRun(entry){
    const b = loadBoard();
    b.push(entry);
    b.sort(function(x, y){ return y.score - x.score; });
    const top = b.slice(0, 5);
    try{ localStorage.setItem('squishBoard', JSON.stringify(top)); }catch(e){}
    return top.indexOf(entry);
  }
  function renderBoard(){
    const list = document.getElementById('boardList');
    const b = loadBoard();
    list.innerHTML = '';
    if(!b.length){
      list.innerHTML = '<li class="empty">No runs yet. Go catch some friends!</li>';
      return;
    }
    b.forEach(function(e){
      const c = CHARS[e.ci] || CHARS[0];
      const li = document.createElement('li');
      li.innerHTML = '<img src="' + c.src + '" alt=""><span>' + c.name +
        '<small>' + (e.mode === 'endless' ? 'Endless' : '60s') + ' · ' + (DIFFS[e.diff] ? DIFFS[e.diff].label : 'Normal') +
        ' · ' + e.date + '</small></span><b>' + e.score + '</b>';
      list.appendChild(li);
    });
  }
  /* Both boards live on one screen now: this phone's five best runs and the
     shared board, behind a tab each. One button to reach them from anywhere,
     and the tab you were last on is the one you come back to. */
  let boardFrom = screenTitle, scoreTab = 'mine';
  const paneMine = document.getElementById('paneMine');
  const paneAll  = document.getElementById('paneAll');
  const scoreTabs = document.getElementById('scoreTabs');

  function setScoreTab(t){
    scoreTab = t;
    [].forEach.call(scoreTabs.children, function(b){ b.classList.toggle('sel', b.dataset.tab === t); });
    paneMine.classList.toggle('hidden', t !== 'mine');
    paneAll.classList.toggle('hidden', t !== 'all');
    if(t === 'mine') renderBoard(); else renderGlobal();
  }
  [].forEach.call(scoreTabs.children, function(b){
    b.addEventListener('click', function(){ sfx.tap(); setScoreTab(b.dataset.tab); });
  });

  function openScores(from){
    boardFrom = from;
    setScoreTab(online() ? scoreTab : 'mine');
    show(screenBoard);
  }
  document.getElementById('boardBtn').addEventListener('click', function(){ sfx.tap(); openScores(screenTitle); });
  document.getElementById('overBoardBtn').addEventListener('click', function(){ sfx.tap(); openScores(screenOver); });
  document.getElementById('boardBackBtn').addEventListener('click', function(){ sfx.tap(); show(boardFrom); });
  document.getElementById('homeBtn').addEventListener('click', function(){ sfx.tap(); show(screenTitle); });

  /* ---------------- the shared board ----------------
     Scores go to /api/scores, which keeps one best-ever row per name.
     Only reachable over http(s): opened straight off disk there is no API to
     talk to, so the buttons hide themselves and the game works as before. */
  const API = 'api/scores';
  function online(){ return /^https?:$/.test(location.protocol); }

  let playerName = '';
  try{ playerName = localStorage.getItem('squishPlayer') || ''; }catch(e){}

  /* Your player key. The first device to post a name owns it, by this key, so
     nobody else can post as you. Shown as a player code under the scoreboard,
     for playing as yourself on another phone or computer. */
  function newKey(){
    const a = new Uint8Array(20);
    (window.crypto || window.msCrypto).getRandomValues(a);
    let k = '';
    for(let i = 0; i < a.length; i++) k += (a[i] % 36).toString(36);
    return k + Date.now().toString(36).slice(-4);
  }
  let playerKey = '';
  try{ playerKey = localStorage.getItem('squishKey') || ''; }catch(e){}
  if(!/^[a-z0-9]{24,64}$/.test(playerKey)){
    playerKey = newKey();
    try{ localStorage.setItem('squishKey', playerKey); }catch(e){}
  }
  function codeOf(k){ return k.replace(/(.{4})(?=.)/g, '$1-'); }
  function keyOf(code){ return String(code || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

  /* Each round asks the server for a signed ticket as it starts. The score
     goes up with it, which is how the board knows the round really happened
     and how long it lasted. */
  let roundTicket = null, ticketAsk = 0;
  function fetchTicket(){
    roundTicket = null;
    if(!online()) return;
    const mine = ++ticketAsk;
    // a busy moment or a dropped connection gets two more tries in the round
    (function ask(tries){
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"start":true}' })
        .then(function(r){ return r.ok ? r.json() : null; })
        .catch(function(){ return null; })
        .then(function(j){
          if(mine !== ticketAsk) return;
          if(j && j.ticket){ roundTicket = j.ticket; return; }
          if(tries < 2) setTimeout(function(){ if(mine === ticketAsk && !roundTicket) ask(tries + 1); }, tries ? 8000 : 2500);
        });
    })(0);
  }

  /* Scores the board could not take yet because it was busy or the
     connection dropped. They are kept on the device and tried again until
     they go up, so a good round is never lost to a crowded moment. Each one
     keeps its own ticket, and the server takes a ticket once, so a retry can
     never count twice. */
  const PENDING_KEY = 'squishPending';
  const PENDING_LIFE = 5.5 * 3600000;    // tickets last six hours on the server
  let pending = loadJSON(PENDING_KEY, []);
  if(!Array.isArray(pending)) pending = [];
  let retryTimer = 0, retrying = false;
  function savePending(){ saveJSON(PENDING_KEY, pending); }
  function queuePost(body){
    pending = pending.filter(function(p){ return p.body.ticket !== body.ticket; });
    pending.push({ body: body, at: Date.now(), tries: 0 });
    if(pending.length > 10) pending.shift();
    savePending();
    scheduleRetry();
  }
  function scheduleRetry(){
    clearTimeout(retryTimer);
    if(!pending.length || !online()) return;
    const tries = pending[0].tries || 0;
    retryTimer = setTimeout(retryPending, Math.min(300000, 20000 * Math.pow(2, tries)));
  }
  function retryPending(){
    clearTimeout(retryTimer);
    if(retrying || !pending.length || !online()) return;
    pending = pending.filter(function(p){ return Date.now() - p.at < PENDING_LIFE; });
    savePending();
    const item = pending[0];
    if(!item) return;
    retrying = true;
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(item.body) })
      .then(function(r){ return r.json().then(function(j){ return { ok: r.ok, status: r.status, j: j }; }); })
      .then(function(res){
        const err = res.j && res.j.error;
        if(!res.ok && (err === 'slow_down' || res.status >= 500)){
          item.tries = (item.tries || 0) + 1;
          savePending();
          return;
        }
        // posted, or turned down for good (a used ticket means an earlier try got through)
        pending.shift();
        savePending();
        if(res.ok && !running){
          note(postNote, 'Your score of ' + item.body.score + ' with ' + item.body.buddy + ' is on the global board now.', 'good');
        }
      })
      .catch(function(){ item.tries = (item.tries || 0) + 1; savePending(); })
      .then(function(){ retrying = false; scheduleRetry(); });
  }
  window.addEventListener('online', function(){ setTimeout(retryPending, 1500); });
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'visible' && pending.length) setTimeout(retryPending, 2000);
  });
  if(pending.length) setTimeout(retryPending, 4000);
  let unsent = 0;      // a score held back because the name belonged to someone else

  const nameAsk   = document.getElementById('nameAsk');
  const nameInput = document.getElementById('nameInput');
  const postNote  = document.getElementById('postNote');
  const globalList = document.getElementById('globalList');
  const globalNote = document.getElementById('globalNote');

  if(!online()){
    // no API to talk to off a file:// page, so the shared half simply is not offered
    const t = document.getElementById('tabAll');
    if(t) t.style.display = 'none';
  }

  function note(el, text, kind){
    el.textContent = text || '';
    el.className = 'netnote' + (kind ? ' ' + kind : '');
  }

  function postScore(finalScore){
    if(!online() || !playerName || finalScore <= 0) return;
    note(postNote, 'Posting to the global board...');
    if(!roundTicket){
      note(postNote, 'This round started offline, so it cannot go on the global board.', 'bad');
      return;
    }
    const body = {
      name: playerName,
      score: finalScore,
      buddy: CHARS[picked].name,
      mode: mode,
      diff: diffKey,
      ticket: roundTicket,
      key: playerKey
    };
    const busy = function(){
      roundTicket = null;
      unsent = 0;
      queuePost(body);
      note(postNote, 'The board is busy right now. Your score is saved and will go up by itself in a minute or two.', '');
    };
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function(r){ return r.json().then(function(j){ return { ok: r.ok, status: r.status, j: j }; }); })
      .then(function(res){
        const err = res.j && res.j.error;
        if(err === 'name_taken'){
          // keep the score and its ticket, so it can go up under a name that is theirs
          unsent = finalScore;
          note(postNote, 'Someone else already plays as ' + playerName + '. Pick another name, or if it is you, use your player code from Scores.', 'bad');
          nameInput.value = '';
          nameAsk.classList.remove('hidden');
          return;
        }
        if(!res.ok && (err === 'slow_down' || res.status >= 500)){ busy(); return; }
        roundTicket = null;      // one round, one post
        unsent = 0;
        if(!res.ok){
          if(err === 'too_fast' || err === 'no_ticket' || err === 'stale_ticket' || err === 'used_ticket'){
            note(postNote, 'This score could not be checked, so it was not posted.', 'bad');
          } else if(err === 'not_configured'){
            note(postNote, 'Global board is not switched on yet.', 'bad');
          } else {
            note(postNote, 'Could not reach the global board.', 'bad');
          }
          return;
        }
        if(res.j.buddyImproved){
          const up = res.j.improved
            ? ' ' + (res.j.scoringLabel || 'Squad average') + ' now ' + fmtScore(res.j.average) + '.'
            : '';
          note(postNote, 'New best with ' + CHARS[picked].name + '!' + up, 'good');
        } else {
          note(postNote, 'Your best with ' + CHARS[picked].name + ' is still ' +
            res.j.buddyBest + '. ' + (res.j.scoringLabel || 'Squad average') + ' ' +
            fmtScore(res.j.average) + '.', '');
        }
      })
      .catch(busy);
  }

  function askOrPost(finalScore){
    nameAsk.classList.add('hidden');
    unsent = 0;
    note(postNote, '');
    if(!online() || finalScore <= 0) return;
    if(playerName){ postScore(finalScore); return; }
    nameInput.value = '';
    nameAsk.classList.remove('hidden');
  }

  /* Asks the server whether a name is free or already ours. Answers
     'free', 'mine', 'taken', or 'unknown' when the server cannot be reached. */
  function checkName(name, key){
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ check: true, name: name, key: key }) })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){ return !j ? 'unknown' : j.mine ? 'mine' : j.free ? 'free' : 'taken'; })
      .catch(function(){ return 'unknown'; });
  }

  document.getElementById('nameSave').addEventListener('click', function(){
    const v = nameInput.value.trim().slice(0, 14);
    if(!v){ nameInput.focus(); return; }
    sfx.tap();
    checkName(v, playerKey).then(function(state){
      if(state === 'taken'){
        note(postNote, 'Someone else already plays as ' + v + '. Try another name, or use your player code from Scores if it is you.', 'bad');
        nameInput.focus();
        return;
      }
      playerName = v;
      try{ localStorage.setItem('squishPlayer', v); }catch(e){}
      nameAsk.classList.add('hidden');
      postScore(unsent || parseInt(document.getElementById('finalScore').textContent, 10) || 0);
    });
  });

  /* The player code box under the scoreboard: shows this device's code, and
     takes a code from another device so you can play as yourself here. */
  const codeBox = document.getElementById('codeBox');
  const codeNote = document.getElementById('codeNote');
  document.getElementById('codeToggle').addEventListener('click', function(){
    sfx.tap();
    const open = codeBox.classList.toggle('hidden') === false;
    if(!open) return;
    document.getElementById('myCode').textContent = codeOf(playerKey);
    document.getElementById('codeName').value = playerName;
    document.getElementById('codeInput').value = '';
    note(codeNote, playerName
      ? 'Your name ' + playerName + ' is kept for this code. Keep it secret, like a password.'
      : 'Post a score and your name is kept for this code. Keep it secret, like a password.');
  });
  document.getElementById('codeUse').addEventListener('click', function(){
    const name = document.getElementById('codeName').value.trim().slice(0, 14);
    const key = keyOf(document.getElementById('codeInput').value);
    if(!name){ document.getElementById('codeName').focus(); return; }
    if(!/^[a-z0-9]{24,64}$/.test(key)){ note(codeNote, 'That does not look like a player code.', 'bad'); return; }
    sfx.tap();
    note(codeNote, 'Checking...');
    checkName(name, key).then(function(state){
      if(state === 'unknown'){ note(codeNote, 'Could not reach the board. Try again in a moment.', 'bad'); return; }
      if(state === 'taken'){ note(codeNote, 'That code does not match ' + name + '.', 'bad'); return; }
      playerKey = key; playerName = name;
      try{ localStorage.setItem('squishKey', key); localStorage.setItem('squishPlayer', name); }catch(e){}
      document.getElementById('myCode').textContent = codeOf(key);
      note(codeNote, 'Done. You are playing as ' + name + ' on this device.', 'good');
    });
  });
  nameInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); document.getElementById('nameSave').click(); }
  });

  let boardBuddy = null;                 // null means the overall board

  /* One picker rather than a chip per buddy. With nineteen of them the strip
     was wider than the phone, and a tap-and-scroll hunt for a name the list
     below already shows. A select is one tap, sorted, and never overflows. */
  function buildFilter(){
    const sel = document.getElementById('bFilter');
    if(sel.options.length) return;       // build once
    const all = new Option('All buddies', '');
    sel.appendChild(all);
    CHARS.forEach(function(c){ sel.appendChild(new Option(c.name, c.name)); });
    sel.addEventListener('change', function(){
      boardBuddy = sel.value || null;
      sfx.tap();
      renderGlobal();
    });
  }

  function renderGlobal(){
    buildFilter();
    globalList.innerHTML = '<li class="empty">Loading...</li>';
    note(globalNote, '');
    fetch(API + (boardBuddy ? '?buddy=' + encodeURIComponent(boardBuddy) : ''), { headers: { 'Accept': 'application/json' } })
      .then(function(r){ return r.json().then(function(j){ return { ok: r.ok, j: j }; }); })
      .then(function(res){
        globalList.innerHTML = '';
        if(!res.ok){
          globalList.innerHTML = '<li class="empty">Board unavailable</li>';
          note(globalNote, res.j && res.j.error === 'not_configured'
            ? 'Add the Upstash for Redis integration in Vercel to switch this on.'
            : 'Something went wrong fetching the board.', 'bad');
          return;
        }
        const rows = (res.j && res.j.rows) || [];
        if(!rows.length){
          globalList.innerHTML = '<li class="empty">' +
            (boardBuddy ? 'Nobody has posted with ' + escapeText(boardBuddy) + ' yet' : 'Nobody has posted yet. Be first!') +
            '</li>';
          return;
        }
        const avgBoard = !boardBuddy;
        rows.forEach(function(e, i){
          // the overall board names the buddy they are strongest with; a
          // per-buddy board is already about one character
          const c = charBySlug(e.buddy);
          const li = document.createElement('li');
          li.className = (i === 0 ? 'top1 ' : '') + (e.name === playerName ? 'me' : '');
          const sub = avgBoard
            ? (e.buddies || 0) + ' of ' + (e.roster || 19) + ' buddies' +
              (e.best ? ' \u00B7 best ' + e.best : '') +
              (c ? ' with ' + escapeText(c.name) : '')
            : (e.mode === 'endless' ? 'Endless' : '60s') + ' \u00B7 ' +
              (DIFFS[e.diff] ? DIFFS[e.diff].label : 'Normal') +
              (e.at ? ' \u00B7 ' + e.at : '');
          li.innerHTML =
            '<span class="rank">' + '#' + (i + 1) + '</span>' +
            (c ? '<img src="' + c.src + '" alt="">' : '') +
            '<span>' + escapeText(e.name) + '<small>' + sub + '</small></span>' +
            '<b>' + fmtScore(e.score) + '</b>';
          globalList.appendChild(li);
        });
        if(avgBoard){
          const left = untilReset(res.j.seasonEnds);
          note(globalNote,
            'Season ' + (res.j.season || '?') + ' \u00B7 ' +
            (res.j.scoringLabel || 'Squad average') +
            (left ? ' \u00B7 ' + left : '') + '. ' +
            (res.j.scoringBlurb || ''));
        } else {
          note(globalNote, 'Best run with this buddy.' + (playerName ? ' Posting as ' + playerName : ''));
        }
      })
      .catch(function(){
        globalList.innerHTML = '<li class="empty">Board unavailable</li>';
        note(globalNote, 'Could not reach the board. Are you offline?', 'bad');
      });
  }

  /* The overall board names a buddy by slug, because that is what its keys are
     named after; a per-buddy board echoes the name back exactly as it was asked
     for. Accept either, and slug both sides so the comparison is symmetric. */
  function slugOf(t){
    return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function charBySlug(who){
    if(!who) return null;
    for(let i = 0; i < CHARS.length; i++) if(CHARS[i].name === who) return CHARS[i];
    const want = slugOf(who);
    for(let i = 0; i < CHARS.length; i++) if(slugOf(CHARS[i].name) === want) return CHARS[i];
    return null;
  }
  // the board deals in whole numbers; the API floors, this is belt and braces
  function fmtScore(n){
    const v = Number(n);
    return isFinite(v) ? String(Math.floor(v)) : '0';
  }
  /* How long this month's board has left, for the line under the board. */
  function untilReset(iso){
    const end = Date.parse(iso);
    if(!isFinite(end)) return '';
    const mins = Math.max(0, Math.round((end - Date.now()) / 60000));
    if(mins < 60) return 'resets in ' + mins + ' min';
    const hrs = Math.round(mins / 60);
    if(hrs < 48) return 'resets in ' + hrs + ' hour' + (hrs === 1 ? '' : 's');
    return 'resets in ' + Math.round(hrs / 24) + ' days';
  }

  // names come back from a server other people write to, so never trust them as markup
  function escapeText(t){
    return String(t).replace(/[&<>"']/g, function(ch){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
    });
  }

  /* ---------------- squad book + badges ---------------- */
  const BADGES = [
    { id:'flawless2', t:'Untouchable', d:'Last 60 seconds on Normal or Storm without losing a heart', ico:'heart' },
    { id:'streak20',  t:'On a roll',   d:'Reach a x4 streak of 20 catches without a hit',                      ico:'bolt' },
    { id:'storm2',    t:'Storm rider', d:'Survive the boss untouched on Normal or Storm',                     ico:'storm' },
    { id:'score100',  t:'Centurion',   d:'Score 100 in a single run',                                         ico:'star' },
    { id:'allsquad',  t:'Full squad',  d:'Catch every buddy that falls for everyone (the twins and Ronnie\u2019s pair keep to themselves)', ico:'squad' },
    { id:'endless150',t:'Marathon',    d:'Last two and a half minutes in Endless',                            ico:'timer' },
    { id:'mimic8',    t:'Sparkle thief',d:'Catch 8 of ME\u2019s sparkle mimics in one run',                    ico:'sparkle' },
    { id:'popper14',  t:'Cloud buster',d:'Blast 14 clouds out of the sky in a single run',                    ico:'bubble' },
    { id:'foundtwin', t:'Twin trouble', d:'Score a run as Devin, the brother hiding behind ME\u2019s tile',      ico:'twins' },
    { id:'tempest',   t:'Tempest',     d:'Score 60 or more on Storm difficulty',                              ico:'swirl' }
  ];
  function loadJSON(key, fallback){
    try{ return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }catch(e){ return fallback; }
  }
  function saveJSON(key, v){
    try{
      localStorage.setItem(key, JSON.stringify(v));
      if(sealedKeys().indexOf(key) > -1) writeSeal();
    }catch(e){}
  }

  /* ---------------- the save seal ----------------
     Mallows and unlocked buddies are kept with a seal: a copy of both plus a
     checksum, rewritten every time the game itself saves them. Edit either by
     hand, in the browser's developer tools say, and the next load finds they
     no longer match the seal and puts back what the game last saved.
     This is a lock on the toy box, not a bank vault: the game runs in your
     browser, so a determined person who reads this code can still get round
     it. What it stops is the copy-and-paste one-liner. The scoreboard does
     not rely on it; the server checks scores for itself. */
  // literal key names: this runs before the rest of the file has set anything up
  function sealHash(m, u){
    const s = 'sq\u00b7' + m + '\u00b7' + u + '\u00b7fall';
    let h1 = 0xdeadbeef ^ s.length, h2 = 0x41c6ce57 ^ s.length;
    for(let i = 0; i < s.length; i++){
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36);
  }
  /* everything worth cheating for: mallows, buddies, gifts already opened,
     and how many games until the next lucky chest */
  function sealedKeys(){ return ['squishMallows', 'squishUnlocked', 'squishGifts', 'squishLucky']; }
  function sealedNow(){
    const v = {};
    sealedKeys().forEach(function(k){ v[k] = localStorage.getItem(k) || ''; });
    return v;
  }
  function sealOf(v){ return sealHash(sealedKeys().map(function(k){ return v[k] || ''; }).join('\u00b6'), 'v2'); }
  function writeSeal(){
    const v = sealedNow();
    localStorage.setItem('squishSeal', JSON.stringify({ v: v, h: sealOf(v) }));
    localStorage.setItem('squishSealed', '1');
  }
  function checkSeal(){
    try{
      const now = sealedNow();
      let seal = null;
      try{ seal = JSON.parse(localStorage.getItem('squishSeal') || 'null'); }catch(e){}
      const sound = seal && seal.v && typeof seal.v === 'object' && seal.h === sealOf(seal.v);
      if(sound){
        const same = sealedKeys().every(function(k){ return (seal.v[k] || '') === now[k]; });
        if(same) return;
        // changed behind the game's back: put back what it last saved
        sealedKeys().forEach(function(k){
          if(seal.v[k]) localStorage.setItem(k, seal.v[k]); else localStorage.removeItem(k);
        });
        return;
      }
      if(!localStorage.getItem('squishSealed')){
        // a save from before the seal existed: trust it this once and seal it
        writeSeal();
        return;
      }
      // the seal itself was removed or forged, so nothing here can be trusted
      sealedKeys().forEach(function(k){ localStorage.removeItem(k); });
      writeSeal();
    }catch(e){}
  }
  let squad = loadJSON('squishSquad', {});
  let buddyBest = loadJSON('squishBuddyBest', {});
  let badges = loadJSON('squishBadges', {});

  function renderSquad(){
    const grid = document.getElementById('squadGrid');
    grid.innerHTML = '';
    CHARS.forEach(function(c, i){
      const n = squad[i] || 0;
      const pb = buddyBest[i] || 0;
      const twin = TWIN_IDS.indexOf(i) > -1;
      const mateOf = PRIVATE_IDS.indexOf(i) > -1 ? swapPartner(i) : -1;
      const d = document.createElement('div');
      d.className = 'sq' + ((n || pb) ? '' : ' locked');
      d.innerHTML = '<img src="' + c.src + '" alt=""><span>' + c.name + '</span><b>' +
        (pb ? 'best ' + pb
            : n ? n + ' caught'
            : twin ? 'never falls'
            : mateOf >= 0 ? 'only for ' + CHARS[mateOf].name
            : 'not yet') + '</b>';
      grid.appendChild(d);
    });
    const brow = document.getElementById('badgeRow');
    brow.innerHTML = '';
    BADGES.forEach(function(b){
      const got = !!badges[b.id];
      const d = document.createElement('div');
      d.className = 'bdg' + (got ? ' got' : '');
      d.innerHTML = '<span class="ico">' + icon(b.ico) + '</span><span>' + b.t + '<small>' + b.d + '</small></span>';
      brow.appendChild(d);
    });
    const total = CHARS.reduce(function(a, c, i){ return a + (squad[i] || 0); }, 0);
    const found = FALLABLE.filter(function(i){ return squad[i]; }).length;
    document.getElementById('squadTally').textContent =
      found + ' of ' + FALLABLE.length + ' buddies met  \u00B7  ' + total + ' caught in all';
  }
  document.getElementById('squadBtn').addEventListener('click', function(){ sfx.tap(); renderSquad(); show(screenSquad); });
  document.getElementById('squadBackBtn').addEventListener('click', function(){ sfx.tap(); show(screenTitle); });

  /* flash preference (persisted) */
  const flashOpt = document.getElementById('flashOpt');
  let noFlash = false;
  try{ noFlash = localStorage.getItem('squishNoFlash') === '1'; }catch(e){}
  flashOpt.checked = noFlash;
  document.body.classList.toggle('noflash', noFlash);
  flashOpt.addEventListener('change', function(){
    noFlash = this.checked;
    document.body.classList.toggle('noflash', noFlash);
    try{ localStorage.setItem('squishNoFlash', noFlash ? '1' : '0'); }catch(e){}
  });

  // the mute button remembers what you chose last time
  document.getElementById('muteBtn').innerHTML = icon(muted ? 'mute' : 'sound');
  document.getElementById('muteBtn').addEventListener('click', function(){
    muted = !muted;
    try{ localStorage.setItem('squishMuted', muted ? '1' : '0'); }catch(e){}
    this.innerHTML = icon(muted ? 'mute' : 'sound');
    if(muted){ stopMusic(); hushVoice(); } else if(running) startMusic();
    if(!muted) sfx.tap();
  });

  /* ---------------- controls ---------------- */
  /* A mouse steers by hovering: the buddy goes where the cursor is. */
  const DRAG_GAIN = 1.35;
  let dragId = -1, dragX0 = 0, dragPx0 = 0;
  app.addEventListener('pointerdown', function(e){
    if(!running) return;
    if(e.pointerType === 'mouse'){ targetX = e.clientX; return; }
    dragId = e.pointerId; dragX0 = e.clientX; dragPx0 = targetX;
  });
  app.addEventListener('pointermove', function(e){
    if(!running) return;
    if(e.pointerType === 'mouse'){ targetX = e.clientX; return; }
    if(e.pointerId !== dragId) return;
    targetX = dragPx0 + (e.clientX - dragX0) * DRAG_GAIN;
  });
  function endDrag(e){ if(e.pointerId === dragId) dragId = -1; }
  app.addEventListener('pointerup', endDrag);
  app.addEventListener('pointercancel', endDrag);
  /* lower-cased, because e.key is 'A' under caps lock or a held shift and the
     controls used to simply stop working */
  function moveKey(e){
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if(k === 'ArrowLeft' || k === 'a') return -1;
    if(k === 'ArrowRight' || k === 'd') return 1;
    return 0;
  }
  window.addEventListener('keydown', function(e){
    const d = moveKey(e);
    if(d){ keyDir = d; if(running) e.preventDefault(); }
  });
  window.addEventListener('keyup', function(e){
    if(moveKey(e)) keyDir = 0;
  });

  /* ---------------- game ---------------- */
  function begin(){
    show(null);
    stage.innerHTML = '';
    fallers = []; particles = []; blasts = [];
    shots = []; shotT = 0; cloudsPopped = 0;
    perk = perkOf(picked);
    loadVoice(picked);
    const base = DIFFS[diffKey];
    scoreX = easyNow() ? 2 : 1;
    fetchTicket();
    easyDiff = easyNow() ? {
      hearts: base.hearts + EASY.hearts, pace: base.pace * EASY.pace,
      boltAt: base.boltAt + EASY.boltLater, heartPay: base.heartPay, label: base.label
    } : null;
    maxHearts = diff().hearts + (perk.hearts || 0);
    shieldCap = perk.shieldMax || 1;
    shield = perk.shield ? 1 : 0;
    score = 0; hearts = maxHearts; timeLeft = roundLen(); combo = 0; elapsed = 0; spawnT = 0; firstHurtAt = Infinity;
    waveIdx = 0; paused = false; trailT = 0; mercyT = 0; dragId = -1;
    comboT = 0; bestCombo = 0; bossCleared = false; mimicsCaught = 0; purseUses = 0;
    pw.magnet = 0; pw.slow = 0; pw.x2 = 0; pw.blaster = 0;
    runCaught = {}; runMallows = 0; cheekCount = 0; runChest = false;
    let chestWait = 0;
    try{
      const w = localStorage.getItem('squishChestWait');
      // a brand new player waits out the first gap too
      chestWait = w === null ? (UPDATE_LIVE ? CHEST_STEPS[0] : 0) : (parseInt(w, 10) || 0);
    }catch(e){}
    chestSeen = chestWait > 0;
    if(chestWait > 0){ try{ localStorage.setItem('squishChestWait', String(chestWait - 1)); }catch(e){} }
    if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
    app.scrollLeft = 0; app.scrollTop = 0;    // belt and braces where overflow:clip is missing
    blindOn = !!perk.blind; lastBlindX = -999; earT = 0; busBlindT = 0;
    sizeBlind();
    blindEl.classList.toggle('on', blindOn);
    app.classList.toggle('night', !!perk.night);
    comboPill.classList.remove('on');
    comboPill.dataset.m = '';
    comboBarFill.style.transform = 'scaleX(1)';
    clearPowerUps();
    clearWarns();
    trauma = 0; hitStop = 0; leanVel = 0; bobT = 0;
    world.style.transform = '';
    bossState = 'none'; bossT = 0; bossShots = 0; bossHurt = false;
    nextBossAt = isEndless() ? 32 : BOSS_AT;
    if(bossEl){ bossEl.remove(); bossEl = null; }
    resetSky();
    pauseEl.classList.add('hidden');
    stormEl.style.opacity = 0; stormEl.style.visibility = 'hidden'; lastStormOp = '';
    waveEl.classList.remove('go');
    scoreVal.textContent = '0';
    timeVal.textContent = isEndless() ? 0 : roundLen();
    document.querySelector('#timePill .cap').textContent = isEndless() ? 'Survived' : 'Time';
    timePill.classList.remove('low');
    drawHearts();
    hud.classList.remove('hidden');

    playerShadow = document.createElement('div');
    playerShadow.id = 'playerShadow';
    stage.appendChild(playerShadow);

    player = document.createElement('div');
    player.id = 'player';
    player.innerHTML = '<div class="body"><img src="' + CHARS[picked].src + '" alt=""></div>';
    shieldEl = null;
    if(shield) makeShieldRing();
    stage.appendChild(player);

    resize();
    px = targetX = lastPx = W / 2;
    placePlayer();

    let n = 3;
    countdown.classList.remove('hidden');
    countdown.innerHTML = '<b>3</b>';
    sfx.tick();
    const iv = setInterval(function(){
      n--;
      if(n > 0){ countdown.innerHTML = '<b>' + n + '</b>'; sfx.tick(); }
      else if(n === 0){ countdown.innerHTML = '<b>GO!</b>'; sfx.go(); }
      else {
        clearInterval(iv);
        countdown.classList.add('hidden');
        running = true;
        app.classList.add('playing');
        lastT = performance.now();
        startMusic();
        raf = requestAnimationFrame(loop);
      }
    }, 750);
  }

  function setPaused(on){
    if(!player || (!running && !paused)) return;
    if(on && running){
      paused = true; running = false;
      cancelAnimationFrame(raf);
      stopMusic();
      pauseEl.classList.remove('hidden');
      app.classList.remove('playing');
    } else if(!on && paused){
      paused = false; running = true;
      pauseEl.classList.add('hidden');
      startMusic();
      app.classList.add('playing');
      lastT = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }
  pauseBtn.addEventListener('click', function(){ sfx.tap(); setPaused(!paused); });
  document.getElementById('resumeBtn').addEventListener('click', function(){ sfx.tap(); setPaused(false); });
  document.getElementById('quitBtn').addEventListener('click', function(){
    sfx.tap(); paused = false; pauseEl.classList.add('hidden'); running = true; finish();
  });
  window.addEventListener('keydown', function(e){
    if(e.key === 'Escape' || e.key === 'p' || e.key === 'P'){
      if(running || paused){ e.preventDefault(); setPaused(!paused); }
    }
  });
  window.addEventListener('blur', function(){ if(running) setPaused(true); });
  /* blur alone misses a phone being locked or switched away from, which left
     the round ticking down in the background. */
  document.addEventListener('visibilitychange', function(){
    if(document.hidden && running) setPaused(true);
  });

  /* Every hazard on screen is stunned and swept away, and every friend,
     star and bubble still falling is collected where it stands. */
  function firePurse(cx, cy){
    /* The shockwave used to be an element 2.1 screens across, scaled up from
       nothing. On a laptop that is a 6000-pixel square texture, about 170 MB
       of graphics memory, and it stayed there for the rest of the round. It
       is drawn on the effects canvas now, which is drawn every frame anyway. */
    if(!reduceMotion) blasts.push({ x: cx, y: cy, r: Math.max(W, H) * 1.05, age: 0, life: 0.72 });

    let zapped = 0, grabbed = 0, gained = 0;
    const m = multiplier() * (pwActive('x2') ? 2 : 1);

    for(let i = fallers.length - 1; i >= 0; i--){
      const f = fallers[i];
      if(!f || f.dead) continue;
      const fx = f.x, fy = f.y;

      if(f.kind === 'rain' || f.kind === 'bolt' || f.kind === 'mimic' || f.kind === 'bus'){
        zapped++;
        burst(fx, fy, ['#FF8CE6','#FFD9F5','#FFF'], 12);
      } else if(f.kind === 'friend') {
        grabbed++;
        gained += m + (perk.friendBonus || 0);
        if(f.ci >= 0) runCaught[f.ci] = (runCaught[f.ci] || 0) + 1;
        burst(fx, fy, ['#FF4F9A','#2FCBBD','#FFC53C','#FFF'], 10);
      } else if(f.kind === 'star'){
        grabbed++;
        gained += (perk.star || 5) * m;
        burst(fx, fy, ['#FFC53C','#FFE9A8','#FFF'], 12);
      } else {
        continue;   // other bubbles are left alone, go and get them
      }
      f.el.remove();
      fallers.splice(i, 1);
    }

    gained *= dbl();
    score += gained;
    setScore();
    purseUses++;
    floatText('PURSE! +' + gained, W / 2, H * 0.36, 'star');
    if(zapped) floatText(zapped + ' cloud' + (zapped === 1 ? '' : 's') + ' stunned', W / 2, H * 0.46, 'close');
    sfx.purse();
    buzz(HAPTIC.purse);
    shake(0.95); freeze(0.11);
  }

  function makeShieldRing(){
    if(!player) return;
    if(!shieldEl){
      shieldEl = document.createElement('div');
      shieldEl.id = 'shieldRing';
      player.appendChild(shieldEl);
    }
    shieldEl.classList.toggle('two', shield > 1);
  }
  function dropShieldRing(){
    if(!shieldEl) return;
    const se = shieldEl; shieldEl = null;
    se.classList.add('pop');
    setTimeout(function(){ se.remove(); }, 420);
  }

  /* scaleX rather than width: this runs every frame a streak is alive, and a
     width in percent relayouts the pill each time. A transform does not. */
  function drawCombo(){
    const m = multiplier();
    if(m <= 1 || (!running && combo === 0)){ comboPill.classList.remove('on'); return; }
    if(!comboPill.classList.contains('on')){
      comboPill.classList.add('on');
      if(!reduceMotion){ comboPill.classList.remove('pop'); void comboPill.offsetWidth; comboPill.classList.add('pop'); }
    }
    if(comboPill.dataset.m !== String(m)){
      comboPill.dataset.m = String(m);
      comboVal.textContent = 'x' + m;
    }
    const k = Math.max(0, Math.min(1, comboT / comboWindow()));
    comboBarFill.style.transform = 'scaleX(' + k.toFixed(3) + ')';
  }
  function pulseCombo(){
    if(reduceMotion || !comboPill.classList.contains('on')) return;
    comboPill.classList.remove('pop');
    comboPill.classList.remove('beat'); void comboPill.offsetWidth; comboPill.classList.add('beat');
  }
  /* the score is the one number people watch, so it should react */
  function setScore(){
    scoreVal.textContent = score;
    if(reduceMotion) return;
    scoreVal.classList.remove('bump'); void scoreVal.offsetWidth; scoreVal.classList.add('bump');
  }

  /* One chip per power-up, built once and then shown, hidden and counted
     down. The old version reparsed an inline SVG every time a second ticked
     off any active power-up, which is a few hundred SVG parses a round. */
  const pwChips = {};
  function buildPwChips(){
    pwRow.innerHTML = '';
    Object.keys(PW).forEach(function(k){
      const d = document.createElement('div');
      d.className = 'pw';
      d.style.display = 'none';
      d.innerHTML = '<svg viewBox="0 0 100 100">' + PW[k].ico + '</svg><i>0</i>';
      pwRow.appendChild(d);
      pwChips[k] = { el: d, num: d.querySelector('i'), last: -1 };
    });
  }
  function drawPowerUps(){
    Object.keys(PW).forEach(function(k){
      const c = pwChips[k];
      if(!c) return;
      const left = pw[k] > 0 ? Math.ceil(pw[k]) : 0;
      if(left === c.last) return;
      c.last = left;
      c.el.style.display = left ? 'flex' : 'none';
      if(left){
        c.num.textContent = left;
        // the last second warns you it is about to go
        c.el.classList.toggle('ending', left <= 1);
      }
    });
  }
  function clearPowerUps(){
    Object.keys(pwChips).forEach(function(k){
      pwChips[k].el.style.display = 'none';
      pwChips[k].last = -1;
    });
  }

  function drawHearts(){
    heartsEl.innerHTML = '';
    for(let i=0;i<maxHearts;i++){
      const s = document.createElementNS('http://www.w3.org/2000/svg','svg');
      s.setAttribute('viewBox','0 0 24 24');
      s.setAttribute('class','heart' + (i < hearts ? '' : ' gone'));
      s.innerHTML = '<path d="M12 21s-8-5.2-8-10.4A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 3.6C20 15.8 12 21 12 21z" fill="#FF4F9A" stroke="#fff" stroke-width="1.6"/>';
      heartsEl.appendChild(s);
    }
  }

  function placePlayer(){
    const s = playerSize();
    /* She leans into her own movement and floats a little when she is still.
       Both come off one smoothed velocity, so the tilt settles instead of
       snapping back the instant you stop. */
    const tilt = Math.max(-12, Math.min(12, leanVel * 0.025));
    const bob = reduceMotion ? 0 : Math.sin(bobT * 2.3) * 3.2;
    player.style.transform =
      'translate(' + (px - s/2).toFixed(1) + 'px,' + (groundY - s + 12 + bob).toFixed(1) + 'px)' +
      (reduceMotion ? '' : ' rotate(' + tilt.toFixed(2) + 'deg)');
    // the shadow stretches the other way and fades as she floats up
    const lift = 1 - Math.abs(bob) / 9;
    playerShadow.style.transform =
      'translate(' + (px - 44 + tilt * 0.9).toFixed(1) + 'px,' + (groundY + 6).toFixed(1) + 'px)' +
      ' scale(' + (1 + Math.abs(leanVel) * 0.00035).toFixed(3) + ',' + lift.toFixed(3) + ')';
    // the pocket he can hear travels with him. Only repainted once he has
    // actually moved, so standing still costs nothing
    if(blindOn && Math.abs(px - lastBlindX) > 3){
      lastBlindX = px;
      blindX = Math.round(px); blindY = Math.round(groundY - s/2 + 12);
      drawBlind();
    }
  }

  /* Herbie's blindness, lent to whoever the bus landed on. It is the same
     overlay he plays with permanently: dark everywhere except the patch of sky
     around you, which follows you as you move. */
  function busBlind(){
    busBlindT = BUS_BLIND;
    blindOn = true;
    lastBlindX = -999;            // force the pocket onto you right now
    sizeBlind();
    blindEl.classList.add('on');
    if(player) placePlayer();
  }
  function stepBusBlind(dt){
    if(busBlindT <= 0) return;
    busBlindT = Math.max(0, busBlindT - dt);
    if(busBlindT > 0) return;
    // Herbie was blind before the bus ever came; it does not give him his sight
    if(!perk.blind){
      blindOn = false;
      blindEl.classList.remove('on');
    }
    // and now your heart comes back down, straight above you, so it is catchable
    const s = fallerSize();
    spawnAt('pheart', Math.max(s / 2, Math.min(W - s / 2, px)), s);
    floatText('your heart!', px, H * 0.32, 'star');
    sfx.heartBack();
  }

  function sizeBlind(){
    blindRX = Math.round(Math.max(150, W * 0.30));
    blindRY = Math.round(Math.max(290, H * 0.40));
    lastBlindX = -999;      // redrawn at the new size on the next frame
  }

  function spawn(){
    const s = fallerSize();
    const d = ramp();
    const r = Math.random();

    // hazard mix widens as the round goes on
    const starC = 0.07 * (perk.starLuck || 1);
    const boltC = elapsed > Math.max(boltAt(), perk.grace || 0) ? 0.03 + 0.11 * stormRamp() : 0;
    const calm = perk.grace ? Math.max(5, perk.grace) : 5;
    const rainC = (elapsed > calm ? 0.055 + 0.18 * d : 0) * (perk.rain || 1) * (easyDiff ? EASY.rain : 1);

    // power-ups start showing up once the round has warmed up
    // rate stays roughly where it was. The fix for power-ups drowning out
    // perks was making them shorter and specialised, not making them scarce
    const pwC = (elapsed > 9 ? 0.050 : 0) * (perk.pwLuck || 1);

    /* The bus is rare and never piles up: none for the first fifteen seconds
       (or Pineapple's grace, if longer), never two in the sky at once, and
       never while a bus has already put you in the dark. Roughly one a round. */
    const busOut = fallers.some(function(f){ return f.kind === 'bus'; });
    const busC = (elapsed > Math.max(15, perk.grace || 0) && !busOut && busBlindT <= 0) ? 0.032 : 0;

    // ME sneaks in dressed as somebody's friend
    // ME is the only buddy her mimics show up for: for everyone else the
    // feature is switched off entirely
    const mimicC = (perk.mimicAlly && elapsed > 10 && COW_IDS.length)
      ? (0.05 + 0.03 * d) * (perk.mimicRate || 1) : 0;

    // a mallow now and then: the currency, so it never stops falling
    const mallowC = elapsed > 4 ? MALLOW_RATE * (perk.mallowLuck || 1) : 0;
    // and once in a long while, a treasure chest
    const chestC = (!chestSeen && elapsed > CHEST_AFTER) ? CHEST_RATE : 0;

    let kind = 'friend';
    if(r < starC) kind = 'star';
    else if(r < starC + boltC) kind = 'bolt';
    else if(r < starC + boltC + rainC) kind = 'rain';
    else if(r < starC + boltC + rainC + busC) kind = 'bus';
    else if(r < starC + boltC + rainC + busC + pwC) kind = pickPowerUp();
    else if(r < starC + boltC + rainC + busC + pwC + mimicC) kind = 'mimic';
    else if(r < starC + boltC + rainC + busC + pwC + mimicC + mallowC) kind = 'mallow';
    else if(r < starC + boltC + rainC + busC + pwC + mimicC + mallowC + chestC){ kind = 'chest'; chestSeen = true; try{ localStorage.setItem('squishChestWait', String(chestGap())); }catch(e){} }

    if(kind === 'bus'){
      // a bus is a big thing, so it gets a bigger box and is kept off the edges
      const bs = s * 1.55;
      spawnAt('bus', bs/2 + Math.random() * Math.max(1, W - bs), bs);
      sfx.busHonk();
      return;
    }

    const atX = s/2 + Math.random() * Math.max(1, W - s);
    if(kind === 'bolt') telegraphBolt(atX, s); else spawnAt(kind, atX, kind === 'mallow' ? s * 0.78 : s);

    // a lamb never goes anywhere by herself
    if(kind === 'friend' && perk.flock && Math.random() < perk.flock){
      const side = Math.random() < 0.5 ? -1 : 1;
      const bx = Math.max(s/2, Math.min(W - s/2, atX + side * s * (1.15 + Math.random() * 0.55)));
      spawnAt('friend', bx, s);
    }
  }

  /* Lightning is the fastest thing in the game, so it gets a warning: a
     crackle at the top of the sky over where it is about to drop. Half a
     second is enough to step aside if you are looking, not enough to ignore. */
  const BOLT_WARN = 0.32;
  let warns = [];
  /* The old version spun its own requestAnimationFrame per pending bolt, and
     while the game was paused that loop polled a clock that never moved. The
     main loop already ticks; the warnings ride along on it. */
  function telegraphBolt(atX, s){
    const w = document.createElement('div');
    w.className = 'warn';
    w.style.left = atX + 'px';
    w.innerHTML = icon('bolt');
    stage.appendChild(w);
    warns.push({ el: w, t: BOLT_WARN, x: atX, size: s });
  }
  function stepWarns(dt){
    for(let i = warns.length - 1; i >= 0; i--){
      const w = warns[i];
      w.t -= dt;
      if(w.t > 0) continue;
      w.el.remove();
      warns.splice(i, 1);
      if(running) spawnAt('bolt', w.x, w.size);
    }
  }
  function clearWarns(){
    for(let i = 0; i < warns.length; i++) warns[i].el.remove();
    warns = [];
  }

  function isGift(k){ return k === 'pheart' || k === 'pshield' || k === 'magnet' || k === 'slow' || k === 'x2' || k === 'blaster' || k === 'purse'; }

  function pickPowerUp(){
    const pool = ['magnet','slow','x2','pshield','blaster'];
    // the purse is the rare one: one slot against everything else, ME finds more
    // rare, but not so rare you never meet one: roughly one every other round,
    // and one or two a round for ME
    if(Math.random() < 0.12 * (perk.purseLuck || 1)) return 'purse';
    if(hearts < maxHearts){
      pool.push('pheart','pheart');
      if(perk.heartLuck) for(let i = 0; i < Math.round(perk.heartLuck); i++) pool.push('pheart');
    }
    return pool[(Math.random() * pool.length) | 0];
  }

  function spawnAt(kind, atX, s){
    const d = ramp();
    const el = document.createElement('div');
    el.className = 'faller';
    el.style.width = s + 'px';
    el.style.height = s + 'px';

    let ci = -1;
    if(kind === 'mimic'){
      // she copies a random buddy; the sparkles are the tell
      const dis = COW_IDS.length
        ? COW_IDS[(Math.random() * COW_IDS.length) | 0]
        : FALLABLE[(Math.random() * FALLABLE.length) | 0];
      el.classList.add('mimic');
      el.innerHTML = '<div class="art"><img src="' + CHARS[dis].src + '" alt="">' +
        '<span class="spk s1"></span><span class="spk s2"></span><span class="spk s3"></span></div>';
    } else if(kind === 'friend'){
      /* Your other half comes looking for you, and for nobody else. pairOnly
         means the squad stays home entirely: every friend that falls is the
         partner. Hazards, stars and bubbles are untouched by this. */
      const mate = (perk.pairOnly || perk.pairRate) ? swapPartner(picked) : -1;
      ci = (mate >= 0 && (perk.pairOnly || Math.random() < perk.pairRate))
        ? mate
        : FALLABLE[(Math.random() * FALLABLE.length) | 0];
      el.innerHTML = '<div class="art"><img src="' + CHARS[ci].src + '" alt=""></div>';
    } else if(kind === 'chest'){
      el.classList.add('chest');
      el.innerHTML = '<div class="art"><svg viewBox="0 0 100 100" style="width:100%;height:100%;filter:drop-shadow(0 0 12px rgba(255,197,60,.95))">' +
        chestArt() + '</svg></div>';
      sfx.star(atX);
    } else if(kind === 'mallow'){
      el.classList.add('mallow');
      el.innerHTML = '<div class="art"><svg viewBox="0 0 100 100" style="width:100%;height:100%;filter:drop-shadow(0 0 9px rgba(255,158,199,.95))">' +
        (WINTER ? cocoaArt(Math.random() < 0.25) : mallowArt('#fff', TEASING && Math.random() < 0.2)) + '</svg></div>';
    } else if(kind === 'star'){
      el.innerHTML = '<div class="art"><svg viewBox="0 0 100 100" style="width:100%;height:100%;filter:drop-shadow(0 0 10px rgba(255,197,60,.9))">' +
        '<path d="M50 6l12.6 25.6 28.3 4.1-20.5 20 4.9 28.2L50 70.6 24.7 83.9l4.9-28.2-20.5-20 28.3-4.1z" fill="#FFC53C" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
        '<circle cx="40" cy="45" r="4.2" fill="#4B2A55"/><circle cx="60" cy="45" r="4.2" fill="#4B2A55"/>' +
        '<path d="M42 56c3 4 13 4 16 0" stroke="#4B2A55" stroke-width="4" fill="none" stroke-linecap="round"/></svg></div>';
    } else if(isGift(kind)){
      const art =
        kind === 'purse'   ? PURSE_SVG :
        kind === 'pheart'  ? '<path d="M50 84S16 62 16 40a17 17 0 0 1 34-8 17 17 0 0 1 34 8c0 22-34 44-34 44z" fill="#FF4F9A" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>' :
        kind === 'pshield' ? '<path d="M50 14l30 12v24c0 20-13 32-30 38-17-6-30-18-30-38V26z" fill="#78DEFF" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>' :
        PW[kind].ico;
      const glow = kind === 'purse' ? '#FF3FB0' : kind === 'pheart' ? '#FF4F9A' : kind === 'pshield' ? '#78DEFF' : PW[kind].col;
      el.classList.add('gift');
      if(kind === 'purse') el.classList.add('purse');
      el.innerHTML = '<div class="art"><svg viewBox="0 0 100 100" style="width:100%;height:100%;filter:drop-shadow(0 0 11px ' + glow + ')">' +
        '<circle cx="50" cy="50" r="46" fill="rgba(255,255,255,.34)" stroke="#fff" stroke-width="4"/>' + art + '</svg></div>';
    /* The weather sprites are image files that carry their own colours, not inline SVG pointing at gradients defined elsewhere in index.html. */
    } else if(kind === 'bolt'){
      el.classList.add('bolt');
      el.innerHTML = '<div class="art"><img src="assets/weather/bolt.svg" alt=""></div>';
    } else if(kind === 'bus'){
      el.classList.add('bus');
      el.innerHTML = '<div class="art"><img src="assets/weather/' + SPRITE.bus + '.svg" alt=""></div>';
    } else {
      el.innerHTML = '<div class="art"><img src="assets/weather/' + SPRITE.rain + '.svg" alt=""></div>';
    }

    const f = {
      el: el, kind: kind, size: s, ci: ci,
      x: atX,
      y: -s,
      // pixels a second, scaled to the screen height so a drop takes about the
      // same time to reach the ground on a phone as it does on a laptop
      vy: (118 + 252 * d + Math.random() * (40 + 40 * d)) * heightScale()
          * (kind === 'bolt' ? 1.46 * (perk.bolt || 1) : 1)
          * (kind === 'rain' ? (perk.rainFall || 1) : 1)
          // a bus is heavy but dramatic: slow enough that you see it coming
          * (kind === 'bus' ? 0.78 : 1)
          * (isGift(kind) ? 0.72 : 1)
          * (kind === 'mallow' ? 0.82 : 1)
          * (perk.fall || 1),
      sway: (Math.random() * 2 - 1) * (kind === 'bolt' ? 10 : kind === 'bus' ? 8 : kind === 'mimic' ? 34 + 26 * d : 20 + 26 * d),
      webbed: 0,
      veered: 0,
      phase: Math.random() * 6.28,
      near: false,
      dead: false
    };
    stage.appendChild(el);
    fallers.push(f);
    if(kind === 'bolt' && !reduceMotion && !noFlash){
      flashEl.style.opacity = 0.10;
      setTimeout(function(){ flashEl.style.opacity = 0; }, 140);
    }
  }

  /* ---------------- the storm boss ----------------
     rolls in near the end of the round, rains hazards from overhead,
     and pays out if you come through it without losing a heart */
  function bossSize(){ return Math.max(140, Math.min(250, W * 0.27)); }
  function bossTopY(){ return Math.max(78, H * 0.105); }

  function startBoss(){
    bossState = 'enter'; bossT = 0; bossShots = 0; bossHurt = false;
    bossDir = Math.random() < 0.5 ? 1 : -1;
    bossX = bossDir > 0 ? -bossSize() * 0.6 : W + bossSize() * 0.6;
    bossEl = document.createElement('div');
    bossEl.id = 'boss';
    const bs = bossSize();
    bossEl.style.width = bs + 'px';
    bossEl.style.height = (bs * 0.72) + 'px';
    bossEl.innerHTML = '<div class="bossArt"><img src="assets/weather/boss.svg" alt=""></div>';
    stage.appendChild(bossEl);
    waveEl.textContent = 'Big storm incoming!';
    waveEl.classList.remove('go'); void waveEl.offsetWidth; waveEl.classList.add('go');
    sfx.wave(); sfx.bossIn(); buzz(HAPTIC.gift);
  }

  function bossShoot(){
    const s = fallerSize() * 0.95;
    const r = Math.random();
    // mostly rain, a little lightning, and a friend or two so you can still score
    const kind = r < 0.16 ? 'friend' : (r < 0.40 ? 'bolt' : 'rain');
    spawnAt(kind, Math.max(s/2, Math.min(W - s/2, bossX + (Math.random()*2-1) * s)), s);
  }

  function stepBoss(dt){
    if(bossState === 'none' || bossState === 'done'){
      const room = isEndless() || timeLeft > 9;
      if(elapsed >= nextBossAt && room){ startBoss(); }
      return;
    }
    if(bossState === 'done' || !bossEl) return;
    bossT += dt;
    const bs = bossSize();
    const targetY = bossTopY();

    if(bossState === 'enter'){
      bossX += bossDir * 320 * dt;
      const mid = W / 2;
      if((bossDir > 0 && bossX >= mid) || (bossDir < 0 && bossX <= mid)){
        bossX = mid; bossState = 'fight'; bossT = 0;
        bossEl.classList.add('charging');
      }
    } else if(bossState === 'fight'){
      bossX += bossDir * 92 * dt;
      const lo = Math.min(W * 0.5, bs * 0.55), hi = Math.max(W * 0.5, W - bs * 0.55);
      if(bossX > hi){ bossX = hi; bossDir = -1; } else if(bossX < lo){ bossX = lo; bossDir = 1; }
      if(bossT >= 0.55 + bossShots * 0.02 && bossShots < BOSS_SHOTS){
        bossShots++; bossT = 0;
        bossShoot();
      }
      if(bossShots >= BOSS_SHOTS && bossT > 1.5){
        bossState = 'leave';
        bossEl.classList.remove('charging');
        if(!bossHurt){
          bossCleared = true;
          const won = 15 * dbl();
          score += won;
          setScore();
          floatText('storm survived! +' + won, W/2, H*0.34, 'star');
          shake(0.5); freeze(0.10);
          waveEl.textContent = 'Storm survived! +15';
          sfx.star(W / 2); buzz(HAPTIC.bossWin);
        } else {
          waveEl.textContent = 'Storm passed';
          sfx.wave();
        }
        waveEl.classList.remove('go'); void waveEl.offsetWidth; waveEl.classList.add('go');
      }
    } else {
      bossX += bossDir * 300 * dt;
      bossEl.style.opacity = 0;
      if(bossX < -bs || bossX > W + bs){
        bossEl.remove(); bossEl = null; bossState = 'done';
        nextBossAt = elapsed + (isEndless() ? 34 : 1e9);
        return;
      }
    }
    bossEl.style.transform = 'translate(' + (bossX - bs/2) + 'px,' + targetY + 'px)';
  }

  function floatText(text, x, y, cls){
    const d = document.createElement('div');
    d.className = 'float' + (cls ? ' ' + cls : '');
    d.textContent = text;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    stage.appendChild(d);
    setTimeout(function(){ d.remove(); }, 900);
  }

  /* Shake is a decaying "trauma" value squared into an offset each frame,
     rather than one fixed keyframe. A rain cloud gives you a nudge, the purse
     gives you an earthquake, and two hits close together stack instead of
     restarting the same animation. */
  function shake(amount){
    if(reduceMotion) return;
    trauma = Math.min(1, trauma + (amount === undefined ? 0.42 : amount));
  }
  function stepShake(dt){
    if(reduceMotion) return;
    if(trauma <= 0){
      if(shakeX || shakeY || shakeR){ shakeX = shakeY = shakeR = 0; world.style.transform = ''; }
      return;
    }
    trauma = Math.max(0, trauma - dt * 1.7);
    const k = trauma * trauma;
    shakeSeed += dt * 47;
    // three different frequencies so it reads as a jolt, not a wobble
    shakeX = Math.sin(shakeSeed * 1.00) * 17 * k;
    shakeY = Math.sin(shakeSeed * 1.63 + 1.7) * 13 * k;
    shakeR = Math.sin(shakeSeed * 0.81 + 3.1) * 1.15 * k;
    // scaled up a touch so the edges of the world never show through
    world.style.transform =
      'translate(' + shakeX.toFixed(2) + 'px,' + shakeY.toFixed(2) + 'px) ' +
      'rotate(' + shakeR.toFixed(3) + 'deg) scale(' + (1 + 0.022 * k).toFixed(4) + ')';
  }
  /* A few frames where the world almost stops. The single cheapest way to
     make a hit land: your eye reads the pause as weight. */
  function freeze(sec){
    if(reduceMotion) return;
    hitStop = Math.max(hitStop, sec);
  }

  function ripple(x, y, size, color){
    if(reduceMotion) return;
    const d = document.createElement('div');
    d.className = 'ring';
    d.style.left = x + 'px'; d.style.top = y + 'px';
    d.style.width = size + 'px'; d.style.height = size + 'px';
    if(color) d.style.borderColor = color;
    stage.appendChild(d);
    setTimeout(function(){ d.remove(); }, 520);
  }

  /* shape 'spark' draws a four-point twinkle in additive blending instead of
     a confetti chip, which is what a star or a bubble should throw off. */
  function burst(x, y, colors, n, shape){
    // on a phone mid-storm this is the thing that piles up, so it has a ceiling
    if(particles.length > 420) n = Math.max(4, n >> 1);
    for(let i=0;i<n;i++){
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 210;
      particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
        r: 3 + Math.random() * 6,
        life: 0.5 + Math.random() * 0.5, age: 0,
        c: colors[(Math.random() * colors.length) | 0],
        spin: Math.random() * 6,
        shape: shape || 'chip'
      });
    }
    // a couple of bright twinkles on top of any burst, for the sparkle
    if(!reduceMotion && shape !== 'spark'){
      for(let i = 0; i < 3; i++){
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 130;
        particles.push({
          x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
          g: 120, r: 4 + Math.random() * 5,
          life: 0.34 + Math.random() * 0.3, age: 0,
          c: '#FFFFFF', spin: Math.random() * 6, shape: 'spark'
        });
      }
    }
  }

  /* Everything a lost heart does besides the heart itself. A hit costs you
     two thirds of the streak rather than all of it: losing a x4 run to one
     cloud was the moment people put the phone down, but keeping half of it
     made the multiplier too cheap to hold. */
  let firstHurtAt = Infinity;   // when the run first cost a heart, for Untouchable
  function tookHit(){
    if(firstHurtAt === Infinity) firstHurtAt = elapsed;
    combo = Math.floor(combo / 3); comboT = combo > 0 ? comboWindow() : 0; drawCombo();
    mercyT = MERCY;
    player.classList.add('mercy');
    if(perk.rally && hearts > 0){
      pw.x2 = Math.max(pw.x2, perk.rally);
      drawPowerUps();
      floatText('bounce back! x2', px, groundY - playerSize() - 30, 'star');
    }
  }

  function hit(f){
    f.dead = true;
    const cx = f.x, cy = f.y;
    const el = f.el;
    el.style.setProperty('--tf', 'translate(' + (cx - f.size/2) + 'px,' + (cy - f.size/2) + 'px)');
    el.classList.add('pop');
    setTimeout(function(){ el.remove(); }, 340);

    if(f.kind === 'mimic'){
      mimicsCaught++;
      // the disguise drops the moment you grab her
      const img = f.el.querySelector('img');
      if(img) img.src = CHARS[ME_INDEX >= 0 ? ME_INDEX : 0].src;
      f.el.classList.add('caught');
      const spks = f.el.querySelectorAll('.spk');
      for(let i = 0; i < spks.length; i++) spks[i].remove();
      ripple(cx, cy, f.size * 1.5, 'rgba(255,150,235,.95)');
      burst(cx, cy, ['#FF8CE6','#C9A6FF','#9BE8FF','#FFF','#FFE28C'], 26);

      // only the twins see these, and for both of them they are pure upside
      const mpay = (perk.mimicPay || 3) * dbl();
      score += mpay; combo++; comboT = comboWindow();
      floatText((perk.mimicTaunt || 'teehee!') + ' +' + mpay, cx, cy, 'star');
      setScore();
      drawCombo();
      sfx.mischief(cx); speak(cx);
      freeze(0.05);
      buzz(HAPTIC.mimic);
      player.classList.remove('squish'); void player.offsetWidth; player.classList.add('squish');
      return;
    }

    /* A mallow is pocket money, not points: it does not touch the score or
       the streak, it just goes in the jar for the end of the run. */
    if(f.kind === 'chest'){
      runChest = true;
      // each gift caught moves you to the next, longer gap
      if(UPDATE_LIVE){
        try{
          const found = (parseInt(localStorage.getItem('squishChestFound') || '0', 10) || 0) + 1;
          localStorage.setItem('squishChestFound', String(found));
          localStorage.setItem('squishChestWait', String(chestGap()));
        }catch(e){}
      }
      ripple(cx, cy, f.size * 1.8, 'rgba(255,216,77,.95)');
      floatText(CHEST_WORDS.float, cx, cy, 'star');
      burst(cx, cy, ['#FFC53C','#FFD84D','#FF9CC8','#FFF'], 30, 'spark');
      shake(0.2); freeze(0.08);
      sfx.comboUp(4); buzz(HAPTIC.comboUp);
      return;
    }

    if(f.kind === 'mallow'){
      runMallows++;
      ripple(cx, cy, f.size * 1.3, 'rgba(255,201,225,.95)');
      // Hanni's cheek pouches: every third mallow of the run is stuffed in as two
      cheekCount++;
      if(perk.cheeks && cheekCount % perk.cheeks === 0){
        runMallows++;
        floatText('+2 mallows', cx, cy, 'close');
      } else {
        floatText('+1 mallow', cx, cy, 'close');
      }
      burst(cx, cy, ['#FFC9E1','#FF9EC7','#FFF3F8','#FFF'], 16, 'spark');
      sfx.star(cx); buzz(HAPTIC.gift);
      return;
    }

    if(isGift(f.kind)){
      ripple(cx, cy, f.size * 1.4, 'rgba(255,255,255,.95)');
      if(f.kind === 'pheart'){
        hearts = Math.min(maxHearts, hearts + 1);
        drawHearts();
        floatText('+1 heart', cx, cy);
        burst(cx, cy, ['#FF4F9A','#FFB3D4','#FFF'], 22);
      } else if(f.kind === 'purse'){
        firePurse(cx, cy);
      } else if(f.kind === 'pshield'){
        const before = shield;
        shield = Math.min(shieldCap, shield + 1);
        makeShieldRing();
        floatText(shield > 1 ? 'double shield!' : (before ? 'shield full' : 'shield!'), cx, cy, 'close');
        burst(cx, cy, ['#78DEFF','#D6F5FF','#FFF'], 22);
      } else {
        const boost = f.kind === 'magnet'  ? (perk.magnetBoost || 1)
                    : f.kind === 'slow'    ? (perk.slowBoost   || 1)
                    : f.kind === 'blaster' ? (perk.blastBoost  || 1) : 1;
        pw[f.kind] = PW[f.kind].dur * boost;
        floatText(PW[f.kind].t + '!', cx, cy, 'star');
        burst(cx, cy, [PW[f.kind].col,'#FFF'], 22);
      }
      drawPowerUps();
      player.classList.remove('squish'); void player.offsetWidth; player.classList.add('squish');
      sfx.shield(cx); speak(cx); buzz(HAPTIC.gift); freeze(0.05); shake(0.14);
      return;
    }

    if(f.kind === 'bolt' || f.kind === 'rain' || f.kind === 'bus'){
      if(shield > 0){
        shield--;
        if(shield > 0){
          shieldEl.classList.remove('two');
          shieldEl.classList.remove('flash'); void shieldEl.offsetWidth; shieldEl.classList.add('flash');
        } else {
          dropShieldRing();
        }
        combo = 0; comboT = 0; drawCombo();
        floatText(shield > 0 ? 'blocked! (1 left)' : 'blocked!', cx, cy, 'close');
        ripple(cx, cy, f.size * 1.5, 'rgba(120,222,255,.95)');
        burst(cx, cy, ['#78DEFF','#D6F5FF','#FFF'], 20);
        sfx.shield(cx); buzz(HAPTIC.block);
        return;
      }
    }

    if(f.kind === 'bolt' && perk.boltImmune){
      // immunity alone scored nothing, so eating lightning is income for her
      const eaten = (perk.boltPay || 0) * dbl();
      score += eaten;
      if(eaten){ combo++; comboT = comboWindow(); setScore(); drawCombo(); }
      ripple(cx, cy, f.size * 1.6, 'rgba(255,216,77,.95)');
      burst(cx, cy, ['#FFD84D','#FFF3B8','#8CD2FF','#FFF'], 22);
      floatText(eaten ? 'nom! +' + eaten : 'nom!', cx, cy, 'star');
      sfx.shield(cx);
      player.classList.remove('squish'); void player.offsetWidth; player.classList.add('squish');
      return;
    }

    if(f.kind === 'bolt'){
      hearts = Math.max(0, hearts - 1);
      if(bossState === 'fight' || bossState === 'enter') bossHurt = true;
      tookHit();
      drawHearts();
      if(!reduceMotion && !noFlash){ flashEl.classList.remove('zap'); void flashEl.offsetWidth; flashEl.classList.add('zap'); }
      player.classList.remove('ouch'); void player.offsetWidth; player.classList.add('ouch');
      floatText('zap!', cx, cy, 'zap');
      burst(cx, cy, ['#FFD84D','#FFF3B8','#6B7C90','#FFF'], 20);
      shake(0.62); freeze(0.085); buzz(HAPTIC.zap);
      sfx.zap(cx);
      if(hearts === 0) finish();
      return;
    }

    /* Hit by the bus. It does not take a heart: the dark is the cost, because
       everything else keeps falling while you cannot see it. Your streak goes
       the way it would for any hit, and you get the usual moment of grace so
       you are not blinded and then immediately rained on before you can move. */
    if(f.kind === 'bus'){
      if(bossState === 'fight' || bossState === 'enter') bossHurt = true;
      combo = Math.floor(combo / 3); comboT = combo > 0 ? comboWindow() : 0; drawCombo();
      mercyT = MERCY;
      player.classList.add('mercy');
      player.classList.remove('ouch'); void player.offsetWidth; player.classList.add('ouch');
      floatText(WINTER ? 'SLEIGH!' : 'BUS!', cx, cy, 'bad');
      burst(cx, cy, ['#E8423A','#FF8A80','#FFF1D2','#3D3352','#FFF'], 26);
      shake(0.75); freeze(0.11); buzz(HAPTIC.bus);
      sfx.busCrash(cx);
      // Harmony sees in the dark: the crash still costs her the streak, but
      // there is no blindness, and so no heart floating back down after it
      if(perk.busProof) floatText('I can see!', cx, cy - 40, 'star');
      else busBlind();
      return;
    }

    if(f.kind === 'rain'){
      hearts = Math.max(0, hearts - 1);
      if(bossState === 'fight' || bossState === 'enter') bossHurt = true;
      tookHit();
      drawHearts();
      player.classList.remove('ouch'); void player.offsetWidth; player.classList.add('ouch');
      floatText('oops!', cx, cy, 'bad');
      burst(cx, cy, ['#9FB4C6','#7FC7E8','#D9EAF5'], 14);
      shake(0.34); freeze(0.06); buzz(HAPTIC.rain);
      sfx.bad(cx);
      if(hearts === 0) finish();
      return;
    }

    player.classList.remove('squish'); void player.offsetWidth; player.classList.add('squish');

    ripple(cx, cy, f.size * 1.25);

    const wasM = multiplier();
    combo++;
    if(combo > bestCombo) bestCombo = combo;
    comboT = comboWindow();
    const tier = multiplier();
    if(tier > wasM){ sfx.comboUp(tier); buzz(HAPTIC.comboUp); freeze(0.05); }
    const m = tier * (pwActive('x2') ? 2 : 1);

    if(f.kind === 'star'){
      const sv = ((perk.star || 5) * m + centrePay(f) + dashPay()) * dbl();
      score += sv;
      floatText('+' + sv, cx, cy, 'star');
      burst(cx, cy, ['#FFC53C','#FFE9A8','#FFF','#FF4F9A'], 26, 'spark');
      freeze(0.045); shake(0.16);
      sfx.star(cx);
    } else {
      // flat and unmultiplied, so a x4 streak pays 5 rather than 8
      // a friend rescued off the ground out of Cheryl's web is worth extra
      const webSave = (f.webbed && perk.webTime) ? 1 : 0;
      const mateBonus = (perk.pairPay && f.ci === swapPartner(picked)) ? perk.pairPay : 0;
      const fv = (m + (perk.friendBonus || 0) + webSave + mateBonus + centrePay(f) + dashPay()) * dbl();
      score += fv;
      floatText(m > 1 ? '+' + fv + '  x' + m : '+' + fv, cx, cy);
      burst(cx, cy, ['#FF4F9A','#2FCBBD','#FFC53C','#8C6BFF','#FFF'], 16);
      sfx.catch(combo, cx); speak(cx);
      if(f.ci >= 0) runCaught[f.ci] = (runCaught[f.ci] || 0) + 1;
    }
    setScore();
    drawCombo();
    pulseCombo();
  }

  /* Blueberry Cow's bonus for a catch landed in the middle of her rather than on the
     edge of her reach. The catch loop marks the faller with how far off centre
     it was, as a fraction of the reach, just before it calls hit(). */
  function dashPay(){
    if(!dashing()) return 0;
    burst(px, groundY - playerSize() * 0.6, ['#FF4F9A','#FFC53C','#93E4AC','#78DEFF','#8C6BFF'], 10, 'spark');
    return perk.dashPay;
  }
  function centrePay(f){
    if(!perk.centre || !(f.off < 0.32)) return 0;
    floatText('perfect!', f.x, f.y - 46, 'close');
    burst(f.x, f.y, ['#2F7BEA','#7FD8F0','#FFD84D','#FFF'], 12, 'spark');
    return perk.centre;
  }

  /* ---------------- blaster ---------------- */
  /* A power-up bubble turns your buddy into a popper for five seconds. */

  function fireShot(){
    if(!player) return;
    const ps = playerSize();
    shots.push({
      x: px,
      y: groundY - ps + 8,
      r: Math.max(12, ps * 0.19),
      age: 0
    });
    if(!reduceMotion){
      for(let i = 0; i < 4; i++){
        particles.push({
          x: px + (Math.random() * 2 - 1) * 7,
          y: groundY - ps + 12,
          vx: (Math.random() * 2 - 1) * 60,
          vy: -30 - Math.random() * 70,
          g: 260, a: 0.8,
          r: 2 + Math.random() * 3,
          life: 0.24, age: 0,
          c: i % 2 ? '#FFFFFF' : '#FF4FC3',
          spin: Math.random() * 6
        });
      }
    }
    sfx.blast(px);
  }

  function popCloud(f, idx){
    f.dead = true;
    const cx = f.x, cy = f.y;
    const pay = (POP_PAY[f.kind] || 2) * dbl();
    // flat pay, like a friend: a bubble should not compound with x2 and the
    // streak, or one lucky blaster during a x4 run would outscore the round
    score += pay;
    cloudsPopped++;
    combo++;
    if(combo > bestCombo) bestCombo = combo;
    comboT = comboWindow();
    setScore();
    drawCombo();
    f.el.remove();
    fallers.splice(idx, 1);
    ripple(cx, cy, f.size * 1.35, 'rgba(255,182,232,.95)');
    burst(cx, cy, f.kind === 'bolt'
      ? ['#FFD84D','#FFB6E8','#FF4FC3','#FFF']
      : ['#9FB4C6','#FFB6E8','#FF4FC3','#FFF'], 18);
    floatText('pop! +' + pay, cx, cy, 'star');
    shake(0.13);
    sfx.popCloud(cx);
    buzz(HAPTIC.pop);
  }

  function stepShots(dt){
    if(pwActive('blaster')){
      shotT -= dt;
      if(shotT <= 0){ fireShot(); shotT = SHOT_GAP; }
    } else {
      shotT = 0;
    }

    for(let i = shots.length - 1; i >= 0; i--){
      const b = shots[i];
      b.age += dt;
      b.y -= SHOT_SPEED * dt;
      if(b.y < -40){ shots.splice(i, 1); continue; }

      let used = false;

      for(let j = fallers.length - 1; j >= 0; j--){
        const f = fallers[j];
        if(!f || f.dead) continue;
        if(f.kind !== 'rain' && f.kind !== 'bolt') continue;
        const wob = Math.sin(elapsed * 1.7 + f.phase) * f.sway;
        const dx = (f.x + wob) - b.x, dy = f.y - b.y;
        const rr = f.size * 0.42 + b.r;
        if(dx * dx + dy * dy < rr * rr){
          popCloud(f, j);
          used = true;
          break;
        }
      }
      if(used){ shots.splice(i, 1); continue; }

      // the boss, as an ellipse in page pixels
      if(bossEl && (bossState === 'enter' || bossState === 'fight')){
        const bs = bossSize();
        const ex = (b.x - bossX) / (bs * 0.46);
        const ey = (b.y - (bossTopY() + bs * 0.38)) / (bs * 0.26);
        if(ex * ex + ey * ey < 1){
          score += dbl();
          setScore();
          burst(b.x, b.y, ['#FFB6E8','#FF4FC3','#FFF'], 9);
          bossEl.classList.remove('hurt'); void bossEl.offsetWidth; bossEl.classList.add('hurt');
          sfx.bossPing(b.x);
          shots.splice(i, 1);
          continue;
        }
      }
    }
  }

  /* Drawn on the effects canvas, which sits above the fallers, so a bubble reads as passing in front of a cloud right up to the moment it bursts. */
  let shotSprite = null, shotSpriteR = 0, shotSpriteCx = 0, shotSpriteCy = 0;
  let shotSpriteW = 0, shotSpriteH = 0;
  function buildShotSprite(r){
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const tail = r * 4.2;
    const w = r * 2.8, h = r * 1.4 + tail;
    const cx = w / 2, cy = r * 1.4;
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
    const g2 = c.getContext('2d');
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);

    const tg = g2.createLinearGradient(cx, cy, cx, cy + tail);
    tg.addColorStop(0, 'rgba(255,143,214,.45)');
    tg.addColorStop(1, 'rgba(255,143,214,0)');
    g2.fillStyle = tg;
    g2.beginPath();
    g2.moveTo(cx - r * 0.52, cy);
    g2.lineTo(cx + r * 0.52, cy);
    g2.lineTo(cx, cy + tail);
    g2.closePath();
    g2.fill();

    const rg = g2.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.08, cx, cy, r);
    rg.addColorStop(0, 'rgba(255,255,255,.98)');
    rg.addColorStop(0.55, 'rgba(255,182,232,.84)');
    rg.addColorStop(1, 'rgba(255,79,195,.40)');
    g2.fillStyle = rg;
    g2.beginPath(); g2.arc(cx, cy, r, 0, 6.2832); g2.fill();
    g2.lineWidth = 2.4; g2.strokeStyle = 'rgba(255,255,255,.95)'; g2.stroke();
    g2.beginPath(); g2.arc(cx - r * 0.34, cy - r * 0.38, r * 0.25, 0, 6.2832);
    g2.fillStyle = 'rgba(255,255,255,.95)'; g2.fill();

    shotSprite = c; shotSpriteR = r; shotSpriteCx = cx; shotSpriteCy = cy;
    shotSpriteW = w; shotSpriteH = h;
  }
  function drawShots(){
    if(!shots.length) return;
    const base = shots[0].r;
    if(!shotSprite || Math.abs(base - shotSpriteR) > 0.5) buildShotSprite(base);
    for(let i = 0; i < shots.length; i++){
      const b = shots[i];
      // the pulse is a scale on the stamp rather than a redraw
      const k = (b.r / shotSpriteR) * (1 + Math.sin(b.age * 24) * 0.08);
      const w = shotSpriteW * k, h = shotSpriteH * k;
      ctx.drawImage(shotSprite, b.x - shotSpriteCx * k, b.y - shotSpriteCy * k, w, h);
    }
  }

  function loop(now){
    if(!running) return;
    let dt = (now - lastT) / 1000;
    lastT = now;
    /* clamped at a 30fps step. Anything longer is a stall (a tab coming back,
       a garbage collection) and letting it through would teleport everything
       falling straight through the buddy. */
    if(dt > 0.0334) dt = 0.0334;
    // shake and the hit-stop timer run on real time, not on game time
    const realDt = dt;
    if(hitStop > 0){
      hitStop = Math.max(0, hitStop - realDt);
      dt *= 0.14;
    }
    elapsed += dt;

    // timer: counts down in a round, counts up in endless
    if(isEndless()){
      const cur = Math.floor(elapsed);
      if(cur !== Math.floor(elapsed - dt)) timeVal.textContent = cur;
    } else {
      const prev = Math.ceil(timeLeft);
      timeLeft -= dt;
      const cur = Math.max(0, Math.ceil(timeLeft));
      if(cur !== prev){
        timeVal.textContent = cur;
        if(cur <= 10){ timePill.classList.add('low'); if(cur > 0) (cur <= 3 ? sfx.tickHot() : sfx.tick()); }
      }
      if(timeLeft <= 0){ finish(); return; }
    }

    // player
    const spd = perk.speed || 1;
    const snap = perk.snap || 1;
    if(keyDir) targetX += keyDir * 620 * spd * dt;
    targetX = Math.max(40, Math.min(W - 40, targetX));
    /* snap is the one that you actually feel with a finger or a mouse: it is how tightly the buddy tracks where you are pointing. */
    const prevPx = px;
    px += (targetX - px) * (1 - Math.exp(-13 * snap * realDt));
    // a smoothed velocity drives the lean, so the tilt settles rather than snaps
    const instVel = (px - prevPx) / Math.max(realDt, 0.001);
    leanVel += (instVel - leanVel) * Math.min(1, realDt * 11);
    bobT += realDt;
    placePlayer();
    stepShake(realDt);
    stepWarns(dt);
    stepBusBlind(dt);

    /* Motion trail. The plain white one is decoration and goes with Reduce
       Motion. Mooni's rainbow is not: it is how you can tell her dash is on,
       so it stays, just shorter. */
    if(!reduceMotion || perk.trail){
      const vel = Math.abs(px - lastPx) / Math.max(dt, 0.001);
      trailT -= dt;
      if(perk.trail){
        /* Mooni's rainbow blur: a column of six colour bands left behind her
           every few milliseconds, so at speed they run together into a
           rainbow streak. Brighter while she is dashing, which is exactly
           when her catches pay extra, so the colour tells you it is on. */
        if(vel > 130){
          const ps = playerSize();
          const top = groundY - ps * 0.86;
          const band = ps * 0.72 / RAINBOW.length;
          const a = dashing() ? 0.78 : 0.48;
          /* Fill in the whole stretch she covered this frame, not just the
             spot she left, or at full speed the trail breaks up into
             separate stripes. Capped so a slow frame cannot flood it. */
          const dist = px - lastPx;
          const steps = Math.min(8, Math.max(1, Math.ceil(Math.abs(dist) / (band * 1.4))));
          // laid down from her back edge, so the streak trails her instead of
          // being painted over her (the effects canvas sits above the buddies)
          const back = -Math.sign(dist) * ps * 0.34;
          for(let j = 0; j < steps; j++){
            const x = lastPx + dist * (j / steps) + back;
            for(let k = 0; k < RAINBOW.length; k++){
              particles.push({
                x: x, y: top + band * (k + 0.5),
                vx: 0, vy: 0, g: 0, a: a,
                r: band * 0.8, life: reduceMotion ? 0.22 : 0.4, age: 0,
                c: RAINBOW[k], spin: 0, shape: 'blob'
              });
            }
          }
        }
      } else if(vel > 340 && trailT <= 0){
        trailT = 0.035;
        particles.push({
          x: lastPx, y: groundY - playerSize()/2 + 12,
          vx: 0, vy: 0, g: 0, a: 0.34,
          r: playerSize() * 0.19, life: 0.3, age: 0,
          c: '#FFFFFF', spin: 0
        });
      }
    }
    lastPx = px;

    // spawn
    // combo decays if you stop catching
    if(combo > 0){
      comboT -= dt;
      if(comboT <= 0){ combo = 0; comboT = 0; }
      drawCombo();
    }

    if(earT > 0) earT = Math.max(0, earT - dt);
    if(mercyT > 0){
      mercyT = Math.max(0, mercyT - dt);
      if(mercyT === 0) player.classList.remove('mercy');
    }

    // power-up timers
    let pwChanged = false;
    for(const k in pw){
      if(pw[k] > 0){
        const was = Math.ceil(pw[k]);
        pw[k] = Math.max(0, pw[k] - dt);
        if(Math.ceil(pw[k]) !== was) pwChanged = true;
      }
    }
    if(pwChanged) drawPowerUps();

    // sky drifts toward night (repainted a few times a second, not every frame)
    skyT -= dt;
    if(skyT <= 0){
      skyT = 0.4;   // a full-screen gradient repaint; twice a second is plenty
      let t;
      if(perk.night){
        t = 1;                                   // Devin's half of the plush: night, all round
      } else if(isEndless()){
        const cyc = (elapsed / 78) % 2;          // a full day/night cycle every 156s
        t = cyc > 1 ? 2 - cyc : cyc;
      } else {
        t = Math.min(1, elapsed / roundLen());
      }
      paintSky(t);
    }

    // the boss owns the sky while it is up
    stepBoss(dt);

    // storm darkens + wave call-outs
    const sr = stormRamp();
    const so = (sr * 0.30).toFixed(3);
    if(so !== lastStormOp){ lastStormOp = so; stormEl.style.opacity = so; stormEl.style.visibility = +so > 0 ? 'visible' : 'hidden'; }
    if(waveIdx < WAVES.length && elapsed >= WAVES[waveIdx].at){
      waveEl.textContent = WAVES[waveIdx].text;
      waveEl.classList.remove('go'); void waveEl.offsetWidth; waveEl.classList.add('go');
      sfx.wave();
      waveIdx++;
    }

    // spawn: the gap tightens steadily
    spawnT -= dt;
    if(spawnT <= 0){
      spawn();
      const d = ramp();
      const busy = (bossState === 'enter' || bossState === 'fight') ? 2.1 : 1;
      spawnT = (1.00 - 0.605 * Math.pow(d, 0.85)) * (0.86 + Math.random() * 0.28) * busy;
    }

    // fallers
    const ps = playerSize();
    const pcx = px, pcy = groundY - ps/2 + 12;
    for(let i = fallers.length - 1; i >= 0; i--){
      const f = fallers[i];
      if(!f){ continue; }
      if(f.dead){ fallers.splice(i,1); continue; }
      if(!f.webbed) f.y += f.vy * dt * (pwActive('slow') ? (perk.slowDeep || 0.64) : 1);
      const wob = Math.sin(elapsed * 1.7 + f.phase) * f.sway;
      const dx = f.x + wob - f.size/2;
      f.el.style.transform = 'translate(' + dx + 'px,' + (f.y - f.size/2) + 'px)';

      // magnet power-up sweeps everything friendly toward you; Jelly Pull is the gentler perk
      const wantPull = (f.kind === 'friend' || f.kind === 'star' || f.kind === 'mallow');
      if(wantPull && pwActive('magnet')){
        const gap = pcx - f.x;
        const strength = 250 * (perk.magnetBoost ? 1.35 : 1);
        f.x += Math.sign(gap) * Math.min(Math.abs(gap), strength * dt);
      } else if(perk.veer && f.kind === 'rain' && f.y > pcy - H * 0.22 && (f.veered || earT <= 0)){
        // He only picks a cloud up once it is nearly on him, he only nudges it gently, and his ears need a rest afterwards
        const gap = (f.x + wob) - pcx;
        const ax = Math.abs(gap);
        if(ax > ps * 0.30 && ax < ps * 1.40){
          if(!f.veered){ f.veered = 1; earT = EAR_REST; sfx.whoosh(f.x); }
          f.x += Math.sign(gap) * 120 * dt;
        }
      } else if(perk.pull && f.kind === 'friend'){
        const gap = pcx - f.x;
        if(Math.abs(gap) < ps * 2.4 && f.y > pcy - H * 0.42){
          f.x += Math.sign(gap) * Math.min(Math.abs(gap), 190 * dt);
        }
      }

      const ddx = (f.x + wob) - pcx;
      const ddy = f.y - pcy;
      const rr = (f.size + ps) * (f.kind === 'bus' ? 0.34 : 0.40) * (perk.reach || 1) * touchReach();

      // near miss on a hazard: skill reward for cutting it fine
      if(!f.near && (f.kind === 'rain' || f.kind === 'bolt' || f.kind === 'bus')){
        const nr = rr * 1.6;
        if(ddx*ddx + ddy*ddy < nr*nr && ddx*ddx + ddy*ddy >= rr*rr && f.y > pcy - ps){
          f.near = true;
          const nb = (perk.nearBonus || 1) * dbl();
          score += nb;
          setScore();
          floatText('close! +' + nb, f.x + wob, f.y, 'close');
          sfx.whoosh(f.x + wob);
        }
      }

      if(ddx*ddx + ddy*ddy < rr*rr){
        // just been hit: clouds pass through for a moment so two in a row
        // cannot take two hearts before there is any chance to move
        if(mercyT > 0 && (f.kind === 'rain' || f.kind === 'bolt' || f.kind === 'bus') && !(f.kind === 'bolt' && perk.boltImmune)) continue;
        // Mooni rushes straight through rain while she is dashing
        if(f.kind === 'rain' && perk.dashDodge && dashing()){
          if(!f.dodged){ f.dodged = 1; floatText('whoosh!', f.x + wob, f.y, 'close'); sfx.whoosh(f.x + wob); }
          continue;
        }
        f.off = Math.abs(ddx) / rr;
        f.x = f.x + wob;
        hit(f);
        const j = fallers.indexOf(f);
        if(j > -1) fallers.splice(j,1);
        if(!running) return;
        continue;
      }
      // Sticky Web: a friend that reaches the ground waits in a web for a moment
      if(perk.webTime && f.kind === 'friend' && !f.webbed && f.y > groundY - f.size * 0.1){
        f.webbed = perk.webTime;
        f.vy = 0; f.sway = 0;
        f.y = groundY - f.size * 0.28;
        f.el.classList.add('webbed');
      }
      if(f.webbed){
        f.webbed -= dt;
        if(f.webbed <= 0){
          f.el.remove();
          fallers.splice(i, 1);
          continue;
        }
      }

      if(!f.webbed && f.y - f.size/2 > H + 20){
        // a friend slipping past no longer breaks the streak, because with several
        // falling at once that made the multiplier unreachable. The streak now
        // lives on the catch timer and breaks only when you take damage.
        if(f.kind === 'chest' && f.y < H + f.size * 2){
          floatText(CHEST_WORDS.away, f.x, groundY - f.size, 'bad');
          sfx.bad(f.x);
        }
        if(f.kind === 'friend'){
          // a quiet note so a drop you did not see still registers as a loss
          if(f.y < H + f.size * 2) sfx.miss(f.x + wob);
          if(combo > 0) comboT = Math.min(comboT, 1.6);
        }
        f.el.remove();
        fallers.splice(i,1);
      }
    }

    stepShots(dt);
    stepParticles(dt);
    drawShots();
    raf = requestAnimationFrame(loop);
  }

  function stepParticles(dt){
    ctx.clearRect(0,0,W,H);
    if(perk.shadows && running) drawShadows();
    if(blasts.length) drawBlasts(dt);
    // air drag, so a burst flares out and settles instead of flying flat away
    const drag = Math.pow(0.12, dt);
    let sparks = 0;
    for(let i = particles.length - 1; i >= 0; i--){
      const p = particles[i];
      p.age += dt;
      if(p.age >= p.life){ particles.splice(i,1); continue; }
      p.vy += (p.g === undefined ? 900 : p.g) * dt;
      if(p.shape !== 'confetti'){ p.vx *= drag; p.vy *= (0.5 + drag * 0.5); }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = Math.max(0, 1 - p.age / p.life);
      ctx.save();
      ctx.globalAlpha = k * (p.a === undefined ? 1 : p.a);
      ctx.translate(p.x, p.y);
      if(p.shape === 'blob'){
        // a soft stretched dot that shrinks as it fades: the rainbow trail
        const r = p.r * (0.55 + 0.45 * k);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.7, r, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if(p.shape === 'spark'){
        // additive, so overlapping twinkles bloom rather than muddy
        ctx.globalCompositeOperation = 'lighter';
        ctx.rotate(p.spin + p.age * 3.4);
        const r = p.r * (0.35 + k * 0.95);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.moveTo(0, -r * 2.1);
        ctx.quadraticCurveTo(r * 0.24, -r * 0.24, r * 2.1, 0);
        ctx.quadraticCurveTo(r * 0.24, r * 0.24, 0, r * 2.1);
        ctx.quadraticCurveTo(-r * 0.24, r * 0.24, -r * 2.1, 0);
        ctx.quadraticCurveTo(-r * 0.24, -r * 0.24, 0, -r * 2.1);
        ctx.fill();
        sparks++;
      } else {
        ctx.rotate(p.spin + p.age * 7);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        // chips flatten as they tumble, which reads as paper rather than pills
        const sq = 0.35 + 0.65 * Math.abs(Math.cos(p.spin + p.age * 9));
        ctx.roundRect(-p.r, -p.r * 0.7 * sq, p.r * 2, p.r * 1.4 * sq, p.r * 0.45 * sq);
        ctx.fill();
      }
      ctx.restore();
    }
    if(sparks) ctx.globalCompositeOperation = 'source-over';
  }

  /* the purse's shockwave: a ring that races out past the edges of the
     screen and fades, eased like the CSS animation it replaced */
  function drawBlasts(dt){
    for(let i = blasts.length - 1; i >= 0; i--){
      const b = blasts[i];
      b.age += dt;
      const t = b.age / b.life;
      if(t >= 1){ blasts.splice(i, 1); continue; }
      const e = 1 - Math.pow(1 - t, 3);
      const r = b.r * (0.04 + 0.96 * e);
      const a = 1 - e;
      ctx.save();
      ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.globalAlpha = a * 0.35; ctx.strokeStyle = '#FF3FB0'; ctx.lineWidth = 34; ctx.stroke();
      ctx.globalAlpha = a * 0.55; ctx.strokeStyle = '#FFB4F0'; ctx.lineWidth = 20; ctx.stroke();
      ctx.globalAlpha = a * 0.95; ctx.strokeStyle = '#FF8CE6'; ctx.lineWidth = 10; ctx.stroke();
      ctx.restore();
    }
  }

  /* Harmony's owl eyes: a shadow on the ground under every hazard, faint
     while it is high up and darker and tighter as it comes down, so the
     landing spot is readable long before the cloud is. */
  function drawShadows(){
    for(let i = 0; i < fallers.length; i++){
      const f = fallers[i];
      if(f.kind !== 'rain' && f.kind !== 'bolt' && f.kind !== 'bus') continue;
      if(f.y > groundY) continue;
      const k = Math.max(0, Math.min(1, f.y / groundY));
      const rx = f.size * (0.62 - 0.22 * k);
      ctx.save();
      ctx.globalAlpha = 0.10 + 0.42 * k * k;
      ctx.fillStyle = f.kind === 'bolt' ? '#5A4A00' : f.kind === 'bus' ? '#5A1410' : '#1F2A3A';
      ctx.beginPath();
      ctx.ellipse(f.x, groundY - 4, rx, rx * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function confetti(){
    const colors = ['#FF4F9A','#2FCBBD','#FFC53C','#8C6BFF','#93E4AC','#FFF'];
    for(let i=0;i<160;i++){
      particles.push({
        x: Math.random() * W, y: -20 - Math.random() * H * 0.5,
        vx: (Math.random()*2-1) * 90, vy: 60 + Math.random() * 160,
        r: 4 + Math.random() * 6, life: 2.4 + Math.random() * 1.6, age: 0,
        c: colors[(Math.random()*colors.length)|0], spin: Math.random()*6,
        shape: 'confetti'
      });
    }
    let t = performance.now();
    (function anim(now){
      const dt = Math.min(0.05, (now - t)/1000); t = now;
      // undo gravity spike for confetti fall
      for(const p of particles) p.vy -= 700 * dt;
      stepParticles(dt);
      if(particles.length) requestAnimationFrame(anim);
    })(t);
  }

  function finish(){
    running = false;
    stopMusic();
    app.classList.remove('playing');
    cancelAnimationFrame(raf);
    fallers.forEach(function(f){ f.el.remove(); });
    fallers = [];
    shots = []; shotT = 0;
    if(bossEl){ bossEl.remove(); bossEl = null; }
    bossState = 'none';
    blindOn = false;
    busBlindT = 0;
    blindEl.classList.remove('on');
    app.classList.remove('night');
    resetSky();
    hud.classList.add('hidden');
    comboPill.classList.remove('on');
    clearPowerUps();
    clearWarns();
    pw.magnet = 0; pw.slow = 0; pw.x2 = 0; pw.blaster = 0;
    paused = false;
    pauseEl.classList.add('hidden');
    trauma = 0; hitStop = 0;
    world.style.transform = '';
    if(hearts === 0) buzz(HAPTIC.gameOver);
    stormEl.style.opacity = 0; stormEl.style.visibility = 'hidden'; lastStormOp = '';
    waveEl.classList.remove('go');
    if(player) player.remove();
    if(playerShadow) playerShadow.remove();

    // ---- payday: what you kept, and how little you started with ----
    const fullRound = !isEndless() && timeLeft <= 0.05;   // clock ran out, not quit
    const base = score;
    const endX = dbl();     // decided once, before the bonuses move the score
    // only pay for hearts you carried to the end of a real round, otherwise
    // quitting on turn one would be the best-paying move in the game
    const heartPay = (diff().heartPay || 12) * endX;
    const heartBonus = fullRound ? hearts * heartPay : 0;
    // hoarding shields is Mel's whole identity, so it should pay
    const shieldBonus = (fullRound && perk.shieldMax > 1) ? shield * 12 * endX : 0;
    // fewer starting hearts means a braver run, so it pays more
    // base this on the difficulty's heart count, not maxHearts: otherwise a perk
    // that grants an extra heart silently zeroes out its owner's bonus
    const braveRate = Math.max(0, (4 - diff().hearts) * 0.18);
    const braveBonus = Math.round(base * braveRate);
    score = base + heartBonus + shieldBonus + braveBonus;

    const tally = document.getElementById('tally');
    tally.innerHTML = '';
    function tallyRow(label, sub, val, cls){
      const li = document.createElement('li');
      li.className = cls || '';
      li.innerHTML = '<span>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</span><b>' + val + '</b>';
      tally.appendChild(li);
    }
    const caughtSub = [];
    if(purseUses) caughtSub.push(purseUses + ' purse' + (purseUses === 1 ? '' : 's') + ' popped');
    if(cloudsPopped) caughtSub.push(cloudsPopped + ' cloud' + (cloudsPopped === 1 ? '' : 's') + ' blasted');
    tallyRow('Caught', caughtSub.join(', ') + (scoreX > 1 ? ' (double points to ' + DOUBLE_CAP + ')' : ''), base);
    if(heartBonus) tallyRow('Hearts saved', hearts + ' left at ' + heartPay + ' each', '+' + heartBonus, 'bonus');
    if(shieldBonus) tallyRow('Shields kept', shield + ' unspent at ' + 12 * endX + ' each', '+' + shieldBonus, 'bonus');
    if(braveBonus) tallyRow('Brave start', 'on ' + diff().label + ', +' + Math.round(braveRate * 100) + '%', '+' + braveBonus, 'bonus');

    // fold this run into the squad book
    for(const k in runCaught) squad[k] = (squad[k] || 0) + runCaught[k];
    saveJSON('squishSquad', squad);

    // and remember your best with the buddy you just used
    if(score > (buddyBest[picked] || 0)){
      buddyBest[picked] = score;
      saveJSON('squishBuddyBest', buddyBest);
    }

    // badges
    const earned = [];
    const hard = diffKey !== 'chill';                       // Chill no longer counts for the tough ones
    function award(id){ if(!badges[id]){ badges[id] = 1; earned.push(id); } }
    if(hard && firstHurtAt >= 60 && elapsed >= 60 && score > 0) award('flawless2');
    if(bestCombo >= 20) award('streak20');
    if(bossCleared && hard) award('storm2');
    if(score >= 100) award('score100');
    if(FALLABLE.every(function(i){ return squad[i]; })) award('allsquad');
    if(isEndless() && elapsed >= 150) award('endless150');
    if(mimicsCaught >= 8) award('mimic8');
    if(cloudsPopped >= 14) award('popper14');
    if(CHARS[picked].name === 'Devin' && score > 0) award('foundtwin');
    if(diffKey === 'storm' && score >= 60) award('tempest');
    if(earned.length) saveJSON('squishBadges', badges);

    // mallows: only the ones you caught
    const gotMallows = runMallows;
    if(gotMallows){
      mallows += gotMallows;
      saveJSON('squishMallows', mallows);
      const why = [gotMallows + ' caught'];
      // the cheapest buddy you are allowed to buy, so the jar always points somewhere
      const next = TILE_ORDER.filter(function(i){ return !isUnlocked(i) && tierOpen(TIER_OF[i]); })
        .sort(function(a, b){ return priceOf(a) - priceOf(b); })[0];
      if(next !== undefined){
        why.push(mallows >= priceOf(next)
          ? 'enough to unlock ' + CHARS[next].name + '!'
          : (priceOf(next) - mallows) + ' more for ' + CHARS[next].name);
      }
      tallyRow('Mallows', why.join(' \u00B7 '), '+' + gotMallows + ' ' + mallowIcon(), 'mallow');
    }
    // a treasure chest caught this run: a buddy from the tiers you can buy from
    let chestPrize = null;
    if(runChest){
      const pool = TILE_ORDER.concat(LIVE_EVENT_IDS).filter(function(i){ return !isUnlocked(i) && canBuy(i); });
      if(pool.length){
        const won = pool[(Math.random() * pool.length) | 0];
        unlocked[won] = 1;
        saveJSON('squishUnlocked', unlocked);
        buildPicker();
        chestPrize = { ci: won };
        tallyRow(CHEST_WORDS.tally, 'opened it: ' + CHARS[won].name + ' is yours!', '<svg class="ico-svg" viewBox="10 16 80 74">' + chestArt() + '</svg>', 'chest');
      } else {
        mallows += CHEST_MALLOWS;
        saveJSON('squishMallows', mallows);
        chestPrize = { mallows: CHEST_MALLOWS };
        tallyRow(CHEST_WORDS.tally, 'full of mallows', '+' + CHEST_MALLOWS + ' ' + mallowIcon(), 'chest');
      }
    }
    const lucky = luckyAfterGame();
    if(lucky){
      mallows += lucky;
      saveJSON('squishMallows', mallows);
      tallyRow('Lucky chest', 'for playing ' + LUCKY_EVERY + ' games or so', '+' + lucky + ' ' + mallowIcon(), 'chest');
    }
    renderWallets();

    // leaderboard
    let rank = -1;
    if(score > 0){
      rank = saveRun({
        score: score, ci: picked, mode: mode, diff: diffKey,
        date: new Date().toLocaleDateString(undefined, { month:'short', day:'numeric' })
      });
    }

    let best = 0;
    try{ best = parseInt(localStorage.getItem('squishBest') || '0', 10) || 0; }catch(e){}
    const isBest = score > best;
    if(isBest){ try{ localStorage.setItem('squishBest', String(score)); }catch(e){} best = score; }

    const goal = isEndless() ? [14, 34, 60] : [12, 30, 52];
    const tier = score >= goal[2] ? 3 : score >= goal[1] ? 2 : score >= goal[0] ? 1 : 0;
    const titles = ['Nice try, squishy!', 'Good catching!', 'Super squisher!', 'Squish Squad champion!'];
    const eyebrows = ['Round over', 'Round over', 'Wow', 'Legendary'];

    document.getElementById('overBuddy').src = CHARS[picked].src;
    document.getElementById('overTitle').textContent = titles[tier];
    document.getElementById('overEyebrow').textContent = hearts === 0 ? 'Out of hearts!'
      : isEndless() ? 'Lasted ' + Math.floor(elapsed) + 's' : eyebrows[tier];
    document.getElementById('finalScore').textContent = score;

    let line;
    if(earned.length){
      const b = BADGES.filter(function(x){ return x.id === earned[0]; })[0];
      line = 'New badge: ' + b.t + (earned.length > 1 ? ' +' + (earned.length - 1) + ' more' : '');
    } else if(isBest && score > 0){
      line = 'New best score!';
    } else if(rank === 0){
      line = 'Top run!';
    } else if(rank > 0){
      line = 'Points  \u2022  #' + (rank + 1) + ' of your best 5';
    } else {
      line = 'Points  \u2022  Best: ' + best;
    }
    document.getElementById('bestLine').textContent = line;
    const hint = document.getElementById('overTeaser');
    if(hint){
      const show = TEASING && Math.random() < 0.35;
      hint.classList.toggle('hidden', !show);
      if(show) hint.innerHTML = icon('snow', 'tiny') + TEASER.lines[Math.floor(Math.random() * TEASER.lines.length)];
    }

    const row = document.getElementById('starRow');
    row.innerHTML = '';
    for(let i=0;i<3;i++){
      const s = document.createElementNS('http://www.w3.org/2000/svg','svg');
      s.setAttribute('viewBox','0 0 100 100');
      s.innerHTML = '<path d="M50 6l12.6 25.6 28.3 4.1-20.5 20 4.9 28.2L50 70.6 24.7 83.9l4.9-28.2-20.5-20 28.3-4.1z" fill="#FFC53C" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>';
      row.appendChild(s);
      if(i < tier) setTimeout(function(el){ return function(){ el.classList.add('on'); tone(700 + Math.random()*200, 0, .2, 'sine', .14); }; }(s), 320 + i * 300);
    }

    askOrPost(score);
    show(screenOver);
    setTimeout(function(){ sfx.fanfare(); if(tier >= 2 && !reduceMotion) confetti(); }, 260);
    if(chestPrize) setTimeout(function(){ openChest(chestPrize); }, 900);
    if(lucky) setTimeout(function(){ openChest(luckyPrize(lucky)); }, 900);
  }

  /* ---------------- lucky chests ----------------
     Every ten games or so (somewhere from 8 to 12, so it is a nice surprise
     rather than a countdown) a lucky chest of mallows. Nearly always 10;
     each bigger handful is rarer than the last, and 100 is the jackpot.
     A game only counts if it lasted LUCKY_MIN_SECS, so starting and
     quitting over and over does not farm them. */
  const LUCKY_EVERY = 10;
  const LUCKY_MIN_SECS = 10;
  /* the bigger handfuls are listed after 10 and drawn first in luckyRoll;
     whatever chance is left over is a 10 */
  const LUCKY_ODDS = [
    [10, 0.950],      // 19 in 20: 9 in 10 to start with, plus what the rare ones gave up
    [20, 0.025],      // 1 in 40
    [30, 0.0125],     // 1 in 80
    [40, 0.0065],     // about 1 in 154
    [50, 0.004],      // 1 in 250
    [100, 0.002]      // 1 in 500
  ];
  function luckyGap(){ return LUCKY_EVERY - 2 + Math.floor(Math.random() * 5); }
  function luckyRoll(){
    const r = Math.random();
    let acc = 0;
    for(let i = 0; i < LUCKY_ODDS.length; i++){
      acc += LUCKY_ODDS[i][1];
      if(r < acc) return LUCKY_ODDS[i][0];
    }
    return LUCKY_ODDS[0][0];
  }
  /* counts this game, and returns the mallows if a lucky chest is due */
  function luckyAfterGame(){
    if(elapsed < LUCKY_MIN_SECS) return 0;
    let left = parseInt(loadJSON('squishLucky', 0), 10);
    if(!(left > 0)) left = luckyGap();
    left--;
    let won = 0;
    if(left <= 0){ won = luckyRoll(); left = luckyGap(); }
    saveJSON('squishLucky', left);
    return won;
  }
  function luckyPrize(n){
    const words = {
      10: 'A handful of mallows. Keep playing: another one turns up every ten games or so.',
      20: 'A double handful! Only one lucky chest in 40 holds this many.',
      30: 'Thirty! Only one lucky chest in 80 is this full.',
      40: 'Forty mallows! That is a one in 150 chest.',
      50: 'Fifty mallows! Only one lucky chest in 250 is packed like this.',
      100: 'The jackpot! One lucky chest in 500 holds a hundred mallows, and this is it.'
    };
    return { mallows: n, art: 'lucky', head: 'Lucky chest!', inside: 'It jingles when you shake it.',
      title: '+' + n + ' mallows!', text: words[n] || words[10] };
  }

  /* ---------------- the Christmas present ----------------
     Everyone who opens the game on Christmas Day, Eastern time, gets a present
     of 250 mallows once, new players included. The claim is kept in the
     sealed save, so it cannot be opened twice by editing it. */
  const XMAS_GIFT = {
    id: 'christmas2026', mallows: 250,
    from: Date.UTC(2026, 11, 25, 5, 0),     // midnight Eastern, 25 December
    until: Date.UTC(2026, 11, 26, 5, 0)     // midnight Eastern, 26 December
  };
  function christmasGift(){
    const now = Date.now();
    if(now < XMAS_GIFT.from || now >= XMAS_GIFT.until) return;
    const got = loadJSON('squishGifts', {});
    if(got[XMAS_GIFT.id]) return;
    got[XMAS_GIFT.id] = 1;
    saveJSON('squishGifts', got);
    mallows += XMAS_GIFT.mallows;
    saveJSON('squishMallows', mallows);
    renderWallets();
    openChest({
      mallows: XMAS_GIFT.mallows, art: 'present', head: 'A present for you!',
      inside: 'It has your name on the tag.', title: 'Merry Christmas!',
      text: 'Merry Christmas from the whole Squish Squad! Here are ' + XMAS_GIFT.mallows +
        ' mallows to spend on new buddies. Thank you for playing with us this year.',
      btn: 'Thank you!'
    });
  }

  /* The chest opens on top of the results: it wobbles, the lid flies up and
     whoever was inside pops out. */
  const chestReveal = document.getElementById('chestReveal');
  const chestQueue = [];      // a second chest waits until the first is closed
  function openChest(prize){
    if(!chestReveal.classList.contains('hidden')){ chestQueue.push(prize); return; }
    const box = document.getElementById('chestBox');
    const title = document.getElementById('chestTitle');
    const text = document.getElementById('chestText');
    const btn = document.getElementById('chestBtn');
    document.getElementById('chestArt').innerHTML = prize.art === 'present' ? presentArt('lid')
      : prize.art === 'lucky' ? luckyArt('lid') : chestArt('lid');
    btn.textContent = prize.btn || 'Yay!';
    const img = document.getElementById('chestBuddy');
    const m = document.getElementById('chestMallows');
    if(prize.ci !== undefined){
      img.src = CHARS[prize.ci].src;
      img.classList.remove('hidden');
      m.classList.add('hidden');
    } else {
      img.classList.add('hidden');
      m.innerHTML = mallowIcon() + '<b>+' + prize.mallows + '</b>';
      m.classList.remove('hidden');
    }
    // no spoilers: the name only appears once the lid is off
    title.textContent = prize.head || CHEST_WORDS.title;
    text.textContent = prize.inside || CHEST_WORDS.inside;
    btn.classList.add('waiting');
    box.classList.remove('open'); void box.offsetWidth;
    chestReveal.classList.remove('hidden');
    sfx.mischief();
    setTimeout(function(){
      if(prize.ci !== undefined){
        title.textContent = 'You found ' + CHARS[prize.ci].name + '!';
        text.textContent = perkOf(prize.ci).t + ': ' + perkOf(prize.ci).d + '. Unlocked and ready to play.';
      } else {
        title.textContent = prize.title || CHEST_WORDS.full;
        text.textContent = prize.text || CHEST_WORDS.fullText;
      }
      btn.classList.remove('waiting');
      box.classList.add('open');
      sfx.fanfare(); buzz(HAPTIC.comboUp);
      if(!reduceMotion) confetti();
    }, reduceMotion ? 0 : 900);
  }
  document.getElementById('chestBtn').addEventListener('click', function(){
    sfx.tap();
    chestReveal.classList.add('hidden');
    if(chestQueue.length){ const next = chestQueue.shift(); setTimeout(function(){ openChest(next); }, 250); }
  });

  // roundRect fallback
  if(!ctx.roundRect){
    CanvasRenderingContext2D.prototype.roundRect = function(x,y,w,h,r){
      this.beginPath();
      this.moveTo(x+r,y); this.arcTo(x+w,y,x+w,y+h,r); this.arcTo(x+w,y+h,x,y+h,r);
      this.arcTo(x,y+h,x,y,r); this.arcTo(x,y,x+w,y,r); this.closePath();
      return this;
    };
  }

  renderWallets();
  applyEvent();
  applyTeaser();
  const ruleMallow = document.getElementById('ruleMallow');
  if(ruleMallow) ruleMallow.innerHTML = WINTER ? '<svg viewBox="12 2 82 90" style="width:34px;height:36px">' + cocoaArt(false) + '</svg>' : mallowIcon();
  [].forEach.call(document.querySelectorAll('[data-icon]'), function(el){ el.innerHTML = icon(el.dataset.icon); });
  [].forEach.call(document.querySelectorAll('[data-gift]'), function(el){
    const g = el.dataset.gift;
    const inner = g === 'heart' ? '<path d="' + HEART_PATH + '" fill="#FF4F9A" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>'
      : g === 'purse' ? PURSE_SVG : PW[g] ? PW[g].ico : '';
    el.innerHTML = '<svg class="ico-svg" viewBox="0 0 100 100" aria-hidden="true">' + bubble(inner) + '</svg>';
  });
  const ruleChest = document.getElementById('ruleChest');
  if(ruleChest) ruleChest.innerHTML = '<svg viewBox="10 16 80 74" style="width:34px;height:32px">' + chestArt() + '</svg>';
  const ruleLucky = document.getElementById('ruleLucky');
  if(ruleLucky) ruleLucky.innerHTML = '<svg viewBox="10 16 80 74" style="width:34px;height:32px">' + luckyArt() + '</svg>';
  setTimeout(christmasGift, 700);
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState === 'visible' && !running) christmasGift();
  });
  buildPwChips();
  makeFlowers();
  makeStars();
  resize();
})();
