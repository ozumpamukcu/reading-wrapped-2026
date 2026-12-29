// A small, inspectable reading list. Each line pairs a title with themes
// and an editorial introduction. No reading history goes to a model.
const catalogue = `
Anything You Want|Derek Sivers|business memoir music technology founders creativity|Sivers tells how selling his own CDs became a business.
How Music Got Free|Stephen Witt|music technology history business media innovation industry|Three unlikely figures upend the record industry.
Border|Kapka Kassabova|place history travel memoir migration voices|Kassabova follows families across the borders of Bulgaria, Greece and Turkey.
Let My People Go Surfing|Yvon Chouinard|business memoir nature founders|A climber turns a small gear workshop into Patagonia.
The Unwomanly Face of War|Svetlana Alexievich|history memoir place voices|Soviet women recount their lives on the front lines.
The Sound of a Wild Snail Eating|Elisabeth Tova Bailey|nature memoir mind|A tiny companion becomes a reason to pay close attention during a long illness.
The Door|Magda Szabó|literary family mind identity|A writer tests her housekeeper’s loyalty.
The Eighth Life|Nino Haratischwili|family place history literary generations memory politics|A Georgian family guards a secret for generations.
The Return|Hisham Matar|place family memoir history migration|A son returns to Libya in search of the story of his missing father.
The Idiot|Elif Batuman|literary love campus identity|A freshman learns how easily language, desire and email can lead her astray.
The Museum of Whales You Will Never See|Kendra Greene|travel place art|Iceland’s tiny museums open onto stories about collecting, memory and belonging.
The Hearing Trumpet|Leonora Carrington|fantasy literary art|A ninety-year-old uncovers a conspiracy at her retirement home.
The Employees|Olga Ravn|scifi literary technology ethics voices|Aboard a spaceship, small workplace confessions turn into a question about being human.
A Psalm for the Wild-Built|Becky Chambers|scifi nature comfort|A tea monk meets a robot with one simple question about human needs.
The Spear Cuts Through Water|Simon Jimenez|fantasy myth love retelling|Two warriors escort a fugitive god on a journey framed by a family story.
The Golem and the Jinni|Helene Wecker|fantasy history place migration|Two mythical strangers find each other in immigrant New York.
The Forgotten Beasts of Eld|Patricia A. McKillip|fantasy myth family|A solitary wizard and her menagerie are pulled into a royal feud.
The Penelopiad|Margaret Atwood|myth classic literary retelling|Penelope and her maids tell their side of the Odyssey.
The Blue Castle|L. M. Montgomery|classic love comfort independence|An unexpected diagnosis emboldens a woman to break every family rule.
Excellent Women|Barbara Pym|classic love literary independence|An observant single woman finds her quiet parish life invaded by intriguing neighbors.
The Enchanted April|Elizabeth von Arnim|classic travel comfort independence|Four strangers rent a castle in Italy and slowly recover their appetite for life.
The Remains of the Day|Kazuo Ishiguro|classic history literary love|An English butler looks back on what duty has cost him.
The Safekeep|Yael van der Wouden|history love mystery|A visitor disturbs the careful order of a Dutch house after the war.
The Wedding People|Alison Espach|love comfort literary|A lone hotel guest becomes an unlikely confidante to a bride.
Seven Days in June|Tia Williams|love art|Two novelists with a shared past get a second chance in Brooklyn.
The Flatshare|Beth O’Leary|love comfort|Two strangers share a bed on opposite schedules and get to know each other through notes.
Piranesi|Susanna Clarke|fantasy mystery literary|A man catalogues a flooded labyrinth while the story of his own past unravels.
If We Were Villains|M. L. Rio|campus mystery art obsession|A group of Shakespeare students carry their stage rivalries into real life.
The Likeness|Tana French|campus mystery mind obsession|An undercover detective steps into the life of a murdered double.
The Devotion of Suspect X|Keigo Higashino|mystery science|A mathematician constructs an alibi that turns a murder case inside out.
The City & the City|China Miéville|mystery scifi place|A detective follows a murder across two cities sharing the same streets.
The Last House on Needless Street|Catriona Ward|horror mystery mind|Conflicting voices circle the disappearance of a child.
Our Wives Under the Sea|Julia Armfield|horror love grief|A deep-sea mission ends, but the woman who comes home is changing.
Annihilation|Jeff VanderMeer|scifi horror nature|A biologist documents a landscape where the usual rules have stopped working.
The Mountain in the Sea|Ray Nayler|scifi nature technology ethics|An octopus discovery forces a reconsideration of language and intelligence.
The Making of the Atomic Bomb|Richard Rhodes|science history technology|Physicists race to turn a discovery into a weapon.
The Dream Machine|M. Mitchell Waldrop|technology history science innovation|Early computer scientists imagine a machine for every desk.
The Soul of a New Machine|Tracy Kidder|technology business innovation|Engineers race to build a new computer.
Small Giants|Bo Burlingham|business psychology founders|Fourteen companies choose independence over growth.
The Art of Gathering|Priya Parker|psychology business comfort|Parker shows how to bring strangers together.
The Scout Mindset|Julia Galef|mind psychology science|Galef shows how to spot flaws in your own reasoning.
The Man Who Mistook His Wife for a Hat|Oliver Sacks|mind science memoir|Clinical encounters become portraits of identity, perception and adaptation.
The Year of Magical Thinking|Joan Didion|grief memoir literary|A writer watches her mind invent new rules after a sudden loss.
H Is for Hawk|Helen Macdonald|grief memoir nature|Training a goshawk becomes a way to live alongside grief.
The Lonely City|Olivia Laing|art memoir place|A solitary spell in New York leads to the private lives of its artists.
Ways of Hearing|Damon Krukowski|music technology art media|Krukowski explores how digital sound changed listening.
A Visit from the Goon Squad|Jennifer Egan|music family literary voices creativity|Interlocking stories track the lives of musicians and their friends across decades.
The Art of Memoir|Mary Karr|art memoir creativity|A writer reveals the decisions behind a persuasive personal story.
The Rings of Saturn|W. G. Sebald|travel history literary|A walk along the English coast opens into a wandering history of the world.
The Book of Delights|Ross Gay|comfort nature literary|Short essays find unexpected pleasure in ordinary encounters.
Bluets|Maggie Nelson|poetry grief art|Fragments on the color blue accumulate into a portrait of loss and longing.
The Wild Iris|Louise Glück|poetry nature grief|A garden speaks in many voices across a season of renewal.
On a Sunbeam|Tillie Walden|graphic scifi love|A restoration crew travels through space while one member searches for a lost love.
The Best We Could Do|Thi Bui|graphic memoir family history migration generations|A daughter draws her family’s journey from Vietnam and her own path into parenthood.
Dancing Bears|Witold Szabłowski|history place voices|A reporter follows lives uprooted by the end of communism.
The Great Sea|David Abulafia|history place travel|Merchants and migrants shape the Mediterranean over centuries.
The Greeks|Roderick Beaton|history place|Beaton follows Greek culture across borders and millennia.
The Time of the Doves|Mercè Rodoreda|history family literary|A Barcelona shop assistant tries to keep her family alive through war.
The Street of Crocodiles|Bruno Schulz|literary family place|A boy’s memories turn his hometown into a strange dreamscape.
The Island of Sea Women|Lisa See|family history place generations|Two divers on Jeju Island grow apart as war reshapes their home.
The Vanishing Half|Brit Bennett|literary family generations identity|Twin sisters leave one town and choose different identities.
Exit West|Mohsin Hamid|literary migration love|Two lovers flee a civil war through mysterious doors.
The Buddha in the Attic|Julie Otsuka|migration literary voices history|Japanese women cross the Pacific to meet husbands they barely know.
In Other Words|Jhumpa Lahiri|memoir migration identity art|Lahiri starts writing in Italian and rethinks what it means to belong.
The Ungrateful Refugee|Dina Nayeri|migration voices memoir|Nayeri interweaves her own escape from Iran with other refugees’ accounts.
A Ghost in the Throat|Doireann Ní Ghríofa|literary memoir poetry grief|A young mother retraces the life of an Irish poet.
The Cost of Living|Deborah Levy|memoir art grief|Levy rebuilds her writing life after the end of a marriage.
A Swim in a Pond in the Rain|George Saunders|art literary|Saunders opens up seven Russian stories to see how they work.
The Long Way to a Small, Angry Planet|Becky Chambers|scifi comfort family|A spaceship crew becomes an unlikely family on a long voyage.
The Song of the Cell|Siddhartha Mukherjee|science history|A physician traces how cell research transformed medicine.
The Alignment Problem|Brian Christian|technology ethics science|Christian asks what machines learn from our choices and mistakes.
Uncanny Valley|Anna Wiener|technology memoir business|A young publishing assistant joins a Silicon Valley startup.
The Innovators|Walter Isaacson|technology history creativity|Collaborators turn early computing experiments into the digital world.
The Idea Factory|Jon Gertner|technology business innovation history|Scientists at Bell Labs invent the foundations of modern communications.
The Master Switch|Tim Wu|technology business history media industry politics|Wu follows the rise of monopolies in communications.
The Song Machine|John Seabrook|music media business creativity industry|Seabrook goes inside the studios that manufacture pop hits.
Meet Me in the Bathroom|Lizzy Goodman|music voices art|Musicians recall the revival of New York rock in the early 2000s.
This Is What It Sounds Like|Susan Rogers and Ogi Ogas|music mind science|A record producer explores why certain songs feel made for us.
The Creative Habit|Twyla Tharp|creativity art memoir|A choreographer shares the routines behind her work.
The Boys in the Boat|Daniel James Brown|sports history|Nine rowers from Washington compete at the 1936 Olympics.
Open|Andre Agassi|sports memoir identity|A tennis champion explains why he hated the game he mastered.
A Watermelon, a Fish and a Bible|Christy Lefteri|history family place|A woman searches for her son during the invasion of Cyprus.
The Charioteer|Mary Renault|love history literary|A wounded soldier falls for an orderly during World War II.
The Night Watchman|Louise Erdrich|family history place|A factory worker fights a government plan to dissolve his tribe.
Bitter Orange|Claire Fuller|mystery literary|A researcher becomes absorbed in a couple living downstairs.
The Essex Serpent|Sarah Perry|history mystery nature|A widow investigates rumors of a creature in the marshes.
The Rest Is Noise|Alex Ross|music history politics art culture|Ross follows twentieth-century composers through revolutions, exile and war.
The Orientalist|Tom Reiss|history empire migration identity place investigation|A biographer follows a writer from Baku through a maze of invented identities.
The Fall of the Ottomans|Eugene Rogan|history empire politics place|Rogan traces how the First World War remade the Middle East.
The Black Sea|Neal Ascherson|travel history place empire migration|A journey around the Black Sea uncovers centuries of trade and displacement.
The Return of a King|William Dalrymple|history empire politics|Afghan accounts recast Britain’s disastrous invasion of Afghanistan.
The Books of Jacob|Olga Tokarczuk|literary history voices empire identity|A religious leader crosses borders and faiths in eighteenth-century Europe.
The Map of Salt and Stars|Zeyn Joukhadar|literary migration family place travel|Two journeys across the Middle East echo each other eight centuries apart.
A Strangeness in My Mind|Orhan Pamuk|literary place history cities family memory|An Istanbul street vendor watches his city change over four decades.
The Great Believers|Rebecca Makkai|literary grief family generations art|The lives of friends in Chicago’s art scene reverberate across decades.
The Archive of Alternate Endings|Lindsey Drager|literary generations family memory|A recurring comet links siblings and stories across centuries.
The Hare with Amber Eyes|Edmund de Waal|memoir art history memory generations family|A collection of miniature sculptures leads a potter through his family’s scattered history.
The Piano Shop on the Left Bank|Thad Carhart|music memoir art creativity cities|A Paris piano repair shop draws an adult beginner back to music.
Major Labels|Kelefa Sanneh|music business culture media history|Seven genres tell the story of how listeners form musical tribes.
Perfecting Sound Forever|Greg Milner|music technology history innovation media|Milner follows the engineers who changed what a recording could sound like.
The Sound of the City|Charlie Gillett|music history industry culture|A history of rock and roll follows the independent labels that shaped it.
The Creative Gene|Hideo Kojima|creativity art technology memoir culture|A game designer revisits the books and films that shaped his worlds.
Creativity, Inc.|Ed Catmull|business founders art creativity technology memoir|A Pixar cofounder describes how his team made unfinished ideas safe to share.
The Everything Store|Brad Stone|technology business founders investigation industry|Stone investigates how Amazon grew from an online bookstore into a retail empire.
The Box|Marc Levinson|business history innovation industry|A shipping container transforms ports, factories and the price of moving goods.
The Power Broker|Robert Caro|cities history politics investigation place|Robert Moses reshapes New York without winning public office.
Chip War|Chris Miller|technology industry history politics business|The struggle to manufacture tiny chips redraws global power.
The Warmth of Other Suns|Isabel Wilkerson|history migration voices identity cities|Three people leave the American South and build new lives far from home.
The Spirit Catches You and You Fall Down|Anne Fadiman|migration family science ethics identity|A child’s illness brings a Hmong family and an American hospital into conflict.
The Gene|Siddhartha Mukherjee|science history family ethics|A physician traces heredity through his family and the history of genetics.
The Dispossessed|Ursula K. Le Guin|scifi politics ethics science|A physicist leaves an anarchist moon to visit its wealthy neighboring planet.
Kindred|Octavia E. Butler|scifi history family generations|A writer is pulled into the past to save an ancestor who enslaves others.
A Memory Called Empire|Arkady Martine|scifi empire politics mystery identity|An ambassador investigates her predecessor’s death inside an empire she admires.
The Goblin Emperor|Katherine Addison|fantasy politics comfort identity|A neglected son unexpectedly inherits a throne and a hostile court.
The Adventures of Amina al-Sirafi|Shannon Chakraborty|fantasy myth travel history|A retired pirate returns to the Indian Ocean for one dangerous rescue.
The Tainted Cup|Robert Jackson Bennett|fantasy mystery investigation nature|A detective investigates a murder by a tree in an empire besieged by leviathans.
The Haunting of Hill House|Shirley Jackson|horror mind mystery|A lonely woman joins a small team investigating an unsettling old house.
The Appeal|Janice Hallett|mystery voices investigation|Emails from a theater group hold the clues to a murder.
The Talented Mr. Ripley|Patricia Highsmith|mystery obsession identity classic|A young American in Italy grows dangerously attached to someone else’s life.
Possession|A. S. Byatt|literary love campus obsession poetry mystery|Two scholars uncover a secret correspondence between Victorian poets.
The Transit of Venus|Shirley Hazzard|literary love family history|Two Australian sisters navigate the long consequences of love in postwar England.
Writers & Lovers|Lily King|literary grief love creativity|A waitress tries to finish her first novel while mourning her mother.
The Friend|Sigrid Nunez|literary grief art nature|A writer inherits a Great Dane after a friend’s death.
The Faraway Nearby|Rebecca Solnit|memoir grief memory creativity family|A harvest of apricots prompts reflections on a mother’s fading memory.
The Anthropocene Reviewed|John Green|memoir science culture nature|Green reviews everyday fragments of human life on a five-star scale.
The End of Everything|Katie Mack|science|A cosmologist explores five ways the universe might end.
An Immense World|Ed Yong|nature science mind|A tour of animal senses reveals worlds humans cannot perceive.
The Argonauts|Maggie Nelson|memoir identity family independence|Nelson writes about language, intimacy and the family she builds.
`.trim().split('\n').map(row=>{
  const [title,author,topics,copy]=row.split('|')
  return {title,author,tags:topics.split(' '),copy}
})
const themes={
  empire:'empires|ottoman|osmanlı|colonialism|imperialism|colonial|postcolonial|imperium',
  culture:'pop culture|cultural criticism|cultural history|popular culture|kültür',
  politics:'politics|government|political science|political|geopolitics|democracy|demokrasi|siyaset|politik',
  memory:'memory|memories|collective memory|hatıra|hafıza|erinnerung',
  cities:'cities|urban|urbanism|new york|istanbul|city planning|şehir',
  investigation:'journalism|investigative|true crime|reportage|gazetecilik',
  industry:'industry|industries|corporate history|supply chain|monopoly|record labels|endüstri',
  migration:'migration|immigration|refugees|diaspora|exile|göç|einwanderung',
  founders:'entrepreneurship|founder|startup|girişimcilik',
  sports:'sports|basketball|tennis|football|running|sport',
  identity:'identity|belonging|kimlik|identität',
  creativity:'creativity|creative process|yaratıcılık',
  ethics:'ethics|etik|ethik',
  innovation:'innovation|invention|buluş',
  voices:'oral history|sözlü tarih',
  media:'media|streaming|record industry|digital music',
  generations:'generations|generational|kuşaklar|generationen',
  obsession:'obsession|takıntı',
  retelling:'retelling|retellings',
  independence:'independence|özgürlük',
  business:'shoe dog|entrepreneur|business|venture capital|startup|company|negotiat|management|leadership|steve jobs|founder|investing|silicon valley|finance|ceo|never split',
  technology:'teknoloji|yapay zeka|ai superpowers|artificial intelligence|computing|algorithm|computer|machine learning|digital|openai|technology|streaming',
  music:'müzik|musik|music|just kids|song|patti smith|daisy jones|limited edition of one|rock and roll|listening',
  memoir:'anı|otobiyografi|biografie|shoe dog|just kids|memoir|autobiogra|educated|crying in h mart|born a crime|i m glad my mom died|when breath becomes air|biography|my life',
  place:'bizum rize|istanbul|ottoman|dschinns|turkey|anadolu|türkiye|pamuk|migration|immigrant|elif shafak|elif şafak',
  grief:'yas |grief|death|mourning|crying in h mart|loss|didion',
  history:'history|geschichte|ottoman|tarih|historical|empire|world war|kristin hannah|all the light|sapiens|politic|democracy|culture|country|how to lose a country|hilary mantel',
  travel:'travel|journey|flights|odyssey|geography|paul theroux|bill bryson',
  science:'science|physics|biology|brain|quantum|evolution|neuro|carl sagan|hawking|mathematics',
  psychology:'psychology|thinking|habit|productiv|self help|never split|influence|talk to|money|mindset|cal newport|james clear',
  mind:'body keeps|mind|brain|psycholog|trauma|therapy|mental|freud|bell jar|sylvia plath|dostoev|kafka',
  family:'aile|familie|dschinns|little women|blue sisters|family|sisters|mother|father|generations|pachinko|homegoing|house of the spirits|gabriel garcia',
  art:'art |creative|just kids|artist|cinema|writing|photogra|painting|hollywood|seven husbands',
  love:'aşk|liebe|romance|romant|love|normal people|rooney|pride and prejudice|emily henry|happy place|colleen hoover|ali hazelwood|abby jimenez|bridgerton|it ends with us|beach read|red white|jane austen|taylor jenkins',
  literary:'literature|roman|literary|novel|rooney|dschinns|flights|blue sisters|plath|pamuk|tokarczuk|murakami|monica wood|woolf|sylvia|han kang|elif|sartre|camus|donna tartt|baldwin|zadie smith|virginia woolf',
  classic:'austen|classic|little women|dickens|bronte|tolstoy|orwell|wilde|shakespeare|dostoev|jane eyre|emma |anne of green gables|wuthering heights',
  myth:'circe|achilles|odyssey|homer|myth|iliad|percy jackson|gods|goddess|madeline miller',
  campus:'secret history|bunny|ninth house|university|academia|college|babel',
  fantasy:'fantasy|magic|witch|dragon|sarah j maas|fourth wing|thorns and roses|night circus|harry potter|tolkien|sanderson|fanta|kingdom|fae |throne|r f kuang|y arros|yarros|holly black|game of thrones|prince|hobb',
  mystery:'polisiye|krimi|murder|mystery|detective|thriller|secret history|agatha christie|gillian flynn|girl on the train|silent patient|housemaid|freida mcfadden|gone girl|crime|sherlock',
  scifi:'bilim kurgu|sci fi|science fiction|dune |asimov|space|hunger games|dystopia|1984|andy weir|project hail mary|martian|le guin|three body|cyberpunk|octavia butler',
  horror:'horror|haunt|dracula|stephen king|gothic|frankenstein|shirley jackson|ghost|vampire',
  comfort:'cozy|comfort|coffee|midnight library|bookshop|cafe |kitchen|feel good|cat |matt haig',
  nature:'nature|forest|ocean|ecology|climate|garden|animals|bird|braiding sweetgrass',
  graphic:'manga|comic|graphic|heartstopper|one piece|naruto|volume |vol |marvel|batman',
  poetry:'poem|poetry|şiir|mary oliver|rupi kaur|rumi|louise gluck'
}
export const normalize=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const aliases={'the rest is noise':['gerisi gurultu'],'the fall of the ottomans':['osmanlinin cokusu'],'a strangeness in my mind':['kafamda bir tuhaflik'],'the dispossessed':['mulksuzler'],'the door':['az ajto','kapi'],'the idiot':['budala'],'the return':['donus'],'border':['sinir'],'the eighth life':['das achte leben'],'the remains of the day':['gunden kalanlar'],'the penelopiad':['penelopeia'],'the employees':['ansatte'],'the year of magical thinking':['sihirli dusunme yili'],'how music got free':['muzik nasil bedava oldu']}

