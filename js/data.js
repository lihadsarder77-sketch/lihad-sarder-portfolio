/* =========================================================
   Lihad Sarder · all the text and content of the site lives here.
   Writing style for everything on the site:
   short human sentences. A full stop at the end.
   No dashes. No commas. No semicolons.
   ========================================================= */

/* =========================================================
   CONTACT · used by "Start a project" and the WhatsApp buttons
   whatsapp : your number with country code and no + or spaces. Like 8801712345678
   email    : where email briefs go
   ========================================================= */
window.CONTACT = { whatsapp: '8801311855411', email: 'lihadsarder77@gmail.com' };

/* =========================================================
   YOUR PROJECTS
   title     : name on the card
   category  : "Short form" | "Long form" | "Podcast" | "Motion Graphics" | "Travel shorts"
   format    : "16:9" (long form, shown first) or "9:16" (short form)
   client    : client or brand name (optional)
   featured  : true shows a blue "Featured" badge
   thumb     : cover image (shown before anything plays)
   preview   : 6 second silent loop that plays on the card
   video     : the video that plays on the site. .mp4 file or a YouTube / Vimeo link
   full      : (long videos only) link to the whole video. The site plays the first minute
   length    : (long videos only) how long the whole video is
   bangla    : true puts the video in the "Bangla content" section at the bottom of work.html
   All files live in assets/work. Same name for the cover, the loop and the video.
   ========================================================= */
const W = name => ({ thumb: `assets/work/${name}.jpg`, preview: `assets/work/${name}-loop.mp4`, video: `assets/work/${name}.mp4` });
const DRIVE = id => `https://drive.google.com/file/d/${id}/view`;
window.PROJECTS = [
  /* ---- short videos (9:16 and 4:5) · the first ones show on the home page ---- */
  { title: 'Stop paying thousands',      category: 'Short form',      format: '9:16', client: 'Anthony',                featured: true,  ...W('credit-repair') },
  { title: 'It is your mindset',         category: 'Motion Graphics', format: '9:16', client: 'Creator reel',           featured: true,  ...W('content-mindset') },
  { title: 'For a long time',            category: 'Travel shorts',   format: '9:16', client: 'Travel story',           featured: false, ...W('restart-travel') },
  { title: 'Screens off before bed',     category: 'Podcast',         format: '9:16', client: 'Podcast clip',           featured: false, ...W('sleep-podcast') },
  { title: 'Ten seconds that meant everything', category: 'Motion Graphics', format: '9:16', client: 'Caring Connections', featured: false, ...W('caring-connections') },
  { title: 'Breathe easy again',         category: 'Short form',      format: '3:4',  client: 'Asthma Care', featured: false, bangla: true, ...W('asthma-care') },
  { title: 'Why I built GreenPeach',     category: 'Short form',      format: '9:16', client: 'GreenPeach',             featured: false, ...W('greenpeach-founder'), full: DRIVE('1sAN3445Uv0_2y2GRqyiYim9AyfxD8WUJ'), length: '2 min' },
  { title: 'Heal from the inside out',   category: 'Short form',      format: '9:16', client: 'Brio Acupuncture',       featured: false, ...W('brio-acupuncture') },
  { title: 'Small business content',     category: 'Motion Graphics', format: '9:16', client: 'Creator reel',           featured: false, ...W('small-business-content') },
  { title: 'Summer in the old town',     category: 'Travel shorts',   format: '9:16', client: 'Travel vlog',            featured: false, ...W('summer-travel') },
  { title: 'The trend in computing',     category: 'Podcast',         format: '9:16', client: 'Podcast clip',           featured: false, ...W('future-of-computing') },
  { title: 'Your own court in five days', category: 'Short form',     format: '9:16', client: 'Full Court Athletics',   featured: false, ...W('full-court') },
  { title: 'Editing tips that stick',    category: 'Motion Graphics', format: '9:16', client: 'Creator reel',           featured: false, ...W('editing-tips') },
  { title: 'Clothes made to last',       category: 'Short form',      format: '9:16', client: 'Bison and Bear',         featured: false, ...W('bison-and-bear') },
  { title: 'Advice for video editors',   category: 'Motion Graphics', format: '9:16', client: 'Creator reel',           featured: false, ...W('advice-for-editors') },
  { title: 'Life in the Gallatin Valley', category: 'Short form',     format: '9:16', client: 'Real estate reel',       featured: false, ...W('gallatin-valley') },
  { title: 'What no one told us about cats', category: 'Short form',  format: '9:16', client: 'Pet care reel',          featured: false, ...W('cat-litter') },
  { title: 'You can crush your credit',  category: 'Motion Graphics', format: '9:16', client: 'Credit coach reel',      featured: false, ...W('crush-your-credit') },
  { title: 'Is your pace too slow',      category: 'Short form',      format: '9:16', client: 'Coach reel',             featured: false, ...W('running-pace') },
  { title: 'Learn to build software',    category: 'Short form',      format: '4:5',  client: 'Kingba course ad',       featured: false, bangla: true, ...W('kingba-software-course'), full: DRIVE('1dPsfuNuRrevc--93Ywx-S1wIfozIWtZC'), length: '3 min' },

  /* ---- wide videos (16:9) ---- */
  { title: 'Founder content by business stage', category: 'Long form', format: '16:9', client: 'Chris',                featured: true,  ...W('founder-content'), full: DRIVE('1e38_9_N0RHYzx9H4YaLQVbTcxpcej16Z'), length: '7 min' },
  { title: 'Seven survival habits',       category: 'Long form',       format: '16:9', client: 'YouTube video',          featured: false, ...W('survival-habits'), full: DRIVE('1K-C-ZVdvlIaZH5fl_yRwgHRhvzsCRE6T'), length: '15 min' },
  { title: 'I lost 10 lbs of fat',       category: 'Long form',       format: '16:9', client: 'Fitness YouTube',        featured: false, ...W('fat-loss-story'), full: DRIVE('1cPVptNiW-lzrruZ146daUa4vp1kluQow'), length: '14 min' },
  { title: 'Client hunting',             category: 'Podcast',         format: '16:9', client: 'Bangla podcast',         featured: false, bangla: true, ...W('client-hunting-podcast') },
  { title: 'Algebra made simple',         category: 'Motion Graphics', format: '16:9', client: 'Math course ad',         featured: false, bangla: true, ...W('algebra-course') },
  { title: 'What is our higher self',    category: 'Long form',       format: '16:9', client: 'YouTube video',          featured: false, ...W('higher-self') },
];

