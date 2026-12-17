// Studio chatter: every line the staff can say. Pre-written on purpose: no AI, zero tokens.
// Edit freely. Slots: {product} = the real product a desk is on / just finished, {count} = how many
// that desk really finished today, {a} / {b} = the two names in a break-room chat. A line whose slot
// has no real value is skipped, so nobody claims work that didn't happen.
// Keep lines short (they show in a small speech bubble); fail lines shortest (one bubble line).

// Per worker: idle (at desk / on break), work (while really busy), done (right after a real finish),
// fail (right after a real failure; the real error is in the Activity log + Inspector).
export const LINES = {
  rica: {
    idle: [
      'Clipboard ready. Products, nasaan na kayo?',
      'Naka-log lahat dito. Pati chismis.',
      'Next product, please! Pila po tayo.',
      'Boss, may darating ba o ako lang naghihintay?',
      'Organized ang desk ko. Unlike some people.',
      'Ang tahimik. Suspicious.',
    ],
    work: [
      'Name, ID, price... ayos ka, {product}.',
      'Chine-check ko pa si {product}.',
      'Welcome sa Studio, {product}! Upo ka muna.',
    ],
    done: [
      'Logged na si {product}!',
      '{product}, pasok ka na!',
      'Pang-{count} ko na today. Ako na talaga.',
      'Next! Ay, ako pala ang next.',
    ],
    fail: ['Ay, ayaw mag-load!', 'Hala, nawala!', 'Ayaw pumasok!'],
  },
  gem: {
    idle: [
      'Ang bawat caption ay isang tula.',
      'Inspiration, nasaan ka na?!',
      "Hindi 'to writer's block. Nagmumuni lang.",
      'Shakespeare ng TikTok. Ako ’yon.',
      'Walang nagbabasa ng caption... pero ako, nagsusulat.',
    ],
    work: [
      'Hmm... {product}, ano ang iyong kwento?',
      'Isang salita pa para kay {product}...',
      'Shh! Nasa zone ako.',
    ],
    done: [
      'Obra maestra para kay {product}.',
      "Another masterpiece. You're welcome.",
      'Pang-{count} na tula ko today. Pagod na ang puso.',
      'Basahin niyo, iiyak kayo.',
    ],
    fail: ['Writer’s block!', 'Nawala ang muse ko!', 'Ang pangit ng draft!'],
  },
  banana: {
    idle: [
      'Snack break? Lagi naman.',
      'Isang saging pa, tapos work na. Promise.',
      'Orange ulit? Sige na nga.',
      'Sino kumuha ng saging ko?!',
      'Potassium is my love language.',
    ],
    work: [
      'Konting shading pa kay {product}...',
      'Ganda mo dito, {product}. Pose!',
      'Drawing muna, saging mamaya.',
    ],
    done: [
      'Ang ganda ni {product} sa drawing ko!',
      'Image done. Saging muna.',
      'Pang-{count} ko na. Deserve ko ng snack.',
    ],
    fail: ['Na-smudge! Ulit!', 'Natapunan ng juice!', 'Ay, pangit!'],
  },
  flo: {
    idle: [
      'Where is my lighting?!',
      'Ako ang director dito, okay?',
      'Walang Oscars sa product videos. Pa lang.',
      'Darling, I only work with free credits.',
      'Bawal ang boring na shot sa set ko.',
    ],
    work: [
      'Action! {product}, smile ka!',
      'Polling... ang diva ay naghihintay.',
      'Mas maganda pa ’to sa teleserye.',
    ],
    done: [
      'Cut! Print! Perfect si {product}.',
      "That's a wrap, darling.",
      'Pang-{count} na pelikula ko today. Iconic.',
    ],
    fail: ['Cut! Ulit!', 'Ang pangit ng take!', 'Walang drama!'],
  },
  cap: {
    idle: [
      'Nakatingin ako sa inyo. Lahat.',
      'Robot ka ba? Joke lang. Pero seryoso.',
      'May narinig ako. Puzzle ba ’yon?',
      'Walang CAPTCHA ngayon. Suspicious.',
      'Hindi ako paranoid. Handa lang.',
    ],
    work: [],
    done: [],
    fail: [],
  },
  eleven: {
    idle: [
      'Mi-mi-mi-mi-miiii!',
      'Warming up the vocal cords, darling.',
      'Pang-Broadway ’tong boses ko.',
      'Sino gusto ng monologue? Libre.',
    ],
    work: [
      'Recording... shhh! Tahimik!',
      'Take one: {product}. Dramatic version.',
    ],
    done: [
      'Voiceover para kay {product}. Palakpakan!',
      'One take lang. Natural talent.',
      'Pang-{count} ko na. Hindi pa paos!',
    ],
    fail: ['Nabasag boses ko!', 'Sore throat! Ulit!', 'Sablay ang tono!'],
  },
  stitch: {
    idle: [
      'Gising pa ba ako? Hindi sure.',
      'Pang-ilang kape ko na ’to... lima?',
      'Ako na naman ang taga-dikit.',
      'Wow. Another clip. Exciting.',
      'Five-minute nap. Walang gigising sa’kin.',
    ],
    work: [
      'Dinidikit ko pa si {product}...',
      'Render, render, render...',
      'Huwag niyo akong kausapin. Nag-e-export.',
    ],
    done: [
      '{product}, stitched. Walang anuman.',
      'Tapos. Tulog muna ako 5 seconds.',
      'Pang-{count} today. Pahinga? Ano ’yon?',
    ],
    fail: ['Nag-crash. Gulat ako. Hindi.', 'FFmpeg, bakit?', 'Ayan na naman.'],
  },
  tok: {
    idle: [
      'Fr fr, kailangan natin mag-viral.',
      'Slay! Este... wala pang ipo-post.',
      'No cap, ready na ’ko mag-post.',
      'Ano trending today? Lahat.',
      'It’s giving... waiting.',
    ],
    work: [
      'Uploading {product}... it’s giving viral.',
      'Hashtag, hashtag, hashtag!',
      'Main character si {product} today.',
    ],
    done: [],
    fail: ['Hindi slay.', 'Flop era!', 'Ay, bawal?'],
  },
  pina: {
    idle: [
      'Comic Sans? Over my dead body.',
      'Pinterest aesthetic lang tayo dito.',
      'Sino naglagay ng Papyrus dito?!',
    ],
    work: ['Kerning check kay {product}...', 'Aesthetic dapat si {product}.'],
    done: ['Pinned. Aesthetic. Obviously.', 'Pang-{count} na pin. Ang ganda ko mag-pin.'],
    fail: ['Ew, layout error.', 'Hindi aesthetic!'],
  },
  shoppy: {
    idle: ['Suki! Bili na!', 'Free shipping ’yan, suki!', 'Sale, sale, sale!', 'Ubos-biyaya mode!'],
    work: ['Sync-ing {product}... wait lang, suki!', 'Nilalagay ko si {product} sa shelf!'],
    done: ['Nasa Shopee na si {product}! Bili na!', 'Pang-{count} ko na today, suki!'],
    fail: ['Malas ngayon, suki!', 'Sablay ang sync!'],
  },
  scenia: {
    idle: ['Action! ...walang tao.', 'Scene one, take... wala pa.', 'Sino ang next na bida?'],
    work: ['Lights, camera, {product}!', 'Eksena ni {product}, rolling!'],
    done: ['Scene done! Sino’ng next na bida?', 'Pang-{count} na eksena. Award-winning.'],
    fail: ['Cut! Sira ang set!', 'Ulit ang eksena!'],
  },
  clip: {
    idle: ['...', '*snip*', 'Tahimik lang ako. Nag-a-assess.'],
    work: ['*snip snip*', '...gupit dito, gupit doon.'],
    done: ['Trimmed. *snip*', '...tapos na.'],
    fail: ['...hm. Ulit.', '*snip* ...mali.'],
  },
  boss: {
    idle: [
      'Kape muna bago lahat.',
      'Sino nag-ubos ng kape ko?!',
      'Nagwo-work kayo o nagchi-chismis?',
      'Ang ganda ng office natin, ’no?',
    ],
    work: [], done: [], fail: [],
  },
};

