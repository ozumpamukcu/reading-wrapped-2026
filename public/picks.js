import {catalogue} from './catalogue.js'
import {discoveries,linkedTitles} from './discoveries.js'
const themes={
  food:'food|food writing|recipes|cookbook|culinary|cooking|cuisine|restaurant|yemek|mutfak|kochen',
  ecology:'ecology|climate|conservation|environment|environmental|biodiversity|extinction|iklim|ekoloji|umwelt',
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
const aliases={
  'madonna in a fur coat':['kurk mantolu madonna','die madonna im pelzmantel'],
  'the time regulation institute':['saatleri ayarlama enstitusu'],
  'the disconnected':['tutunamayanlar'],'a mind at peace':['huzur'],
  'the museum of innocence':['masumiyet muzesi','das museum der unschuld'],
  'my name is red':['benim adim kirmizi','rot ist mein name'],
  'the white castle':['beyaz kale'],'memed my hawk':['ince memed'],
  'motherland hotel':['anayurt oteli'],'the name of the rose':['gulun adi','der name der rose','il nome della rosa'],
  'the royal game':['schachnovelle','satranc','chess story'],
  'the world of yesterday':['die welt von gestern','dunun dunyasi'],
  'the lost honor of katharina blum':['die verlorene ehre der katharina blum'],
  'the radetzky march':['radetzkymarsch'],'a whole life':['ein ganzes leben'],
  'the left hand of darkness':['karanligin sol eli'],'the summer book':['yaz kitabi'],
  'the vegetarian':['vejetaryen','die vegetarierin'],'the bell jar':['sirca fanus'],
  'the house of the spirits':['la casa de los espiritus','ruhlar evi','das geisterhaus'],
  'maus':['the complete maus'],'the age of innocence':['masumiyet cagi'],
  'the invention of morel':['la invencion de morel','morelin bulusu'],
  'the feast of the goat':['la fiesta del chivo'],'invisible cities':['le citta invisibili','gorunmez kentler'],
  'the blind assassin':['kor suikastci'],'the silk roads':['ipek yollari'],
  'the song of the cell':['hucrenin sarkisi'],
  'the shadow king':['der schattenkonig'],
  'the rest is noise':['gerisi gurultu'],'the fall of the ottomans':['osmanlinin cokusu'],'a strangeness in my mind':['kafamda bir tuhaflik'],'the dispossessed':['mulksuzler'],'the door':['az ajto','kapi'],'the idiot':['budala'],'the return':['donus'],'border':['sinir'],'the eighth life':['das achte leben'],'the remains of the day':['gunden kalanlar'],'the penelopiad':['penelopeia'],'the employees':['ansatte'],'the year of magical thinking':['sihirli dusunme yili'],'how music got free':['muzik nasil bedava oldu']}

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
export const topics={
  food:'food writing',ecology:'our changing environment',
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
const originals=new Map(Object.entries(aliases).flatMap(([title,translations])=>translations.map(t=>[t,title])))
const titleKey=title=>{
  const key=normalize(title.split(':')[0].split(' (')[0])
  return originals.get(key)||key
}
// All offered titles must have an edition page. Unlinked entries still
// supply editorial descriptions, translation aliases and reading signals.
export const candidates=[
  ...catalogue.filter(b=>linkedTitles[b.title]).map(b=>({...b,id:linkedTitles[b.title]})),
  ...discoveries
]
const byTitle=new Map([...discoveries,...catalogue].map(book=>[titleKey(book.title),book]))
const keys=new Map(candidates.map(book=>[book,normalize(book.title)]))
const topicIndex=new Map(Object.keys(topics).map(t=>[t,candidates.filter(b=>b.tags.includes(t))]))
export function bookPage(book){
  if(!/^\d{1,15}$/.test(book.id))throw Error('Missing Goodreads edition')
  return 'https://www.goodreads.com/book/show/'+book.id
}
export function catalogueSummary(book){
  const key=titleKey(book.title)
  const match=byTitle.get(key)
  return match&&normalize(match.author)===normalize(book.author)?match.copy:undefined
}
function tagsFor(b){
  const key=titleKey(b.title)
  const known=byTitle.get(key)
  const base=Object.hasOwn(profiles,key)?profiles[key].split(' '):
    (known&&(!b.author||normalize(known.author)===normalize(b.author))&&known.tags)||lookup([b.title,b.author].join(' '),genreMap)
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
  const frequency=topicIndex.get(tag).length
  return [tag,1+Math.log((candidates.length+1)/(frequency+1))]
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
  const pool=new Set()
  for(const topic of liked.keys())for(const book of topicIndex.get(topic))pool.add(book)
  return {pool,sources,affinity,genres,genreShare:anchored.length/Math.max(1,sources.length)}
}

function best(profile,blocked,placed){
  const {sources,affinity}=profile
  const seen=' '+normalize([blocked,...placed.map(b=>b.title)].join(' '))+' '
  const used=new Set(placed.map(b=>b.source))
  const usedTopics=new Set(placed.map(b=>b.topic))
  const options=[]
  for(const book of profile.pool){
    const key=keys.get(book)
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
    const relevance=(first.match+.55*coverage+.72*(bridge?.match||0))*fit*depth
    if(relevance<=0)continue
    const similarity=Math.max(0,...placed.map(p=>cosine(book.tags,p.tags,book.tags.filter(t=>p.tags.includes(t)))))
    const sameAuthor=placed.some(p=>p.author===book.author)
    const lead=evidence.find(e=>!used.has(e.source.key)&&e.match>=first.match*.68)||first
    const topicsHere=lead.shared.slice().sort((a,b)=>{
      const value=t=>(usedTopics.has(t) ? .4 : 1)*weights.get(t)*Math.max(.1,affinity(t))
      return value(b)-value(a)
    })
    const topic=topicsHere[0]
    const specificity=book.copy ? 1 : book.tags.length<3 ? .77 : .94
    const strength=relevance*specificity*(1-.56*similarity)*(sameAuthor ? .35 : 1)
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

// Goodreads can return a translated jacket description for an English title.
// Use the edition language and the actual sentence. If either is uncertain,
// describe the indexed topics in English rather than guessing at the plot.
const englishMarkers=new Set(('a an the of as is are was were be has have had been who what when where which how from to by about at on and or but for with without into through their they them his her she he it its this that these those after before between across during while will would must can finds becomes discovers out over first one two years new life').split(' '))
function englishExcerpt({summary,language}){
  if(!summary||typeof summary!=='string')return
  if(!/[.!?][’”)]?$/u.test(summary)||/(?:…|\.{2,})/u.test(summary))return
  if(language&&!/^(?:english|eng|en)(?:[-_ (]|$)/i.test(language))return
  if(/[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(summary))return
  const words=summary.toLowerCase().match(/[a-z]+/g)||[]
  const evidence=new Set(words.filter(word=>englishMarkers.has(word)))
  if(evidence.size>=2&&[...evidence].some(w=>w.length>=3||['of','by','to','is','he','it'].includes(w)))return summary
}
const formats={
  graphic:'a graphic narrative',poetry:'a collection of poetry',memoir:'a personal account',
  scifi:'a science fiction story',fantasy:'a fantasy',mystery:'a mystery',horror:'a horror story',
  love:'a love story',literary:'a work of literary fiction',classic:'a classic',comfort:'a comfort read'
}
const subjects={
  travel:'a journey',place:'a sense of place',identity:'the search for belonging',art:'the arts',
  family:'family ties',grief:'loss',mind:'the inner life',nature:'the natural world',
  business:'business',industry:'industry',founders:'entrepreneurship',creativity:'creativity',
  obsession:'obsession',independence:'independence',campus:'university life',myth:'mythology',
  history:'history',memory:'memory',generations:'family across generations',migration:'migration',
  food:'food',politics:'politics',technology:'technology',ecology:'the environment',
  culture:'culture',media:'the media',music:'music',sports:'sports',science:'science',
  innovation:'invention',investigation:'investigation',ethics:'ethics',cities:'city life',
  empire:'empire',psychology:'human behavior',love:'love'
}
function topicDescription({tags,year}){
  const has=t=>tags.includes(t)
  if(has('mystery')&&has('campus'))return 'a mystery set in an academic community.'
  if(has('myth')&&has('retelling'))return 'a new telling of an old myth.'
  if(has('literary')&&has('family'))return 'literary fiction about family ties.'
  if(has('memoir')&&has('sports'))return 'a personal account of life in competitive sports.'
  if(has('music')&&has('industry'))return 'a look inside the music business.'
  const format=Object.keys(formats).find(has)
  const focus=tags.filter(t=>t!==format&&subjects[t]).map(t=>subjects[t])
  if(format&&focus.length)return formats[format]+' about '+focus[0]+'.'
  if(format){
    const era=year>=1800&&year<=2026?' from the '+Math.floor(year/10)+'0s':''
    return formats[format]+era+'.'
  }
  if(focus.length)return 'a look at '+focus.slice(0,2).join(' and ')+'.'
  return 'a book about '+topics[tags[0]]+'.'
}
export function recommendationCopy(book,edition={}){
  return book.copy||englishExcerpt(edition)||topicDescription(book)
}