/* =========================================================
   SHOWREEL / GIG VIDEO inside the big monitor at the top
   video  : .mp4 file like "assets/showreel.mp4" (empty = branded placeholder screen)
   poster : (optional) still image shown before the video loads
   ========================================================= */
window.SHOWREEL = { video: 'assets/work/gig-video.mp4', poster: 'assets/work/gig-video.jpg', title: 'Gig video' };

/* =========================================================
   TESTIMONIALS · real words from clients (taken from their messages, word for word)
   name : client name   role : what they do   text : what they said   photo : optional
   Row 1 slides left. Row 2 slides right.
   ========================================================= */
window.REVIEWS = [
  { name: 'Anthony', role: 'Client on WhatsApp', text: 'I love the video it’s perfect! Everything looks good on my end.', photo: 'assets/clients/anthony.jpg' },
  { name: 'The Vanguard', role: 'Creator on Instagram', text: 'Geez bro, this is really high quality. I’m really impressed.', photo: 'assets/clients/vanguard.jpg' },
  { name: 'Chris', role: 'YouTube channel · Germany', text: 'Thanks Mate for the great work so far. Really appreciated.', photo: 'assets/clients/chris.jpg' },
];

/* =========================================================
   CLIENT MESSAGES · three phones (the first one sits in the middle, in front)
   private details (phone numbers, Drive links, profile photos) are blurred in the images
   img   : screenshot with the phone's own status bar cut off (the site draws one iPhone status bar for all)
   name  : client name, used in the image description
   time  : the clock from the original screenshot
   bar   : colour behind the status bar, same as the app header in the screenshot
   light : true for a light app screen (dark status bar text)
   ========================================================= */
