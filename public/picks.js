// A small, inspectable reading list. Each line pairs a title with themes
// and an editorial introduction. No reading history goes to a model.
const catalogue = `
Anything You Want|Derek Sivers|business memoir music technology|Sivers tells how selling his own CDs became a business.
How Music Got Free|Stephen Witt|music technology history business|Three unlikely figures upend the record industry.
Border|Kapka Kassabova|place history travel memoir|Kassabova follows families across the borders of Bulgaria, Greece and Turkey.
Let My People Go Surfing|Yvon Chouinard|business memoir nature|A climber turns a small gear workshop into Patagonia.
The Unwomanly Face of War|Svetlana Alexievich|history memoir place|Soviet women recount their lives on the front lines.
The Sound of a Wild Snail Eating|Elisabeth Tova Bailey|nature memoir mind|A tiny companion becomes a reason to pay close attention during a long illness.
The Door|Magda Szabó|literary family mind|A writer tests her housekeeper’s loyalty.
The Eighth Life|Nino Haratischwili|family place history literary|A Georgian family guards a secret for generations.
The Return|Hisham Matar|place family memoir history|A son returns to Libya in search of the story of his missing father.
The Idiot|Elif Batuman|literary love campus|A freshman learns how easily language, desire and email can lead her astray.
The Museum of Whales You Will Never See|Kendra Greene|travel place art|Iceland’s tiny museums open onto stories about collecting, memory and belonging.
The Hearing Trumpet|Leonora Carrington|fantasy literary art|A ninety-year-old uncovers a conspiracy at her retirement home.
The Employees|Olga Ravn|scifi literary technology|Aboard a spaceship, small workplace confessions turn into a question about being human.
A Psalm for the Wild-Built|Becky Chambers|scifi nature comfort|A tea monk meets a robot with one simple question about human needs.
The Spear Cuts Through Water|Simon Jimenez|fantasy myth love|Two warriors escort a fugitive god on a journey framed by a family story.
The Golem and the Jinni|Helene Wecker|fantasy history place|Two mythical strangers find each other in immigrant New York.
The Forgotten Beasts of Eld|Patricia A. McKillip|fantasy myth family|A solitary wizard and her menagerie are pulled into a royal feud.
The Penelopiad|Margaret Atwood|myth classic literary|Penelope and her maids tell their side of the Odyssey.
The Blue Castle|L. M. Montgomery|classic love comfort|An unexpected diagnosis emboldens a woman to break every family rule.
Excellent Women|Barbara Pym|classic love literary|An observant single woman finds her quiet parish life invaded by intriguing neighbors.
The Enchanted April|Elizabeth von Arnim|classic travel comfort|Four strangers rent a castle in Italy and slowly recover their appetite for life.
The Remains of the Day|Kazuo Ishiguro|classic history literary love|An English butler looks back on what duty has cost him.
The Safekeep|Yael van der Wouden|history love mystery|A visitor disturbs the careful order of a Dutch house after the war.
The Wedding People|Alison Espach|love comfort literary|A lone hotel guest becomes an unlikely confidante to a bride.
Seven Days in June|Tia Williams|love art|Two novelists with a shared past get a second chance in Brooklyn.
The Flatshare|Beth O’Leary|love comfort|Two strangers share a bed on opposite schedules and get to know each other through notes.
Piranesi|Susanna Clarke|fantasy mystery literary|A man catalogues a flooded labyrinth while the story of his own past unravels.
If We Were Villains|M. L. Rio|campus mystery art|A group of Shakespeare students carry their stage rivalries into real life.
The Likeness|Tana French|campus mystery mind|An undercover detective steps into the life of a murdered double.
The Devotion of Suspect X|Keigo Higashino|mystery science|A mathematician constructs an alibi that turns a murder case inside out.
The City & the City|China Miéville|mystery scifi place|A detective follows a murder across two cities sharing the same streets.
The Last House on Needless Street|Catriona Ward|horror mystery mind|Conflicting voices circle the disappearance of a child.
Our Wives Under the Sea|Julia Armfield|horror love grief|A deep-sea mission ends, but the woman who comes home is changing.
Annihilation|Jeff VanderMeer|scifi horror nature|A biologist documents a landscape where the usual rules have stopped working.
The Mountain in the Sea|Ray Nayler|scifi nature technology|An octopus discovery forces a reconsideration of language and intelligence.
The Making of the Atomic Bomb|Richard Rhodes|science history technology|Physicists race to turn a discovery into a weapon.
The Dream Machine|M. Mitchell Waldrop|technology history science|Early computer scientists imagine a machine for every desk.
The Soul of a New Machine|Tracy Kidder|technology business|Engineers race to build a new computer.
Small Giants|Bo Burlingham|business psychology|Fourteen companies choose independence over growth.
The Art of Gathering|Priya Parker|psychology business comfort|Parker shows how to bring strangers together.
The Scout Mindset|Julia Galef|mind psychology science|Galef shows how to spot flaws in your own reasoning.
The Man Who Mistook His Wife for a Hat|Oliver Sacks|mind science memoir|Clinical encounters become portraits of identity, perception and adaptation.
The Year of Magical Thinking|Joan Didion|grief memoir literary|A writer watches her mind invent new rules after a sudden loss.
H Is for Hawk|Helen Macdonald|grief memoir nature|Training a goshawk becomes a way to live alongside grief.
The Lonely City|Olivia Laing|art memoir place|A solitary spell in New York leads to the private lives of its artists.
Ways of Hearing|Damon Krukowski|music technology art|Krukowski explores how digital sound changed listening.
A Visit from the Goon Squad|Jennifer Egan|music family literary|Interlocking stories track the lives of musicians and their friends across decades.
The Art of Memoir|Mary Karr|art memoir|A writer reveals the decisions behind a persuasive personal story.
The Rings of Saturn|W. G. Sebald|travel history literary|A walk along the English coast opens into a wandering history of the world.
The Book of Delights|Ross Gay|comfort nature literary|Short essays find unexpected pleasure in ordinary encounters.
Bluets|Maggie Nelson|poetry grief art|Fragments on the color blue accumulate into a portrait of loss and longing.
The Wild Iris|Louise Glück|poetry nature grief|A garden speaks in many voices across a season of renewal.
On a Sunbeam|Tillie Walden|graphic scifi love|A restoration crew travels through space while one member searches for a lost love.
The Best We Could Do|Thi Bui|graphic memoir family history|A daughter draws her family’s journey from Vietnam and her own path into parenthood.
`.trim().split('\n').map(row=>{
  const [title,author,topics,copy]=row.split('|')
  return {title,author,tags:topics.split(' '),copy}
})
const themes={
  business:'shoe dog|entrepreneur|business|venture capital|startup|company|negotiat|management|leadership|steve jobs|founder|investing|silicon valley|finance|ceo|never split',
  technology:'ai superpowers|artificial intelligence|computing|algorithm|computer|machine learning|digital|openai|technology|streaming',
  music:'music|just kids|song|patti smith|daisy jones|limited edition of one|rock and roll|listening',
  memoir:'shoe dog|just kids|memoir|autobiogra|educated|crying in h mart|born a crime|i m glad my mom died|when breath becomes air|biography|my life',
  place:'bizum rize|istanbul|ottoman|dschinns|turkey|anadolu|türkiye|pamuk|migration|immigrant|elif shafak|elif şafak',
  grief:'yas |grief|death|mourning|crying in h mart|loss|didion',
  history:'history of|ottoman|tarih|historical|empire|world war|kristin hannah|all the light|sapiens|politic|democracy|culture|country|how to lose a country|hilary mantel',
  travel:'travel|journey|flights|odyssey|geography|paul theroux|bill bryson',
  science:'science|physics|biology|brain|quantum|evolution|neuro|carl sagan|hawking|mathematics',
  psychology:'psychology|thinking|habit|productiv|self help|never split|influence|talk to|money|mindset|cal newport|james clear',
  mind:'body keeps|mind|brain|psycholog|trauma|therapy|mental|freud|bell jar|sylvia plath|dostoev|kafka',
  family:'dschinns|little women|blue sisters|family|sisters|mother|father|generations|pachinko|homegoing|house of the spirits|gabriel garcia',
  art:'art |creative|just kids|artist|cinema|writing|photogra|painting|hollywood|seven husbands',
  love:'romance|romant|love|normal people|rooney|pride and prejudice|emily henry|happy place|colleen hoover|ali hazelwood|abby jimenez|bridgerton|it ends with us|beach read|red white|jane austen|taylor jenkins',
  literary:'literary|novel|rooney|dschinns|flights|blue sisters|plath|pamuk|tokarczuk|murakami|monica wood|woolf|sylvia|han kang|elif|sartre|camus|donna tartt|baldwin|zadie smith|virginia woolf',
  classic:'austen|classic|little women|dickens|bronte|tolstoy|orwell|wilde|shakespeare|dostoev|jane eyre|emma |anne of green gables|wuthering heights',
  myth:'circe|achilles|odyssey|homer|myth|iliad|percy jackson|gods|goddess|madeline miller',
  campus:'secret history|bunny|ninth house|yellowface|university|academia|college|babel',
  fantasy:'fantasy|magic|witch|dragon|sarah j maas|fourth wing|thorns and roses|night circus|harry potter|tolkien|sanderson|fanta|kingdom|fae |throne|r f kuang|y arros|yarros|holly black|game of thrones|prince|hobb',
  mystery:'murder|mystery|detective|thriller|secret history|agatha christie|gillian flynn|girl on the train|silent patient|housemaid|freida mcfadden|gone girl|crime|sherlock',
  scifi:'sci fi|science fiction|dune |asimov|space|hunger games|dystopia|1984|andy weir|project hail mary|martian|le guin|three body|cyberpunk|octavia butler',
  horror:'horror|haunt|dracula|stephen king|gothic|frankenstein|shirley jackson|ghost|vampire',
  comfort:'cozy|comfort|coffee|midnight library|bookshop|cafe |kitchen|feel good|cat |matt haig',
  nature:'nature|forest|ocean|ecology|climate|garden|animals|bird|braiding sweetgrass',
  graphic:'manga|comic|graphic|heartstopper|one piece|naruto|volume |vol |marvel|batman',
  poetry:'poem|poetry|ş iir|şiir|mary oliver|rupi kaur|rumi|louise gluck'
}
const names={scifi:'science fiction',place:'place and belonging',business:'building a business',mind:'the mind',literary:'literary fiction',family:'family stories',campus:'campus life',classic:'classics',myth:'mythology',graphic:'graphic storytelling',comfort:'comfort reads',memoir:'memoirs',love:'love stories'}
export const normalize=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ı','i').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
function tagsFor(book){
  const text=normalize([book.title,book.author,book.shelves].join(' '))+' '
  const known=catalogue.find(b=>normalize(b.title)===normalize(book.title))
  if(known)return known.tags
  return Object.keys(themes).filter(k=>themes[k].split('|').some(t=>text.includes(normalize(t)+(t.endsWith(' ')?' ':''))))
}
const aliases={'the door':['az ajto','kapi'],'the idiot':['budala'],'the return':['donus'],'border':['sinir'],'the eighth life':['das achte leben'],'the remains of the day':['gunden kalanlar'],'the penelopiad':['penelopeia'],'the employees':['ansatte'],'the year of magical thinking':['sihirli dusunme yili'],'how music got free':['muzik nasil bedava oldu']}
export function picks(books,favorite,blocked=''){
  const seen=' '+normalize(blocked+' '+books.map(b=>b.title).join(' '))+' '
  const scores={}, anchors={}
  for(const book of books){
    const weight=(book.rating ? [-0,-4,-2,.25,1.5,3][book.rating] : .45)+(favorite===book.title ? 3:0)
    for(const t of tagsFor(book)){
      scores[t]=(scores[t]||0)+weight
      if(weight>(anchors[t]?.weight||0)) anchors[t]={title:book.title,weight}
    }
  }
  const favoriteTags=tagsFor(books.find(b=>b.title===favorite)||{})
  const options=[]
  for(const book of catalogue){
    const key=normalize(book.title)
    if([key,...(aliases[key]||[])].some(x=>seen.includes(' '+x+' ')))continue
    const shared=book.tags.filter(t=>scores[t]>0).sort((a,b)=>scores[b]-scores[a])
    if(!shared.length)continue
    const favoriteOverlap=shared.filter(t=>favoriteTags.includes(t)).length
    const score=book.tags.reduce((a,t)=>a+(scores[t]||0),0)/Math.sqrt(book.tags.length)+1.4*favoriteOverlap
    if(score<=0)continue
    const topic=shared[0]
    const anchor=anchors[topic]?.title
    const title=anchor.split(':')[0].split(' (')[0]
    const topicName=names[topic]||topic
    let why='Like '+title+', it explores '+topicName+'.'
    if(key==='anything you want' && favoriteTags.includes('business') && shared.includes('music'))
      why='Think '+favorite.split(':')[0]+', set in the music industry.'
    else if(key==='let my people go surfing' && shared.includes('business'))
      why='It gives you another founder’s perspective after '+anchors.business.title.split(':')[0]+'.'
    else if(key==='the unwomanly face of war' && shared.includes('place'))
      why='Like '+title+', it tells history through local voices.'
    else if(topic==='memoir') why='You get the same personal perspective as in '+title+'.'
    else if(topic==='classic') why='It shares the period detail of '+title+'.'
    else if(topic==='love') why='It revisits the tangled relationships of '+title+'.'
    else if(topic==='literary') why='Its character studies echo '+title+'.'
    else if(topic==='fantasy') why='It builds a world as rich as the one in '+title+'.'
    else if(topic==='music') why='It takes you behind the music, like '+title+'.'
    else if(topic==='business') why='It shares the focus on business decisions in '+title+'.'
    options.push({...book,score,why,topic})
  }
  const selected=[]
  while(options.length&&selected.length<3){
    const adjusted=b=>b.score*(selected.some(s=>s.topic===b.topic)?.55:1)
    options.sort((a,b)=>adjusted(b)-adjusted(a))
    selected.push(options.shift())
  }
  return selected
}

// Reserve every visible title before looking up one replacement. Skipping
// a book never changes the order or contents of the other slots.
export function swapPick(current,index,books,favorite,blocked,skipped){
  const exclude=[blocked,...skipped,...current.map(b=>b.title)].join('\n')
  const replacement=picks(books,favorite,exclude)[0]
  if(!replacement)return false
  skipped.push(current[index].title)
  current[index]=replacement
  return true
}