// Book-level editorial tags cover editions with a short title and no synopsis.
const profiles={
  'how to lose a country':'politics culture history',
  'modernlesen turkiyenin tarihi':'empire history politics place',
  'the silkworm':'mystery investigation',
  'project hail mary':'scifi science technology',
  'the martian':'scifi science technology',
  'dune':'scifi politics empire nature','mistborn':'fantasy politics independence',
  'the lord of the rings':'fantasy myth travel','the way of kings':'fantasy politics empire',
  'the handmaid s tale':'scifi politics independence literary',
  'educated':'memoir independence family identity','born a crime':'memoir identity politics family',
  'homegoing':'history literary family generations migration','the kite runner':'family history migration literary',
  'a little life':'literary grief family mind','klara and the sun':'scifi literary ethics technology',
  'the midnight library':'comfort literary mind','conversations with friends':'literary love identity campus',
  'tomorrow and tomorrow and tomorrow':'technology creativity literary art',
  'the goldfinch':'literary art obsession grief','bunny':'campus horror literary',
  'the silent patient':'mystery obsession mind','gone girl':'mystery love mind',
  'bad blood':'business founders investigation technology ethics','the hard thing about hard things':'business founders technology memoir',
  'empire of ai':'industry business politics investigation technology ethics',
  'the thinking machine':'innovation founders industry technology business',
  'thinking fast and slow':'psychology mind science','atomic habits':'psychology mind',
  'this is your brain on music':'music science mind',
  'crying in h mart':'memoir grief music family identity','the creative act':'creativity art music',
  'the island of missing trees':'place family memory literary history',
  'the god of small things':'family place history literary identity',
  'one hundred years of solitude':'family generations literary history place memory',
  'the unbearable lightness of being':'politics love literary identity',
  'der steppenwolf':'classic literary mind identity','steppenwolf':'classic literary mind identity',
  'there are rivers in the sky':'history place literary family memory',
  'mujeres del alma mia':'memoir identity independence',
  'limited edition of one':'music art memoir creativity',
  'the name of the rose':'mystery history literary',
  'normal people':'literary love campus identity','the bell jar':'literary mind independence',
  'pride and prejudice':'classic love independence family','emma':'classic love independence',
  'the secret history':'campus literary mystery obsession','yellowface':'literary art identity',
  'little women':'classic family independence creativity','the night circus':'fantasy love art',
  'the odyssey':'myth classic travel','circe':'fantasy myth retelling independence',
  'happy place':'comfort love','blue sisters':'family grief literary',
  'shoe dog':'business founders memoir sports industry','just kids':'memoir music art creativity',
  'how music works':'art music creativity media culture',
  'ai superpowers':'technology innovation business','never split the difference':'business psychology',
  'bizum rize':'voices place history politics','dschinns':'literary migration family generations identity',
  'flights':'travel literary','yas':'grief mind','ottoman odyssey':'place history travel voices empire migration',
  'istanbul':'place memoir history cities memory','you have not yet heard your favourite song':'media music technology industry',
  'the body keeps the score':'mind psychology science','pachinko':'family generations migration history',
  'the song of achilles':'myth retelling love','the great gatsby':'classic literary love',
  'the seven husbands of evelyn hugo':'literary love art','1984':'scifi literary',
  'the hobbit':'fantasy travel','the house of the spirits':'generations family literary history'
}
const topics={
  empire:'the legacies of empires',culture:'cultural history',politics:'political change',
  memory:'personal memory',cities:'city life',investigation:'investigative reporting',industry:'how industries change',
  business:'business stories',technology:'technology',music:'music',memoir:'memoirs',
  place:'how places shape people',grief:'stories about loss',history:'history',travel:'travel writing',
  science:'science',psychology:'human behavior',mind:'the workings of the mind',
  family:'family ties',art:'the lives of artists',love:'love stories',literary:'literary fiction',
  classic:'classic novels',myth:'mythology',campus:'campus novels',fantasy:'fantasy',
  mystery:'mysteries',scifi:'science fiction',horror:'horror',comfort:'comfort reads',
  nature:'nature writing',graphic:'graphic novels',poetry:'poetry',migration:'life between cultures',
  founders:'founder stories',sports:'sports',identity:'identity and belonging',creativity:'the creative process',
  innovation:'the people behind inventions',ethics:'ethical dilemmas',voices:'stories told in many voices',
  media:'how technology shapes culture',generations:'families across generations',obsession:'obsession',retelling:'myths retold',
  independence:'stories of independence'
}
const clues={
  founders:'start a company|founded|founder|entrepreneur|start up|girişimci|unternehmen gründ',
  migration:'immigrant|refugee|emigration|migration|diaspora|exile|göçmen|mülteci|auswander|einwander|gastarbeiter',
  family:'family|siblings|familie|geschwister|aile|kardeş',
  generations:'generations|generational|kuşaklar|nesiller|generationen',
  music:'musician|musical|songs|recording studio|rock band|müzik|musik',
  media:'music industry|record labels|streaming|record industry|social media',
  identity:'belonging|identity|identität|kimlik|aidiyet',
  creativity:'creative process|artistic process|creativity|yaratıcılık',
  voices:'oral history|interviews|voices|polyphonic|sözlü tarih|çok sesli',
  campus:'university|campus|college students|boarding school|üniversite',
  ethics:'ethical|ethics|moral dilemma',technology:'artificial intelligence|machine learning|software|computing|yapay zeka',
  sports:'athlete|basketball|tennis|marathon|olympics',
  grief:'grief|bereavement|mourning|trauer|kayıp',
  retelling:'retelling|reimagining|reimagines',myth:'mythology|greek myth|mythological',
  innovation:'inventors|innovation|inventions',mystery:'murder|detective|investigation',
  obsession:'obsession|obsessed|obsessive',nature:'wildlife|natural world|ecology',
  place:'hometown|homeland|heimat|memleket',love:'love story|fall in love|romance|liebesgeschichte'
}
function pattern(text){
  return text.split('|').map(part=>normalize(part)).filter(Boolean)
}
const genreMap=Object.entries(themes).map(([tag,terms])=>[tag,pattern(terms)])
const clueMap=Object.entries(clues).map(([tag,terms])=>[tag,pattern(terms)])
function lookup(text,dict){
  const words=' '+normalize(text)+' '
  return dict.filter(([,terms])=>terms.some(t=>words.includes(' '+t+' '))).map(([tag])=>tag)
}
export function extractTopics(genres,description){
  return [...new Set([...lookup(genres.join(' '),genreMap),...lookup(description,clueMap)])]
}
const titleKey=title=>normalize(title.split(':')[0].split(' (')[0])
const byTitle=new Map(catalogue.map(book=>[titleKey(book.title),book]))
export function catalogueSummary(book){
  const key=titleKey(book.title)
  return catalogue.find(b=>titleKey(b.title)===key&&normalize(b.author)===normalize(book.author))?.copy
}
function tagsFor(b){
  const key=titleKey(b.title)
  const known=byTitle.get(key)
  const base=(known&&(!b.author||normalize(known.author)===normalize(b.author))&&known.tags) || (Object.hasOwn(profiles,key)?profiles[key].split(' '):lookup([b.title,b.author].join(' '),genreMap))
  return [...new Set([...base,...lookup(b.shelves,genreMap),...(b.topics||[])])].filter(t=>Object.hasOwn(topics,t))
}
function features(books,favorite){
  const sources=new Map()
  const finished=books.filter(b=>!b.reading)
  // An explicit rating below four never feeds the recommender. Unrated
  // books are evidence only when no strong or selected favorite is visible.
  const rated=finished.some(b=>[4,5].includes(b.rating))
  const hasSignal=rated||finished.some(b=>!b.rating&&b.title===favorite)
  const excluded=new Set(finished.filter(b=>b.rating>0&&b.rating<4).map(b=>titleKey(b.title)))
  for(const b of finished){
    const key=titleKey(b.title)
    const chosen=b.title===favorite
    if(excluded.has(key)||hasSignal&&![4,5].includes(b.rating)&&(rated||!chosen))continue
    const strength=(b.rating===5?1.8:b.rating===4?1.4:1)+(chosen?.35:0)
    const tags=tagsFor(b)
    if(!tags.length||sources.get(key)?.strength>=strength)continue
    sources.set(key,{title:b.title.split(':')[0].split(' (')[0],key,tags,strength,liked:hasSignal})
  }
  return [...sources.values()]
}
// The catalogue supplies document frequencies. Rare themes carry more
// information than a broad label shared by dozens of otherwise unrelated books.
const weights=new Map(Object.keys(topics).map(tag=>{
  const frequency=catalogue.filter(b=>b.tags.includes(tag)).length
  return [tag,1+Math.log((catalogue.length+1)/(frequency+1))]
}))
const mass=tags=>tags.reduce((sum,t)=>sum+(weights.get(t)||1),0)
function cosine(tags,other,shared){
  return mass(shared)/Math.sqrt(mass(tags)*mass(other))
}
// Use a concrete phrase when two matching themes describe the same interest.
const combinations=[
  ['music media','how recording changes what we hear'],
  ['music industry','the business behind music'],
  ['music history','music as cultural history'],
  ['music creativity','how songs are made'],
  ['technology media','how technology shapes culture'],
  ['technology business','the companies behind new technology'],
  ['technology innovation','how inventions take shape'],
  ['technology industry','the people behind tech industries'],
  ['industry history','industries that changed daily life'],
  ['founders memoir','founders telling their own stories'],
  ['founders creativity','building creative companies'],
  ['business founders','how companies get started'],
  ['sports memoir','life behind athletic success'],
  ['art creativity','how artists work'],
  ['art memoir','artists writing about their lives'],
  ['retelling myth','new readings of old myths'],
  ['empire history','the legacies of empires'],
  ['politics history','the lives behind political change'],
  ['identity migration','belonging between cultures'],
  ['family generations','family histories across generations'],
  ['place history','how history shapes a place'],
  ['place memoir','places remembered through memoir'],
  ['voices history','history told by witnesses'],
  ['cities memory','how cities live in memory'],
  ['literary history','intimate stories set against history'],
  ['literary family','novels about complicated families'],
  ['love independence','love and personal freedom'],
  ['mind science','the science of the mind'],
  ['scifi science','science fiction grounded in research'],
  ['mystery campus','secrets in academic circles']
].map(([tags,label])=>({tags:tags.split(' '),label}))
const genreAnchors=new Set(['fantasy','scifi','mystery','horror','poetry','graphic'])
function explanation(topicsHere,topic){
  const pair=combinations.find(c=>c.tags.includes(topic)&&c.tags.every(t=>topicsHere.includes(t)))
  return 'for your interest in '+(pair?.label||topics[topic])
}
function taste(books,favorite){
  const sources=features(books,favorite)
  const anchored=sources.filter(b=>b.tags.some(t=>genreAnchors.has(t)))
  const genres=new Set(anchored.flatMap(b=>b.tags.filter(t=>genreAnchors.has(t))))
  const liked=new Map(),disliked=new Map()
  const add=(map,tag,amount)=>map.set(tag,(map.get(tag)||0)+amount)
  for(const source of sources){
    for(const tag of source.tags)add(liked,tag,source.strength/Math.sqrt(source.tags.length))
  }
  // Weak ratings can reduce a match, but never introduce a recommendation.
  for(const b of books){
    if(b.reading||!b.rating||b.rating>=4)continue
    const tags=tagsFor(b)
    for(const tag of tags)add(disliked,tag,(4-b.rating)*.45/Math.sqrt(tags.length))
  }
  // Repeated evidence matters, with diminishing returns for a crowded genre.
  const affinity=t=>Math.log1p(liked.get(t)||0)-.7*Math.log1p(disliked.get(t)||0)
  return {sources,affinity,genres,genreShare:anchored.length/Math.max(1,sources.length)}
}