window.WHATSAPP = [
  { img: 'assets/feedback/whatsapp-anthony.jpg?v=3', name: 'Anthony', time: '12:57', bar: '#0b1014' },
  { img: 'assets/feedback/instagram-vanguard.jpg?v=2', name: 'The Vanguard', time: '1:02', bar: '#000' },
  { img: 'assets/feedback/whatsapp-chris.jpg?v=2', name: 'Chris', time: '11:30', bar: '#fff', light: true },
  { img: 'assets/feedback/whatsapp-lisa.jpg?v=2', name: 'Lisa', time: '10:59', bar: '#0b1014' },
  { img: 'assets/feedback/whatsapp-nishan.jpg?v=2', name: 'Nishan', time: '9:26', bar: '#0b1014' },
];

/* =========================================================
   SOCIAL LINKS · shown in the footer of every page
   ========================================================= */
window.SOCIALS = {
  youtube: 'https://www.youtube.com/@EditByLihad',
  instagram: 'https://www.instagram.com/lihad_sarder/',
  linkedin: 'https://www.linkedin.com/in/lihad-sarder-7949b13a2/',
  x: 'https://x.com/Lihad_Sarder',
};

/* =========================================================
   MY JOURNEY · your story, oldest first
   year : when it happened   stage : small tag (learning, building, award…)   title : the moment   story : what happened
   learned : small tags under the story
   photo : (optional) a picture on the card     link : (optional) { href, label } a button on the card
   ⚠ Some months are a best guess. Change them to the real ones.
   ========================================================= */
window.JOURNEY_START = '2025-11-25';   // the day you started. The "days of editing" counter counts from here.
window.JOURNEY = [
  { year: '25 Nov 2025', stage: 'learning', title: 'The night I opened Premiere Pro',
    story: 'I had no idea what half the buttons did. I followed a YouTube tutorial step by step, cut my first clip that night and watched it again and again.',
    learned: ['Premiere Pro', 'YouTube tutorials'] },
  { year: 'Dec 2025', stage: 'learning', title: 'Practice every single night',
    story: 'I picked videos from creators I loved and rebuilt them frame by frame. Most of my versions looked bad at first, but slowly I started to feel why one cut works and another doesn\'t.',
    learned: ['Pacing', 'Sound design', 'Captions'] },
  { year: 'Feb 2026', stage: 'learning', title: 'Falling for motion',
    story: 'After Effects scared me at first. I learned keyframes and easing from tutorials, one small step at a time. The first title I animated on my own felt like magic.',
    learned: ['After Effects', 'Motion graphics'] },
  { year: 'Apr 2026', stage: 'building', title: 'My first paid project',
    story: 'A client trusted me with their video and paid me for it. I was nervous the whole week, and when they said they loved it I knew this could be my real work.',
    learned: ['Client briefs', 'Deadlines'] },
  { year: 'May 2026', stage: 'milestone', title: 'Six months of daily practice',
    story: 'Every day I edited something, a recreation, a motion test or a practice reel. Some nights the render finished long after midnight. That routine is what turned practice into skill.',
    learned: ['Discipline', 'Consistency'] },
  { year: 'Mid 2026', stage: 'going global', title: 'Clients from far away',
    story: 'I started working with creators outside my country. I learned to work across time zones and read every note carefully, and that\'s when my name started to mean something to clients.',
    learned: ['Long form', 'Podcasts', 'Color'] },
  { year: 'Sep 2026', stage: 'award', title: 'Bulletproof Video Editor award', award: true,
    story: 'At DropoutsCon 8.0 I placed in the top three and was named Bulletproof Video Editor. The prize was a 27 inch monitor, but the real win was standing on that stage after a year of late nights.',
    photo: 'assets/journey/award-stage.webp', learned: ['DropoutsCon 8.0', 'Top 3'], link: { href: '#award', label: 'Read the story', internal: true } },
  { year: 'Nov 2026', stage: 'today', title: 'Still learning every day',
    story: 'Today I edit for creators and brands around the world, and I still watch tutorials and rebuild edits I love. Every week I try one thing I couldn\'t do the week before.',
    learned: ['Storytelling', 'Retention'] },
];