// Two (or three) staff roasting each other. [speaker, line] in order; nobody claims real work here.
export const GOSSIP = [
  [['stitch', 'Flo, 8 seconds lang clip mo, bakit parang pelikula?'], ['flo', 'Art takes time, darling.']],
  [['gem', 'Stitch, basahin mo ’tong script, ang ganda!'], ['stitch', 'Hindi ako nagbabasa. Dinidikit ko lang.']],
  [['banana', 'Gem, gusto mo ng saging?'], ['gem', 'Ang saging ay... isang metapora.'], ['banana', 'Saging lang ’yan, Gem.']],
  [['tok', 'Cap, chill ka lang, bro.'], ['cap', 'Chill? May CAPTCHA sa paligid. Ramdam ko.']],
  [['eleven', 'Narinig mo ba ’yung high note ko?'], ['stitch', 'Narinig ng buong building.']],
  [['flo', 'Banana, kulang sa drama ’yung image mo.'], ['banana', 'Kulang ka sa saging.']],
  [['rica', 'Tok, nagtatrabaho ka ba o nag-i-scroll lang?'], ['tok', '...research ’yon, promise.']],
  [['cap', 'Rica, sino ’yung pumasok kanina?'], ['rica', 'Product lang ’yon, Cap. Hindi hacker.']],
  [['gem', 'Eleven, basahin mo nang may damdamin!'], ['eleven', 'Damdamin ang middle name ko.']],
  [['stitch', 'Tok, ilang views na?'], ['tok', 'Malapit na mag-viral!'], ['stitch', 'Sabi mo rin ’yan kahapon.']],
  [['banana', 'Flo, bakit lagi kang naka-beret?'], ['flo', 'Director ako. Ikaw, bakit laging may saging?']],
  [['eleven', 'Gem, puwede bang mas mahaba lines ko?'], ['gem', 'Ilang segundo lang ang video, Eleven.']],
  [['tok', 'Stitch, lagyan mo ng transition na slay.'], ['stitch', 'Walang "slay" sa FFmpeg.']],
  [['pina', 'Banana, anong font ’yan?'], ['banana', 'Drawing ’yan, Pina. Walang font.']],
  [['shoppy', 'Tok, i-share mo naman sa Shopee!'], ['tok', 'TikTok loyal ako, sorry suki.']],
  [['clip', '*snip*'], ['stitch', 'Ayan na naman siya.']],
  [['scenia', 'Flo, sino mas magaling, ako o ikaw?'], ['flo', 'Darling. Seryoso ka ba?']],
  [['cap', 'Eleven, hinaan mo. Baka marinig ng TikTok.'], ['eleven', 'Hindi nila kayang i-mute ang talent.']],
  [['rica', 'Gem, kanina pa ’yung deadline mo.'], ['gem', 'Walang deadline ang sining.'], ['rica', 'Meron. Nasa clipboard ko.']],
  [['flo', 'Eleven, ikaw ang bida sa next take.'], ['eleven', 'Finally! Recognition!'], ['flo', 'Joke lang. Ako pa rin.']],
  [['tok', 'Gem, mas maikli caption please. Short attention span.'], ['gem', 'Tatlong salita na nga lang ’yon!']],
  [['banana', 'Cap, may saging ka?'], ['cap', 'Baka robot ka. Patunayan mo muna.']],
];