function best(profile,blocked,placed){
  const {sources,affinity}=profile
  const seen=' '+normalize([blocked,...placed.map(b=>b.title)].join(' '))+' '
  const used=new Set(placed.map(b=>b.source))
  const usedTopics=new Set(placed.map(b=>b.topic))
  const options=[]
  for(const book of catalogue){
    const key=normalize(book.title)
    if([key,...(aliases[key]||[])].some(x=>seen.includes(' '+x+' ')))continue
    const evidence=[]
    for(const source of sources){
      const shared=book.tags.filter(t=>source.tags.includes(t))
      if(!shared.length)continue
      // A generic secondary theme such as travel is weak evidence by itself.
      const isolated=shared.length===1&&source.tags.length>1
      const minor=isolated&&shared[0]!==source.tags[0]&&shared[0]!==book.tags[0]
      const match=cosine(book.tags,source.tags,shared)*source.strength*(minor ? .46 : isolated ? .76 : 1)
      evidence.push({source,shared,match})
    }
    if(!evidence.length)continue
    evidence.sort((a,b)=>b.match-a.match)
    const first=evidence[0]
    // Give extra weight to a second favorite explaining a different part of
    // the book. Two copies of the same signal should not earn this bonus.
    const bridge=evidence.find(e=>e.match>=first.match*.42&&e.shared.some(t=>!first.shared.includes(t)))
    const coverage=book.tags.reduce((n,t)=>n+affinity(t)*weights.get(t),0)/mass(book.tags)
    const focused=book.tags.some(t=>profile.genres.has(t))
    const fit=focused?1:1-.78*profile.genreShare
    const secondary=first.shared.length===1&&first.source.tags.length>1&&first.shared[0]!==first.source.tags[0]
    const depth=secondary&&!bridge ? .62 : 1
    const relevance=(first.match+.55*coverage+.52*(bridge?.match||0))*fit*depth
    if(relevance<=0)continue
    const similarity=Math.max(0,...placed.map(p=>cosine(book.tags,p.tags,book.tags.filter(t=>p.tags.includes(t)))))
    const sameAuthor=placed.some(p=>p.author===book.author)
    const lead=evidence.find(e=>!used.has(e.source.key)&&e.match>=first.match*.68)||first
    const topicsHere=lead.shared.slice().sort((a,b)=>{
      const value=t=>(usedTopics.has(t) ? .4 : 1)*weights.get(t)*Math.max(.1,affinity(t))
      return value(b)-value(a)
    })
    const topic=topicsHere[0]
    const strength=relevance*(1-.56*similarity)*(sameAuthor ? .35 : 1)
    const score=strength*(usedTopics.has(topic) ? .7 : 1)*(used.has(lead.source.key) ? .62 : 1)
    options.push({book,score,lead,topic,bridge,topicsHere})
  }
  options.sort((a,b)=>b.score-a.score)
  const top=options[0]
  if(!top)return
  const pick=options.find(o=>!used.has(o.lead.source.key)&&!usedTopics.has(o.topic)&&o.score>=top.score*.6)||top
  const {book,score,lead,topic,bridge,topicsHere}=pick
  let why=explanation([...topicsHere,...(bridge?.shared||[])],topic)
  if(!placed.length&&lead.source.liked){
    const second=bridge?.source
    const both=second&&second.key!==lead.source.key&&lead.source.title.length+second.title.length<=49
    why='because you liked '+lead.source.title+(both?' and '+second.title:'')
  }else if(placed.some(p=>p.why===why))why='more like '+lead.source.title
  return {...book,score,topic,source:lead.source.key,why}
}
export function picks(books,favorite,blocked=''){
  const selected=[]
  const profile=taste(books,favorite)
  const exclude=[blocked,...books.map(b=>b.title)].join('\n')
  while(selected.length<3){
    const pick=best(profile,exclude,selected)
    if(!pick)break
    selected.push(pick)
  }
  return selected
}
export function swapPick(current,index,books,favorite,blocked,skipped){
  const exclude=[blocked,...books.map(b=>b.title),...skipped,current[index].title].join('\n')
  const replacement=best(taste(books,favorite),exclude,current.filter((_,i)=>i!==index))
  if(!replacement)return false
  skipped.push(current[index].title)
  current[index]=replacement
  return true
}