/* =========================================================
   PROCESS · "From raw to ready" (one project on a 72 hour sequence)
   from / to : hours on the timeline   give : what you send   get : what you get back
   ========================================================= */
window.PROCESS = [
  { name: 'Brief', from: 0, to: 6, color: '#8f7dff',
    text: 'We talk for about fifteen minutes. You tell me who the video is for and how it should feel. I listen more than I talk.',
    give: ['Your footage link', 'Two or three videos you love'], get: ['A clear plan for the edit'] },
  { name: 'First cut', from: 6, to: 36, color: '#3fc7c2',
    text: 'I watch every second of your footage first. Then I build the story and add captions plus music and sound. You get a private link to watch it.',
    give: ['Nothing. Just relax'], get: ['Story and pacing', 'Captions and sound', 'A private preview link'] },
  { name: 'Review', from: 36, to: 60, color: '#f0a93b',
    text: 'You leave notes right on the video with timestamps. I fix them fast and send a new version. We keep going until you are happy.',
    give: ['Your notes with timestamps'], get: ['A new version every round'] },
  { name: 'Deliver', from: 60, to: 72, color: '#e57aa5',
    text: 'You get clean final files for every platform you post on. Ready to upload the same day.',
    give: ['A thumbs up'], get: ['9:16 for Reels and Shorts', '16:9 for YouTube', 'Project files on request'] },
];

/* =========================================================
   TOOLS · the moving strip under the numbers
   ========================================================= */
window.TOOLS = ['Adobe Premiere Pro', 'Adobe After Effects', 'Adobe Photoshop', 'Adobe Audition', 'Frame.io', 'Google Drive', 'Dropbox', 'Notion'];

/* =========================================================
   PRICES (services.html and start.html read everything from here). All prices in USD.
   Set from 2026 freelance market rates for an editor with ~150 delivered projects.

   mode 'length' : one price per video, picked by the final length, plus options you can switch on
   mode 'packs'  : two edit styles, each priced per video, cheaper when you order 5 or 10
   mode 'cards'  : simple cards with a starting price (motion and ads)
   popular       : the choice most clients pick (shown in blue)
   ========================================================= */