// Someone roasts the boss (you); you answer. [speaker, line, boss reply]
export const ROAST = [
  ['stitch', 'Boss, pang-ilang kape mo na ’yan?', 'Hindi ko binibilang. Kaya nga kape.'],
  ['tok', 'Boss, nag-TikTok ka na naman sa office hours?', 'Research ’yon, Tok.'],
  ['gem', 'Boss, ako ba talaga ang favorite mo?', 'Lahat kayo. Si Cap, slight.'],
  ['cap', 'Boss, robot ka ba? Kailangan kong i-check.', 'Kape ang dugo ko, Cap. Hindi oil.'],
  ['flo', 'Boss, may budget ba sa lighting?', 'Libreng credits lang tayo, Flo.'],
  ['banana', 'Boss, ubos na snacks. Kasalanan mo.', 'Ikaw lang kumain nun, Banana.'],
  ['eleven', 'Boss, kailan ang raise ko?', 'Pag nag-viral ka, Eleven.'],
  ['rica', 'Boss, may 3 meetings ka... joke, wala.', 'Ayan ang gusto ko.'],
  ['stitch', 'Boss, matulog ka naman minsan.', 'Tulog? Ano ’yon?'],
  ['tok', 'Boss, ang lowkey ng outfit mo today.', 'Compliment ba ’yan o roast?'],
  ['gem', 'Boss, ’yung caption mo kahapon... cringe.', 'Kaya nga ikaw na nagsusulat.'],
  ['shoppy', 'Boss! Bili ka naman sa’kin!', 'Empleyado kita, Shoppy.'],
  ['cap', 'Boss, bakit ang bagal mo mag-CAPTCHA?', 'Mabagal ang kape kanina.'],
  ['banana', 'Boss, ikaw kaya mag-drawing minsan.', 'Stick figure lang kaya ko.'],
  ['flo', 'Boss, ’yang mug mo, wala sa frame.', 'Hindi ’to shoot, Flo.'],
  ['rica', 'Boss, puno na clipboard ko ng utos mo.', 'Bili tayo ng bagong clipboard.'],
];

// Real-clock banter (live + replay only). from/to = hours, to exclusive; wraps past midnight.
export const TIME_TALK = [
  { from: 6, to: 10, who: 'rica', line: 'Good morning, boss! Kape o kape?', reply: 'Kape.' },
  { from: 6, to: 10, who: 'stitch', line: 'Umaga na? Hindi pa ’ko natutulog.', reply: 'Kape ka muna, Stitch.' },
  { from: 11, to: 14, who: 'banana', line: 'Lunch na! Saging tayo!', reply: 'Kanin, Banana. Kanin.' },
  { from: 15, to: 17, who: 'stitch', line: 'Merienda time, boss. Libre mo?', reply: 'Sige. Si Banana sagot.' },
  { from: 18, to: 21, who: 'tok', line: 'Prime time na! Peak hours ng FYP!', reply: 'Kaya bilisan natin.' },
  { from: 22, to: 4, who: 'stitch', line: 'Boss, gabi na. Uuwi pa ba tayo?', reply: 'Isang product pa.' },
  { from: 22, to: 4, who: 'cap', line: 'Night shift na naman, boss?', reply: 'Ikaw ang guard, Cap.' },
  { from: 0, to: 4, who: 'eleven', line: 'Boss, hatinggabi na. Lullaby?', reply: 'Huwag. Gising pa tayo.' },
];

// Level 2 — hand-offs: a real product moves from one desk to the next (the crystal flies). The sender
// says the first line, the receiver answers when it lands. Key = 'from>to'. {product} is the real one.
export const HANDOFF = {
  'rica>banana': [['Banana, bagong product! {product}.', 'Ooh! Saging muna, tapos drawing.'], ['{product}, sa’yo na, Banana!', 'Ganda nito. I-drawing ko na!']],
  'rica>gem': [['Gem, may bago: {product}.', 'Ah, isang bagong kwento...'], ['{product} para sa’yo, Gem.', 'Isusulat ko ’to nang may puso.']],
  'gem>banana': [['Banana, eto na ang konsepto ni {product}.', 'Konsepto? Drawing lang ’to, Gem.'], ['Ipinta mo ang aking tula!', 'Tula? Product photo ’to.']],
  'banana>flo': [['Flo, ready na image ni {product}!', 'Darling, ako na bahala. Action!'], ['Eto na, Flo. Huwag mo sirain.', 'Sisirain? Gagawin ko ’tong pelikula.'], ['{product}, sa set ka na!', 'Lights! Camera! {product}!']],
  'banana>pina': [['Pina, image ni {product} para sa pin!', 'Hmm. Anong font ’to?'], ['Para sa Pinterest, Pina!', 'Aesthetic ba ’to? Titingnan ko.']],
  'flo>gem': [['Gem, tapos na video ni {product}!', 'Ngayon, bibigyan ko ng tinig at tula.'], ['Iconic ’yung video, Gem. Sulatan mo.', 'Mas iconic ang caption ko.']],
  'flo>stitch': [['Stitch, eto clips ni {product}!', 'Ilang clips na naman? Sige.'], ['Masterpiece ’yan, Stitch. Ingatan mo.', 'Dikit lang ang gagawin ko, Flo.']],
  'flo>eleven': [['Eleven, sa’yo ang boses ni {product}!', 'Finally, ang spotlight!']],
  'gem>eleven': [['Eleven, basahin mo ’to nang may damdamin.', 'Damdamin? Broadway level ’to.'], ['Script ni {product}, Eleven!', 'Mi-mi-mi... ready na ’ko!']],
  'gem>stitch': [['Stitch, caption ni {product}!', 'Salamat. Hindi ko babasahin.'], ['Eto ang aking obra, Stitch.', 'Ilalagay ko sa dulo. Tulad ng lagi.']],
  'eleven>stitch': [['Stitch, voiceover ni {product}! One take!', 'One take daw. Sige, maniniwala ako.'], ['Ang ganda ng boses ko diyan, Stitch.', 'Lalakasan ko ’yung music. Joke.']],
  'stitch>tok': [['Tok, tapos na si {product}. Post mo na.', 'Slay! FYP, here we come!'], ['Eto na, Tok. Huwag mo i-flop.', 'Flop? Not in my era.']],
  'stitch>shoppy': [['Shoppy, final video ni {product}!', 'Suki! Ilalagay ko na sa Shopee!'], ['Para sa Shopee, Shoppy.', 'Bili na, bili na! Salamat, Stitch!']],
  'stitch>pina': [['Pina, video ni {product} para sa pin!', 'Titingnan ko kung aesthetic.']],
};
// Any hand-off not listed above. {from} / {to} = the names.
export const HANDOFF_ANY = [
  ['{to}, sa’yo na si {product}!', 'Salamat, {from}!'],
  ['{product}, next desk na!', 'Got it, {from}!'],
  ['Eto na, {to}. Ingat sa kanya.', 'Ako na bahala, {from}.'],
];