window.PLANS = [
  { key: 'short', name: 'Reels and Shorts', tab: 'Reels and Shorts', mode: 'packs', unit: 'video',
    note: 'Vertical videos up to 90 seconds. Order more at once and each one costs less.',
    packs: [{ name: '1 video', n: 1 }, { name: '5 videos', n: 5 }, { name: '10 videos', n: 10 }],
    plans: [
      { name: 'Clean', prices: [30, 25, 20], text: 'Sharp, simple edits for talking reels.',
        features: ['Clean cuts and pacing', 'Clean captions', 'B roll and light sound design', '2 revision rounds', 'Ready in 1 to 2 days'] },
      { name: 'Retention', prices: [45, 40, 35], popular: true, text: 'Edits built so people watch to the last second.',
        features: ['A hook in the first second', 'Animated captions', 'Motion graphics, zooms and B roll', 'Full sound design', '3 revision rounds', 'Ready in 1 to 2 days'] },
    ] },

  { key: 'long', name: 'Long form YouTube', tab: 'Long form', mode: 'length', unit: 'video',
    note: 'One flat price per video, based on the final length.',
    lengths: [
      { name: 'Under 8 minutes', sub: 'Quick tips, updates and intros', price: 90 },
      { name: '8 to 15 minutes', sub: 'Most YouTube videos', price: 140, popular: true },
      { name: '15 to 25 minutes', sub: 'Deep dives and full stories', price: 200 },
    ],
    options: [
      { name: 'Thumbnail', price: 15, text: 'Designed to get the click' },
      { name: '3 Shorts from this video', price: 60, text: 'Vertical clips with captions, ready to post' },
    ],
    included: ['Story and pacing that hold attention', 'Clean or animated captions', 'B roll, zooms and motion text', 'Sound design and mixing', 'Color grading', '3 revision rounds', 'Ready in 3 to 5 days'],
    longer: 'Over 25 minutes? Send the footage and I quote it the same day.' },

  { key: 'podcast', name: 'Podcast episodes', tab: 'Podcast', mode: 'length', unit: 'episode',
    note: 'One flat price per episode, based on the final length.',
    lengths: [
      { name: 'Up to 30 minutes', sub: 'Short episodes', price: 60 },
      { name: 'Up to 60 minutes', sub: 'Most podcast episodes', price: 90, popular: true },
      { name: 'Up to 90 minutes', sub: 'Long conversations', price: 130 },
    ],
    options: [
      { name: '4 clips from the episode', price: 60, text: 'Vertical clips with a hook and captions' },
      { name: 'Thumbnail', price: 15, text: 'Designed to get the click' },
    ],
    included: ['Multi camera sync and switching', 'Audio cleanup and even levels', 'Intro, outro and name titles', 'Color correction', '2 revision rounds', 'Ready in 2 to 4 days'],
    longer: 'Over 90 minutes? Send the footage and I quote it the same day.' },

  { key: 'motion', name: 'Motion and ads', tab: 'Motion and ads', mode: 'cards', unit: 'project',
    note: 'Made in After Effects. The final price depends on the brief.',
    plans: [
      { name: 'Motion pieces', price: 60, from: true, time: '2 to 3 days',
        features: ['Animated titles or logo reveal', 'Lower thirds and callouts', 'Made to match your brand', '2 revision rounds'] },
      { name: 'Ad or promo', price: 150, from: true, time: '3 to 5 days', popular: true,
        features: ['15 to 60 second ad from your footage', 'Motion graphics and text', 'Sound design', 'Exports for every platform', '3 revision rounds'] },
      { name: 'Custom', price: 0, custom: true,
        features: ['Product films and explainers', 'Full campaigns in many sizes', 'Script help', 'We plan it together'] },
    ] },
];

/* small extras for any plan (shown under the plans and on the Start page) */
window.EXTRAS = [
  { name: 'Extra revision round', price: 10, unit: 'round' },
  { name: 'Subtitle file (SRT)', price: 5, unit: 'video' },
  { name: 'Rush delivery in 24h', price: 0, pct: 30, unit: 'project' },
];

/* questions on the services page */
window.FAQ = [
  { q: 'Which option should I pick?', a: 'Not sure? Pick the blue one. It is what most clients choose. You can change it after our first chat, nothing is locked.' },
  { q: 'How do I send my footage?', a: 'Share a Google Drive or Dropbox or WeTransfer link with your raw files and a few references. I confirm everything within a few hours.' },
  { q: 'How fast is delivery?', a: 'Reels take 1 to 2 days. Podcasts 2 to 4 days. Long form 3 to 5 days. Need it faster? Add rush delivery.' },
  { q: 'What if I don’t like the first cut?', a: 'Every edit includes revision rounds. You leave notes with timestamps and I refine until it feels right.' },
  { q: 'How do I pay?', a: 'Half up front to start and half on delivery. Packs are paid half at the start and half when the last video is done.' },
  { q: 'Can you match my style?', a: 'Yes. Send two or three videos you like and I build the edit around your brand. Or pick any video from my work and I edit yours in that style.' },
];

/* The category cards near the top */
window.CATEGORIES = [
  /* cover : which video's picture shows on the card (name from assets/work) */
  { name: 'Long form',       icon: 'film',   cover: 'founder-content' },
  { name: 'Short form',      icon: 'phone',  cover: 'credit-repair' },
  { name: 'Podcast',         icon: 'mic',    cover: 'sleep-podcast' },
  { name: 'Motion Graphics', icon: 'spark',  cover: 'content-mindset' },
  { name: 'Travel shorts',   icon: 'travel', cover: 'summer-travel' },
];