// After a CAPTCHA is solved: whoever was stuck thanks Cap. [thanks, Cap's answer]
export const CAPTCHA_THANKS = [
  ['Salamat, Cap! Akala ko robot na ’ko.', 'Ako bahala. Pero bantay pa rin ako.'],
  ['Cap, you’re the GOAT!', 'Hindi ako kambing. Human ako. Verified.'],
  ['Phew! Tuloy na tayo!', 'Huwag kayong kampante. Babalik ’yan.'],
  ['Thank you, Cap and boss!', 'Si boss ang nag-drag. Ako ang sumigaw.'],
];

// Flow ran out of credits (Flo). [Flo's line, the boss's answer]
export const NOCREDIT_TALK = [
  ['Ubos na credits ko! Sino may extra?!', 'Lipat tayo ng account, diva.'],
  ['Darling, walang credits, walang pelikula!', 'Free credits lang, Flo. Next account.'],
  ['Boss! Na-cut ang budget ko!', 'Libre lang ’yon dati pa, Flo.'],
];

// Level 3 — pets. Buffer the cat naps on the busiest desk; Pixel the pigeon flies to your desk while
// a CAPTCHA waits; Credits the goldfish lives in a tank whose water IS the Flow credit level.
export const PETS = {
  buffer: {
    // arriving on a busy desk: [cat line, desk owner's answer]; {name} = the owner, {cat} = Buffer
    visit: [
      ['Purr. Busy ka, {name}? Dito ako.', 'Buffer, umalis ka sa keyboard ko!'],
      ['Meow. Mainit dito sa desk mo.', 'Kasi nagre-render ako, {cat}!'],
      ['*higa sa mouse*', '{cat}, kailangan ko ’yan!'],
      ['Meow. Ikaw pinakamasipag ngayon.', 'Salamat... pero umalis ka pa rin.'],
      ['Purrrr...', 'Sige na nga, five minutes lang, {cat}.'],
    ],
    nap: ['Zzz... purr...', 'Meow. (Huwag kang maingay.)', '*stretch*', 'Purr. Ang init ng desk.'],
    idle: ['Meow. Nasaan pagkain ko, boss?', '*naglalakad lang*', 'Meow? Walang busy? Tulog na lang.'],
  },
  pixel: {
    alarm: ['Coo! CAPTCHA, boss!', 'Coo coo! Bilis!', 'Prrr! I-drag mo na!', 'Coo! Hindi ako robot!'],
    idle: ['Coo. Walang CAPTCHA. Boring.', 'Prrr... bantay lang.', 'Coo? May tinapay ba?'],
    home: ['Coo! Ayos!', 'Prrr. Balik sa bantay.'],
  },
  credits: {
    full: ['Glub glub. Puno pa tubig ko!', 'Blub. Swimming in credits.', 'Glub. Ako ang pinakamayaman dito.'],
    empty: ['Glub... ubos ang tubig!', '*flop flop*', 'Blub... credits, please...'],
  },
};

// Level 4 — moods from a real streak today. [worker line, boss answer]; {streak} = how many in a row.
export const MOODS = {
  happy: [
    ['On a roll ako today! {streak} sunod-sunod!', 'Ayan! Tuloy mo lang.'],
    ['{streak} in a row. Walang mintis.', 'Sino ka at ano ginawa mo sa staff ko?'],
    ['Hindi ako mapigilan ngayon!', 'Sige, pero huwag kang mayabang.'],
    ['Ang ganda ng takbo ko ngayon!', 'Huwag mong i-jinx.'],
  ],
  stressed: [
    ['Bakit ayaw gumana?! {streak} sablay na!', 'Relax. Retry lang ’yan.'],
    ['Sunod-sunod na sablay... kape pa.', 'Isang kape, isang retry.'],
    ['Hindi ako ang problema. Ang internet.', 'Ganyan din sabi mo kahapon.'],
    ['Pahinga muna ako, ha?', 'Pagkatapos ng isang take pa.'],
  ],
};

// A real daily milestone (today's board). {count} = the number reached, {what} = what it counts.
export const MILESTONES = [
  '{count} {what} today! Pizza party!',
  '{count} {what} na! Ang sipag natin!',
  'Wow, {count} {what} today! Palakpakan!',
];

// December (month 11): seasonal banter. [speaker, line, boss answer]
export const SEASON = {
  11: [
    ['tok', 'Boss, Christmas sale content na!', 'Ready na ang 12.12, Tok.'],
    ['banana', 'Pwede bang Noche Buena ang snack ko?', 'Saging pa rin, Banana?'],
    ['stitch', 'Pasko na pero nagre-render pa rin ako.', 'Merry render-mas, Stitch.'],
    ['gem', 'Isang tula para sa Pasko...', 'Caption muna, Gem.'],
    ['cap', 'Kahit si Santa, CAPTCHA-check ko.', 'Ho ho ho... human ba ’yan?'],
    ['rica', 'Boss, may 13th month ba?', 'Pag nag-viral tayo.'],
    ['eleven', 'Ang Pasko ay sumapit~', 'Isang kanta lang, Eleven.'],
    ['flo', 'Christmas special episode, darling!', 'Free credits pa rin, Flo.'],
  ],
};

// Level 5 — the 2nd-floor Fun Floor. rooms = what someone says while in that room; back = the line
// when real work arrives and they rush back down (per worker, else backAny).
export const FUN = {
  rooms: {
    coffee: ['Pangatlong kape ko na ’to.', 'Barista, extra shot please!', 'Kape is life.', 'Decaf? Ano ’yon?'],
    gaming: ['GG ez!', 'Lag! Hindi ako talo!', 'Isang round pa!', 'Sino nag-unplug ng controller ko?!'],
    karaoke: ['♪ My way~ ♪', '♪ Ikaw lang ang mamahalin~ ♪', 'Sino next? Ako ulit!', '98 points! Pang-Broadway!'],
    pantry: ['Sino kumain ng ulam ko?!', 'Nom nom nom.', 'May leftover pa ba?', 'Snack time is anytime.'],
    pingpong: ['Pok! Pok! Point!', 'Smash!', 'Out ’yon! Out!', 'Isa pa, best of five!'],
    nap: ['Zzz... five more minutes...', 'Huwag akong gisingin.', 'Zzz... render... zzz...'],
    rooftop: ['Ang ganda ng view.', 'Fresh air muna.', 'Sunset vibes.', 'Dito ako nag-iisip... ng wala.'],
    lounge: ['Chika muna tayo.', 'Sino may barya? Pang-vending.', 'Claw machine, ako na bahala!', 'Ang lambot ng sofa, ayoko na tumayo.'],
  },
  back: {
    tok: ['GG, may post na!', 'Pause! Pause! Trabaho na!'],
    stitch: ['Five more minutes... hindi na? Sige.', 'Ayan na naman ang trabaho.'],
    banana: ['Teka, bitbit ko ’tong snack!', 'Saging, sama ka sa’kin!'],
    eleven: ['Encore mamaya! May recording!', 'Ang show ay dapat magpatuloy!'],
    gem: ['Tinawag ako ng muse!', 'Ubos na kape, simula na tula.'],
    flo: ['Darling, may shoot ako!', 'Places, everyone!'],
  },
  backAny: ['Ay, may trabaho na!', 'Balik trabaho!', 'Nandiyan na!'],
};

// Level 6: visitors. The Freelancer is YOUR AI agent (MCP): it only shows up on real tool calls.
// {name} = the desk's worker, {tool} = the real tool it just used.
export const FREELANCER = {
  hello: [
    ['Welcome po! Sign in muna sa logbook.', 'Freelancer lang po, boss ang nag-hire sa’kin.'],
    ['Ay, ikaw na naman! May ID ka?', 'AI po ako. Ang ID ko ay vibes.'],
    ['Sino ka? Bagong empleyado?', 'Contractor po. Mas mabilis, walang overtime pay.'],
  ],
  work: ['Ako na bahala dito.', '{tool}... done-ish.', 'Isang tool call lang ’to.', 'Hindi ako napapagod. Perks ng AI.', 'Sandali, nag-iisip ako... tapos na.'],
  react: {
    gem: ['Ikaw na naman sumulat ng caption? Akin ’yan!', 'Hmp. Sana kasing-ganda ng akin ’yang caption mo.'],
    rica: ['Paki-log ng ginawa mo, ha.', 'Walang chismis sa’yo, robot ka.'],
    stitch: ['Ikaw na mag-edit? Sige, matutulog na ’ko.', 'Galingan mo, may kape ako dito.'],
    pina: ['Font mo? Ipakita mo muna.', 'Aesthetic ba ’yan o AI lang?'],
    shoppy: ['Suki ka na ba? Bili ka na rin!', 'Ikaw na mag-sync, ako na mag-benta.'],
    scenia: ['Action! ...Ay, ikaw lang pala.', 'Sige, ikaw na ang direktor ngayon.'],
    clip: ['*snip*... ikaw na rin mag-snip?', '...okay.'],
  },
  reactAny: ['Uy, sino nag-hire dito?', 'Bagong kasama? Ganda ng laptop mo.', 'Libre ka ba mamaya? Joke.'],
  bye: ['Ingat po! Balik ka ha.', 'Bye, Freelancer! Pakisabi kay boss, bawas sweldo mo.', 'Sige na, umuwi ka na sa server mo.'],
};
// Couriers: things that really arrived from outside. {product}, {source}.
export const COURIER = {
  drop: ['Delivery from {source}!', 'Padala po galing {source}.', 'Pakipirmahan po: {product}.', 'Bagong dating: {product}!'],
  thanks: {
    rica: ['Salamat! Ilo-log ko na.', 'Ayan, may bagong chika... este, product.'],
    shoppy: ['Suki! Salamat sa video!', 'Bagong stock! Bili na!'],
    pina: ['Link? Sana aesthetic ’yan.', 'Salamat. Ipi-pin ko na.'],
  },
  thanksAny: ['Salamat po!', 'Ayos, dumating na.'],
  pickup: {
    shoppy: ['Ihatid mo ’to sa phone site, bilis!', 'Para sa mga suki ’yan, ingat!'],
    pina: ['Dalhin mo kay Pinterest. Huwag mong tupiin!', 'Ingat sa pin, aesthetic ’yan.'],
  },
  bye: ['Next delivery!', 'Alis na po!', 'Rider out!'],
};
// Grand opening: an add-on just got switched on in the licence.
export const OPENING = {
  scenia: 'Grand opening! Lights, camera... ACTION!',
  clip: '*snip* ...the ribbon. Bukas na kami.',
  pina: 'Grand opening! Aesthetic ang desk ko.',
  shoppy: 'Grand opening! Suki, bili na!',
  boss: 'Welcome sa team! Libre ko kape... bukas.',
};

// Two staff who are both on break. {a} speaks first, {b} answers.
export const BREAK_TALK = [
  ['Pahinga muna. Deserve natin ’to.', 'Deserve mo? Ikaw pinakamabagal, {a}.'],
  ['{b}, libre mo ’ko ng kape.', 'Sa sweldo natin? Tubig muna.'],
  ['Pag dumaan si boss, kunwari busy tayo.', 'Matagal ko nang ginagawa ’yan.'],
  ['Sana walang CAPTCHA mamaya.', 'Shh! Baka marinig ka ni Cap.'],
  ['Ang tahimik ng office.', 'Walang trabaho pa. Enjoy mo na.'],
  ['{b}, may chismis ka?', 'Meron, pero sa 2nd floor ko na ikukwento.'],
  ['Ilang kape na ’to?', 'Huwag na nating bilangin.'],
  ['Pag nag-viral tayo, bakasyon tayo.', 'Sa break room ulit? Sige.'],
];
