
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

/* ================= Keyboard model ================= */
const LETTERS='abcdefghijklmnopqrstuvwxyz',ALL=LETTERS;
const SHIFT_OF={'`':'~','1':'!','2':'@','3':'#','4':'$','5':'%','6':'^','7':'&','8':'*','9':'(','0':')','-':'_','=':'+','[':'{',']':'}','\\':'|',';':':',"'":'"',',':'<','.':'>','/':'?'};
const BASE_OF={};Object.entries(SHIFT_OF).forEach(([b,s])=>BASE_OF[s]=b);LETTERS.split('').forEach(c=>BASE_OF[c.toUpperCase()]=c);
const baseOf=ch=>BASE_OF[ch]!==undefined?BASE_OF[ch]:ch;
const needsShift=ch=>BASE_OF[ch]!==undefined;
const FINGER={q:'L5',a:'L5',z:'L5',w:'L4',s:'L4',x:'L4',e:'L3',d:'L3',c:'L3',r:'L2',f:'L2',v:'L2',t:'L2',g:'L2',b:'L2',
  y:'R2',h:'R2',n:'R2',u:'R2',j:'R2',m:'R2',i:'R3',k:'R3',',':'R3',o:'R4',l:'R4','.':'R4',p:'R5',';':'R5','/':'R5',' ':'R1',
  '`':'L5','1':'L5','2':'L4','3':'L3','4':'L2','5':'L2','6':'L2','7':'R2','8':'R3','9':'R4','0':'R5','-':'R5','=':'R5',
  '[':'R5',']':'R5','\\':'R5',"'":'R5',Tab:'L5',Caps:'L5',ShiftL:'L5',ShiftR:'R5',Enter:'R5',Backspace:'R5'};
const FTYPE={L5:'pinky',L4:'ring',L3:'middle',L2:'index',L1:'thumb',R1:'thumb',R2:'index',R3:'middle',R4:'ring',R5:'pinky'};
const FNAME={pinky:'Ngón út',ring:'Ngón áp út',middle:'Ngón giữa',index:'Ngón trỏ',thumb:'Ngón cái'};
const ROWKEY={};
'`1234567890-='.split('').concat(['Backspace']).forEach(k=>ROWKEY[k]='n');
'qwertyuiop[]\\'.split('').concat(['Tab']).forEach(k=>ROWKEY[k]=0);
"asdfghjkl;'".split('').concat(['Caps','Enter']).forEach(k=>ROWKEY[k]=1);
'zxcvbnm,./'.split('').concat(['ShiftL','ShiftR']).forEach(k=>ROWKEY[k]=2);
ROWKEY[' ']=3;
const WIDE={Backspace:2,Tab:1.5,'\\':1.5,Caps:1.8,Enter:2.2,ShiftL:2.3,ShiftR:2.7};
const MODL={Backspace:'⌫',Tab:'Tab',Caps:'Caps',Enter:'Enter',ShiftL:'Shift',ShiftR:'Shift'};
const SIMPLE_SET=new Set('abcdefghijklmnopqrstuvwxyz;,./ '.split(''));
function layout(full){
  if(!full)return [[0,'qwertyuiop'.split('')],[.3,'asdfghjkl;'.split('')],[.75,'zxcvbnm,./'.split('')],[2.4,[' ']]];
  return [[0,'`1234567890-='.split('').concat(['Backspace'])],[0,['Tab'].concat('qwertyuiop[]\\'.split(''))],
    [0,['Caps'].concat("asdfghjkl;'".split(''),['Enter'])],[0,['ShiftL'].concat('zxcvbnm,./'.split(''),['ShiftR'])],[4.5,[' ']]];
}
function keyName(k){
  if(MODL[k])return k.startsWith('Shift')?'Shift':MODL[k];
  if(k===' ')return 'phím cách';
  return LETTERS.includes(k)?k.toUpperCase():k;
}
const W=w=>'calc(var(--u)*'+w+' + var(--u)*.13*'+(w-1)+')';
function buildKB(el,full,mini){
  el.innerHTML='';el.classList.toggle('full',!!full);const map={};
  layout(full).forEach(([off,keys])=>{
    const r=document.createElement('div');r.className='row';if(off)r.style.paddingLeft='calc(var(--u)*'+off+' + var(--u)*.13*'+off+')';
    keys.forEach(k=>{
      const b=document.createElement(mini?'span':'button');let cls='key';
      const w=k===' '?(full?6:5.8):(WIDE[k]||1);if(w!==1)b.style.width=W(w);
      b.style.setProperty('--fc','var(--c-'+FTYPE[FINGER[k]]+')');
      if(MODL[k]){cls+=' mod';b.textContent=MODL[k];}
      else if(k===' ')cls+=' space';
      else if(full&&SHIFT_OF[k]){cls+=' two';b.innerHTML='<span class="sym">'+esc(SHIFT_OF[k])+'</span><span class="base">'+esc(k)+'</span>';}
      else b.textContent=k.toUpperCase();
      if(k==='f'||k==='j')cls+=' bump';
      b.className=cls;b.dataset.k=k;
      if(!mini){b.type='button';b.tabIndex=-1;b.setAttribute('aria-label',keyName(k));
        b.addEventListener('pointerdown',ev=>{ev.preventDefault();pressVirtual(k);});}
      map[k]=b;r.appendChild(b);
    });
    el.appendChild(r);
  });
  return map;
}
let KEYS={},kbFullNow=null,lastNext=null;
function ensureKB(full){
  if(kbFullNow===full)return;kbFullNow=full;KEYS=buildKB($('#kb'),full,false);showNext(lastNext);
}

/* ================= Hands ================= */
function handSVG(side){
  const F=[['5',20,78,32,82],['4',58,44,34,116],['3',98,30,34,130],['2',138,48,34,112]];
  const fingers=F.map(([n,x,y,w,h])=>'<g class="finger" data-f="'+side+n+'" style="--fc:var(--c-'+FTYPE[side+n]+')"><rect class="fbody" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(w/2)+'"/><circle class="nail" cx="'+(x+w/2)+'" cy="'+(y+17)+'" r="10"/></g>').join('');
  const thumb='<g class="finger" data-f="'+side+'1" style="--fc:var(--c-thumb)"><g transform="rotate(35 192 196)"><rect class="fbody" x="176" y="118" width="32" height="78" rx="16"/><circle class="nail" cx="192" cy="135" r="10"/></g></g>';
  const palm='<rect class="palm" x="16" y="120" width="170" height="86" rx="40"/>';
  const inner=fingers+thumb+palm;
  return '<svg class="hand" viewBox="0 0 240 214" aria-hidden="true">'+(side==='R'?'<g transform="translate(240,0) scale(-1,1)">'+inner+'</g>':inner)+'</svg>';
}
$('#hands').innerHTML=handSVG('L')+handSVG('R');
const flabel=$('#flabel');
function plan(ch){
  const b=baseOf(ch),f=FINGER[b];
  if(!f)return {keys:[],fingers:[],label:''};
  if(b===' ')return {keys:[' '],fingers:[['L1',3],['R1',3]],label:'Ngón cái bấm phím cách'};
  const side=s=>s[0]==='L'?'trái':'phải',row=ROWKEY[b];
  const move=row==='n'?', vươn lên hàng số':row===0?', vươn lên hàng trên':row===2?', đưa xuống hàng dưới':'';
  if(!needsShift(ch))return {keys:[b],fingers:[[f,row]],label:FNAME[FTYPE[f]]+' tay '+side(f)+move};
  const sk=f[0]==='L'?'ShiftR':'ShiftL',sf=FINGER[sk];
  return {keys:[b,sk],fingers:[[f,row],[sf,2]],label:'Ngón út tay '+side(sf)+' giữ Shift, '+FNAME[FTYPE[f]].toLowerCase()+' tay '+side(f)+' gõ '+keyName(b)};
}
function showNext(ch){
  lastNext=ch==null?null:ch;
  Object.values(KEYS).forEach(k=>k.classList.remove('next'));
  $$('.finger.on').forEach(g=>g.classList.remove('on','r-0','r-1','r-2','r-3','r-n'));
  if(ch==null){flabel.textContent='';return;}
  const p=plan(ch);
  p.keys.forEach(k=>{if(KEYS[k])KEYS[k].classList.add('next');});
  p.fingers.forEach(([f,row])=>{const g=document.querySelector('.finger[data-f="'+f+'"]');if(g)g.classList.add('on','r-'+row);});
  flabel.textContent=p.label;
}
function flashKey(k,ok=true){const el=KEYS[k];if(!el)return;const c=ok?'hit':'bad';el.classList.add(c);setTimeout(()=>el.classList.remove(c),ok?130:280);}
function flash(ch,ok){flashKey(baseOf(ch),ok);}

/* ================= Content ================= */
const TOPICS={
  animals:{name:'Con vật',words:[['cat','🐱','con mèo'],['dog','🐶','con chó'],['pig','🐷','con heo'],['fox','🦊','con cáo'],['ant','🐜','con kiến'],['cow','🐄','con bò'],['hen','🐔','con gà mái'],['bee','🐝','con ong'],['owl','🦉','con cú'],['bat','🦇','con dơi'],['duck','🦆','con vịt'],['fish','🐟','con cá'],['frog','🐸','con ếch'],['bird','🐦','con chim'],['lion','🦁','sư tử'],['bear','🐻','con gấu'],['goat','🐐','con dê'],['horse','🐴','con ngựa'],['mouse','🐭','con chuột'],['snake','🐍','con rắn'],['tiger','🐯','con hổ'],['zebra','🦓','ngựa vằn'],['monkey','🐵','con khỉ'],['rabbit','🐰','con thỏ']]},
  house:{name:'Đồ vật trong nhà',words:[['bed','🛏️','cái giường'],['cup','☕','cái ly'],['box','📦','cái hộp'],['key','🔑','chìa khoá'],['door','🚪','cái cửa'],['lamp','💡','bóng đèn'],['bowl','🥣','cái chén'],['fork','🍴','cái nĩa'],['sofa','🛋️','ghế sofa'],['bath','🛁','bồn tắm'],['clock','⏰','đồng hồ'],['chair','🪑','cái ghế'],['phone','📱','điện thoại'],['spoon','🥄','cái muỗng']]},
  colors:{name:'Màu sắc',words:[['red','🔴','màu đỏ'],['blue','🔵','màu xanh dương'],['pink','🩷','màu hồng'],['green','🟢','màu xanh lá'],['black','⚫','màu đen'],['white','⚪','màu trắng'],['brown','🟤','màu nâu'],['yellow','🟡','màu vàng'],['orange','🟠','màu cam'],['purple','🟣','màu tím']]},
  numbers:{name:'Số đếm',words:[['one','1️⃣','số một'],['two','2️⃣','số hai'],['six','6️⃣','số sáu'],['ten','🔟','số mười'],['four','4️⃣','số bốn'],['five','5️⃣','số năm'],['nine','9️⃣','số chín'],['three','3️⃣','số ba'],['seven','7️⃣','số bảy'],['eight','8️⃣','số tám']]},
  body:{name:'Cơ thể',words:[['eye','👁️','con mắt'],['ear','👂','cái tai'],['arm','💪','cánh tay'],['leg','🦵','cái chân'],['hand','✋','bàn tay'],['foot','🦶','bàn chân'],['nose','👃','cái mũi'],['bone','🦴','khúc xương'],['mouth','👄','cái miệng'],['tooth','🦷','cái răng'],['brain','🧠','bộ não'],['heart','❤️','trái tim']]},
  food:{name:'Đồ ăn',words:[['egg','🥚','trứng'],['tea','🍵','trà'],['nut','🥜','hạt đậu'],['pie','🥧','bánh nướng'],['milk','🥛','sữa'],['cake','🍰','bánh ngọt'],['rice','🍚','cơm'],['corn','🌽','bắp'],['soup','🍲','món canh'],['bread','🍞','bánh mì'],['candy','🍬','kẹo'],['pizza','🍕','bánh pizza'],['honey','🍯','mật ong'],['cheese','🧀','phô mai'],['cookie','🍪','bánh quy']]},
  fruit:{name:'Trái cây',words:[['kiwi','🥝','trái kiwi'],['pear','🍐','trái lê'],['apple','🍎','trái táo'],['grape','🍇','trái nho'],['lemon','🍋','trái chanh'],['peach','🍑','trái đào'],['mango','🥭','trái xoài'],['melon','🍈','trái dưa'],['olive','🫒','trái ô liu'],['banana','🍌','trái chuối'],['cherry','🍒','trái anh đào'],['coconut','🥥','trái dừa']]},
  nature:{name:'Thiên nhiên',words:[['sun','☀️','mặt trời'],['sea','🌊','biển'],['moon','🌙','mặt trăng'],['star','⭐','ngôi sao'],['rain','🌧️','mưa'],['tree','🌳','cái cây'],['snow','❄️','tuyết'],['leaf','🍃','chiếc lá'],['rock','🪨','hòn đá'],['fire','🔥','lửa'],['hill','⛰️','ngọn đồi'],['wind','🌬️','gió'],['cloud','☁️','đám mây'],['flower','🌸','bông hoa']]},
  family:{name:'Gia đình',words:[['mom','👩','mẹ'],['dad','👨','ba'],['boy','👦','bé trai'],['baby','👶','em bé'],['girl','👧','bé gái'],['friend','🤝','bạn bè'],['family','👪','gia đình'],['grandma','👵','bà'],['grandpa','👴','ông'],['teacher','🧑‍🏫','giáo viên']]},
  clothes:{name:'Quần áo',words:[['hat','🎩','cái nón'],['cap','🧢','nón lưỡi trai'],['sock','🧦','chiếc vớ'],['shoe','👟','giày'],['boot','👢','ủng'],['coat','🧥','áo khoác'],['dress','👗','váy'],['shirt','👕','áo thun'],['jeans','👖','quần jeans'],['scarf','🧣','khăn quàng'],['glove','🧤','bao tay']]},
  school:{name:'Trường học',words:[['pen','🖊️','cây viết'],['bag','🎒','cái cặp'],['book','📕','quyển sách'],['bell','🔔','cái chuông'],['ruler','📏','thước kẻ'],['paper','📄','tờ giấy'],['globe','🌍','trái địa cầu'],['crayon','🖍️','viết sáp'],['pencil','✏️','viết chì'],['school','🏫','trường học'],['scissors','✂️','cái kéo'],['notebook','📓','quyển tập']]},
  toys:{name:'Đồ chơi',words:[['ball','⚽','trái banh'],['doll','🪆','búp bê'],['kite','🪁','con diều'],['drum','🥁','cái trống'],['dice','🎲','xúc xắc'],['yoyo','🪀','con yoyo'],['game','🎮','trò chơi điện tử'],['robot','🤖','người máy'],['teddy','🧸','gấu bông'],['blocks','🧱','khối xếp hình'],['puzzle','🧩','tranh ghép'],['balloon','🎈','bóng bay']]},
  transport:{name:'Xe cộ',words:[['bus','🚌','xe buýt'],['car','🚗','xe hơi'],['van','🚐','xe tải nhỏ'],['bike','🚲','xe đạp'],['taxi','🚕','xe taxi'],['ship','🚢','tàu thuỷ'],['boat','⛵','thuyền buồm'],['train','🚂','tàu lửa'],['plane','✈️','máy bay'],['truck','🚚','xe tải'],['rocket','🚀','tên lửa'],['scooter','🛵','xe máy']]}
};
Object.assign(TOPICS,{
  job:{bonus:true,name:'Nghề nghiệp',words:[['doctor','👨‍⚕️','bác sĩ'],['nurse','👩‍⚕️','y tá'],['cook','🧑‍🍳','đầu bếp'],['pilot','🧑‍✈️','phi công'],['farmer','🧑‍🌾','nông dân'],['singer','🧑‍🎤','ca sĩ'],['artist','🧑‍🎨','họa sĩ'],['police','👮','công an'],['fireman','🧑‍🚒','lính cứu hỏa'],['mechanic','🧑‍🔧','thợ máy'],['astronaut','🧑‍🚀','phi hành gia'],['king','🤴','nhà vua']]},
  sport:{bonus:true,name:'Thể thao',words:[['run','🏃','chạy'],['ski','⛷️','trượt tuyết'],['golf','⛳','đánh gôn'],['swim','🏊','bơi'],['surf','🏄','lướt sóng'],['judo','🥋','võ judo'],['skate','🛹','ván trượt'],['rugby','🏉','bóng bầu dục'],['tennis','🎾','quần vợt'],['soccer','⚽','đá banh'],['boxing','🥊','đấm bốc'],['archery','🏹','bắn cung'],['bowling','🎳','ném bowling'],['basket','🏀','bóng rổ']]},
  weather:{bonus:true,name:'Thời tiết',words:[['fog','🌫️','sương mù'],['hot','🥵','nóng'],['cold','🥶','lạnh'],['drop','💧','giọt nước'],['storm','⛈️','cơn bão'],['sunny','🌞','trời nắng'],['windy','💨','nhiều gió'],['thunder','🌩️','sấm chớp'],['rainbow','🌈','cầu vồng'],['tornado','🌪️','lốc xoáy'],['snowman','⛄','người tuyết'],['umbrella','☂️','cái dù']]},
  veg:{bonus:true,name:'Rau củ',words:[['carrot','🥕','cà rốt'],['potato','🥔','khoai tây'],['tomato','🍅','cà chua'],['onion','🧅','hành tây'],['garlic','🧄','tỏi'],['pepper','🌶️','ớt'],['cucumber','🥒','dưa leo'],['broccoli','🥦','bông cải xanh'],['mushroom','🍄','nấm'],['eggplant','🍆','cà tím'],['lettuce','🥬','xà lách']]},
  place:{bonus:true,name:'Nơi chốn',words:[['home','🏠','ngôi nhà'],['zoo','🦒','sở thú'],['farm','🚜','nông trại'],['park','🏞️','công viên'],['shop','🏪','cửa hàng'],['bank','🏦','ngân hàng'],['tent','⛺','cái lều'],['beach','🏖️','bãi biển'],['hotel','🏨','khách sạn'],['castle','🏰','lâu đài'],['bridge','🌉','cây cầu'],['market','🛒','chợ'],['hospital','🏥','bệnh viện']]},
  bug:{bonus:true,name:'Côn trùng và biển',words:[['bug','🐛','con sâu'],['crab','🦀','con cua'],['snail','🐌','ốc sên'],['shell','🐚','vỏ ốc'],['whale','🐋','cá voi'],['shark','🦈','cá mập'],['spider','🕷️','con nhện'],['turtle','🐢','con rùa'],['dolphin','🐬','cá heo'],['octopus','🐙','con bạch tuộc'],['ladybug','🐞','bọ rùa'],['butterfly','🦋','con bướm']]}
});
const PICS=(()=>{const seen=new Set(),out=[];Object.values(TOPICS).forEach(t=>t.words.forEach(w=>{if(!seen.has(w[0])){seen.add(w[0]);out.push(w);}}));return out;})();
const HOME_W='as ad add all ask dad sad lad had has gas hall fall glad flag dash flash salad shall half ash'.split(' ');
const TOP_W1='the she he we it is to go so up us red sea see tea pie egg dog pig fish hat owl top toy rat jet kite leg ear eye toe rope hug'.split(' ');
const TOP_W2='tree frog goat horse tiger apple grape pear sheep sleep house water paper flower yellow purple little great sister happy pretty quiet giraffe jelly kitty puppy potato'.split(' ');
const BOT_W1='cat can man van bus box zoo cow bag bed nut sun run mom mix six ten cup map web zip jam hen pen fan bin'.split(' ');
const BOT_W2='zebra monkey banana candy music camera lemon cookie button dance brown black mango clock snack number seven kitchen'.split(' ');
const DICT=[...new Set(PICS.map(w=>w[0]).concat(HOME_W,TOP_W1,TOP_W2,BOT_W1,BOT_W2))];
const BIGRAMS={th:['the','this','that','bath'],sh:['she','ship','fish','wish'],ch:['chip','chin','much','lunch'],ck:['duck','sock','back','kick'],ng:['sing','ring','long','king'],qu:['quiz','queen','quick'],wh:['when','what','white'],ee:['see','tree','bee','green'],oo:['moon','book','zoo','food'],ll:['ball','bell','doll','hill']};
const PHR2='red hat|big dog|hot sun|wet frog|fat hen|my bag|toy car|pink cup|blue sky|green leaf|little duck|black cat|tall tree|sweet cake|cold milk|fast bus|soft bed|happy boy|small ant|yellow moon'.split('|');
const PHR3='a red hat|a big dog|ten red pens|my blue bag|the big tree|a red kite|my green pen|a toy car|two black cats|three brown bears|nine little ants|rain and snow|my red bike|fish and rice|a sunny day|a happy girl|my best friend|a cup of tea|the old owl|five pink pigs'.split('|');
const PHR4='a fox in a box|a pig on a bus|a cat on a bed|a cup of milk|a cake for mom|the moon and stars|a lion and a bear|a bird in a tree|a box of apples|a bee on a leaf|a ball and a bat|a goat on a hill|fish in the sea|five little ducks swim|a frog on a log'.split('|');
const SENT_S='we can hop|the dog is big|the sun is hot|my cat can run|the fox is red|we like cake|the moon is up|we go to school|my bike is green|the bear likes milk|birds can fly|fish can swim|the cow says moo|it is a cat|we can sing'.split('|');
const SENT_M='a hen has an egg|the bus is yellow|the frog can jump high|my mom has a red bag|the bird can sing a song|dad has a blue car|look at the big tree|the duck is in the pond|my dog likes to play|she has a pink hat|he can kick the ball|it is a sunny day|we eat rice and fish|the pig is in the mud|the owl can see at night'.split('|');
const SENT_L='we like to play ball in the park|the little cat sleeps on my soft bed|my dad reads a book to me at night|the big brown bear likes to eat honey|we put on our hats when it is sunny|the yellow bus takes us to school every day|my grandma makes a cake for my birthday|the green frog jumps into the cold pond|we wash our hands before we eat lunch|the bright moon and stars shine at night|there are five red apples in the box|the children sing a song in the classroom'.split('|');
const SENT_MATH='two plus three is five|one plus one is two|ten minus four is six|five plus five is ten|three plus four is seven|nine minus two is seven|six plus two is eight|four minus one is three|a square has four sides|a triangle has three sides|a circle is round|eight is more than six|two is less than five'.split('|');
const SENT_SCI='plants need water and sun|the sun is a star|fish live in water|birds have wings|ice is cold water|we breathe air|a seed grows into a plant|the earth is round|the moon goes around the earth|bees make honey|frogs lay eggs in water|we see with our eyes|we hear with our ears'.split('|');
const NAMES='Nam|Mai|Lan|Minh|Hoa|An|Linh|Long|Tom|Anna|Ben|Lily|Sam|Mia|Leo|Emma'.split('|');
const I_SENT='I am six|I can run|I like cats|I see a bird|I have a dog|I can swim|I love my mom|I go to school'.split('|');
const DAYS='Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday'.split('|');
const MONTHS='January|February|March|April|May|June|July|August|September|October|November|December'.split('|');
const CITIES='Ha Noi|Da Nang|Hue|Can Tho|Hai Phong|Nha Trang|Ha Long|Sai Gon|London|Paris|Tokyo|Seoul'.split('|');
const COMMA='red, blue, green|one, two, three|cats, dogs, birds|apples, pears, grapes|a pen, a book, a bag|Yes, I can.|No, thank you.|Hello, Mai.|Yes, it is.|Mom, Dad and me'.split('|');
const QUEST='What is this?|Who is she?|Where is my bag?|Can you swim?|Is it a cat?|How old are you?|Do you like milk?|What color is it?'.split('|');
const EXCL='Wow!|Look!|Yes!|Help me!|Look at the bird!|I win!|Happy birthday!|Good job!|Run, run, run!'.split('|');
const APOS="I'm six.|It's a cat.|Don't run!|Let's go!|I can't see.|She's my mom.|That's my bag.|We're happy.".split('|');
const QA='What is it? It is a dog.|Is it red? Yes, it is.|Can you fly? No, I can\'t.|Who is he? He is my dad.|Where is Mai? She is at home.'.split('|');
const NUMW='3 cats|5 dogs|2 red apples|10 fingers|4 legs|7 days|1 sun|6 eggs|8 birds|9 pens|12 months'.split('|');
const PARAS={
  animals:['I have a cat. Her name is Mimi.','The dog runs in the park. It likes to play.','Look at the bird! It can fly high.'],
  family:['This is my mom. She is kind.','My dad likes to cook. We eat rice and fish.','I have a little sister. Her name is Lan.'],
  school:['I go to school by bus. My school is big.','My teacher is nice. She reads us a story.','We have English on Monday. I like it!'],
  weather:["It is sunny today. Let's go out!",'It is raining. Where is my coat?',"The wind is cold. I'm wearing a hat."],
  science:['Plants need water. They also need the sun.','Fish live in water. They can swim fast.','The Earth is round. The Moon goes around it.'],
  math:['I have 3 apples. Mom gives me 2 more.','2 + 3 = 5. 5 - 1 = 4.','A square has 4 sides. A triangle has 3.'],
  body:['I see with my eyes. I hear with my ears.','Wash your hands! They must be clean.','I have 10 fingers and 10 toes.']
};
const LEFT_W='sad fast cat bed red tree seat wet great water west star card dad add area eggs cart grass vest draw care stage crab'.split(' ');
const RIGHT_W='milk pink hill look pool mom noon pop lily mill ink oil you him kill union only hum'.split(' ');
const ALT_W='the with they when did dog bus big fox six cut pen make name goal visit city body lake town turn work girl them tie'.split(' ');
const DBL_W='ball bell doll hill book moon tree green good bee see cook too door food pool fall all egg apple'.split(' ');
const SMALL_W='a I go up we me he is it on in at to do my'.split(' ');
const PHR5='the cat sat on the mat|a big red ball bounces|my dog runs in the park|we eat rice and fish|the sun is very hot|two little birds sing|she has a pink hat|he rides a blue bike|the frog jumps in water|my mom makes a cake|look at the big moon|we play with a ball|the bear likes to eat honey|a bee sits on a flower|the green bus is here'.split('|');
const SENT_HOME='my room has a bed and a lamp|we sit on the sofa to read|the door is open|i wash my hands in the bath|my mom cooks in the kitchen|the clock is on the wall|dad puts the key in the door|the cat sleeps on the chair|there is a box under my bed|i drink milk from my cup'.split('|');
const SENT_FOOD='i like rice and fish|we eat bread and cheese|the cake is sweet|my mom makes hot soup|i drink a cup of milk|he eats a red apple|she likes yellow bananas|we share a big pizza|the honey is sweet|i eat an egg for lunch'.split('|');
const SENT_TOY='i play with my robot|the kite flies high|she hugs her teddy bear|we build a tower with blocks|he rolls the dice|the ball is red and big|my doll has a pink dress|we play a game on the table|the drum goes boom boom|i ride my little bike'.split('|');
const SENT_SPORT='we run in the park|i swim like a fish|he kicks the ball far|she plays tennis with dad|we skate on the road|the team wins the game|i can jump very high|dad and i ride bikes|they play soccer on the grass|she swims in the pool'.split('|');
const SENT_WEATHER='it is hot and sunny|the rain falls on the roof|the wind blows my hat away|snow is cold and white|i see a rainbow in the sky|the storm is loud|the clouds are grey today|it is a cold day|we play in the snow|the fog is thick this morning'.split('|');
const QUOTES=['"Hello," said Mai.','"Look!" said Nam.','Tom said, "I can swim."','"Where is my bag?" asked Lan.','Mom said, "Dinner is ready."','"I like cats," said Ben.','The sign says "Stop!"',"Anna said, \"Let's play.\""];
const HYPH='ice-cream|T-shirt|x-ray|well-known|school-bus|ten-year-old|up-to-date|merry-go-round|check-in|brother-in-law'.split('|');
const PAREN=['(a cat)','(two dogs)','I have a pet (a cat).','We eat lunch (rice and fish).','My bag (the blue one) is here.','Today (Monday) is fun.','Look at (this) tree!','Mai (my sister) is six.'];
const COLON=['Time: 3:30','Name: Mai','Colors: red, blue, green','Note: bring a pen.','Class: 3A','Today: Monday','Snack: apple, milk','Page: 12','Score: 10:8'];
const MONEY=['$5','$10','$12.50','$3.75','50%','25% off','100%','$2 and $8','I have $4.','It costs $9.','Get 10% off!','Save 20%.'];
const EMAIL=['mai@example.com','nam@example.com','an.nguyen@example.com','tom_123@example.com','lily@example.com','hello@example.com','ben@example.com','my.class@example.com'];
const PARAS2={
  food:['I like fruit. An apple a day is good for me.','We cook rice for lunch. My mom adds fish and soup.','Pizza is hot! Be careful, or you may burn your tongue.'],
  sport:['I play soccer with my friends. We run and kick the ball.','Swimming is fun. I jump into the pool and splash water.','My dad rides a bike every Sunday. He wears a red helmet.'],
  travel:['We go to the beach in July. The sea is blue and warm.','I pack my bag for the trip. I take a hat, a book and a toy.','The train is fast. We see green hills from the window.'],
  garden:['Grandma has a small garden. She grows tomatoes and beans.','Bees visit the flowers. They carry pollen from one to another.','I water the plants every morning. They grow tall and strong.'],
  story:['Once upon a time, a little fox lived in a big forest.','The fox found a red ball. He played with it all day long.','At night, the moon came out. The fox went home and slept well.'],
  space:['The Sun is a big star. It gives us light and heat.','An astronaut flies in a rocket. She floats in space.','There are eight planets. The Earth is the third one.']
};
const ALLPARAS=Object.values(PARAS).flat();
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);

/* ================= Generators ================= */
const rand=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const it=(t,x)=>Object.assign({t},x||{});
function letters(keys,focus,n,long){
  const out=[];for(let i=0;i<n;i++){const len=long?(3+(i%2)):(i<2?1:(i%3===2?3:2));let s='';
    for(let j=0;j<len;j++)s+=rand((Math.random()<.6?focus:keys).split(''));out.push(it(s));}return out;
}
const pick=(list,n)=>shuffle(list).slice(0,Math.min(n,list.length)).map(t=>it(t));
const pics=(list,n)=>shuffle(list).slice(0,Math.min(n,list.length)).map(w=>it(w[0],{pic:w[1],vi:w[2],say:true}));
const byLen=(list,a,b)=>list.filter(w=>w.length>=a&&w.length<=b);
function capsGen(caps,lower){return ()=>Array.from({length:10},(_,i)=>{let s=rand(caps.split(''));if(i>=4){const n=1+(i%2);for(let j=0;j<n;j++)s+=rand(lower.split(''));}return it(s);});}
function bigramGen(){const ks=Object.keys(BIGRAMS);return Array.from({length:10},(_,i)=>{const k=rand(ks);return it(i%2?rand(BIGRAMS[k]):k+' '+k);});}
function mathGen(){return Array.from({length:6},()=>{if(Math.random()<.5){const a=1+Math.floor(Math.random()*5),b=1+Math.floor(Math.random()*5);return it(a+' + '+b+' = '+(a+b));}const a=3+Math.floor(Math.random()*7),b=1+Math.floor(Math.random()*(a-1));return it(a+' - '+b+' = '+(a-b));});}
function timeGen(){return Array.from({length:6},()=>it((1+Math.floor(Math.random()*12))+':'+rand(['00','15','30','45'])));}
function twoDigit(){return Array.from({length:10},()=>it(String(10+Math.floor(Math.random()*90))));}
function threeDigit(){return Array.from({length:8},()=>it(String(100+Math.floor(Math.random()*900))));}
function mulGen(){return Array.from({length:6},()=>{const a=2+Math.floor(Math.random()*8),b=2+Math.floor(Math.random()*8);return it(a+' x '+b+' = '+(a*b));});}
function divGen(){return Array.from({length:6},()=>{const a=2+Math.floor(Math.random()*8),b=2+Math.floor(Math.random()*8);return it((a*b)+' / '+b+' = '+a);});}
function dateGen(){const p=n=>String(n).padStart(2,'0');return Array.from({length:6},()=>it(p(1+Math.floor(Math.random()*28))+'/'+p(1+Math.floor(Math.random()*12))+'/'+(2015+Math.floor(Math.random()*12))));}
function calcGen(){return shuffle(mathGen().slice(0,2).concat(mulGen().slice(0,2),divGen().slice(0,2)));}
function topicParts(id){
  const ws=TOPICS[id].words.slice().sort((a,b)=>a[0].length-b[0].length);const mid=Math.ceil(ws.length/2);
  return [ws.slice(0,mid),ws.slice(mid)];
}

/* ===== Bài gõ tiếng Việt (Cấp độ 6 đến 10): bé dùng bộ gõ tiếng Việt có sẵn của máy; ứng dụng chỉ so chữ bé gõ với chữ đích ===== */
const VN={"topics":{"family":["ba","mẹ","anh","chị","em","ông nội","bà ngoại","cô","chú","bác","cậu","em bé","anh trai","chị gái"],"animals":["con mèo","con chó","con gà","con vịt","con heo","con bò","con trâu","con ngựa","con thỏ","con voi","con hổ","con khỉ","con cá","con chim","con ếch","con rùa","con bướm","con ong"],"fruit":["trái cam","trái chuối","trái xoài","trái dừa","trái bưởi","trái ổi","trái mận","trái nho","dưa hấu","thanh long","trái thơm","chôm chôm","măng cụt","sầu riêng","trái mít","trái táo"],"food":["cơm","phở","bún","bánh mì","bánh bao","chè","canh chua","cá kho","thịt kho","rau muống","trứng chiên","sữa","nước cam","kẹo","bánh chưng","xôi"],"school":["trường học","lớp học","cô giáo","thầy giáo","bạn bè","sách vở","bút chì","cái cặp","thước kẻ","bảng đen","bài tập","giờ ra chơi","tập đọc","làm toán","vẽ tranh","hát"],"body":["đầu","mắt","mũi","miệng","tai","tay","chân","bụng","lưng","răng","tóc","cổ","vai","ngón tay","đầu gối"],"nature":["mặt trời","mặt trăng","ngôi sao","bầu trời","đám mây","cơn mưa","ngọn gió","dòng sông","ngọn núi","cánh đồng","bông hoa","cái cây","biển cả","con đường","khu rừng","hòn đá"],"colors":["màu đỏ","màu cam","màu vàng","màu xanh lá","màu xanh dương","màu tím","màu hồng","màu nâu","màu trắng","màu đen","màu xám"],"numbers":["một","hai","ba","bốn","năm","sáu","bảy","tám","chín","mười","mười một","hai mươi","một trăm","một nghìn"],"jobs":["bác sĩ","y tá","giáo viên","nông dân","công nhân","kỹ sư","ca sĩ","nhà báo","đầu bếp","phi công","lính cứu hỏa","tài xế","thợ may","thợ mộc","họa sĩ","công an"]},"extra":["cây","mây","ngày","đây","vâng","mận","gấu","sâu","dâu","câu","cầu","thân","bầu","xấu","ấm","lấy","nhân","chân","hầu","tấm","ếch","đêm","bến","nghề","quê","tên","đến","lên","hết","nền","xếp","kể","bế","thế","về","lê","mệt","việc","ông","bốn","cô","tô","nồi","cổ","đồng","hồ","tối","lối","rồi","đồ","đốt","sống","bồ","nổ","trống","lông","tôm","ăn","năm","răng","trăng","măng","khăn","nắng","mặt","bắp","đắng","lắm","cặp","cắt","chăn","văn","tắm","rắn","vắng","mơ","bơ","cơm","thơm","sơn","nhớ","mới","trời","đời","bờ","ơn","lớp","chợ","hơn","rơm","cờ","ớt","lợn","mời","bơi","nơi","đơn","thở","chữ","mưa","thư","sữa","đưa","cưa","trưa","sứ","thử","từ","mừng","vườn","hương","nước","người","bướm","lửa","tựa","gừng","sừng","đứng","chưa","rừng","bưởi","đi","đó","đầu","đường","đèn","đũa","đẹp","đỏ","đất","đá","đàn","đủ","điện","đọc","đếm","đỉnh","đảo","hoa","xe","nhà","sách","bàn","ghế","cửa","mèo","gà","vịt","heo","bò","cá","chim","hổ","khỉ","thỏ","voi","cua","sao","gió","sông","núi","biển","lá","cành","quả","trái","hạt","cỏ","rau","củ","bông","hỏi","ngã","nặng","sắc","huyền","quả","giờ","hòa","khỏe","thủy","múa","mía","tuần","quý","nghỉ","bảy","sáu","tám","chín","mười"],"words2":["học sinh","bạn bè","gia đình","quê hương","trường học","sân trường","thư viện","bài học","cuốn sách","chiếc bút","cái bàn","ghế đá","cây xanh","bông hoa","trái tim","niềm vui","nụ cười","ánh sáng","bầu trời","mặt trăng","đám mây","cơn gió","dòng sông","ngọn núi","cánh đồng","con đường","ngôi nhà","mái nhà","cửa sổ","giường ngủ","bàn học","tủ sách","xe đạp","xe máy","ô tô","máy bay","tàu hỏa","thuyền buồm","bến xe","nhà ga","siêu thị","bệnh viện","bưu điện","công viên","sở thú","hồ nước","cầu vồng","thiên nhiên","mùa xuân","mùa hạ","mùa thu","mùa đông","ngày mai","buổi sáng","buổi tối","trái đất","thế giới","đất nước","tổ quốc","thành phố","nông thôn","làng quê","bãi cát","hòn đảo","con tàu","ngôi sao","vũ trụ","người bạn","cuộc sống","tình yêu","sức khỏe","tiếng Việt","chữ viết","nước mắt","giấc mơ","cuộc thi","điểm mười","niềm tin","nghề nghiệp"],"phrases":{"family":["em yêu ba mẹ","ông bà kể chuyện","chị dắt em đi","anh chơi với em","mẹ nấu cơm ngon","ba đưa em đi học","cả nhà ăn cơm","bà ngoại thương em"],"school":["em đến trường","cô giáo giảng bài","bạn cùng lớp","giờ ra chơi","em làm bài tập","đọc sách mỗi ngày","viết chữ đẹp","giữ gìn sách vở"],"nature":["trời xanh mây trắng","mưa rơi tí tách","gió thổi nhẹ nhàng","hoa nở đầy vườn","chim hót líu lo","nắng vàng rực rỡ","sông chảy hiền hòa","trăng sáng vằng vặc"],"food":["bát cơm nóng hổi","canh chua cá lóc","bánh mì thịt nướng","nước dừa mát lạnh","trái cây tươi ngon","chè đậu xanh","xôi gà thơm phức","rau xanh tươi mát"],"play":["đá bóng ngoài sân","nhảy dây cùng bạn","chơi cờ vua","thả diều trên đồng","đạp xe quanh hồ","xếp hình rô bốt","vẽ tranh tặng mẹ","hát múa vui vẻ"]},"short":{"family":["Em yêu ba mẹ.","Ba mẹ rất thương em.","Bà kể chuyện cho em nghe.","Anh chị chơi với em.","Chủ nhật cả nhà đi chơi.","Mẹ nấu cơm rất ngon.","Ông đọc báo trong vườn.","Em giúp mẹ quét nhà."],"school":["Em đi học mỗi ngày.","Cô giáo dạy em đọc.","Em có nhiều bạn tốt.","Giờ ra chơi vui quá.","Em viết bài rất đẹp.","Cặp sách của em màu xanh.","Em làm bài tập về nhà.","Lớp em sạch sẽ."],"nature":["Trời hôm nay rất đẹp.","Mặt trời mọc đằng đông.","Mưa rơi trên mái nhà.","Gió thổi qua cánh đồng.","Hoa nở đỏ cả vườn.","Con sông chảy hiền hòa.","Ngọn núi cao vời vợi.","Ánh trăng sáng quá."],"food":["Em thích ăn trái cây.","Cơm trưa nay rất ngon.","Mẹ nấu canh chua cá.","Bánh mì thơm giòn.","Em uống một ly sữa.","Ba mua dưa hấu ngọt.","Phở bò nóng hổi.","Chè đậu xanh mát lạnh."],"play":["Em chơi đá bóng với bạn.","Chúng em nhảy dây ngoài sân.","Bạn Nam thả diều rất giỏi.","Em thích vẽ tranh.","Cả lớp cùng hát vang.","Em đạp xe quanh công viên.","Mình chơi cờ vua nhé.","Chiều nay em đi bơi."]},"long":{"family":["Buổi tối, cả nhà em quây quần bên mâm cơm ấm áp.","Mỗi sáng, ba chở em đến trường bằng chiếc xe máy cũ.","Bà ngoại thường kể cho em nghe những câu chuyện cổ tích.","Cuối tuần, em cùng mẹ đi chợ mua rau và trái cây.","Anh trai em học rất giỏi và luôn giúp em làm bài tập.","Ông nội trồng nhiều hoa trong khu vườn nhỏ sau nhà.","Em luôn nhớ lời ba mẹ dặn là phải ngoan và chăm học.","Sinh nhật em, cả nhà tặng em một chiếc xe đạp mới."],"school":["Sáng nào em cũng đến lớp thật sớm để chào cô giáo.","Trong giờ ra chơi, chúng em nhảy dây và đá cầu ngoài sân trường.","Cô giáo khen em viết chữ đẹp và đọc bài rõ ràng.","Em rất thích học môn Toán và môn Tiếng Việt.","Thư viện của trường có nhiều cuốn sách hay và đẹp.","Em giữ gìn sách vở sạch sẽ và gọn gàng.","Cả lớp em cùng nhau trồng cây xanh trong sân trường.","Mỗi chiều, em ôn lại bài học trước khi đi ngủ."],"nature":["Mùa xuân đến, trăm hoa đua nở khắp các nẻo đường.","Những đám mây trắng trôi lững lờ trên bầu trời xanh.","Sau cơn mưa, cầu vồng hiện lên thật rực rỡ.","Dòng sông quê em êm đềm chảy qua cánh đồng lúa.","Buổi sáng, chim hót líu lo trên những cành cây.","Biển xanh trải dài đến tận chân trời xa tít.","Trăng rằm tròn vành vạnh chiếu sáng cả khu làng.","Gió mùa đông bắc thổi lạnh buốt suốt đêm dài."],"season":["Mùa hè, ve kêu râm ran trên những tán phượng đỏ.","Mùa thu, lá vàng rơi đầy trên con đường nhỏ.","Mùa đông, em mặc áo ấm và đội mũ len.","Trời nắng chang chang, ai cũng muốn tìm bóng mát.","Cơn bão đi qua để lại nhiều cành cây gãy.","Sương sớm phủ trắng trên đồng cỏ xanh mướt.","Mưa rào ào ào rồi tạnh ngay trong chốc lát.","Tiết trời se lạnh báo hiệu mùa đông đã về."],"sport":["Hôm nay lớp em thi đấu bóng đá với lớp bên cạnh.","Em tập chạy mỗi sáng để cơ thể thêm khỏe mạnh.","Bạn Lan nhảy dây giỏi nhất trong cả lớp em.","Chúng em kéo co và cùng reo hò thật vui vẻ.","Thầy thể dục hướng dẫn em cách đá cầu đúng kỹ thuật.","Em bơi qua hồ nước mà không thấy mệt chút nào.","Đội của em giành chiến thắng nhờ tinh thần đoàn kết.","Chơi thể thao giúp em ăn ngon và ngủ ngon hơn."],"food":["Mẹ nấu một nồi canh chua cá lóc thơm lừng cả bếp.","Buổi sáng, em ăn một tô phở nóng và uống ly sữa.","Trái xoài chín vàng ươm ngọt lịm trong miệng em.","Ngày Tết, nhà em gói bánh chưng và nấu nồi thịt kho.","Bà làm món chè đậu xanh mát lạnh cho cả nhà.","Em thích ăn rau muống xào tỏi với cơm trắng.","Quán bên đường bán bánh mì giòn rụm và đậm đà.","Ăn nhiều rau và trái cây giúp em mau lớn."],"animals":["Chú mèo con nằm cuộn tròn bên cạnh bếp lửa hồng.","Đàn gà con chạy theo mẹ kiếm ăn trong sân.","Con trâu hiền lành cần mẫn kéo cày trên đồng.","Chú chim sơn ca hót vang trên cành cao.","Những chú cá nhỏ bơi lội tung tăng trong hồ.","Chú chó nhà em rất thông minh và trung thành.","Đàn ong chăm chỉ bay đi tìm mật hoa.","Con voi to lớn nhưng rất hiền và thân thiện."]},"givenNames":["Nam","Mai","Lan","Minh","Hoa","An","Linh","Long","Hùng","Dũng","Trang","Thảo","Phương","Quỳnh","Khoa","Tuấn","Bảo","Ngọc","Hạnh","Đạt","Yến","Vy","Khánh","Phúc","Thư","Huy"],"surnames":["Nguyễn","Trần","Lê","Phạm","Hoàng","Huỳnh","Phan","Vũ","Võ","Đặng","Bùi","Đỗ","Ngô","Dương","Lý"],"places":["Hà Nội","Hải Phòng","Đà Nẵng","Huế","Cần Thơ","Nha Trang","Đà Lạt","Vũng Tàu","Hạ Long","Quy Nhơn","Phú Quốc","Cà Mau","Bến Tre","Long An","Tiền Giang","Vĩnh Long","Đồng Tháp","An Giang","Kiên Giang","Bạc Liêu","Sóc Trăng","Tây Ninh","Biên Hòa","Thủ Đức"],"days":["Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy","Chủ Nhật"],"months":["Tháng Một","Tháng Hai","Tháng Ba","Tháng Tư","Tháng Năm","Tháng Sáu","Tháng Bảy","Tháng Tám","Tháng Chín","Tháng Mười","Tháng Mười Một","Tháng Mười Hai"],"punct":{"comma":["Mẹ mua cam, táo, nho và xoài.","Hôm nay, em được điểm mười.","Sáng nay, trời mưa to.","Ở nhà, em giúp mẹ nấu cơm.","Em thích đọc truyện, vẽ tranh và hát.","Chiều đến, đàn chim bay về tổ.","Cô giáo mặc áo dài, tóc búi cao.","Bạn Lan, bạn Mai và em chơi cùng nhau."],"question":["Bạn tên là gì?","Hôm nay bạn học môn gì?","Nhà bạn ở đâu?","Bạn có thích ăn xoài không?","Ai làm bài xong rồi?","Mấy giờ thì ra chơi?","Con mèo đang ở đâu?","Vì sao bầu trời màu xanh?"],"exclaim":["Chúc mừng sinh nhật!","Giỏi quá!","Cố lên nào!","Đẹp quá!","Cảm ơn bạn nhiều!","Trời ơi, mưa to quá!","Mình thắng rồi!","Chào mừng các bạn đến lớp!"],"colon":["Em có ba màu: đỏ, vàng, xanh.","Mẹ dặn: nhớ mặc áo ấm.","Lớp em có hai tổ: tổ một và tổ hai.","Bài hôm nay: tập đọc.","Thực đơn: cơm, canh, cá kho.","Đồ dùng: bút, thước, cặp sách.","Lưu ý: không chạy trong lớp.","Cô nhắc: giữ gìn sách vở."],"quote":["Mẹ nói: \"Con ngoan lắm!\"","Cô giáo khen: \"Em viết đẹp quá!\"","Bạn Nam hỏi: \"Cậu đi đâu đấy?\"","Ba dặn: \"Nhớ đội mũ bảo hiểm.\"","Bà cười: \"Cháu của bà giỏi thật!\"","Em reo lên: \"Tuyệt vời!\""],"dash":["- Con ăn cơm chưa? - Dạ, con ăn rồi.","- Bạn tên là gì? - Mình tên là Mai.","- Mấy giờ rồi ạ? - Bảy giờ rồi con.","- Cho mình mượn bút nhé? - Ừ, cậu cứ lấy.","- Con đi học nhé! - Ừ, con đi cẩn thận."]},"qa":["- Bạn tên là gì? - Mình tên là Nam.","- Bạn mấy tuổi? - Mình tám tuổi.","- Nhà bạn ở đâu? - Nhà mình ở Cần Thơ.","- Bạn thích môn nào? - Mình thích môn Toán.","- Bạn ăn sáng chưa? - Mình ăn rồi, cảm ơn bạn.","- Hôm nay trời thế nào? - Trời nắng đẹp lắm.","- Bạn có em không? - Mình có một em gái.","- Cuối tuần bạn làm gì? - Mình đi thăm bà ngoại."],"proverbs":{"study":["Có công mài sắt có ngày nên kim.","Học ăn học nói học gói học mở.","Đi một ngày đàng học một sàng khôn.","Có chí thì nên.","Học thầy không tày học bạn.","Không thầy đố mày làm nên.","Gần mực thì đen, gần đèn thì sáng.","Có học mới biết, có đi mới đến."],"family":["Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra.","Anh em như thể tay chân, rách lành đùm bọc dở hay đỡ đần.","Con hiền cháu thảo.","Chim có tổ, người có tông.","Ăn quả nhớ kẻ trồng cây.","Uống nước nhớ nguồn."],"people":["Lá lành đùm lá rách.","Thương người như thể thương thân.","Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.","Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.","Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.","Một con ngựa đau cả tàu bỏ cỏ.","Nhiễu điều phủ lấy giá gương, người trong một nước phải thương nhau cùng."],"work":["Tay làm hàm nhai, tay quai miệng trễ.","Có làm thì mới có ăn.","Kiến tha lâu cũng đầy tổ.","Chuông có đánh mới kêu, đèn có khêu mới tỏ.","Nước chảy đá mòn.","Một nắng hai sương."],"weather":["Chớp đông nhay nháy, gà gáy thì mưa.","Mau sao thì nắng, vắng sao thì mưa.","Trăng quầng thì hạn, trăng tán thì mưa.","Chuồn chuồn bay thấp thì mưa, bay cao thì nắng, bay vừa thì râm.","Rét tháng ba, bà già chết cóng.","Tháng bảy kiến bò, chỉ lo lại lụt."]},"cadao":{"parents":["Công cha như núi Thái Sơn, nghĩa mẹ như nước trong nguồn chảy ra. Một lòng thờ mẹ kính cha, cho tròn chữ hiếu mới là đạo con.","Anh em nào phải người xa, cùng chung bác mẹ một nhà cùng thân. Yêu nhau như thể tay chân, anh em hòa thuận hai thân vui vầy.","Lên non mới biết non cao, nuôi con mới biết công lao mẫu từ.","Muốn sang thì bắc cầu kiều, muốn con hay chữ phải yêu lấy thầy."],"home":["Đường vô xứ Nghệ quanh quanh, non xanh nước biếc như tranh họa đồ.","Gió đưa cành trúc la đà, tiếng chuông Thiên Mụ canh gà Thọ Xương. Mịt mù khói tỏa ngàn sương, nhịp chày Yên Thái mặt gương Tây Hồ.","Trên trời có đám mây xanh, ở giữa mây trắng, xung quanh mây vàng. Ước gì anh lấy được nàng, để anh mua gạch Bát Tràng về xây."],"work":["Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.","Trâu ơi ta bảo trâu này, trâu ra ngoài ruộng trâu cày với ta. Cấy cày vốn nghiệp nông gia, ta đây trâu đấy ai mà quản công."],"animals":["Con cò mà đi ăn đêm, đậu phải cành mềm lộn cổ xuống ao. Ông ơi ông vớt tôi nao, tôi có lòng nào ông hãy xáo măng.","Bao giờ cho đến tháng ba, ếch cắn cổ rắn tha ra ngoài đồng."]},"dongdao":["Rồng rắn lên mây, có cây lúc lắc, hỏi thăm thầy thuốc, có nhà hay không?","Chi chi chành chành, cái đanh thổi lửa, con ngựa chết trương, ba vương ngũ đế, chấp chế đi tìm, ú tim ụ ù.","Thằng Bờm có cái quạt mo, phú ông xin đổi ba bò chín trâu. Bờm rằng: Bờm chẳng lấy trâu, phú ông xin đổi một xâu cá mè.","Lạy trời mưa xuống, lấy nước tôi uống, lấy ruộng tôi cày, lấy bát cơm đầy, lấy khoai tôi nướng.","Dung dăng dung dẻ, dắt trẻ đi chơi, đến cổng nhà trời, lạy cậu lạy mợ, cho cháu về quê, cho dê đi học, cho cóc ở nhà, cho gà bới bếp."],"idioms":{"similes1":["Chậm như rùa.","Nhanh như sóc.","Khỏe như voi.","Hiền như bụt.","Cao như núi.","Nhát như thỏ.","Đẹp như tiên.","Trắng như tuyết."],"similes2":["Đen như than.","Đỏ như son.","Nhẹ như lông hồng.","Nặng như chì.","Vui như hội.","Dai như đỉa.","Chăm chỉ như ong.","Tối như hũ nút.","Nhanh như gió."],"other":["Ăn cháo đá bát.","Đi đêm có ngày gặp ma.","Nói có sách, mách có chứng.","Môi hở răng lạnh.","Có thực mới vực được đạo.","Qua cầu rút ván.","Nước đổ lá khoai.","Học một biết mười."]},"paras":{"family":["Nhà em có bốn người. Ba làm kỹ sư, mẹ là cô giáo. Em và chị gái đang học tiểu học. Buổi tối, cả nhà cùng ăn cơm và kể chuyện vui.","Bà ngoại em sống ở miền quê. Mỗi dịp hè, em về thăm bà. Bà nấu cho em những món ăn ngon. Em rất yêu bà ngoại."],"school":["Trường em có sân rộng và nhiều cây xanh. Giờ ra chơi, chúng em nhảy dây, đá cầu và chơi trốn tìm. Em rất yêu ngôi trường của mình.","Cô giáo em tên là Lan. Cô dạy chúng em đọc, viết và làm toán. Cô luôn nhẹ nhàng và kiên nhẫn. Em luôn biết ơn cô giáo."],"homeland":["Quê em có con sông hiền hòa chảy qua cánh đồng lúa. Mùa gặt, cánh đồng vàng rực dưới nắng. Trẻ con chạy nhảy thả diều trên đê. Em yêu quê hương em biết bao.","Làng em nằm bên bờ biển xanh. Sáng sớm, ngư dân ra khơi đánh cá. Chiều đến, thuyền về đầy ắp tôm cá. Tiếng cười nói vang lên khắp bến."],"tet":["Tết đến, nhà nhà đều dọn dẹp và trang trí thật đẹp. Em cùng mẹ cắm hoa mai vàng. Đêm giao thừa, cả nhà ngồi xem pháo hoa. Em được ông bà lì xì và chúc năm mới.","Mùa xuân về, cây cối đâm chồi nảy lộc. Hoa đào, hoa mai nở rộ khắp nơi. Chim én bay lượn trên bầu trời trong xanh. Ai cũng thấy lòng mình vui tươi."],"friends":["Em có một người bạn thân tên là Minh. Hai đứa em ngồi cùng bàn và hay giúp nhau học bài. Có lần em quên bút, Minh cho em mượn. Em cảm ơn bạn rất nhiều.","Chúng em cùng chơi nhảy dây trong giờ ra chơi. Bạn nào ngã, cả nhóm đều chạy đến đỡ dậy. Tình bạn của chúng em thật đẹp."],"animals":["Nhà em nuôi một chú chó tên là Vàng. Vàng rất thông minh và trung thành. Mỗi sáng, Vàng chạy theo em ra cổng trường. Chiều về, Vàng đã đứng chờ em ở đó.","Đàn kiến chăm chỉ tha mồi về tổ. Chúng đi thành hàng dài không bao giờ lạc đường. Em học được từ kiến tính siêng năng."],"nature":["Buổi sáng, mặt trời nhô lên sau dãy núi. Ánh nắng vàng chiếu xuống thung lũng xanh mướt. Sương mai long lanh trên những ngọn cỏ. Không khí trong lành làm em thấy khỏe khoắn.","Cơn mưa chiều bỗng đổ xuống thật to. Đường phố vắng hẳn đi, chỉ còn tiếng mưa rơi. Một lúc sau, trời tạnh và cầu vồng xuất hiện.","Em đi biển cùng gia đình vào dịp hè. Nước biển trong xanh và sóng vỗ rì rào. Em xây lâu đài cát và nhặt vỏ sò. Em ước mùa hè này kéo dài mãi."],"habits":["Mỗi ngày em đọc sách trước khi ngủ. Những câu chuyện hay giúp em mở mang hiểu biết. Em còn học được nhiều điều từ nhân vật trong truyện.","Muốn có sức khỏe tốt, em phải ăn uống đủ chất. Mỗi sáng em tập thể dục và uống nhiều nước. Em đi ngủ sớm để mai dậy sớm đến trường.","Chúng em cùng nhau giữ gìn trường lớp sạch đẹp. Rác thải được bỏ đúng nơi quy định. Em trồng thêm cây xanh để không khí trong lành hơn."]}};
const VN_TONES={'\u0301':1,'\u0300':1,'\u0309':1,'\u0303':1,'\u0323':1};
function splitVn(ch){if(ch==='đ'||ch==='Đ')return {b:'d',mod:'-',tone:''};const d=ch.normalize('NFD');let mod='',tone='';for(let i=1;i<d.length;i++){const c=d[i];if(c==='\u0302')mod='^';else if(c==='\u0306')mod='(';else if(c==='\u031B')mod='+';else if(VN_TONES[c])tone=c;}return {b:d[0].toLowerCase(),mod,tone};}
const LT=w=>Array.from(String(w).normalize('NFC')).filter(c=>/\p{L}/u.test(c)).map(splitVn);   // chữ gốc, dấu phụ và dấu thanh của từng chữ cái
const vi=text=>it(text.normalize('NFC'),{vn:true});   // bài tiếng Việt: bé gõ bằng bộ gõ tiếng Việt của máy
const vpick=(list,n)=>shuffle(list).slice(0,Math.min(n,list.length)).map(vi);
const vflat=o=>Object.values(o).flat();
const VPOOL=[...new Set([].concat(vflat(VN.topics),VN.extra,VN.words2))];
const hasL=(w,f)=>LT(w).some(f);
const vfeat=(f,n,pool)=>{pool=pool||VPOOL;const l=pool.filter(w=>hasL(w,f));return vpick(l.length>=4?l:pool,n);};
const isA=l=>l.b==='a'&&l.mod==='^',isE=l=>l.b==='e'&&l.mod==='^',isO=l=>l.b==='o'&&l.mod==='^',isAw=l=>l.b==='a'&&l.mod==='(',isOw=l=>l.b==='o'&&l.mod==='+',isUw=l=>l.b==='u'&&l.mod==='+',isD=l=>l.mod==='-';
const isTone=t=>l=>l.tone===t,T_S='́',T_F='̀',T_R='̉',T_X='̃',T_J='̣';
const vowelPair=w=>{const a=LT(w);for(let i=0;i<a.length-1;i++){const x=a[i],y=a[i+1];if((x.b==='u'&&x.mod==='+'&&y.b==='o'&&y.mod==='+')||(x.b==='u'&&!x.mod&&y.b==='o'&&y.mod==='^')||(x.b==='i'&&y.b==='e'&&y.mod==='^')||(x.b==='y'&&y.b==='e'&&y.mod==='^'))return true;}return false;};
const VNUM=['không','một','hai','ba','bốn','năm','sáu','bảy','tám','chín','mười','mười một','mười hai','mười ba','mười bốn','mười lăm','mười sáu','mười bảy','mười tám','mười chín','hai mươi'];
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const vSum=()=>Array.from({length:6},()=>{const a=ri(1,10),b=ri(0,20-a);return vi(cap1(VNUM[a]+' cộng '+VNUM[b]+' bằng '+VNUM[a+b]+'.'));});
const vSub=()=>Array.from({length:6},()=>{const a=ri(5,20),b=ri(1,a);return vi(cap1(VNUM[a]+' trừ '+VNUM[b]+' bằng '+VNUM[a-b]+'.'));});
const vDate=()=>Array.from({length:5},()=>vi('Hôm nay là ngày '+ri(1,28)+' tháng '+ri(1,12)+' năm '+ri(2024,2030)+'.'));
const vTime=()=>Array.from({length:5},()=>{const m=rand([0,15,30,45]);return vi('Bây giờ là '+ri(1,12)+' giờ'+(m?' '+m+' phút.':' đúng.'));});
const vMoney=()=>Array.from({length:5},()=>vi(rand(['Một ký cam giá ','Một ký xoài giá ','Một quyển vở giá ','Một ly sữa giá '])+ri(5,90)+'.000 đồng.'));
const vCalc=()=>Array.from({length:6},()=>{const a=ri(1,20),b=ri(1,20);return vi(rand([a+' + '+b+' = '+(a+b),(a+b)+' - '+b+' = '+a,ri(2,9)+' x '+ri(2,9)+' = ?']));});
const vFullName=()=>Array.from({length:6},()=>vi(rand(VN.surnames)+' '+rand(['Văn','Thị','Minh','Ngọc','Hữu','Thanh'])+' '+rand(VN.givenNames)));
const vParaPairs=()=>vflat(VN.paras).length?Object.values(VN.paras).filter(a=>a.length>=2).map(a=>a.slice(0,2).join(' ')):[];
const viUnits=()=>[
  {id:'v6mod',title:'Chữ có mũ và móc',desc:'Bật bộ gõ tiếng Việt của máy rồi gõ các chữ có mũ và móc: â ê ô ă ơ ư đ. Chữ em gõ hiện trong ô bên dưới.',steps:[
    {id:'aa',name:'Chữ â',gen:()=>vfeat(isA,8)},{id:'ee',name:'Chữ ê',gen:()=>vfeat(isE,8)},{id:'oo',name:'Chữ ô',gen:()=>vfeat(isO,8)},
    {id:'aw',name:'Chữ ă',gen:()=>vfeat(isAw,8)},{id:'ow',name:'Chữ ơ',gen:()=>vfeat(isOw,8)},{id:'uw',name:'Chữ ư',gen:()=>vfeat(isUw,8)},
    {id:'dd',name:'Chữ đ',gen:()=>vfeat(isD,8)},{id:'mix',name:'Ôn chữ có mũ và móc',gen:()=>vfeat(l=>isA(l)||isE(l)||isO(l)||isAw(l)||isOw(l)||isUw(l)||isD(l),10)}]},
  {id:'v6tone',title:'Năm dấu thanh',desc:'Gõ đủ năm dấu thanh: sắc, huyền, hỏi, ngã, nặng, bằng bộ gõ tiếng Việt của máy.',steps:[
    {id:'sac',name:'Dấu sắc',gen:()=>vfeat(isTone(T_S),8)},{id:'huyen',name:'Dấu huyền',gen:()=>vfeat(isTone(T_F),8)},{id:'hoi',name:'Dấu hỏi',gen:()=>vfeat(isTone(T_R),8)},
    {id:'nga',name:'Dấu ngã',gen:()=>vfeat(isTone(T_X),8)},{id:'nang',name:'Dấu nặng',gen:()=>vfeat(isTone(T_J),8)},
    {id:'ngang',name:'Không dấu',gen:()=>vpick(VPOOL.filter(w=>!hasL(w,l=>l.tone)),8)},
    {id:'tron',name:'Trộn các dấu',gen:()=>vfeat(l=>l.tone===T_S||l.tone===T_F||l.tone===T_R||l.tone===T_X||l.tone===T_J,10)},
    {id:'tong',name:'Ôn dấu thanh',gen:()=>vpick(VPOOL,10)}]},
  {id:'v6topic',title:'Từ vựng theo chủ đề',desc:'Gõ từ tiếng Việt quen thuộc, mỗi bài một chủ đề.',steps:
    [['family','Gia đình'],['animals','Con vật'],['fruit','Trái cây'],['food','Món ăn'],['school','Trường học'],['body','Cơ thể'],['nature','Thiên nhiên'],['colors','Màu sắc'],['numbers','Số đếm'],['jobs','Nghề nghiệp']]
      .map(([id,name])=>({id,name,gen:()=>vpick(VN.topics[id],8)}))},
  {id:'v7two',title:'Từ ghép hai tiếng',desc:'Từ có hai tiếng, từ dễ đến khó.',steps:[
    {id:'dg',name:'Chỉ có dấu thanh',gen:()=>vpick(VN.words2.filter(w=>!hasL(w,l=>l.mod)),8)},
    {id:'mu',name:'Có â, ê, ô',gen:()=>vfeat(l=>isA(l)||isE(l)||isO(l),8,VN.words2)},
    {id:'mo',name:'Có ă, ơ, ư, đ',gen:()=>vfeat(l=>isAw(l)||isOw(l)||isUw(l)||isD(l),8,VN.words2)},
    {id:'van',name:'Vần khó: ươ, uô, iê',gen:()=>vpick(VN.words2.filter(vowelPair),8)},
    {id:'cuoi',name:'Cuối ng, nh, ch',gen:()=>vpick(VN.words2.filter(w=>/(ng|nh|ch)(\s|$)/.test(w)),8)},
    {id:'tron',name:'Trộn từ ghép',gen:()=>vpick(VN.words2,10)}]},
  {id:'v7phr',title:'Cụm từ ba, bốn tiếng',desc:'Gõ cả cụm từ, nhớ dùng ngón cái bấm phím cách.',steps:[
    {id:'gd',name:'Gia đình',gen:()=>vpick(VN.phrases.family,6)},{id:'th',name:'Trường học',gen:()=>vpick(VN.phrases.school,6)},{id:'tn',name:'Thiên nhiên',gen:()=>vpick(VN.phrases.nature,6)},
    {id:'an',name:'Ăn uống',gen:()=>vpick(VN.phrases.food,6)},{id:'ch',name:'Vui chơi',gen:()=>vpick(VN.phrases.play,6)},{id:'tron',name:'Trộn các cụm',gen:()=>vpick(vflat(VN.phrases),8)}]},
  {id:'v7sen',title:'Câu ngắn',desc:'Câu có chữ hoa đầu câu và dấu chấm.',steps:[
    {id:'gd',name:'Gia đình',gen:()=>vpick(VN.short.family,6)},{id:'th',name:'Trường học',gen:()=>vpick(VN.short.school,6)},{id:'tn',name:'Thiên nhiên',gen:()=>vpick(VN.short.nature,6)},
    {id:'an',name:'Ăn uống',gen:()=>vpick(VN.short.food,6)},{id:'ch',name:'Vui chơi',gen:()=>vpick(VN.short.play,6)},{id:'tron',name:'Trộn các câu',gen:()=>vpick(vflat(VN.short),8)}]},
  {id:'v7name',title:'Tên riêng và chữ hoa',desc:'Chữ cái đầu viết hoa: giữ Shift rồi gõ chữ. Tên người, tên nơi chốn, thứ và tháng.',steps:[
    {id:'ten',name:'Tên các bạn',gen:()=>vpick(VN.givenNames,8)},{id:'hoten',name:'Họ và tên',gen:vFullName},{id:'tinh',name:'Tên thành phố, tỉnh',gen:()=>vpick(VN.places,8)},
    {id:'thu',name:'Thứ trong tuần',gen:()=>vpick(VN.days,7)},{id:'thang',name:'Tháng trong năm',gen:()=>vpick(VN.months,8)},
    {id:'tron',name:'Ôn tên riêng',gen:()=>vpick([].concat(VN.givenNames,VN.places,VN.days,VN.months),10)}]},
  {id:'v8long',title:'Câu dài',desc:'Câu dài hơn, nhiều tiếng, có dấu phẩy và dấu chấm.',steps:[
    {id:'gd',name:'Gia đình',gen:()=>vpick(VN.long.family,5)},{id:'th',name:'Trường học',gen:()=>vpick(VN.long.school,5)},{id:'tn',name:'Thiên nhiên',gen:()=>vpick(VN.long.nature,5)},
    {id:'mua',name:'Mùa và thời tiết',gen:()=>vpick(VN.long.season,5)},{id:'tt',name:'Thể thao',gen:()=>vpick(VN.long.sport,5)},{id:'an',name:'Ăn uống',gen:()=>vpick(VN.long.food,5)},
    {id:'dv',name:'Con vật',gen:()=>vpick(VN.long.animals,5)},{id:'tron',name:'Trộn các câu dài',gen:()=>vpick(vflat(VN.long),6)}]},
  {id:'v8punc',title:'Dấu câu tiếng Việt',desc:'Dấu phẩy, hỏi, chấm than, hai chấm, ngoặc kép và gạch đầu dòng. Dấu ? ! : " cần giữ Shift.',steps:[
    {id:'phay',name:'Dấu phẩy',gen:()=>vpick(VN.punct.comma,6)},{id:'hoi',name:'Dấu hỏi',gen:()=>vpick(VN.punct.question,6)},{id:'than',name:'Dấu chấm than',gen:()=>vpick(VN.punct.exclaim,6)},
    {id:'haicham',name:'Dấu hai chấm',gen:()=>vpick(VN.punct.colon,6)},{id:'kep',name:'Dấu ngoặc kép',gen:()=>vpick(VN.punct.quote,5)},{id:'gach',name:'Gạch đầu dòng',gen:()=>vpick(VN.punct.dash,4)},
    {id:'hoidap',name:'Hỏi và đáp',gen:()=>vpick(VN.qa,4)},{id:'tron',name:'Ôn dấu câu',gen:()=>vpick([].concat(vflat(VN.punct),VN.qa),8)}]},
  {id:'v8num',title:'Số, ngày tháng và giờ',desc:'Số viết bằng chữ, phép tính, ngày tháng, giờ và tiền.',steps:[
    {id:'cong',name:'Phép cộng bằng chữ',gen:vSum},{id:'tru',name:'Phép trừ bằng chữ',gen:vSub},{id:'ngay',name:'Ngày tháng năm',gen:vDate},
    {id:'gio',name:'Xem giờ',gen:vTime},{id:'tien',name:'Giá tiền',gen:vMoney},{id:'pt',name:'Phép tính bằng số',gen:vCalc}]},
  {id:'v9tn',title:'Tục ngữ',desc:'Những câu tục ngữ quen thuộc của ông bà.',steps:[
    {id:'study',name:'Về học tập',gen:()=>vpick(VN.proverbs.study,4)},{id:'family',name:'Về gia đình',gen:()=>vpick(VN.proverbs.family,4)},{id:'people',name:'Về tình người',gen:()=>vpick(VN.proverbs.people,4)},
    {id:'work',name:'Về lao động',gen:()=>vpick(VN.proverbs.work,4)},{id:'weather',name:'Về thời tiết',gen:()=>vpick(VN.proverbs.weather,4)},{id:'tron',name:'Trộn tục ngữ',gen:()=>vpick(vflat(VN.proverbs),5)}]},
  {id:'v9cd',title:'Ca dao',desc:'Những bài ca dao dân gian, mỗi bài hai đến bốn câu.',steps:[
    {id:'parents',name:'Cha mẹ và thầy cô',gen:()=>vpick(VN.cadao.parents,2)},{id:'home',name:'Quê hương',gen:()=>vpick(VN.cadao.home,2)},
    {id:'work',name:'Lao động, tình người',gen:()=>vpick(VN.cadao.work,2)},{id:'animals',name:'Con cò, thời tiết',gen:()=>vpick(VN.cadao.animals,2)}]},
  {id:'v9dd',title:'Đồng dao',desc:'Những bài đồng dao vui của trẻ em.',steps:[
    {id:'dd1',name:'Đồng dao 1',gen:()=>vpick(VN.dongdao,2)},{id:'dd2',name:'Đồng dao 2',gen:()=>vpick(VN.dongdao,3)},{id:'dd3',name:'Đồng dao 3',gen:()=>vpick(VN.dongdao,4)}]},
  {id:'v9id',title:'So sánh và thành ngữ',desc:'Những câu nói ngắn, dễ nhớ.',steps:[
    {id:'s1',name:'So sánh 1',gen:()=>vpick(VN.idioms.similes1,8)},{id:'s2',name:'So sánh 2',gen:()=>vpick(VN.idioms.similes2,8)},
    {id:'other',name:'Thành ngữ',gen:()=>vpick(VN.idioms.other,8)},{id:'tron',name:'Trộn các câu nói',gen:()=>vpick(vflat(VN.idioms),10)}]},
  {id:'v9mix',title:'Thử thách dân gian',desc:'Trộn tục ngữ, ca dao, đồng dao và thành ngữ.',steps:[
    {id:'a',name:'Thử thách 1',gen:()=>vpick([].concat(vflat(VN.proverbs),vflat(VN.idioms)),8)},
    {id:'b',name:'Thử thách 2',gen:()=>vpick([].concat(vflat(VN.proverbs),vflat(VN.cadao)),5)},
    {id:'c',name:'Thử thách 3',gen:()=>vpick([].concat(vflat(VN.cadao),VN.dongdao,vflat(VN.proverbs)),5)}]},
  {id:'v10para',title:'Đoạn văn ngắn',desc:'Mỗi bài là một hai đoạn văn về một chủ đề.',steps:
    [['family','Gia đình'],['school','Trường học'],['homeland','Quê hương'],['tet','Mùa xuân và Tết'],['friends','Bạn bè'],['animals','Con vật'],['nature','Thiên nhiên và biển'],['habits','Thói quen tốt']]
      .map(([id,name])=>({id,name,gen:()=>vpick(VN.paras[id],2)}))},
  {id:'v10long',title:'Đoạn văn dài',desc:'Hai đoạn văn nối nhau, gõ một mạch.',steps:[
    {id:'l1',name:'Đoạn văn dài 1',gen:()=>vpick(vParaPairs(),1)},{id:'l2',name:'Đoạn văn dài 2',gen:()=>vpick(vParaPairs(),1)},
    {id:'l3',name:'Đoạn văn dài 3',gen:()=>vpick(vParaPairs(),2)},{id:'l4',name:'Đoạn văn dài 4',gen:()=>vpick(vParaPairs(),2)}]},
  {id:'v10speed',title:'Thử thách tốc độ',desc:'Nhiều đoạn văn liền nhau. Gõ đều tay và chính xác trước, nhanh sẽ đến sau.',steps:[
    {id:'c1',name:'Thử thách 1',gen:()=>vpick(vflat(VN.paras),3)},{id:'c2',name:'Thử thách 2',gen:()=>vpick(vflat(VN.paras),3)},
    {id:'c3',name:'Thử thách 3',gen:()=>vpick(vflat(VN.paras),4)},{id:'c4',name:'Thử thách 4',gen:()=>vpick(vflat(VN.paras),4)}]},
  {id:'v10final',title:'Tổng ôn tiếng Việt',desc:'Ôn lại tất cả: từ khó, câu dài, tục ngữ và đoạn văn.',steps:[
    {id:'ton1',name:'Từ khó',gen:()=>vpick(VN.words2.concat(VPOOL).filter(w=>vowelPair(w)||hasL(w,isOw)&&hasL(w,isUw)),12)},
    {id:'ton2',name:'Câu dài',gen:()=>vpick(vflat(VN.long),6)},{id:'ton3',name:'Tục ngữ',gen:()=>vpick(vflat(VN.proverbs),5)},{id:'ton4',name:'Đoạn văn',gen:()=>vpick(vflat(VN.paras),3)}]}
];
const UNITS=[
  {id:'home',title:'Hàng phím giữa',desc:'Chỗ đặt tay của các ngón: hàng có F và J.',steps:[
    {id:'fj',name:'F J',gen:()=>letters('fj','fj',10)},{id:'dk',name:'D K',gen:()=>letters('dkfj','dk',10)},
    {id:'sl',name:'S L',gen:()=>letters('sldkfj','sl',10)},{id:'a',name:'A',gen:()=>letters('asdfjkl','a',10)},
    {id:'gh',name:'G H',gen:()=>letters('ghfj','gh',10)},{id:'all',name:'Cả hàng',gen:()=>letters('asdfghjkl','asdfghjkl',10)},
    {id:'w',name:'Từ hàng giữa',gen:()=>pick(HOME_W,10)},{id:'rv',name:'Ôn hàng giữa',gen:()=>letters('asdfghjkl','asdfghjkl',8,true)}]},
  {id:'top',title:'Hàng phím trên',desc:'Ngón tay vươn lên rồi quay về hàng giữa.',steps:[
    {id:'ei',name:'E I',gen:()=>letters('eidkfj','ei',10)},{id:'ru',name:'R U',gen:()=>letters('rueifj','ru',10)},
    {id:'ty',name:'T Y',gen:()=>letters('tyrufj','ty',10)},{id:'wo',name:'W O',gen:()=>letters('woeisl','wo',10)},
    {id:'qp',name:'Q P',gen:()=>letters('qpwoal','qp',10)},{id:'all',name:'Cả hàng trên',gen:()=>letters('qwertyuiop','qwertyuiop',10)},
    {id:'mx',name:'Trộn trên và giữa',gen:()=>letters('qwertyuiopasdfghjkl','qwertyuiop',10)},
    {id:'w1',name:'Từ ngắn',gen:()=>pick(TOP_W1,10)},{id:'w2',name:'Từ dài hơn',gen:()=>pick(TOP_W2,8)},
    {id:'rv',name:'Ôn hàng trên',gen:()=>letters('qwertyuiop','qwertyuiop',8,true)}]},
  {id:'bottom',title:'Hàng phím dưới',desc:'Ngón tay đưa xuống rồi quay về hàng giữa.',steps:[
    {id:'vm',name:'V M',gen:()=>letters('vmfj','vm',10)},{id:'bn',name:'B N',gen:()=>letters('bnvm','bn',10)},
    {id:'cx',name:'C X',gen:()=>letters('cxdsvm','cx',10)},{id:'z',name:'Z',gen:()=>letters('zxca','z',10)},
    {id:'all',name:'Cả hàng dưới',gen:()=>letters('zxcvbnm','zxcvbnm',10)},
    {id:'mx',name:'Trộn dưới và giữa',gen:()=>letters('zxcvbnmasdfghjkl','zxcvbnm',10)},
    {id:'w1',name:'Từ ngắn',gen:()=>pick(BOT_W1,10)},{id:'w2',name:'Từ dài hơn',gen:()=>pick(BOT_W2,8)},
    {id:'rv',name:'Ôn hàng dưới',gen:()=>letters('zxcvbnm','zxcvbnm',8,true)}]},
  {id:'mix',title:'Cả bàn phím',desc:'Chữ ở cả ba hàng trộn lẫn, rồi các cặp chữ hay gặp.',steps:[
    {id:'m2',name:'Trộn 3 hàng',gen:()=>letters(ALL,ALL,10)},{id:'m4',name:'Chuỗi dài',gen:()=>letters(ALL,ALL,8,true)},
    {id:'bg',name:'Cặp chữ hay gặp',gen:bigramGen},{id:'w3',name:'Từ 3 chữ',gen:()=>pick(byLen(DICT,3,3),10)},
    {id:'w45',name:'Từ 4–5 chữ',gen:()=>pick(byLen(DICT,4,5),8)},{id:'w6',name:'Từ dài',gen:()=>pick(byLen(DICT,6,12),6)},
    {id:'rv',name:'Ôn cả bàn phím',gen:()=>pick(DICT,10)}]},
  {id:'fing',bonus:true,title:'Luyện từng ngón',desc:'Mỗi bài luyện một ngón tay, từ ngón út đến ngón trỏ.',steps:[
    {id:'l5',name:'Út trái',gen:()=>letters('qazasdf','qaz',10)},{id:'l4',name:'Áp út trái',gen:()=>letters('wsxdf','wsx',10)},
    {id:'l3',name:'Giữa trái',gen:()=>letters('edcfj','edc',10)},{id:'l2',name:'Trỏ trái',gen:()=>letters('rfvtgb','rfvtgb',10)},
    {id:'r2',name:'Trỏ phải',gen:()=>letters('yhnujm','yhnujm',10)},{id:'r3',name:'Giữa phải',gen:()=>letters('ikfj','ik',10)},
    {id:'r4',name:'Áp út phải',gen:()=>letters('olfj','ol',10)},{id:'r5',name:'Út phải',gen:()=>letters('pojkl','p',10)}]},
  {id:'rhy',bonus:true,title:'Gõ đều và nhanh',desc:'Luyện nhịp tay: tay trái, tay phải, hai tay luân phiên và phím cách.',steps:[
    {id:'lh',name:'Từ tay trái',gen:()=>pick(LEFT_W,10)},{id:'rh',name:'Từ tay phải',gen:()=>pick(RIGHT_W,10)},
    {id:'alt',name:'Hai tay luân phiên',gen:()=>pick(ALT_W,10)},{id:'dbl',name:'Chữ đôi',gen:()=>pick(DBL_W,10)},
    {id:'spc',name:'Nhịp phím cách',gen:()=>Array.from({length:8},()=>it(rand(SMALL_W)+' '+rand(SMALL_W)+' '+rand(SMALL_W)))},
    {id:'fast',name:'Gõ nhanh từ ngắn',gen:()=>pick(byLen(DICT,3,4),12)}]},
  {id:'words',title:'Từ tiếng Anh có hình',desc:'Nghe từ, nhìn hình, rồi gõ. Mỗi chủ đề có 2 bài: từ ngắn trước, từ dài sau.',steps:
    (()=>{const mk=id=>{const [a,b]=topicParts(id),bn=!!TOPICS[id].bonus;return [{id:id+'1',name:TOPICS[id].name+' 1',bonus:bn,gen:()=>pics(a,8)},{id:id+'2',name:TOPICS[id].name+' 2',bonus:bn,gen:()=>pics(b,8)}];};
      const ids=Object.keys(TOPICS);
      return ids.filter(id=>!TOPICS[id].bonus).flatMap(mk)
        .concat([{id:'mixs',name:'Trộn từ ngắn',gen:()=>pics(PICS.filter(w=>w[0].length<=4),10)},{id:'mixl',name:'Trộn từ dài',gen:()=>pics(PICS.filter(w=>w[0].length>=5),8)}])
        .concat(ids.filter(id=>TOPICS[id].bonus).flatMap(mk));})()},
  {id:'phr',title:'Cụm từ và câu',desc:'Gõ cả cụm, nhớ dùng ngón cái để bấm phím cách.',steps:[
    {id:'p2',name:'Cụm 2 từ',gen:()=>pick(PHR2,8)},{id:'p3',name:'Cụm 3 từ',gen:()=>pick(PHR3,6)},{id:'p4',name:'Cụm 4 từ',gen:()=>pick(PHR4,6)},
    {id:'s1',name:'Câu ngắn',gen:()=>pick(SENT_S,6)},{id:'s2',name:'Câu vừa',gen:()=>pick(SENT_M,5)},{id:'s3',name:'Câu dài',gen:()=>pick(SENT_L,3)},
    {id:'math',name:'Câu về Toán',gen:()=>pick(SENT_MATH,5)},{id:'sci',name:'Câu về Khoa học',gen:()=>pick(SENT_SCI,5)},
    {id:'p5',name:'Cụm 5 từ',bonus:true,gen:()=>pick(PHR5,6)},{id:'sh',name:'Câu về nhà',bonus:true,gen:()=>pick(SENT_HOME,5)},
    {id:'sf',name:'Câu về đồ ăn',bonus:true,gen:()=>pick(SENT_FOOD,5)},{id:'st',name:'Câu về đồ chơi',bonus:true,gen:()=>pick(SENT_TOY,5)},
    {id:'sp',name:'Câu về thể thao',bonus:true,gen:()=>pick(SENT_SPORT,5)},{id:'sw',name:'Câu về thời tiết',bonus:true,gen:()=>pick(SENT_WEATHER,5)}]},
  {id:'caps',adv:true,title:'Chữ hoa với phím Shift',desc:'Giữ Shift bằng ngón út tay bên kia, rồi gõ chữ.',steps:[
    {id:'sl',name:'Shift trái',gen:capsGen('HJKLUIOPNMY','asdf')},{id:'sr',name:'Shift phải',gen:capsGen('ASDFGQWERTZXCVB','jkl')},
    {id:'cw',name:'Từ viết hoa',gen:()=>pick(byLen(DICT,3,6).map(cap1),8)},{id:'nm',name:'Tên bạn bè',gen:()=>pick(NAMES,8)},
    {id:'i',name:'Chữ I',gen:()=>pick(I_SENT,6)},{id:'cs',name:'Câu viết hoa',gen:()=>pick(SENT_S.map(cap1),6)},
    {id:'day',name:'Thứ trong tuần',gen:()=>pick(DAYS,7)},{id:'mon',name:'Tháng trong năm',gen:()=>pick(MONTHS,8)},
    {id:'city',name:'Tên thành phố',gen:()=>pick(CITIES,8)}]},
  {id:'punct',adv:true,title:'Dấu câu',desc:'Dấu chấm, phẩy, hỏi, chấm than và dấu nháy.',steps:[
    {id:'dot',name:'Dấu chấm',gen:()=>pick(SENT_S.concat(SENT_M).map(s=>cap1(s)+'.'),5)},{id:'comma',name:'Dấu phẩy',gen:()=>pick(COMMA,6)},
    {id:'q',name:'Dấu hỏi',gen:()=>pick(QUEST,6)},{id:'ex',name:'Dấu chấm than',gen:()=>pick(EXCL,7)},
    {id:'ap',name:'Dấu nháy',gen:()=>pick(APOS,6)},{id:'qa',name:'Hỏi và trả lời',gen:()=>pick(QA,4)},
    {id:'rv',name:'Ôn dấu câu',gen:()=>pick(COMMA.concat(QUEST,EXCL,APOS),8)}]},
  {id:'num',adv:true,title:'Số và phép tính',desc:'Hàng số ở trên cùng. Dấu + và : cần giữ Shift.',steps:[
    {id:'n15',name:'Số 1 đến 5',gen:()=>letters('12345','12345',10)},{id:'n60',name:'Số 6 đến 0',gen:()=>letters('67890','67890',10)},
    {id:'n2',name:'Số hai chữ số',gen:twoDigit},{id:'nw',name:'Số và từ',gen:()=>pick(NUMW,8)},
    {id:'math',name:'Cộng và trừ',gen:mathGen},{id:'time',name:'Xem giờ',gen:timeGen},
    {id:'rv',name:'Ôn số',gen:()=>shuffle(mathGen().slice(0,3).concat(pick(NUMW,3),timeGen().slice(0,2)))}]},
  {id:'para',adv:true,title:'Đoạn văn ngắn',desc:'Hai câu liền nhau, có chữ hoa và dấu câu.',steps:
    [['animals','Con vật'],['family','Gia đình'],['school','Trường học'],['weather','Thời tiết'],['science','Khoa học'],['math','Toán'],['body','Cơ thể']]
      .map(([id,name])=>({id,name,gen:()=>pick(PARAS[id],3)}))},
  {id:'sym',adv:true,bonus:true,title:'Dấu và ký hiệu',desc:'Ngoặc kép, gạch nối, ngoặc đơn, hai chấm, tiền và email.',steps:[
    {id:'qt',name:'Ngoặc kép',gen:()=>pick(QUOTES,5)},{id:'hy',name:'Gạch nối',gen:()=>pick(HYPH,7)},
    {id:'pa',name:'Ngoặc đơn',gen:()=>pick(PAREN,5)},{id:'co',name:'Dấu hai chấm',gen:()=>pick(COLON,6)},
    {id:'mo',name:'Tiền và phần trăm',gen:()=>pick(MONEY,8)},{id:'em',name:'Email',gen:()=>pick(EMAIL,5)},
    {id:'sx',name:'Trộn ký hiệu',gen:()=>pick(QUOTES.concat(HYPH,PAREN,COLON,MONEY),8)}]},
  {id:'num2',adv:true,bonus:true,title:'Số lớn và phép tính',desc:'Số ba chữ số, nhân, chia và ngày tháng.',steps:[
    {id:'n3',name:'Số ba chữ số',gen:threeDigit},{id:'mul',name:'Phép nhân',gen:mulGen},{id:'div',name:'Phép chia',gen:divGen},
    {id:'dt',name:'Ngày tháng',gen:dateGen},{id:'mx',name:'Bốn phép tính',gen:calcGen}]},
  {id:'para2',adv:true,bonus:true,title:'Đoạn văn dài hơn',desc:'Mỗi bài là các đoạn văn về một chủ đề mới.',steps:
    [['food','Đồ ăn'],['sport','Thể thao'],['travel','Du lịch'],['garden','Khu vườn'],['story','Truyện ngắn'],['space','Vũ trụ']]
      .map(([id,name])=>({id,name,gen:()=>pick(PARAS2[id],3)}))}
].concat(viUnits());
/* Mỗi bài thuộc một trong 5 cấp độ (g). Bài thêm (b) không bắt buộc để mở cấp độ sau. */
const UNIT_STAGE={home:'bo',top:'bo',bottom:'bo',mix:'di',fing:'di',rhy:'di',words:'chay',phr:'chay',caps:'l4',punct:'l4',num:'l5',para:'l5',sym:'l5',num2:'l5',para2:'l5',v6mod:'l6',v6tone:'l6',v6topic:'l6',v7two:'l7',v7phr:'l7',v7sen:'l7',v7name:'l7',v8long:'l8',v8punc:'l8',v8num:'l8',v9tn:'l9',v9cd:'l9',v9dd:'l9',v9id:'l9',v9mix:'l9',v10para:'l10',v10long:'l10',v10speed:'l10',v10final:'l10'};
const stageIdOf=(u,st)=>u==='words'?(st.bonus?'l4':/^(animals|house|colors|numbers)\d$/.test(st.id)?'di':'chay'):u==='phr'?(st.bonus?'l4':'chay'):UNIT_STAGE[u];
const FLAT=UNITS.flatMap(u=>u.steps.map(st=>({u:u.id,s:st.id,b:!!(u.bonus||st.bonus),g:stageIdOf(u.id,st)})));
const STAGES=[
  {id:'bo',name:'Cấp độ 1',icon:'🐢',desc:'Làm quen từng hàng phím'},
  {id:'di',name:'Cấp độ 2',icon:'🚶',desc:'Cả bàn phím, từng ngón tay và những từ đầu tiên'},
  {id:'chay',name:'Cấp độ 3',icon:'🏃',desc:'Từ tiếng Anh có hình, cụm từ và câu'},
  {id:'l4',name:'Cấp độ 4',icon:'🚴',adv:true,desc:'Từ mới, câu hay gặp, chữ hoa và dấu câu'},
  {id:'l5',name:'Cấp độ 5',icon:'🚀',adv:true,desc:'Số, ký hiệu và đoạn văn dài'},
  {id:'l6',name:'Cấp độ 6',icon:'🛴',desc:'Làm quen gõ tiếng Việt: chữ có mũ, móc và dấu thanh'},
  {id:'l7',name:'Cấp độ 7',icon:'🚌',adv:true,desc:'Từ ghép, cụm từ, câu ngắn và tên riêng'},
  {id:'l8',name:'Cấp độ 8',icon:'🚁',adv:true,desc:'Câu dài, dấu câu, số và ngày tháng'},
  {id:'l9',name:'Cấp độ 9',icon:'🛰️',adv:true,desc:'Tục ngữ, ca dao, đồng dao và thành ngữ'},
  {id:'l10',name:'Cấp độ 10',icon:'🌟',adv:true,desc:'Đoạn văn dài và thử thách tốc độ'}
];
const stageById=id=>STAGES.find(S=>S.id===id);
const stageOfLesson=(u,st)=>{const f=FLAT.find(x=>x.u===u&&x.s===st);return f?stageById(f.g):null;};
function stageDone(S){const all=FLAT.filter(x=>x.g===S.id);return [all.filter(x=>state.best[x.u+':'+x.s]).length,all.length];}
let stageSel=null;
const findStep=(u,s)=>{const U=UNITS.find(x=>x.id===u);return U?{U,st:U.steps.find(x=>x.id===s)}:null;};

function groups(lt,n,len){const out=[];for(let i=0;i<n;i++){let g='';for(let j=0;j<len;j++)g+=rand(lt.split(''));out.push(g);}return out.join(' ');}
function streamText(){let s='';while(s.length<1500)s+=(s?' ':'')+shuffle(SENT_S.concat(SENT_M,SENT_L)).join(' ');return s;}
const TRACKS={
  home:{name:'Hàng giữa',gen:()=>groups('asdfghjkl',8,3)},
  keys:{name:'Cả bàn phím',gen:()=>groups(ALL,8,3)},
  words:{name:'Từ tiếng Anh',gen:()=>shuffle(PICS).slice(0,6).map(w=>w[0]).join(' ')},
  sent:{name:'Câu ngắn',gen:()=>rand(SENT_S.concat(SENT_M))},
  long:{name:'Câu dài',gen:()=>shuffle(SENT_L).slice(0,3).join(' ')},
  adv:{name:'Chữ hoa và dấu câu',adv:true,gen:()=>shuffle(ALLPARAS).slice(0,2).join(' ')},
  t1:{name:'Đường dài 1 phút',timed:60},t2:{name:'Đường dài 2 phút',timed:120},t3:{name:'Đường dài 3 phút',timed:180}
};
const AVATARS=['🐯','🐰','🐼','🦊','🐸','🐱','🐶','🐻','🐨','🐵','🦁','🐮','🐷','🐹','🐭','🐔','🐧','🐦','🦉','🦄','🐲','🐙','🦋','🐢','🐬','🐳','🦖','🦒','🐘','🦓','🐝','🐞','🦀','🐥','🦔'];
const GAMES={
  bubble:{icon:'🫧',name:'Bong bóng chữ',desc:'Bong bóng bay lên, gõ đúng chữ để làm vỡ trước khi bóng bay mất. Có 5 trái tim. Em chọn thời gian chơi ở bên dưới.',
    levels:{mid:{name:'Hàng giữa',keys:'asdfghjkl'},top:{name:'Hàng trên và giữa',keys:'qwertyuiopasdfghjkl'},all:{name:'Cả bàn phím',keys:ALL}}},
  frog:{icon:'🐸',name:'Ếch qua sông',desc:'Gõ chữ trên lá sen để ếch nhảy sang. Qua 10 lá là tới bờ bên kia.',
    levels:{let:{name:'Chữ cái'},w3:{name:'Từ ngắn'},w45:{name:'Từ dài hơn'}}},
  quiz:{icon:'🖼️',name:'Nhìn hình đoán từ',desc:'Nhìn hình, gõ từ tiếng Anh. Gõ sai thì máy gợi ý chữ cái đó. Bấm loa để nghe từ.',
    levels:{w3:{name:'Từ 3 chữ'},w45:{name:'Từ 4–5 chữ'},all:{name:'Trộn tất cả'}}},
  mole:{icon:'🐹',name:'Chuột chũi',desc:'Chuột chũi thò đầu lên khỏi hang, mang theo một chữ. Gõ đúng chữ để đập chuột trước khi nó chui xuống. Em chọn thời gian chơi ở bên dưới.',
    levels:{mid:{name:'Hàng giữa',keys:'asdfghjkl'},top:{name:'Hàng trên và giữa',keys:'qwertyuiopasdfghjkl'},all:{name:'Cả bàn phím',keys:ALL}}},
  rocket:{icon:'🚀',name:'Tên lửa lên trăng',desc:'Gõ thật nhiều từ để tên lửa bay lên cao. Mỗi từ gõ xong là tên lửa lên một nấc. Em chọn thời gian chơi ở bên dưới.',
    levels:{w3:{name:'Từ 3 chữ'},w45:{name:'Từ 4–5 chữ'},phr:{name:'Cụm 2 từ'}}},
  scramble:{icon:'🧩',name:'Xếp chữ',desc:'Nhìn hình, các chữ cái bị xáo trộn. Gõ các chữ theo đúng thứ tự để ghép thành từ. Gõ sai thì chữ đúng sẽ sáng lên.',
    levels:{w3:{name:'Từ 3 chữ'},w45:{name:'Từ 4–5 chữ'},all:{name:'Trộn tất cả'}}},
  dragon:{icon:'🐉',name:'Rồng rắn lên mây',desc:'Em là đầu rồng. Gõ câu hát để cả đoàn chạy, đừng để thầy thuốc bắt đuôi. "Không dấu" thì tắt bộ gõ tiếng Việt, "Có dấu" thì bật bộ gõ tiếng Việt.',
    levels:{a1:{name:'Không dấu, chậm'},a2:{name:'Không dấu, vừa'},a3:{name:'Không dấu, nhanh'},v1:{name:'Có dấu, chậm'},v2:{name:'Có dấu, vừa'},v3:{name:'Có dấu, nhanh'}}}
};
const TIMED={bubble:60,mole:60,rocket:45};                 // thời gian mặc định (giây) của các game tính giờ
const DURS=[30,45,60,90,120,180,300,0];                      // 0 = không giới hạn
const durOf=gid=>{const v=(state.gdur||{})[gid];return v===0||DURS.includes(v)?v:TIMED[gid];};
const gkey=(gid,lvl)=>gid+':'+lvl+(TIMED[gid]&&durOf(gid)!==TIMED[gid]?':'+durOf(gid):'');   // kỷ lục tách riêng theo thời gian chơi
const durLabel=d=>!d?'Không giới hạn':d>=120&&d%60===0?d/60+' phút':d+' giây';
function doneBtn(stage,fn){const b=document.createElement('button');b.type='button';b.className='chip gdone';b.textContent='Xong, xem kết quả';b.addEventListener('click',e=>{e.currentTarget.blur();fn();});stage.appendChild(b);}
const GTAG={bubble:v=>v+' bóng',frog:v=>v+' giây',quiz:v=>v+'/10',mole:v=>v+' chú chuột',rocket:v=>v+' từ',scramble:v=>v+'/8',dragon:v=>'còn '+v+' bạn'};

/* ================= Storage ================= */
const DEFAULTS={build:null,space:{seen:{}},bio:{seen:{}},sci:{seen:{}},qbest:{},chess:{w:0,l:0,d:0,elo:500,n:0},xq:{w:0,l:0,d:0},code:{done:{}},studio:null,avatar:'🐯',nick:'',sound:true,music:true,speak:true,chat:true,look:null,limit:60,extra:{d:'',m:0},certs:{},exams:{},tipHands:false,kbFull:false,unlockAll:false,updatedAt:0,sessions:[],miss:{},ghosts:{},best:{},bestWpm:{},gbest:{},gdur:{}};
const clone=o=>JSON.parse(JSON.stringify(o));
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function readJSON(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch(e){return null;}}
function writeJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
/* Bộ nhớ đệm trên máy, tách riêng theo từng tài khoản phụ huynh */
let uid=null,me=null;
const K=n=>'bgp:'+uid+':'+n;
let profiles={list:[],cur:null,updatedAt:0},curPid=null;
let state=clone(DEFAULTS);
function loadProfilesLocal(){const p=readJSON(K('profiles'));profiles=p&&Array.isArray(p.list)?p:{list:[],cur:null,updatedAt:0};}
const LIMITS=[15,30,45,60,90];   // giới hạn phút mỗi ngày; mặc định 60
const MORE_MIN=15;   // mỗi lần ba mẹ cho thêm
const normLimit=v=>LIMITS.includes(v)?v:typeof v==='number'&&isFinite(v)?LIMITS.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a,LIMITS[3]):LIMITS[3];
const withDefaults=c=>{const s=Object.assign(clone(DEFAULTS),c||{});s.limit=normLimit(s.limit);return s;};   // giá trị cũ (10, 20 phút) chuyển về mức gần nhất
function loadState(pid){return withDefaults(readJSON(K('p:'+pid)));}
function saveProfiles(){if(!uid)return;profiles.updatedAt=Date.now();writeJSON(K('profiles'),profiles);cloudSaveProfiles();}
function save(){
  if(!curPid||!uid)return;
  state.updatedAt=Date.now();if(state.sessions.length>300)state.sessions=state.sessions.slice(-300);
  writeJSON(K('p:'+curPid),state);
  const pe=profiles.list.find(x=>x.id===curPid);
  if(pe&&(pe.nick!==(state.nick||pe.nick)||pe.av!==state.avatar)){pe.nick=(state.nick||pe.nick).slice(0,12);pe.av=state.avatar;saveProfiles();}
  cloudSaveState();
}

/* Tiếng tán thưởng ở màn kết thúc: càng nhiều sao càng to (3 sao có cả vỗ tay). Tôn trọng nút tắt âm thanh. */
function cheer(stars){
  if(!state.sound)return;
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
    const t0=actx.currentTime+.05;
    const note=(f,t,d,vol=.09,type='triangle')=>{const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t0+t);g.gain.exponentialRampToValueAtTime(vol,t0+t+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+t+d);o.connect(g).connect(actx.destination);o.start(t0+t);o.stop(t0+t+d+.05);};
    (stars>=3?[523,659,784,1047,784,1047,1319]:stars===2?[523,659,784,1047]:[523,784]).forEach((f,i)=>note(f,i*.11,.28));
    if(stars>=2){
      const dur=stars>=3?2.2:1.2,n=Math.floor(actx.sampleRate*.05),buf=actx.createBuffer(1,n,actx.sampleRate),d=buf.getChannelData(0);
      for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
      for(let i=0,c=Math.floor(dur*16);i<c;i++){
        const t=.35+Math.random()*dur,s=actx.createBufferSource(),bp=actx.createBiquadFilter(),g=actx.createGain();
        s.buffer=buf;bp.type='bandpass';bp.frequency.value=1800+Math.random()*2400;bp.Q.value=.8;g.gain.value=(.12+Math.random()*.1)*(1-t/(dur+.5)*.6);
        s.connect(bp).connect(g).connect(actx.destination);s.start(t0+t);
      }
    }
    if(stars>=3)[1047,1319,1568].forEach((f,i)=>note(f,.95+i*.08,.6,.06,'sine'));
  }catch(e){}
}

/* ================= Nhạc nền khi gõ =================
 * Tự tạo bằng WebAudio (không tải file nhạc, không cần mạng). Chỉ dùng giai điệu dân ca / nhạc thiếu nhi
 * đã thuộc phạm vi công cộng (hết thời hạn bản quyền). Mỗi chữ trong 'notes' là nốt:độ dài (đơn vị tick); R là nghỉ. */
const NOTE_IDX={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const noteHz=n=>{const m=/^([A-G])(\d)?$/.exec(n),o=m[2]===undefined?4:+m[2];return 261.63*Math.pow(2,(NOTE_IDX[m[1]]+12*(o-4))/12);};
const SONGS=[
  {name:'Twinkle Twinkle',bpm:300,beat:2,notes:'C:2 C:2 G:2 G:2 A:2 A:2 G:4 F:2 F:2 E:2 E:2 D:2 D:2 C:4 G:2 G:2 F:2 F:2 E:2 E:2 D:4 G:2 G:2 F:2 F:2 E:2 E:2 D:4 C:2 C:2 G:2 G:2 A:2 A:2 G:4 F:2 F:2 E:2 E:2 D:2 D:2 C:4'},
  {name:'Mary Had a Little Lamb',bpm:310,beat:2,notes:'E:2 D:2 C:2 D:2 E:2 E:2 E:4 D:2 D:2 D:4 E:2 G:2 G:4 E:2 D:2 C:2 D:2 E:2 E:2 E:2 E:2 D:2 D:2 E:2 D:2 C:8'},
  {name:'Old MacDonald',bpm:320,beat:2,notes:'C:2 C:2 C:2 G:2 A:2 A:2 G:4 E:2 E:2 D:2 D:2 C:4 R:4 C:2 C:2 C:2 G:2 A:2 A:2 G:4 E:2 E:2 D:2 D:2 C:8'},
  {name:'Row Row Row Your Boat',bpm:330,beat:3,notes:'C:3 C:3 C:2 D:1 E:3 E:2 D:1 E:2 F:1 G:6 C5:1 C5:1 C5:1 G:1 G:1 G:1 E:1 E:1 E:1 C:1 C:1 C:1 G:2 F:1 E:2 D:1 C:6'},
  {name:'Jingle Bells',bpm:340,beat:2,notes:'E:2 E:2 E:4 E:2 E:2 E:4 E:2 G:2 C:3 D:1 E:8 F:2 F:2 F:3 F:1 F:2 E:2 E:2 E:1 E:1 E:2 D:2 D:2 E:2 D:4 G:4'},
  {name:'London Bridge',bpm:310,beat:2,notes:'G:3 A:1 G:2 F:2 E:2 F:2 G:4 D:2 E:2 F:4 E:2 F:2 G:4 G:3 A:1 G:2 F:2 E:2 F:2 G:4 D:4 G:4 E:2 C:6'},
  {name:'Frère Jacques',bpm:320,beat:2,notes:'C:2 D:2 E:2 C:2 C:2 D:2 E:2 C:2 E:2 F:2 G:4 E:2 F:2 G:4 G:1 A:1 G:1 F:1 E:2 C:2 G:1 A:1 G:1 F:1 E:2 C:2 C:2 G3:2 C:4 C:2 G3:2 C:4'},
  {name:'Ode to Joy',bpm:310,beat:2,notes:'E:2 E:2 F:2 G:2 G:2 F:2 E:2 D:2 C:2 C:2 D:2 E:2 E:3 D:1 D:4 E:2 E:2 F:2 G:2 G:2 F:2 E:2 D:2 C:2 C:2 D:2 E:2 D:3 C:1 C:4'},
  {name:'Hot Cross Buns',bpm:330,beat:2,notes:'E:2 D:2 C:4 E:2 D:2 C:4 C:1 C:1 C:1 C:1 D:1 D:1 D:1 D:1 E:2 D:2 C:4'},
  {name:'Happy Birthday',bpm:290,beat:2,notes:'G:1 G:1 A:2 G:2 C5:2 B:4 G:1 G:1 A:2 G:2 D5:2 C5:4 G:1 G:1 G5:2 E5:2 C5:2 B:2 A:2 F5:1 F5:1 E5:2 C5:2 D5:2 C5:4'}
].map(x=>Object.assign(x,{seq:x.notes.split(' ').map(t=>{const [n,d]=t.split(':');return {f:n==='R'?0:noteHz(n),d:+d};})}));
const MU={on:false,timer:0,gain:null,list:[],si:0,ni:0,t:0,k:0,hat:null};
function musicTone(f,t,dur){
  const g=actx.createGain(),o=actx.createOscillator(),o2=actx.createOscillator(),g2=actx.createGain(),end=t+Math.min(.55,Math.max(.12,dur*1.1));
  o.type='triangle';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2;g2.gain.value=.35;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.01);g.gain.exponentialRampToValueAtTime(.0001,end);
  o.connect(g);o2.connect(g2).connect(g);g.connect(MU.gain);o.start(t);o2.start(t);o.stop(end+.02);o2.stop(end+.02);
}
function musicHat(t){
  if(!MU.hat){const n=Math.floor(actx.sampleRate*.04),b=actx.createBuffer(1,n,actx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);MU.hat=b;}
  const s=actx.createBufferSource(),hp=actx.createBiquadFilter(),g=actx.createGain();s.buffer=MU.hat;hp.type='highpass';hp.frequency.value=6500;g.gain.value=.03;
  s.connect(hp).connect(g).connect(MU.gain);s.start(t);
}
function musicPump(){
  if(!MU.on||!actx)return;
  while(MU.t<actx.currentTime+.5){
    const song=MU.list[MU.si],n=song.seq[MU.ni],tick=60/song.bpm;
    for(let i=0;i<n.d;i++)if((MU.k+i)%song.beat===0)musicHat(MU.t+i*tick);
    if(n.f)musicTone(n.f,MU.t,n.d*tick);
    MU.t+=n.d*tick;MU.k+=n.d;MU.ni++;
    if(MU.ni>=song.seq.length){MU.ni=0;MU.k=0;MU.si++;MU.t+=tick*3;if(MU.si>=MU.list.length){MU.list=shuffle(SONGS);MU.si=0;}}
  }
}
function musicStart(){
  if(MU.on||!state.music)return;
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
    MU.gain=actx.createGain();MU.gain.gain.value=1;MU.gain.connect(actx.destination);}catch(e){return;}
  if(!MU.list.length||MU.si>=MU.list.length){MU.list=shuffle(SONGS);MU.si=0;}
  MU.ni=0;MU.k=0;MU.t=actx.currentTime+.2;MU.on=true;MU.timer=setInterval(musicPump,120);musicPump();
}
function musicStop(){
  if(!MU.on)return;MU.on=false;clearInterval(MU.timer);
  const g=MU.gain;if(g&&actx){try{g.gain.cancelScheduledValues(actx.currentTime);g.gain.setValueAtTime(g.gain.value,actx.currentTime);g.gain.linearRampToValueAtTime(0,actx.currentTime+.2);}catch(e){}setTimeout(()=>{try{g.disconnect();}catch(e){}},400);}
  MU.si++;MU.ni=0;MU.k=0;                          // lần sau bắt đầu bằng bài khác
}
function musicSync(){(state.music&&(screen==='play'||screen==='game')&&!document.hidden)?musicStart():musicStop();}
document.addEventListener('visibilitychange',musicSync);

/* ---- Máy chủ: tài khoản ba mẹ và dữ liệu học của các bé ---- */
async function api(method,url,body){
  const r=await fetch(url,{method,credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  let data=null;try{data=await r.json();}catch(e){}
  if(!r.ok){const err=new Error((data&&data.error)||'Có lỗi xảy ra, bạn thử lại nhé.');err.status=r.status;throw err;}
  return data;
}
const docRef=name=>({
  get:async()=>{const r=await api('GET','/api/docs/'+name);return {exists:!!r.exists,data:()=>r.data};},
  set:d=>api('PUT','/api/docs/'+name,d),
  delete:()=>api('DELETE','/api/docs/'+name)
});
let db=null,syncMsg='';
const pDoc=()=>docRef('profiles');
const sDoc=pid=>docRef('p-'+pid);
function setSync(m){syncMsg=m;const el=$('#l-sync');if(el)el.textContent=m;const ps=$('#p-sync');if(ps)ps.textContent=m;}
setSync('');
const writers={};
function queueWrite(key,ref,getData){
  const w=writers[key]||(writers[key]={t:null,busy:false,again:false});
  clearTimeout(w.t);w.t=setTimeout(async function run(){
    if(w.busy){w.again=true;return;}
    w.busy=true;
    try{await ref().set(getData());setSync('Đã đồng bộ với tài khoản của ba mẹ. Học trên máy khác vẫn giữ tiến độ.');}
    catch(e){setSync('Chưa đồng bộ được lên tài khoản, tiến độ vẫn lưu trên máy này.');}
    w.busy=false;if(w.again){w.again=false;run();}
  },2000);
}
function cloudSaveProfiles(){if(db)queueWrite('profiles',pDoc,()=>({json:JSON.stringify(profiles),updatedAt:profiles.updatedAt}));}
function cloudSaveState(){if(db&&curPid){const pid=curPid,snap=JSON.stringify(state),u=state.updatedAt;queueWrite('p-'+pid,()=>sDoc(pid),()=>({json:snap,updatedAt:u}));}}
async function cloudPullProfiles(){
  try{
    const s=await pDoc().get();
    if(s.exists){const c=JSON.parse(s.data().json||'{}');
      if(c&&Array.isArray(c.list)){
        const ids=new Set(profiles.list.map(x=>x.id));
        if((c.updatedAt||0)>(profiles.updatedAt||0)){profiles={list:c.list,cur:c.list.some(x=>x.id===profiles.cur)?profiles.cur:(c.cur||null),updatedAt:c.updatedAt};writeJSON(K('profiles'),profiles);}
        else{c.list.forEach(x=>{if(!ids.has(x.id))profiles.list.push(x);});writeJSON(K('profiles'),profiles);cloudSaveProfiles();}
      }
    }else if(profiles.list.length)cloudSaveProfiles();
    setSync('Đã đồng bộ với tài khoản của ba mẹ. Học trên máy khác vẫn giữ tiến độ.');
    await Promise.all(profiles.list.map(async pr=>{
      try{const d=await sDoc(pr.id).get();if(!d.exists)return;const c=JSON.parse(d.data().json||'{}');
        const local=readJSON(K('p:'+pr.id));if(!local||(c.updatedAt||0)>(local.updatedAt||0))writeJSON(K('p:'+pr.id),c);}catch(e){}
    }));
    if(screen==='login')renderLogin();
  }catch(e){setSync('Chưa đồng bộ được lên tài khoản, tiến độ vẫn lưu trên máy này.');}
}
async function cloudPullState(pid){
  if(!db)return;
  try{
    const s=await sDoc(pid).get();
    if(s.exists){const c=JSON.parse(s.data().json||'{}');
      if(curPid===pid&&(c.updatedAt||0)>(state.updatedAt||0)){state=withDefaults(c);writeJSON(K('p:'+pid),state);syncToggles();if(screen==='home'){stageSel=null;renderHome();}updateLobbyPresence();}
      else if(curPid===pid&&(state.updatedAt||0)>(c.updatedAt||0))cloudSaveState();
    }else if(curPid===pid&&state.updatedAt)cloudSaveState();
  }catch(e){}
}


/* ================= Audio ================= */
let actx=null;
function beep(f,d=.07,type='sine',vol=.07){
  if(!state.sound)return;
  try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.value=f;
    g.gain.setValueAtTime(vol,actx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+d);
    o.connect(g).connect(actx.destination);o.start();o.stop(actx.currentTime+d+.02);}catch(e){}
}
function say(t){
  if(!state.speak||!('speechSynthesis' in window))return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.8;speechSynthesis.speak(u);}catch(e){}
}

/* ================= Screens ================= */
let screen='home',game=null,ag=null,bypass=false,pending=null,demoT=null,wpmTimer=null;
function needFull(){
  if(screen==='play'&&game&&game.adv)return true;
  return state.kbFull;
}
function show(name){
  screen=name;
  ['code','xq','math','sci','bio','space','build','quiz','chess','home','play','game','results','parent','online','login','world','auth','cert'].forEach(s=>$('#s-'+s).hidden=s!==name);
  $('#deck').hidden=!(name==='home'||name==='play'||name==='game');
  $('#home-bottom').hidden=name!=='home';
  ensureKB(needFull());
  if(name==='home')renderHome();
  if(name!=='build'&&bdT0)bdLeave();
  if(name!=='space'&&typeof spFull==='function')spFull(false);
  if(name!=='space'&&spT0)spLeave();
  if(name!=='bio'&&bioT0)bioLeave();
  if(name!=='sci'&&sciT0)sciLeave();
  if(name!=='math'&&mathT0)mathLeave();
  if(name!=='code'){clearInterval(codeTimer);codeTimer=null;codeBusy=false;if(codeT0)codeStop();if(typeof stRt!=='undefined'&&stRt)stStopRun();}
  if(name!=='build'&&typeof bdFull==='function')bdFull(false);
  if(name==='world')renderWorldButtons();
  syncChatWrap();
  $('#to-school').hidden=!(uid&&curPid)||['login','auth','world'].includes(name);
  if(name==='parent')renderParent();
  if(name==='login')renderLogin();
  $('#who').disabled=name==='login';$('#to-parent').hidden=!uid;$('#logout-top').hidden=!uid;$('#kbt').hidden=!uid;
  if(name!=='play'&&name!=='game')window.scrollTo(0,0);
  updateOnlineCount();
  updateLobbyPresence();
  musicSync();
}
function syncToggles(){
  $$('.tg-sound').forEach(b=>b.setAttribute('aria-pressed',String(state.sound)));
  $$('.tg-music').forEach(b=>b.setAttribute('aria-pressed',String(state.music)));
  $$('.tg-speak').forEach(b=>b.setAttribute('aria-pressed',String(state.speak)));
  $('#kbt').setAttribute('aria-pressed',String(state.kbFull));
}

/* ================= Helpers ================= */
const starsOf=acc=>acc>=.95?3:acc>=.85?2:1;
const starStr=n=>'⭐'.repeat(n);
const wpmOf=(chars,secs)=>secs>0?Math.round(chars/5/(secs/60)):0;
function fmtTime(s){s=Math.round(s);const m=Math.floor(s/60),r=s%60;return m?m+' phút '+r+' giây':r+' giây';}
function fmtClock(s){s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function todayMin(){const d=new Date().toDateString();return state.sessions.filter(s=>new Date(s.t).toDateString()===d).reduce((a,s)=>a+s.secs/60,0);}
function modeName(s){
  if(s.unit==='build')return 'Lớp học xây';
  if(s.unit==='space'||s.unit==='bio'||s.unit==='sci'||s.unit==='math')return s.step;
  if(s.unit==='quiz')return s.step;
  if(s.unit==='chess')return 'Cờ vua: '+s.step;
  if(s.unit==='xq')return 'Cờ tướng: '+s.step;
  if(s.unit==='code')return 'Lập trình: '+s.step;
  if(s.unit==='race'&&s.step==='online')return 'Đua với bạn';
  if(s.unit==='race')return 'Đua: '+(TRACKS[s.step]?TRACKS[s.step].name:'');
  if(s.unit==='game'){const [g,l]=String(s.step).split(':');return GAMES[g]?GAMES[g].name+': '+GAMES[g].levels[l].name:'Trò chơi';}
  if(s.unit==='exam'){const S=stageById(s.step);return 'Kiểm tra '+(S?S.name:'');}
  const f=findStep(s.unit,s.step);return f&&f.st?f.U.title+': '+f.st.name:'';
}
function record(s){s.t=Date.now();state.sessions.push(s);if(state.sessions.length>600)state.sessions.shift();save();}
const extraToday=()=>state.extra&&state.extra.d===new Date().toDateString()?state.extra.m:0;   // số phút ba mẹ đã cho thêm hôm nay
function guardStart(fn){
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  if(todayMin()>=state.limit+extraToday()){pending=fn;$('#rest-min').textContent=Math.round(todayMin());$('#rest').hidden=false;return;}
  fn();
}
function stopAll(){
  if(game){clearInterval(game.cdTimer);cancelAnimationFrame(game.raf);}
  if(ag&&ag.stop)ag.stop();
  clearInterval(wpmTimer);$('#countdown').hidden=true;try{speechSynthesis.cancel();}catch(e){}
  game=null;ag=null;showNext(null);
}

/* ================= Home ================= */
let tab='lessons';
function setTab(t){tab=t;$$('.tab[data-tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===t)));['lessons','games','race'].forEach(x=>$('#tab-'+x).hidden=x!==t);}
$$('.tab[data-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
function renderHome(){
  if(!stageSel)stageSel=curStage().id;
  renderPublicRaces();if(room)renderOnlineStrip(onlinePeople());
  const nl=nextLesson();$('#cont').hidden=!nl;
  if(nl){const f=findStep(nl.u,nl.s);$('#cont').innerHTML='Học tiếp: '+esc(f.U.title)+', '+esc(f.st.name)+' <kbd>Enter</kbd>';}
  const sb=$('#stages');sb.innerHTML='';
  STAGES.forEach(S=>{const [d,n]=stageDone(S);const b=document.createElement('button');b.type='button';b.className='stagebtn';
    b.setAttribute('aria-pressed',String(S.id===stageSel));const lk=!stageUnlocked(S);if(lk)b.classList.add('locked');
    b.innerHTML='<span class="ico" aria-hidden="true">'+S.icon+'</span><span class="nm">'+(lk?'🔒 ':'')+S.name+'</span><span class="ds">'+esc(S.desc)+'</span><span class="bar"><i style="width:'+Math.round(d/n*100)+'%"></i></span><span class="cnt">'+d+'/'+n+' bài'+(d===n?' ⭐':'')+'</span>';
    b.addEventListener('click',()=>{stageSel=S.id;renderHome();updateLobbyPresence();});sb.appendChild(b);});
  const SS=STAGES.find(x=>x.id===stageSel),[sd,sn]=stageDone(SS);
  const SSlk=!stageUnlocked(SS),prevS=STAGES[STAGES.indexOf(SS)-1];
  if(SSlk){const [pd,pn]=stageDoneFor(state,prevS);$('#progress').textContent=SS.name+' đang khoá. Em cần xong hết '+pn+' bài của '+prevS.name+' (còn '+(pn-pd)+' bài) thì cấp độ này mới mở.';}
  else $('#progress').textContent=SS.name+': em đã xong '+sd+' trên '+sn+' bài.'+(SS.adv?' Cấp độ này có bài dùng bàn phím đầy đủ với phím Shift.':'')+' Mỗi lần chơi là một đề mới.';
  const cb=$('#cert-open'),en=$('#exam-note'),ex=state.exams[SS.id];
  if(state.certs[SS.id]){cb.hidden=false;cb.textContent='🏅 Xem chứng chỉ';cb.onclick=()=>openCert(SS.id);en.textContent='';}
  else if(stageComplete(SS)){cb.hidden=false;cb.textContent=ex&&ex.tries?'📝 Thi lại':'📝 Làm bài kiểm tra';cb.onclick=()=>startExam(SS);
    en.textContent=ex&&ex.tries?'Lần tốt nhất: '+ex.best+'%. Cần từ '+Math.round(EXAM_PASS*100)+'% để qua.':'Gõ đúng từ '+Math.round(EXAM_PASS*100)+'% là qua và nhận chứng chỉ.';}
  else{cb.hidden=true;en.textContent='';}
  const ul=$('#units');ul.innerHTML='';
  UNITS.filter(U=>U.steps.some(st=>stageIdOf(U.id,st)===SS.id)).forEach((U,ui)=>{
    const li=document.createElement('li');li.className='lesson';
    li.innerHTML='<span class="num">'+(ui+1)+'</span><h2>'+esc(U.title)+'</h2><p>'+esc(U.desc)+'</p><div class="acts"></div>';
    const acts=li.querySelector('.acts');
    U.steps.filter(st=>stageIdOf(U.id,st)===SS.id).forEach(st=>{const b=document.createElement('button');b.type='button';b.className='chip';
      const best=state.best[U.id+':'+st.id]||0;b.innerHTML=esc(st.name)+(best?'<span class="st">'+starStr(best)+'</span>':'');
      if(SSlk){b.classList.add('lockedc');b.disabled=true;}
      b.addEventListener('click',()=>startLesson(U.id,st.id));acts.appendChild(b);});
    ul.appendChild(li);
  });
  const gl=$('#games');gl.innerHTML='';
  Object.entries(GAMES).forEach(([gid,G])=>{
    const li=document.createElement('li');li.className='lesson';
    li.innerHTML='<span class="num game-ico" aria-hidden="true">'+G.icon+'</span><h2>'+esc(G.name)+'</h2><p>'+esc(G.desc)+'</p><div class="acts"></div>';
    if(TIMED[gid]){const lb=document.createElement('label');lb.className='gdur';lb.innerHTML='⏱ Thời gian chơi <select aria-label="Thời gian chơi '+esc(G.name)+'"></select>';
      const se=lb.querySelector('select');DURS.forEach(d=>{const o=document.createElement('option');o.value=String(d);o.textContent=durLabel(d)+(d===TIMED[gid]?' (mặc định)':'');if(d===durOf(gid))o.selected=true;se.appendChild(o);});
      se.addEventListener('change',()=>{state.gdur=Object.assign({},state.gdur,{[gid]:+se.value});save();renderHome();});
      li.insertBefore(lb,li.querySelector('.acts'));}
    const acts=li.querySelector('.acts');
    Object.entries(G.levels).forEach(([lid,L])=>{const b=document.createElement('button');b.type='button';b.className='chip';
      const best=state.gbest[gkey(gid,lid)];
      const tag=best==null?'':(GTAG[gid]||(v=>v))(best);
      b.innerHTML=esc(L.name)+(tag?'<span class="st" style="color:var(--muted);letter-spacing:0">'+tag+'</span>':'');
      b.addEventListener('click',()=>startGame(gid,lid));acts.appendChild(b);});
    gl.appendChild(li);
  });
  const av=$('#avatars');av.querySelectorAll('.av').forEach(x=>x.remove());
  AVATARS.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='av';b.textContent=a;b.setAttribute('aria-pressed',String(a===state.avatar));
    b.setAttribute('aria-label','Chọn '+a);b.addEventListener('click',()=>{state.avatar=a;save();renderHome();});av.appendChild(b);});
  const tr=$('#tracks');tr.innerHTML='';
  Object.entries(TRACKS).forEach(([id,t])=>{const b=document.createElement('button');b.type='button';b.className='chip';
    const g=state.ghosts[id];
    b.innerHTML=esc(t.name)+(g&&g.wpm?'<span class="st" style="color:var(--muted);letter-spacing:0">'+g.wpm+' WPM</span>':'');
    if(t.adv&&!stageUnlocked(STAGES[3])){b.disabled=true;b.classList.add('lockedc');b.innerHTML='🔒 '+b.innerHTML;b.title='Mở khi em lên Cấp độ 4';}
    b.addEventListener('click',()=>startRace(id));tr.appendChild(b);});
}

/* ================= Lesson engine ================= */
function startWpm(){clearInterval(wpmTimer);$('#wpm').textContent='0';wpmTimer=setInterval(updateWpm,400);}
function updateWpm(){if(!game||!game.start)return;if(game.timed&&game.done)return;$('#wpm').textContent=wpmOf(game.chars,(performance.now()-game.start)/1000);}
const HINT_DEFAULT=document.querySelector('#s-play .hint').textContent;
function startLesson(uid,sid){guardStart(()=>{
  const f=findStep(uid,sid);if(!f)return;
  const stg=stageOfLesson(uid,sid);if(stg&&!stageUnlocked(stg))return;if(stg)stageSel=stg.id;
  stopAll();
  const items=f.st.gen();
  const adv=!!f.U.adv||items.some(x=>[...x.t].some(c=>!SIMPLE_SET.has(c)));
  game={kind:'lesson',unit:uid,step:sid,adv,items,i:0,pos:0,errs:0,chars:0,start:0,missLocal:{},locked:false};
  show('play');syncToggles();$('#race').hidden=true;
  $('#s-play .hint').textContent=HINT_DEFAULT;
  startWpm();renderItem();
  if(uid==='home'&&sid==='fj'&&!state.tipHands){state.tipHands=true;save();openHandTip();}
});}
function curText(){return game.kind==='race'?game.text:game.items[game.i].t;}
function renderDots(){const d=$('#dots');d.innerHTML='';game.items.forEach((_,k)=>{const s=document.createElement('span');s.className='dot'+(k<game.i?' done':k===game.i?' now':'');d.appendChild(s);});}
function renderTarget(text,ticker){
  const t=$('#target');t.innerHTML='';const line=document.createElement('div');line.className='line';
  [...text].forEach(c=>{const s=document.createElement('span');s.className='ch'+(c===' '?' sp':'');s.textContent=c===' '?'\u00a0':c;line.appendChild(s);});
  t.appendChild(line);t.classList.toggle('ticker',!!ticker);t.classList.toggle('small',!ticker&&text.length>8);updateTarget();
}
function updateTarget(){
  const t=$('#target'),line=t.firstChild;if(!line)return;const spans=line.children,text=curText();
  for(let k=0;k<spans.length;k++){spans[k].classList.toggle('done',k<game.pos);spans[k].classList.toggle('cur',k===game.pos);}
  const cur=spans[game.pos];if(cur){const ch=text[game.pos];cur.style.setProperty('--fc','var(--c-'+FTYPE[FINGER[baseOf(ch)]]+')');}
  if(t.classList.contains('ticker')){const ref=cur||spans[spans.length-1];if(ref)line.style.transform='translateX('+(t.clientWidth*.3-ref.offsetLeft)+'px)';}
  else line.style.transform='';
}
/* Bài tiếng Việt: bé bật bộ gõ tiếng Việt của máy (Unikey, EVKey, bàn phím tiếng Việt...) và gõ vào ô bên dưới.
 * Ứng dụng không tự ghép dấu; chỉ so chữ bé gõ với chữ đích. Chữ đang gõ dở (chưa đủ dấu) được so không tính dấu,
 * chữ hoàn chỉnh phải đúng cả dấu. Không sửa nội dung ô giữa chữ để khỏi làm rối bộ gõ; chỉ xoá lại khi bé bấm phím cách mà chữ sai. */
const HINT_VN='Bật bộ gõ tiếng Việt của máy (Unikey, EVKey hoặc bàn phím tiếng Việt) rồi gõ chữ có dấu như trên màn hình. Gõ xong mỗi chữ thì bấm phím cách.';
const foldVn=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D');
const toneKey=w=>{let t='';const b=w.normalize('NFD').replace(/[\u0300\u0301\u0309\u0303\u0323]/g,m=>{t=m;return '';});return (b+t).normalize('NFC');};   // so chữ không phân biệt vị trí dấu thanh: hòa = hoà, thủy = thuỷ
const commonLen=(a,b)=>{let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i;};
function renderTargetVn(item){
  const t=$('#target');t.innerHTML='';t.classList.remove('ticker');t.classList.add('vn');t.classList.toggle('small',item.t.length>8&&item.t.length<=40);t.classList.toggle('long',item.t.length>40);
  const line=document.createElement('div');line.className='line';let w=null;
  [...item.t].forEach(c=>{
    if(c===' '){w=null;const s=document.createElement('span');s.className='ch sp';s.textContent=' ';line.appendChild(s);return;}
    if(!w){w=document.createElement('span');w.className='w';line.appendChild(w);}
    const s=document.createElement('span');s.className='ch';s.textContent=c;w.appendChild(s);
  });
  t.appendChild(line);updateTargetVn();
}
function updateTargetVn(){$$('#target .line .ch').forEach((sp,j)=>{sp.classList.toggle('done',j<game.pos);sp.classList.toggle('cur',j===game.pos);});}
function vnStart(){const inp=$('#vn-input');inp.hidden=false;inp.value='';inp.classList.remove('bad');game.vnBase='';game.vnBad=false;setTimeout(()=>inp.focus(),0);}
function vnErr(expected){
  game.errs++;if(expected){state.miss[expected]=(state.miss[expected]||0)+1;game.missLocal[expected]=(game.missLocal[expected]||0)+1;}
  beep(200,.12,'triangle',.05);const inp=$('#vn-input');inp.classList.remove('bad');void inp.offsetWidth;inp.classList.add('bad');
  const cur=$('#target .line .ch.cur');if(cur){cur.classList.remove('shake');void cur.offsetWidth;cur.classList.add('shake');}
}
function vnInput(composing){
  if(screen!=='play'||!game||game.kind!=='lesson'||game.locked)return;
  const item=game.items[game.i];if(!item||!item.vn)return;
  const inp=$('#vn-input'),T=item.t.normalize('NFC'),V=inp.value.normalize('NFC');
  if(!game.start&&V)game.start=performance.now();
  if(!V.startsWith(game.vnBase)){if(!composing)inp.value=game.vnBase;return;}      // bé xoá lùi vào phần đã đúng: giữ lại phần đã đúng
  const rest=V.slice(game.vnBase.length),sp=rest.indexOf(' '),cur=sp<0?rest:rest.slice(0,sp);
  const tw=T.slice(game.vnBase.length).split(' ')[0],last=game.vnBase.length+tw.length>=T.length;
  if(composing){game.pos=game.vnBase.length+Math.min(cur.length,tw.length);updateTargetVn();return;}   // đang gõ dở, chờ bộ gõ ghép xong
  if(toneKey(cur)===toneKey(tw)&&(sp>=0||last)){                                                      // chữ đúng cả dấu
    game.vnBase+=tw+(last?'':' ');game.chars+=tw.length+(last?0:1);game.pos=game.vnBase.length;game.vnBad=false;
    inp.value=game.vnBase;inp.classList.remove('bad');beep(720,.05);updateTargetVn();updateWpm();
    if(last)itemDone();
    return;
  }
  const fc=foldVn(cur),ft=foldVn(tw);
  if(sp>=0){                                                                         // bấm cách mà chữ chưa đúng: xoá chữ đó để gõ lại
    vnErr(tw[commonLen(fc,ft)]||tw[0]);inp.value=game.vnBase;game.pos=game.vnBase.length;game.vnBad=false;updateTargetVn();return;
  }
  if(!ft.startsWith(fc)){                                                            // gõ sai chữ cái: tính một lỗi, bé tự xoá lùi sửa
    if(!game.vnBad){game.vnBad=true;vnErr(tw[commonLen(fc,ft)]||tw[0]);}
    inp.classList.add('bad');
  }else{game.vnBad=false;inp.classList.remove('bad');}
  game.pos=game.vnBase.length+Math.min(commonLen(fc,ft),cur.length);updateTargetVn();
}
function renderItem(){
  const item=game.items[game.i];game.pos=0;renderDots();
  if(item.pic){$('#pic').hidden=false;$('#pic-emoji').textContent=item.pic;$('#pic-vi').textContent=item.vi||'';}else $('#pic').hidden=true;
  if(item.say)say(item.t);
  const hint=$('#s-play .hint'),vin=$('#vn-input');vin.hidden=!item.vn;$('#deck').hidden=!!item.vn;
  if(item.vn){hint.textContent=HINT_VN;showNext(null);renderTargetVn(item);vnStart();return;}
  $('#target').classList.remove('vn','long');if(game.unit!=='exam')hint.textContent=HINT_DEFAULT;
  renderTarget(item.t,item.t.length>16);showNext(item.t[0]);
}
function input(ch){
  if(screen==='home'){flash(ch,true);showNext(ch);clearTimeout(demoT);demoT=setTimeout(()=>showNext(null),1300);beep(660,.05);return;}
  if(screen==='game'&&ag){ag.onChar(ch);return;}
  if(screen!=='play'||!game||game.locked)return;
  if(game.kind==='race'&&!game.go)return;
  const text=curText(),exp=text[game.pos];
  if(!game.start)game.start=performance.now();
  if(ch===exp){
    game.chars++;game.pos++;
    if(game.kind==='race')game.times.push(performance.now()-game.goAt);
    flash(ch,true);beep(720,.05);updateTarget();updateWpm();if(game.online)onlineProgress();
    if(game.pos>=text.length){itemDone();return;}
    showNext(text[game.pos]);
  }else{
    game.errs++;state.miss[exp]=(state.miss[exp]||0)+1;game.missLocal[exp]=(game.missLocal[exp]||0)+1;
    flash(ch,false);beep(200,.12,'triangle',.05);
    const line=$('#target').firstChild,cur=line&&line.children[game.pos];
    if(cur){cur.classList.remove('shake');void cur.offsetWidth;cur.classList.add('shake','bad');setTimeout(()=>cur.classList.remove('bad'),260);}
  }
}
function itemDone(){
  showNext(null);game.locked=true;
  if(game.kind==='race'){if(game.online)finishOnline();else if(game.timed)finishTimed();else finishRace();return;}
  if(game.items[game.i].say)say(game.items[game.i].t);
  beep(880,.08);setTimeout(()=>beep(1175,.12),90);
  setTimeout(()=>{if(!game||game.kind!=='lesson')return;game.locked=false;game.i++;if(game.i>=game.items.length)finishLesson();else renderItem();},650);
}
function finishLesson(){
  if(game.unit==='exam')return finishExam();
  clearInterval(wpmTimer);
  const secs=(performance.now()-game.start)/1000,acc=game.chars/Math.max(1,game.chars+game.errs),stars=starsOf(acc),wpm=wpmOf(game.chars,secs);
  const key=game.unit+':'+game.step;
  const firstTime=!state.best[key];
  state.best[key]=Math.max(state.best[key]||0,stars);
  const prev=state.bestWpm[key]||0,newWpm=wpm>prev&&acc>=.85;if(newWpm)state.bestWpm[key]=wpm;
  record({unit:game.unit,step:game.step,acc,chars:game.chars,errs:game.errs,secs,wpm});
  const titles={3:'Giỏi quá!',2:'Tốt lắm!',1:'Em làm xong rồi!'};
  const subs={3:'Ngón tay nào cũng làm đúng việc của mình.',2:'Còn vài chữ nhầm, chơi lại một lần nữa là thuộc.',1:'Gõ chậm lại một chút, nhìn ngón tay sáng trên màn hình để gõ cho đúng.'};
  let sub=subs[stars];if(newWpm&&prev)sub+=' Kỷ lục tốc độ mới ở bài này: '+wpm+' WPM (lần trước '+prev+').';
  const stg=stageOfLesson(game.unit,game.step);let exam=null;
  if(firstTime&&stg){const [d,n]=stageDone(stg);if(d===n)sub+=' Em đã hoàn thành '+stg.name+'!';
    if(stageComplete(stg)&&!state.certs[stg.id]){exam=stg.id;sub+=' Bài kiểm tra '+stg.name+' đang chờ em. Qua bài kiểm tra là nhận chứng chỉ!';}}
  const u=game.unit,s=game.step,i=FLAT.findIndex(x=>x.u===u&&x.s===s),nx0=i>=0&&i<FLAT.length-1?FLAT[i+1]:null,nx=nx0&&stageUnlocked(stageById(nx0.g))?nx0:null;
  showResults({stars,title:titles[stars],sub,acc,miss:game.missLocal,
    stats:[[wpm,'WPM'],[Math.round(acc*100)+'%','gõ đúng'],[game.chars,'chữ cái'],[fmtTime(secs),'thời gian']],
    again:()=>startLesson(u,s),againLabel:'Chơi lại (đề mới)',next:nx?()=>startLesson(nx.u,nx.s):null,exam});
}

/* ================= Race ================= */
function startRace(tid){guardStart(()=>{
  stopAll();
  const tr=TRACKS[tid],g=state.ghosts[tid];
  const text=tr.timed?streamText():tr.gen();
  game={kind:'race',unit:'race',step:tid,adv:!!tr.adv,text,pos:0,errs:0,chars:0,start:0,times:[],missLocal:{},go:false,locked:false,timed:tr.timed||0};
  if(tr.timed){game.gw=g&&g.wpm?g.wpm:6;game.real=!!(g&&g.wpm);}
  else{game.gh=g&&g.len?g:{len:20,times:Array.from({length:20},(_,i)=>(i+1)*1500),total:30000,wpm:8};game.real=!!(g&&g.len);}
  show('play');syncToggles();$('#pic').hidden=true;$('#race').hidden=false;$('#dots').innerHTML='';
  $$('#race .lane.static').forEach(x=>x.hidden=false);$('#olanes').hidden=true;
  $('#race-timer').hidden=!tr.timed;if(tr.timed)$('#race-timer').textContent=fmtClock(tr.timed);
  $('#me').textContent=state.avatar;$('#gh').textContent='👻';
  $('#gh-name').textContent=game.real?'Bóng ma '+(tr.timed?game.gw:g.wpm)+' WPM (kỷ lục của em)':'Bóng ma tập sự';
  startWpm();renderTarget(text,true);showNext(null);setRunners(0,0);countdown();
});}
function setRunners(a,b){$('#me').style.left='calc('+a+' * (100% - 84px))';$('#gh').style.left='calc('+b+' * (100% - 84px))';}
function countdown(){
  let n=3;const cd=$('#countdown');cd.hidden=false;cd.textContent=n;beep(520,.1);const gm=game;
  gm.cdTimer=setInterval(()=>{
    if(game!==gm){clearInterval(gm.cdTimer);return;}
    n--;
    if(n>0){cd.textContent=n;beep(520,.1);}
    else{clearInterval(gm.cdTimer);cd.textContent='Đi!';beep(880,.15);setTimeout(()=>cd.hidden=true,500);
      gm.go=true;gm.goAt=performance.now();gm.start=gm.goAt;showNext(gm.text[0]);loop();}
  },800);
}
function ghostProgress(el){
  const g=game.gh,e=el*g.len/game.text.length,t=g.times;let i=0;while(i<t.length&&t[i]<=e)i++;
  if(i>=t.length)return 1;const prev=i?t[i-1]:0;
  return Math.min(1,(i+(e-prev)/Math.max(1,t[i]-prev))/g.len);
}
function loop(){
  if(!game||game.kind!=='race'||game.done)return;
  const el=performance.now()-game.goAt;
  if(game.timed){
    const T=game.timed*1000,cps=game.gw*5/60,goal=Math.max(cps*game.timed,20)*1.25;
    setRunners(Math.min(1,game.chars/goal),Math.min(1,cps*el/1000/goal));
    $('#race-timer').textContent=fmtClock(Math.max(0,T-el)/1000);
    if(el>=T){finishTimed();return;}
  }else if(game.online)renderOnlineLanes();
  else setRunners(game.pos/game.text.length,ghostProgress(el));
  if(game.locked)return;game.raf=requestAnimationFrame(loop);
}
function finishRace(){
  cancelAnimationFrame(game.raf);clearInterval(wpmTimer);game.done=true;
  const total=game.times[game.times.length-1],gTotal=game.gh.total*game.text.length/game.gh.len,win=total<gTotal;
  const acc=game.chars/Math.max(1,game.chars+game.errs),stars=starsOf(acc),wpm=wpmOf(game.chars,total/1000);
  const g=state.ghosts[game.step];let rec=false;
  if(!g||!g.len||total/game.text.length<g.total/g.len){state.ghosts[game.step]={times:game.times.slice(),total,len:game.text.length,wpm};rec=true;}
  setRunners(1,ghostProgress(total));$('#wpm').textContent=wpm;
  record({unit:'race',step:game.step,acc,chars:game.chars,errs:game.errs,secs:total/1000,wpm});
  if(win){beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);}
  const tid=game.step,miss=game.missLocal,chars=game.chars;
  setTimeout(()=>showResults({stars,acc,miss,
    title:win?'Em về trước bóng ma!':'Bóng ma về trước rồi',
    sub:rec?'Kỷ lục mới: '+wpm+' WPM. Lần sau bóng ma sẽ chạy nhanh bằng em hôm nay.':'Thử lại để đuổi kịp bóng ma nhé. Lượt sau sẽ là đề khác.',
    stats:[[wpm,'WPM'],[Math.round(acc*100)+'%','gõ đúng'],[chars,'chữ cái'],[fmtTime(total/1000),'thời gian']],
    again:()=>startRace(tid),againLabel:'Đua lượt mới'}),900);
}
function finishTimed(){
  if(!game||game.done)return;game.done=true;game.locked=true;cancelAnimationFrame(game.raf);clearInterval(wpmTimer);showNext(null);
  const secs=Math.min(game.timed,(performance.now()-game.goAt)/1000),wpm=wpmOf(game.chars,secs);
  const acc=game.chars/Math.max(1,game.chars+game.errs),stars=starsOf(acc);
  const ghostChars=Math.round(game.gw*5/60*secs),win=game.chars>ghostChars;
  const g=state.ghosts[game.step];let rec=false;
  if(wpm>0&&(!g||!g.wpm||wpm>g.wpm)){state.ghosts[game.step]={wpm};rec=true;}
  $('#wpm').textContent=wpm;
  record({unit:'race',step:game.step,acc,chars:game.chars,errs:game.errs,secs,wpm});
  if(win){beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);}
  const tid=game.step,miss=game.missLocal,chars=game.chars;
  setTimeout(()=>showResults({stars,acc,miss,
    title:win?'Em gõ nhiều hơn bóng ma!':'Bóng ma gõ nhiều hơn rồi',
    sub:'Em gõ đúng '+chars+' chữ cái, bóng ma được '+ghostChars+'.'+(rec?' Kỷ lục mới: '+wpm+' WPM.':''),
    stats:[[wpm,'WPM'],[Math.round(acc*100)+'%','gõ đúng'],[chars,'chữ cái'],[fmtTime(secs),'thời gian']],
    again:()=>startRace(tid),againLabel:'Đua lượt mới'}),700);
}

/* ================= Games ================= */
function hud(html){const h=$('#hud');if(h._last!==html){h.innerHTML=html;h._last=html;}}
const stat=(v,l)=>'<span class="stat"><b>'+v+'</b><span>'+l+'</span></span>';
function startGame(gid,lid){guardStart(()=>{
  stopAll();show('game');syncToggles();
  $('#g-title').textContent=GAMES[gid].name+': '+GAMES[gid].levels[lid].name;
  const st=$('#stage');st.className='stage';st.innerHTML='';hud('');
  ag=({bubble:makeBubble,frog:makeFrog,quiz:makeQuiz,mole:makeMole,rocket:makeRocket,scramble:makeScramble,dragon:makeDragon}[gid])(lid);
});}
function gameMiss(g,exp,ch){g.errs++;if(exp){g.missLocal[exp]=(g.missLocal[exp]||0)+1;state.miss[exp]=(state.miss[exp]||0)+1;}flash(ch,false);beep(200,.1,'triangle',.05);}
function endGame(g,r){
  g.over=true;if(g.stop)g.stop();
  record({unit:'game',step:g.gid+':'+g.level,acc:r.acc,chars:g.chars,errs:g.errs,secs:r.secs,wpm:r.wpm});
  const gid=g.gid,lid=g.level;
  setTimeout(()=>showResults(Object.assign({again:()=>startGame(gid,lid),againLabel:'Chơi lại'},r)),600);
}
function makeBubble(level){
  const L=GAMES.bubble.levels[level],stage=$('#stage');stage.classList.add('bubbles');
  const g={gid:'bubble',level,list:[],score:0,errs:0,chars:0,hearts:5,t0:performance.now(),last:performance.now(),nextSpawn:0,dur:durOf('bubble')?durOf('bubble')*1000:Infinity,ramp:durOf('bubble')?durOf('bubble')*1000:120000,missLocal:{},target:null,over:false};
  function spawn(){
    const used=new Set(g.list.map(b=>b.ch)),pool=L.keys.split('').filter(c=>!used.has(c));if(!pool.length)return;
    const ch=rand(pool),el=document.createElement('div');el.className='bubble';el.textContent=ch;
    el.style.setProperty('--fc','var(--c-'+FTYPE[FINGER[ch]]+')');el.style.left=(10+Math.random()*80)+'%';el.style.setProperty('--y','74px');
    stage.appendChild(el);g.list.push({ch,el,y:-74});
  }
  function pop(b){g.list.splice(g.list.indexOf(b),1);b.el.classList.add('pop');setTimeout(()=>b.el.remove(),280);}
  g.onChar=ch=>{
    if(g.over)return;const b=g.list.find(x=>x.ch===ch);
    if(b){pop(b);g.score++;g.chars++;flash(ch,true);beep(780,.06);}else gameMiss(g,g.target&&g.target.ch,ch);
  };
  g.stop=()=>{g.over=true;cancelAnimationFrame(g.raf);};
  function tick(now){
    if(g.over)return;const dt=Math.min(.05,(now-g.last)/1000);g.last=now;const el=now-g.t0,k=Math.min(1,el/g.ramp);
    if(now>=g.nextSpawn){spawn();g.nextSpawn=now+(1800-900*k);}
    const sp=38+45*k,h=stage.clientHeight;
    for(const b of g.list.slice()){b.y+=sp*dt;b.el.style.setProperty('--y',(-b.y)+'px');
      if(b.y>h+10){g.list.splice(g.list.indexOf(b),1);b.el.remove();g.hearts--;beep(160,.15,'triangle',.05);}}
    const top=g.list.reduce((a,b)=>!a||b.y>a.y?b:a,null);
    if(top!==g.target){if(g.target)g.target.el.classList.remove('target');g.target=top;if(top){top.el.classList.add('target');showNext(top.ch);}else showNext(null);}
    hud(stat(g.score,'bóng')+stat('❤️'.repeat(Math.max(0,g.hearts))||'0','')+stat(g.dur===Infinity?Math.floor(el/1000):Math.max(0,Math.ceil((g.dur-el)/1000)),'giây'));
    if(el>=g.dur||g.hearts<=0){
      const secs=el/1000,acc=g.chars/Math.max(1,g.chars+g.errs),key=gkey('bubble',level),prev=state.gbest[key];
      const rec=prev==null||g.score>prev;if(rec)state.gbest[key]=g.score;
      g.list.forEach(b=>b.el.remove());showNext(null);
      endGame(g,{stars:starsOf(acc),acc,secs,wpm:wpmOf(g.chars,secs),miss:g.missLocal,
        title:'Em làm vỡ '+g.score+' bong bóng!',
        sub:(g.hearts<=0?'Bong bóng bay mất nhiều quá. Nhìn bóng có viền sáng, đó là bóng sắp bay mất.':'Hết giờ!')+(rec&&prev!=null?' Kỷ lục mới (lần trước '+prev+').':''),
        stats:[[g.score,'bong bóng'],[Math.round(acc*100)+'%','gõ đúng'],[wpmOf(g.chars,secs),'WPM']]});
      return;
    }
    g.raf=requestAnimationFrame(tick);
  }
  g.raf=requestAnimationFrame(tick);
  return g;
}
function makeFrog(level){
  const stage=$('#stage');stage.classList.add('pond');
  const texts=level==='let'?Array.from({length:10},()=>rand(ALL.split(''))):pick(level==='w3'?byLen(DICT,3,3):byLen(DICT,4,5),10).map(x=>x.t);
  const X0=190,GAP=165;const px=i=>X0+i*GAP,py=i=>i%2?36:64;
  const world=document.createElement('div');world.className='world';stage.appendChild(world);
  const b1=document.createElement('div');b1.className='bank';b1.style.left='0';b1.style.width='110px';world.appendChild(b1);
  const endX=px(texts.length)-20;const b2=document.createElement('div');b2.className='bank';b2.style.left=endX+'px';b2.style.width='600px';world.appendChild(b2);
  const pads=texts.map((t,i)=>{const p=document.createElement('div');p.className='pad';p.style.left=px(i)+'px';p.style.top=py(i)+'%';
    [...t].forEach(c=>{const s=document.createElement('span');s.className='ch';s.textContent=c;p.appendChild(s);});world.appendChild(p);return p;});
  const frog=document.createElement('div');frog.className='frog';frog.textContent='🐸';frog.style.left='60px';frog.style.top='50%';world.appendChild(frog);
  const g={gid:'frog',level,texts,idx:-1,pos:0,errs:0,chars:0,start:0,missLocal:{},over:false};
  function cam(x){world.style.transform='translateX('+Math.min(0,stage.clientWidth*.28-x)+'px)';}
  function paint(){const p=pads[g.idx+1];if(!p)return;[...p.children].forEach((s,k)=>{s.classList.toggle('done',k<g.pos);s.classList.toggle('cur',k===g.pos);
    if(k===g.pos)s.style.setProperty('--fc','var(--c-'+FTYPE[FINGER[texts[g.idx+1][k]]]+')');});}
  function activate(){pads.forEach(p=>p.classList.remove('active'));const p=pads[g.idx+1];if(p){p.classList.add('active');paint();showNext(texts[g.idx+1][0]);}}
  function hop(x,y){frog.classList.remove('hop');void frog.offsetWidth;frog.classList.add('hop');frog.style.left=x+'px';frog.style.top=y;cam(x);}
  g.onChar=ch=>{
    if(g.over||g.idx+1>=texts.length)return;if(!g.start)g.start=performance.now();
    const t=texts[g.idx+1],exp=t[g.pos];
    if(ch===exp){g.chars++;g.pos++;flash(ch,true);beep(720,.05);paint();
      if(g.pos>=t.length){g.idx++;g.pos=0;showNext(null);hop(px(g.idx),py(g.idx)+'%');beep(990,.08);
        if(g.idx>=texts.length-1){setTimeout(()=>{hop(endX+80,'50%');finish();},420);}else setTimeout(activate,250);}
      else showNext(t[g.pos]);
    }else{gameMiss(g,exp,ch);const p=pads[g.idx+1];p.classList.remove('shake');void p.offsetWidth;p.classList.add('shake');}
    hudUpd();
  };
  function hudUpd(){hud(stat(Math.max(0,g.idx+1)+'/'+texts.length,'lá sen')+stat(g.start?Math.round((performance.now()-g.start)/1000):0,'giây'));}
  g.tick=setInterval(()=>{if(!g.over)hudUpd();},500);
  g.stop=()=>{g.over=true;clearInterval(g.tick);};
  function finish(){
    const secs=(performance.now()-g.start)/1000,acc=g.chars/Math.max(1,g.chars+g.errs),key='frog:'+level,prev=state.gbest[key],t=Math.round(secs);
    const rec=prev==null||t<prev;if(rec)state.gbest[key]=t;
    beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);
    endGame(g,{stars:starsOf(acc),acc,secs,wpm:wpmOf(g.chars,secs),miss:g.missLocal,title:'Ếch đã qua sông!',
      sub:'Em đưa ếch qua sông trong '+fmtTime(secs)+'.'+(rec&&prev!=null?' Nhanh hơn lần trước ('+prev+' giây)!':''),
      stats:[[fmtTime(secs),'thời gian'],[wpmOf(g.chars,secs),'WPM'],[Math.round(acc*100)+'%','gõ đúng']]});
  }
  cam(60);activate();hudUpd();
  return g;
}
function makeQuiz(level){
  const stage=$('#stage');stage.classList.add('quiz');
  const pool=level==='w3'?PICS.filter(w=>w[0].length===3):level==='w45'?PICS.filter(w=>w[0].length>=4&&w[0].length<=5):PICS;
  const rounds=shuffle(pool).slice(0,10);
  stage.innerHTML='<div class="qpic"></div><div class="qvi"></div><div class="slots"></div><button class="chip qsay" type="button">🔈 Nghe từ</button>';
  const g={gid:'quiz',level,rounds,r:0,pos:0,errs:0,chars:0,start:0,clean:0,roundErr:false,missLocal:{},over:false,locked:false};
  const slots=()=>[...stage.querySelectorAll('.slot')];
  stage.querySelector('.qsay').addEventListener('click',e=>{e.currentTarget.blur();const w=g.rounds[g.r];if(w){const s=state.speak;state.speak=true;say(w[0]);state.speak=s;}});
  function round(){
    const w=g.rounds[g.r];g.pos=0;g.roundErr=false;g.locked=false;
    stage.querySelector('.qpic').textContent=w[1];stage.querySelector('.qvi').textContent=w[2];
    const sl=stage.querySelector('.slots');sl.innerHTML='';[...w[0]].forEach((c,k)=>{const d=document.createElement('div');d.className='slot'+(k===0?' cur':'');sl.appendChild(d);});
    showNext(null);hudUpd();
  }
  function hudUpd(){hud(stat((g.r+1)+'/'+g.rounds.length,'từ')+stat(g.clean,'⭐ không cần gợi ý'));}
  g.onChar=ch=>{
    if(g.over||g.locked)return;if(!g.start)g.start=performance.now();
    const w=g.rounds[g.r][0],exp=w[g.pos],s=slots();
    if(ch===exp){g.chars++;flash(ch,true);beep(720,.05);const d=s[g.pos];d.textContent=exp;d.className='slot ok';g.pos++;showNext(null);
      if(g.pos>=w.length){g.locked=true;say(w);if(!g.roundErr)g.clean++;beep(880,.08);setTimeout(()=>beep(1175,.12),90);hudUpd();
        setTimeout(()=>{if(g.over)return;g.r++;if(g.r>=g.rounds.length)finish();else round();},1100);}
      else s[g.pos].classList.add('cur');
    }else{gameMiss(g,exp,ch);g.roundErr=true;const d=s[g.pos];d.textContent=exp;d.classList.add('hint');showNext(exp);}
  };
  g.stop=()=>{g.over=true;};
  function finish(){
    const secs=(performance.now()-g.start)/1000,acc=g.chars/Math.max(1,g.chars+g.errs),key='quiz:'+level,prev=state.gbest[key];
    const rec=prev==null||g.clean>prev;if(rec)state.gbest[key]=g.clean;
    const n=g.rounds.length;
    endGame(g,{stars:g.clean>=n*.9?3:g.clean>=n*.6?2:1,acc,secs,wpm:wpmOf(g.chars,secs),miss:g.missLocal,
      title:'Em đoán đúng '+g.clean+'/'+n+' từ mà không cần gợi ý',sub:g.clean===n?'Không sai chữ nào. Quá giỏi!':'Những từ cần gợi ý, lần sau em sẽ nhớ hơn.',
      stats:[[g.clean+'/'+n,'không cần gợi ý'],[Math.round(acc*100)+'%','gõ đúng'],[fmtTime(secs),'thời gian']]});
  }
  round();
  return g;
}

function makeMole(level){
  const L=GAMES.mole.levels[level],stage=$('#stage');stage.classList.add('moles');
  stage.innerHTML='<div class="mgrid"></div>';const grid=stage.firstChild;
  const holes=Array.from({length:6},()=>{const el=document.createElement('div');el.className='hole';el.innerHTML='<span class="mole"><b></b></span>';grid.appendChild(el);return {el,b:el.querySelector('b'),m:el.firstChild,ch:null,born:0,until:0};});
  const g={gid:'mole',level,score:0,missed:0,errs:0,chars:0,t0:performance.now(),dur:durOf('mole')?durOf('mole')*1000:Infinity,ramp:durOf('mole')?durOf('mole')*1000:120000,next:0,missLocal:{},over:false,target:null};
  function spawn(now,k){
    const used=new Set(holes.filter(h=>h.ch).map(h=>h.ch)),free=holes.filter(h=>!h.ch),pool=L.keys.split('').filter(c=>!used.has(c));
    if(!free.length||!pool.length)return;const h=rand(free),ch=rand(pool);
    h.ch=ch;h.born=now;h.until=now+2700-1200*k;h.b.textContent=ch;h.m.style.setProperty('--fc','var(--c-'+FTYPE[FINGER[ch]]+')');h.el.classList.add('up');
  }
  function down(h,hit){h.ch=null;h.el.classList.remove('up');if(hit){h.el.classList.add('hit');setTimeout(()=>h.el.classList.remove('hit'),260);}}
  g.onChar=ch=>{
    if(g.over)return;const h=holes.find(x=>x.ch===ch);
    if(h){down(h,true);g.score++;g.chars++;flash(ch,true);beep(780,.06);}else gameMiss(g,g.target&&g.target.ch,ch);
  };
  g.stop=()=>{g.over=true;cancelAnimationFrame(g.raf);};
  function tick(now){
    if(g.over)return;const el=now-g.t0,k=Math.min(1,el/g.ramp);
    if(now>=g.next){spawn(now,k);g.next=now+(1150-550*k);}
    holes.forEach(h=>{if(h.ch&&now>=h.until){down(h,false);g.missed++;beep(160,.12,'triangle',.05);}});
    const first=holes.filter(h=>h.ch).sort((a,b)=>a.born-b.born)[0]||null;
    if(first!==g.target){if(g.target)g.target.el.classList.remove('target');g.target=first;if(first){first.el.classList.add('target');showNext(first.ch);}else showNext(null);}
    hud(stat(g.score,'chú chuột')+stat(g.missed,'trượt')+stat(g.dur===Infinity?Math.floor(el/1000):Math.max(0,Math.ceil((g.dur-el)/1000)),'giây'));
    if(el>=g.dur)finish(el);else g.raf=requestAnimationFrame(tick);
  }
  function finish(el){
    if(g.over)return;cancelAnimationFrame(g.raf);
    {
      const secs=el/1000,acc=g.chars/Math.max(1,g.chars+g.errs),key=gkey('mole',level),prev=state.gbest[key];
      const rec=prev==null||g.score>prev;if(rec)state.gbest[key]=g.score;
      holes.forEach(h=>down(h,false));showNext(null);
      endGame(g,{stars:starsOf(acc),acc,secs,wpm:wpmOf(g.chars,secs),miss:g.missLocal,
        title:'Em đập được '+g.score+' chú chuột!',
        sub:(g.dur===Infinity?'Em đã dừng chơi.':'Hết giờ!')+(g.missed?' Có '+g.missed+' chú chuột chui xuống mất. Nhìn chú chuột có viền sáng, đó là chú ở lâu nhất.':'')+(rec&&prev!=null?' Kỷ lục mới (lần trước '+prev+').':''),
        stats:[[g.score,'chú chuột'],[Math.round(acc*100)+'%','gõ đúng'],[wpmOf(g.chars,secs),'WPM']]});
    }
  }
  if(g.dur===Infinity)doneBtn(stage,()=>finish(performance.now()-g.t0));
  g.raf=requestAnimationFrame(tick);
  return g;
}
function makeRocket(level){
  const stage=$('#stage');stage.classList.add('sky');
  const pool=level==='w3'?byLen(DICT,3,3):level==='w45'?byLen(DICT,4,5):PHR2;
  stage.innerHTML='<div class="rmoon">🌙</div><div class="rk">🚀</div><div class="rword"></div>';
  const rk=stage.querySelector('.rk'),rw=stage.querySelector('.rword');
  let queue=[];const nextText=()=>{if(!queue.length)queue=shuffle(pool);return queue.pop();};
  const g={gid:'rocket',level,words:0,pos:0,cur:nextText(),errs:0,chars:0,start:0,dur:durOf('rocket')?durOf('rocket')*1000:Infinity,missLocal:{},over:false};
  function paint(){
    rw.innerHTML='';[...g.cur].forEach((c,k)=>{const sp=document.createElement('span');sp.textContent=c===' '?' ':c;sp.className=k<g.pos?'done':k===g.pos?'cur':'';rw.appendChild(sp);});
    showNext(g.cur[g.pos]);
  }
  function lift(){rk.style.bottom=(6+(g.words%14)*5.2)+'%';rk.classList.remove('boost');void rk.offsetWidth;rk.classList.add('boost');}
  g.onChar=ch=>{
    if(g.over)return;if(!g.start)g.start=performance.now();
    const exp=g.cur[g.pos];
    if(ch===exp){g.chars++;g.pos++;flash(ch,true);beep(720,.04);
      if(g.pos>=g.cur.length){g.words++;g.pos=0;g.cur=nextText();beep(990,.08);lift();}
      paint();
    }else{gameMiss(g,exp,ch);rw.classList.remove('shake');void rw.offsetWidth;rw.classList.add('shake');}
    hudUpd();
  };
  const left=()=>g.dur===Infinity?(g.start?Math.floor((performance.now()-g.start)/1000):0):g.start?Math.max(0,Math.ceil((g.dur-(performance.now()-g.start))/1000)):Math.round(g.dur/1000);
  function hudUpd(){hud(stat(g.words,'từ')+stat(left(),'giây'));}
  g.tick=setInterval(()=>{if(g.over)return;hudUpd();if(g.start&&performance.now()-g.start>=g.dur)finish();},250);
  g.stop=()=>{g.over=true;clearInterval(g.tick);};
  function finish(){
    if(g.over)return;g.over=true;clearInterval(g.tick);showNext(null);
    const secs=Math.max(1,Math.min(g.dur,g.start?performance.now()-g.start:0)/1000),acc=g.chars/Math.max(1,g.chars+g.errs),key=gkey('rocket',level),prev=state.gbest[key];
    const rec=prev==null||g.words>prev;if(rec)state.gbest[key]=g.words;
    beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);
    endGame(g,{stars:starsOf(acc),acc,secs,wpm:wpmOf(g.chars,secs),miss:g.missLocal,
      title:'Tên lửa bay được '+g.words+' từ!',sub:(g.dur===Infinity?'Em đã dừng chơi.':'Hết giờ!')+(rec&&prev!=null?' Kỷ lục mới (lần trước '+prev+' từ).':''),
      stats:[[g.words,'từ'],[wpmOf(g.chars,secs),'WPM'],[Math.round(acc*100)+'%','gõ đúng']]});
  }
  if(g.dur===Infinity)doneBtn(stage,finish);
  lift();rk.style.bottom='6%';paint();hudUpd();
  return g;
}
function makeScramble(level){
  const stage=$('#stage');stage.classList.add('quiz','scr');
  const pool=level==='w3'?PICS.filter(w=>w[0].length===3):level==='w45'?PICS.filter(w=>w[0].length>=4&&w[0].length<=5):PICS;
  const rounds=shuffle(pool).slice(0,8);
  stage.innerHTML='<div class="qpic"></div><div class="qvi"></div><div class="slots"></div><div class="tiles"></div><button class="chip qsay" type="button">🔈 Nghe từ</button>';
  const g={gid:'scramble',level,rounds,r:0,pos:0,errs:0,chars:0,start:0,clean:0,roundErr:false,missLocal:{},over:false,locked:false};
  const slots=()=>[...stage.querySelectorAll('.slot')],tiles=()=>[...stage.querySelectorAll('.tile')];
  stage.querySelector('.qsay').addEventListener('click',e=>{e.currentTarget.blur();const w=g.rounds[g.r];if(w){const s=state.speak;state.speak=true;say(w[0]);state.speak=s;}});
  function round(){
    const w=g.rounds[g.r];g.pos=0;g.roundErr=false;g.locked=false;
    stage.querySelector('.qpic').textContent=w[1];stage.querySelector('.qvi').textContent=w[2];
    const sl=stage.querySelector('.slots');sl.innerHTML='';[...w[0]].forEach((c,k)=>{const d=document.createElement('div');d.className='slot'+(k===0?' cur':'');sl.appendChild(d);});
    let mix=[...w[0]];for(let t=0;t<8;t++){mix=shuffle(mix);if(mix.join('')!==w[0])break;}
    const tl=stage.querySelector('.tiles');tl.innerHTML='';mix.forEach(c=>{const d=document.createElement('div');d.className='tile';d.textContent=c;d.dataset.c=c;tl.appendChild(d);});
    showNext(null);hudUpd();
  }
  function hudUpd(){hud(stat((g.r+1)+'/'+g.rounds.length,'từ')+stat(g.clean,'⭐ không cần gợi ý'));}
  g.onChar=ch=>{
    if(g.over||g.locked)return;if(!g.start)g.start=performance.now();
    const w=g.rounds[g.r][0],exp=w[g.pos],s=slots();
    if(ch===exp){
      g.chars++;flash(ch,true);beep(720,.05);
      const t=tiles().find(x=>x.dataset.c===exp&&!x.classList.contains('used'));if(t){t.classList.add('used');t.classList.remove('hint');}
      tiles().forEach(x=>x.classList.remove('hint'));
      const d=s[g.pos];d.textContent=exp;d.className='slot ok';g.pos++;showNext(null);
      if(g.pos>=w.length){g.locked=true;say(w);if(!g.roundErr)g.clean++;beep(880,.08);setTimeout(()=>beep(1175,.12),90);hudUpd();
        setTimeout(()=>{if(g.over)return;g.r++;if(g.r>=g.rounds.length)finish();else round();},1100);}
      else s[g.pos].classList.add('cur');
    }else{
      gameMiss(g,exp,ch);g.roundErr=true;
      const t=tiles().find(x=>x.dataset.c===exp&&!x.classList.contains('used'));if(t)t.classList.add('hint');showNext(exp);
    }
  };
  g.stop=()=>{g.over=true;};
  function finish(){
    const secs=(performance.now()-g.start)/1000,acc=g.chars/Math.max(1,g.chars+g.errs),key='scramble:'+level,prev=state.gbest[key];
    const rec=prev==null||g.clean>prev;if(rec)state.gbest[key]=g.clean;
    const n=g.rounds.length;
    endGame(g,{stars:g.clean>=n*.9?3:g.clean>=n*.6?2:1,acc,secs,wpm:wpmOf(g.chars,secs),miss:g.missLocal,
      title:'Em xếp đúng '+g.clean+'/'+n+' từ mà không cần gợi ý',sub:g.clean===n?'Không sai chữ nào. Quá giỏi!':'Những từ cần gợi ý, lần sau em sẽ nhớ hơn.',
      stats:[[g.clean+'/'+n,'không cần gợi ý'],[Math.round(acc*100)+'%','gõ đúng'],[fmtTime(secs),'thời gian']]});
  }
  round();
  return g;
}

/* Rồng rắn lên mây: gõ câu hát để cả đoàn chạy quanh nhà thầy thuốc; thầy thuốc đuổi theo, gõ chậm hay sai thì bị bắt đuôi.
 * Chế độ "a": gõ không dấu bằng bàn phím trên màn hình (như Cấp độ 1 đến 5). Chế độ "v": gõ có dấu bằng bộ gõ của máy vào ô nhập (như Cấp độ 6 đến 10). */
const DRAGON_LINES=[
  {t:'Rồng rắn lên mây',w:'Cả đoàn',r:'Lên mây! Lên mây!'},
  {t:'Có cây lúc lắc',w:'Cả đoàn',r:'Lúc la lúc lắc!'},
  {t:'Thầy thuốc có nhà hay không',w:'Thầy thuốc',r:'Thầy thuốc đi chợ vắng.'},
  {t:'Thầy thuốc đi đâu',w:'Thầy thuốc',r:'Thầy đi kiếm thuốc cho con.'},
  {t:'Thuốc để làm gì',w:'Thầy thuốc',r:'Để chữa bệnh cho các con.'},
  {t:'Cho xin khúc đầu',w:'Thầy thuốc',r:'Khúc đầu thì xương xương.'},
  {t:'Cho xin khúc giữa',w:'Thầy thuốc',r:'Khúc giữa thì máu me.'},
  {t:'Cho xin khúc đuôi',w:'Thầy thuốc',r:'Khúc đuôi thì tha hồ mà đuổi!'}
];
const DRAGON_KIDS=['🐲','🐯','🐰','🐼','🦊','🐸'];
const DRAGON_SPEED=[[.35,.07],[.6,.12],[1,.18]];   // số chữ mỗi giây thầy thuốc đuổi kịp: câu đầu, mỗi câu thêm
function makeDragon(level){
  const stage=$('#stage'),vmode=level[0]==='v',spd=DRAGON_SPEED[+level[1]-1]||DRAGON_SPEED[0];
  const SP=.36,DELTA=.2,GAP0=1.8,GAPMAX=2.6,REPLY_MS=1700,N0=DRAGON_KIDS.length;
  stage.classList.add('dragon');
  stage.innerHTML='<canvas class="drcv" role="img" aria-label="Đoàn rồng rắn chạy vòng quanh nhà thầy thuốc trên mây"></canvas><div class="drsay" hidden></div>'+
    '<div class="drcard"><span class="drwho"></span><div class="drlyric"></div>'+
    (vmode?'<input class="drin" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="vi" aria-label="Gõ câu hát vào đây" placeholder="Gõ câu hát ở đây">':'')+
    '<p class="hint drhint"></p></div>';
  const cv=stage.querySelector('.drcv'),ctx=cv.getContext('2d'),sayEl=stage.querySelector('.drsay'),lyric=stage.querySelector('.drlyric'),
    who=stage.querySelector('.drwho'),inp=stage.querySelector('.drin');
  stage.querySelector('.drhint').textContent=vmode?'Bật bộ gõ tiếng Việt rồi gõ có dấu. Chữ hoa hay thường đều được.':'Gõ không dấu, tắt bộ gõ tiếng Việt. Chữ hoa hay thường đều được.';
  if(vmode)$('#deck').hidden=true;
  const g={gid:'dragon',level,line:0,status:'play',pos:0,errs:0,chars:0,t0:0,missLocal:{},over:false,n:N0,headTh:.9,headTarget:.9,doctorTh:0,
    pops:[],flash:0,bad:false,maxExact:0,spans:[],replyUntil:0,last:performance.now(),clouds:[]};
  g.doctorTh=g.headTarget-(N0-1)*SP-GAP0;
  for(let i=0;i<6;i++)g.clouds.push({x:Math.random(),y:.08+Math.random()*.7,s:.6+Math.random()*.8,v:.006+Math.random()*.012});
  const tailT=()=>g.headTarget-(g.n-1)*SP;
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lower=t=>t.normalize('NFC').toLowerCase();
  const target=()=>lower(DRAGON_LINES[g.line].t);
  const wpmNow=()=>g.t0&&g.chars>=3?wpmOf(g.chars,Math.max(.05*60,(performance.now()-g.t0)/1000)):0;
  function hudUpd(){hud(stat((Math.min(g.line+1,DRAGON_LINES.length))+'/'+DRAGON_LINES.length,'câu hát')+stat(DRAGON_KIDS.slice(0,g.n).join('')||'0','đoàn rồng')+stat(wpmNow(),'WPM'));}
  function paint(exact,bad){g.spans.forEach((sp,i)=>{sp.className=i<exact?'d':(i===exact?(bad?'x':'c'):'');});}
  function setLine(){
    const L=DRAGON_LINES[g.line];g.maxExact=0;g.pos=0;g.bad=false;g.spans=[];lyric.textContent='';
    for(const ch of L.t.normalize('NFC')){const sp=document.createElement('span');sp.textContent=ch;lyric.appendChild(sp);g.spans.push(sp);}
    who.textContent='Rồng rắn hát:';
    if(inp){inp.value='';inp.disabled=false;inp.classList.remove('bad');inp.focus();}
    paint(0,false);hudUpd();
    if(!vmode)showNext(foldVn(target())[0]);
  }
  function advance(d){if(!g.t0)g.t0=performance.now();g.chars+=d;g.headTarget+=d*DELTA;beep(560+Math.random()*120,.04,'triangle',.05);}
  function miss(exp,ch){
    g.errs++;g.doctorTh+=.15;
    if(exp){g.missLocal[exp]=(g.missLocal[exp]||0)+1;state.miss[exp]=(state.miss[exp]||0)+1;}
    if(ch)flash(ch,false);beep(200,.1,'triangle',.05);
    const el=vmode?inp:lyric;el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');
  }
  /* chế độ không dấu: nhận từng phím */
  g.onChar=ch=>{
    if(g.over||g.status!=='play'||vmode)return;
    const t=foldVn(target()),exp=t[g.pos];
    if(ch.toLowerCase()===exp){flash(ch,true);g.pos++;advance(1);paint(g.pos,false);
      if(g.pos>=t.length){lineDone();return;}
      showNext(t[g.pos]);
    }else miss(exp,ch);
    hudUpd();
  };
  /* chế độ có dấu: bộ gõ của máy ghép chữ trong ô nhập, ứng dụng chỉ so chữ */
  function analyze(v,t){
    const a=lower(v),b=t,e=commonLen(a,b);
    if(e===a.length)return {exact:e,state:'ok'};
    const fa=foldVn(a),fb=foldVn(b);
    return {exact:e,state:commonLen(fa,fb)===fa.length?'pend':'bad'};   // đúng chữ cái nhưng chưa ra dấu: chưa tính lỗi
  }
  function onType(composing){
    if(g.over||g.status!=='play'||!vmode)return;
    const t=target();let v=inp.value;let a=analyze(v,t);
    if(!composing&&v.endsWith(' ')&&a.exact<v.length){   // bấm cách khi chữ chưa đúng: tính một lỗi, xoá chữ đó để gõ lại
      const ws=v.lastIndexOf(' ',v.length-2)+1;miss(t[a.exact]||t[0]);
      v=v.slice(0,ws);inp.value=v;a=analyze(v,t);g.bad=false;
    }
    if(a.exact>g.maxExact){advance(a.exact-g.maxExact);g.maxExact=a.exact;}
    if(a.state==='bad'&&!composing){if(!g.bad){g.bad=true;miss(t[a.exact]||t[0]);}}
    else if(a.state!=='bad')g.bad=false;
    inp.classList.toggle('bad',g.bad&&!composing);
    paint(a.exact,g.bad&&!composing);hudUpd();
    if(a.exact>=t.length)lineDone();
  }
  if(inp){
    inp.addEventListener('input',e=>onType(!!e.isComposing));
    inp.addEventListener('compositionend',()=>onType(false));
    ['paste','drop'].forEach(ev=>inp.addEventListener(ev,e=>e.preventDefault()));
    stage.addEventListener('click',()=>{if(!g.over&&g.status==='play')inp.focus();});
  }
  function lineDone(){
    g.status='reply';if(inp)inp.disabled=true;showNext(null);
    beep(660,.1,'sine',.06);setTimeout(()=>beep(880,.14,'sine',.06),100);
    const L=DRAGON_LINES[g.line];sayEl.textContent='';
    const sm=document.createElement('small');sm.textContent=L.w;sayEl.append(sm,document.createTextNode(L.r));sayEl.hidden=false;
    who.textContent=L.w+' đáp:';g.replyUntil=performance.now()+REPLY_MS;
  }
  function afterReply(){
    sayEl.hidden=true;
    if(g.line>=DRAGON_LINES.length-1){finish(true);return;}
    g.line++;g.status='play';setLine();
  }
  function catchTail(){
    const emo=DRAGON_KIDS[g.n-1],th=tailT();
    g.n--;g.flash=1;beep(180,.3,'sawtooth',.06);setTimeout(()=>beep(110,.3,'sawtooth',.05),120);
    g.pops.push({th,t:0,text:'Bị bắt! '+emo});
    if(g.n<=0){hudUpd();finish(false);return;}
    g.doctorTh=tailT()-1.5;hudUpd();
  }
  function finish(won){
    if(g.over)return;g.status='over';if(inp)inp.disabled=true;sayEl.hidden=true;showNext(null);
    const secs=Math.max(1,(performance.now()-(g.t0||performance.now()))/1000),acc=g.chars/Math.max(1,g.chars+g.errs),alive=g.n,key=gkey('dragon',level),prev=state.gbest[key];
    const rec=won&&(prev==null||alive>prev);if(rec)state.gbest[key]=alive;
    if(won){beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);}
    endGame(g,{stars:won?(alive>=5?3:alive>=3?2:1):0,acc,secs,wpm:wpmOf(g.chars,secs),miss:g.missLocal,
      title:won?'Cả đoàn thoát lên mây rồi!':'Thầy thuốc bắt hết rồi!',
      sub:won?'Em cứu được '+alive+'/'+N0+' bạn trong đoàn.'+(rec&&prev!=null?' Kỷ lục mới (lần trước còn '+prev+' bạn).':''):'Em hát được '+Math.min(g.line+1,DRAGON_LINES.length)+'/'+DRAGON_LINES.length+' câu. Gõ nhanh và đúng hơn thì đuôi rồng chạy thoát.',
      stats:[[won?alive+'/'+N0:g.line+'/'+DRAGON_LINES.length,won?'bạn còn lại':'câu hát'],[wpmOf(g.chars,secs),'WPM'],[Math.round(acc*100)+'%','gõ đúng']]});
  }
  /* ---- vẽ ---- */
  let W=0,H=0,T={},tokT=-9;
  function resize(){const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.max(1,Math.round(W*d));cv.height=Math.max(1,Math.round(H*d));ctx.setTransform(d,0,0,d,0,0);}
  const ro=window.ResizeObserver?new ResizeObserver(resize):null;if(ro)ro.observe(cv);
  const EMO='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif',FONT='"Baloo 2",system-ui,sans-serif';
  function readTokens(){const cs=getComputedStyle(document.documentElement);['sky','water','ink','panel','text','bad','gold','c-ring'].forEach(k=>T[k]=cs.getPropertyValue('--'+k).trim()||'#888');}
  function draw(now){
    if(!W||!H)return;if(now-tokT>1){readTokens();tokT=now;}
    const cx=W/2,cy=H*.52,rx=W*.37,ry=H*.31,kr=Math.max(12,Math.min(24,W*.03));
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,T.sky);sky.addColorStop(1,T.water);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    ctx.fillStyle=T.gold;ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(W*.9,H*.17,Math.max(14,W*.04),0,7);ctx.fill();
    ctx.fillStyle=T.panel;ctx.globalAlpha=.6;
    for(const c of g.clouds){const x=((c.x*W*1.3)%(W*1.3))-W*.15,y=c.y*H,sz=c.s*kr*1.6;ctx.beginPath();ctx.arc(x,y,sz,0,7);ctx.arc(x+sz*1.1,y+sz*.2,sz*.8,0,7);ctx.arc(x-sz*1.1,y+sz*.25,sz*.7,0,7);ctx.fill();}
    const pt=(th,k)=>[cx+Math.cos(th)*rx*k,cy+Math.sin(th)*ry*k];
    ctx.globalAlpha=.7;for(let a=0;a<Math.PI*2;a+=.14){const [x,y]=pt(a,1);ctx.beginPath();ctx.arc(x,y,kr*.95,0,7);ctx.fill();}
    ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=(kr*2.3)+'px '+EMO;ctx.fillStyle=T.ink;ctx.fillText('🏠',cx,cy-kr*.2);
    ctx.font='800 '+Math.max(11,kr*.7)+'px '+FONT;ctx.fillText('Nhà thầy thuốc',cx,cy+kr*1.6);
    const n=g.n,tailE=g.headTh-(n-1)*SP;
    if(n>0){ctx.strokeStyle=T['c-ring'];ctx.lineWidth=kr*.8;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();
      for(let a=tailE;a<=g.headTh+.001;a+=.04){const [x,y]=pt(a,1);a===tailE?ctx.moveTo(x,y):ctx.lineTo(x,y);}
      const [hx,hy]=pt(g.headTh,1);ctx.lineTo(hx,hy);ctx.stroke();}
    const moving=Math.abs(g.headTarget-g.headTh)>.01,items=[];
    for(let i=0;i<n;i++){const [x,y]=pt(g.headTh-i*SP,1);items.push({y,kid:i,x});}
    const gap=tailT()-g.doctorTh,[dx0,dy0]=pt(g.doctorTh,.52),near=g.status==='play'&&gap<1;
    items.push({y:dy0,doc:true,x:dx0+(near&&!reduce?Math.sin(now*40)*2:0)});
    items.sort((a,b)=>a.y-b.y);
    for(const it of items){
      if(it.doc){ctx.font=(kr*2)+'px '+EMO;ctx.fillStyle=T.ink;ctx.fillText('🧑‍⚕️',it.x,it.y);
        if(near){ctx.font='800 '+kr*1.1+'px '+FONT;ctx.fillStyle=T.bad;ctx.fillText('!',it.x+kr*1.1,it.y-kr*1.2);}continue;}
      const bob=moving&&!reduce?Math.sin(now*14+it.kid*1.3)*2:0,r=it.kid===0?kr*1.15:kr;
      ctx.fillStyle=T.panel;ctx.strokeStyle=T.ink;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(it.x,it.y+bob,r,0,7);ctx.fill();ctx.stroke();
      ctx.font=(r*1.25)+'px '+EMO;ctx.fillStyle=T.ink;ctx.fillText(DRAGON_KIDS[it.kid],it.x,it.y+bob+1);
    }
    for(const p of g.pops){const [x,y]=pt(p.th,1);ctx.globalAlpha=Math.max(0,1-p.t);ctx.font='800 '+Math.max(14,kr*.95)+'px '+FONT;ctx.fillStyle=T.bad;ctx.fillText(p.text,x,y-kr*1.5-p.t*kr);}
    ctx.globalAlpha=1;
    if(g.flash>0){ctx.fillStyle=T.bad;ctx.globalAlpha=g.flash*.25;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
  }
  function frame(ts){
    if(g.over)return;
    const dt=Math.min(.05,(ts-g.last)/1000);g.last=ts;
    if(!reduce)for(const c of g.clouds)c.x=(c.x+c.v*dt)%1;
    g.headTh+=(g.headTarget-g.headTh)*Math.min(1,dt*8);g.flash=Math.max(0,g.flash-dt*2.5);
    g.pops.forEach(p=>p.t+=dt);g.pops=g.pops.filter(p=>p.t<1);
    if(g.status==='play'){
      g.doctorTh+=(spd[0]+spd[1]*g.line)*DELTA*dt;
      const tt=tailT();if(g.doctorTh<tt-GAPMAX)g.doctorTh=tt-GAPMAX;   // thầy thuốc không tụt quá xa
      if(tt-g.doctorTh<=.06)catchTail();
      if(!g.over&&g.t0&&Math.floor(ts/500)!==Math.floor((ts-dt*1000)/500))hudUpd();
    }else if(g.status==='reply'&&performance.now()>=g.replyUntil)afterReply();
    if(!g.over)draw(ts/1000);
    g.raf=requestAnimationFrame(frame);
  }
  g.stop=()=>{g.over=true;cancelAnimationFrame(g.raf);if(ro)ro.disconnect();$('#deck').hidden=false;};
  resize();setLine();hudUpd();g.raf=requestAnimationFrame(frame);
  return g;
}

/* ================= Results ================= */
let resAgain=null,resNext=null,resCert=null,resExam=null;
function showResults(r){
  $('#r-stars').innerHTML=[1,2,3].map(n=>'<span class="'+(n<=r.stars?'':'off')+'">⭐</span>').join('');
  $('#r-title').textContent=r.title;$('#r-sub').textContent=r.sub||'';
  $('#r-stats').innerHTML=r.stats.map(([v,l])=>'<div><b>'+esc(v)+'</b><span>'+esc(l)+'</span></div>').join('');
  const miss=Object.entries(r.miss||{}).sort((a,b)=>b[1]-a[1]).slice(0,5);
  $('#r-miss').innerHTML=miss.length?'Chữ hay nhầm: '+miss.map(([k])=>'<span class="k">'+esc(k===' '?'cách':k)+'</span>').join(''):'';
  resAgain=r.again;resNext=r.next||null;$('#r-next').hidden=!resNext;
  resCert=r.cert||null;$('#r-cert').hidden=!resCert;resExam=r.exam||null;$('#r-exam').hidden=!resExam;cheer(r.stars);
  $('#r-again').innerHTML=esc(r.againLabel||'Chơi lại')+' <kbd>Space</kbd>';
  $('#r-next').innerHTML='Bài tiếp theo <kbd>Enter</kbd>';
  $('#r-home').innerHTML='Về trang chính <kbd>'+(resNext?'Esc':'Enter')+'</kbd>';
  resultsAt=performance.now();
  stopAll();show('results');
}
$('#r-again').addEventListener('click',()=>{if(resAgain)resAgain();});
$('#r-next').addEventListener('click',()=>{if(resNext)resNext();});
$('#r-home').addEventListener('click',()=>show('home'));
$('#r-cert').addEventListener('click',()=>{if(resCert)openCert(resCert);});
$('#r-exam').addEventListener('click',()=>{if(resExam)startExam(stageById(resExam));});

/* ================= Trò chuyện nhanh trong khu vui chơi (chỉ chọn câu có sẵn, không gõ chữ) ================= */
let chatGroups=[],chatList=[],chatLines=[],chatCoolT=0;
function onChatMsg(m){
  if(m.t==='chat.init'){
    chatGroups=Array.isArray(m.groups)?m.groups.filter(g=>g&&Array.isArray(g.items)):[];chatList=chatGroups.flatMap(g=>g.items);
    chatLines=(Array.isArray(m.history)?m.history:[]).filter(x=>x&&(Number.isInteger(x.id)||(x.kind==='room'&&typeof x.rid==='string'))).slice(-30);buildChatPick();renderChat();return;
  }
  if(m.t!=='chat')return;
  if(m.kind==='room'){if(typeof m.rid!=='string')return;chatLines.push(m);if(chatLines.length>30)chatLines.shift();renderChat();return;}
  if(!Number.isInteger(m.id))return;
  chatLines.push(m);if(chatLines.length>30)chatLines.shift();
  renderChat();if(state.chat)chatBubble(m);
}
function buildChatPick(){
  const box=$('#chat-pick');box.innerHTML='';let idx=0;
  chatGroups.forEach(g=>{
    const h=document.createElement('div');h.className='chatgrp';const t=document.createElement('b');t.textContent=g.name;h.appendChild(t);
    g.items.forEach(text=>{const id=idx++,b=document.createElement('button');b.type='button';b.className='chip';b.textContent=text;
      b.addEventListener('click',e=>{e.currentTarget.blur();sendChat(id);});h.appendChild(b);});
    box.appendChild(h);
  });
}
function sendChat(id){
  if(!state.chat||!room||!room.connected()||performance.now()<chatCoolT)return;
  chatCoolT=performance.now()+1600;room.send({t:'chat',id});
  $$('#chat-pick .chip').forEach(b=>b.disabled=true);setTimeout(()=>$$('#chat-pick .chip').forEach(b=>b.disabled=false),1600);
}
function renderChat(){
  $('#chat-box').hidden=!state.chat;if(!state.chat)return;
  const log=$('#chat-log');log.innerHTML='';
  if(!chatLines.length){const n=document.createElement('span');n.className='note';n.textContent='Chưa có ai nói gì. Em chọn một câu bên dưới để chào các bạn nhé!';log.appendChild(n);return;}
  chatLines.forEach(m=>{const d=document.createElement('div');d.className='chatline';
    const w=document.createElement('b');w.textContent=String(m.av||'🙂').slice(0,8)+' '+String(m.nick||'Một bạn').slice(0,12)+(m.kind==='room'?' ':': ');
    if(m.kind==='room'){
      const S=stageById(m.stage);d.classList.add('roomline');
      if(m.game==='chess'){
        d.append(w,document.createTextNode('mời bạn chơi cờ vua ('+(Number.isFinite(m.elo)?m.elo+' điểm, ':'')+(m.tc?m.tc+' phút':'không tính giờ')+') '));
        if(!chessOpen.some(x=>x.id===m.rid))d.append(document.createTextNode('— ván này đã bắt đầu rồi'));
        else if(room&&m.from===room.me())d.append(document.createTextNode('— em đang chờ bạn vào'));
        else{const b=document.createElement('button');b.type='button';b.className='chip go';b.textContent='♞ Bấm để chơi cờ';b.addEventListener('click',()=>chessJoinFromChat(m.rid));d.appendChild(b);}
        log.appendChild(d);return;
      }
      d.append(w,document.createTextNode('mời bạn cùng đua'+(S?' ('+S.name+')':'')+' '));
      if(room&&m.from===room.me())d.append(document.createTextNode('— em đang chờ các bạn vào'));
      else if(!curStage||m.stage===curStage().id){const b=document.createElement('button');b.type='button';b.className='chip go';b.textContent='🏁 Bấm để vào đua';b.addEventListener('click',()=>raceJoinId(m.rid));d.appendChild(b);}
      else d.append(document.createTextNode('— dành cho các bạn ở '+(S?S.name:'cấp độ khác')));
      log.appendChild(d);return;
    }
    d.append(w,document.createTextNode(chatList[m.id]||''));log.appendChild(d);});
  log.scrollTop=log.scrollHeight;
}
function chatBubble(m){
  if(!W3||screen!=='world')return;const k=W3.sprites.get(m.from);if(!k)return;
  const text=chatList[m.id];if(!text)return;
  if(k.bubble)k.g.remove(k.bubble.sp);
  const T=W3.T,tex=canvasTex(T,640,200,(g,w,h)=>{
    g.fillStyle='rgba(255,255,255,.97)';g.strokeStyle='#4a2a8a';g.lineWidth=8;g.beginPath();if(g.roundRect)g.roundRect(8,8,w-16,h-44,34);else g.rect(8,8,w-16,h-44);g.fill();g.stroke();
    g.beginPath();g.moveTo(w/2-18,h-36);g.lineTo(w/2,h-6);g.lineTo(w/2+18,h-36);g.closePath();g.fillStyle='rgba(255,255,255,.97)';g.fill();
    g.fillStyle='#2a2350';g.textAlign='center';g.textBaseline='middle';
    let size=text.length>50?30:text.length>38?36:44;g.font='800 '+size+'px '+FONT;const words=text.split(' ');let l1=text,l2='';
    if(g.measureText(text).width>w-60){const half=Math.ceil(words.length/2);l1=words.slice(0,half).join(' ');l2=words.slice(half).join(' ');}
    if(l2){g.fillText(l1,w/2,52,w-50);g.fillText(l2,w/2,100,w-50);}else g.fillText(l1,w/2,(h-44)/2+8,w-50);
  });
  const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sp.scale.set(5.4,1.7,1);sp.position.y=5.9;k.g.add(sp);
  k.bubble={sp,until:performance.now()+5500};
}

/* ================= Bài kiểm tra cấp độ ================= */
const EXAM_PASS=.9;   // gõ đúng từ 90% là qua
function examItems(S){
  const steps=shuffle(FLAT.filter(x=>x.g===S.id&&!x.b)),out=[];let chars=0;
  for(const x of steps){
    const f=findStep(x.u,x.s);if(!f)continue;
    for(const it of shuffle(f.st.gen()).slice(0,2)){out.push(it);chars+=it.t.length;}
    if((chars>=45&&out.length>=5)||chars>=260||out.length>=16)break;
  }
  return shuffle(out);
}
function startExam(S){guardStart(()=>{
  if(!S||!stageComplete(S))return;
  stopAll();
  const items=examItems(S);if(!items.length)return;
  const adv=!!S.adv||items.some(x=>[...x.t].some(c=>!SIMPLE_SET.has(c)));
  game={kind:'lesson',unit:'exam',step:S.id,adv,items,i:0,pos:0,errs:0,chars:0,start:0,missLocal:{},locked:false};
  show('play');syncToggles();$('#race').hidden=true;
  $('#s-play .hint').textContent='📝 Bài kiểm tra '+S.name+': gõ đúng từ '+Math.round(EXAM_PASS*100)+'% là qua. Chữ gõ sai vẫn tính, em gõ chậm và chắc nhé.';
  startWpm();renderItem();
});}
function finishExam(){
  clearInterval(wpmTimer);
  const S=stageById(game.step),secs=(performance.now()-game.start)/1000,acc=game.chars/Math.max(1,game.chars+game.errs),wpm=wpmOf(game.chars,secs),pass=acc>=EXAM_PASS;
  const prevEx=state.exams[S.id]||{tries:0,best:0},ex={tries:prevEx.tries+1,best:Math.max(prevEx.best,Math.round(acc*100)),passed:prevEx.passed||(pass?Date.now():0)};
  state.exams=Object.assign({},state.exams,{[S.id]:ex});
  let cert=null;if(pass&&!state.certs[S.id]){state.certs=Object.assign({},state.certs,{[S.id]:Date.now()});cert=S.id;}
  record({unit:'exam',step:S.id,acc,chars:game.chars,errs:game.errs,secs,wpm});
  const pc=Math.round(acc*100),need=Math.round(EXAM_PASS*100);
  showResults({stars:pass?3:1,acc,miss:game.missLocal,
    title:pass?'Em đã qua bài kiểm tra '+S.name+'!':'Chưa qua rồi, mình thử lại nhé',
    sub:pass?(cert?'Em nhận được chứng chỉ '+S.name+'. Giỏi lắm!':'Em đã có chứng chỉ '+S.name+' rồi.'):'Em cần gõ đúng từ '+need+'% mới qua, lần này em gõ đúng '+pc+'%. Em ôn lại các bài rồi thi lại nhé, không sao đâu.',
    stats:[[pc+'%','gõ đúng'],[wpm,'WPM'],[game.chars,'chữ cái'],[fmtTime(secs),'thời gian']],
    again:()=>startExam(S),againLabel:pass?'Thi lại':'Thi lại (đề mới)',cert});
}

/* ================= Gợi ý đặt tay ================= */
function openHandTip(){$('#ht-hands').innerHTML=handSVG('L')+handSVG('R');$('#handtip').hidden=false;$('#ht-ok').focus();}
function closeHandTip(){$('#handtip').hidden=true;$('#ht-ok').blur();}
const vnInp=$('#vn-input');
vnInp.addEventListener('input',e=>vnInput(!!e.isComposing));
vnInp.addEventListener('compositionend',()=>vnInput(false));
vnInp.addEventListener('paste',e=>e.preventDefault());vnInp.addEventListener('drop',e=>e.preventDefault());
vnInp.addEventListener('blur',()=>setTimeout(()=>{const x=game&&game.kind==='lesson'?game.items[game.i]:null;if(screen==='play'&&x&&x.vn&&!game.locked&&document.activeElement===document.body)vnInp.focus();},60));
$('#hands-help').addEventListener('click',e=>{e.currentTarget.blur();openHandTip();});
$('#ht-ok').addEventListener('click',closeHandTip);

/* ================= Chứng chỉ hoàn thành cấp độ ================= */
let certStage=null;
function certDate(id){if(!state.certs[id]){state.certs=Object.assign({},state.certs,{[id]:Date.now()});save();}return state.certs[id];}
function openCert(id){const S=stageById(id);if(!S||!state.certs[id])return;certStage=id;stopAll();show('cert');drawCert(S);}
async function drawCert(S){
  const cv=$('#cert-canvas'),g=cv.getContext('2d'),W=cv.width,H=cv.height,F='"Baloo 2","Andika",'+FONT;
  try{await Promise.race([document.fonts.load('800 80px "Baloo 2"'),new Promise(r=>setTimeout(r,1500))]);}catch(e){}
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#fffaf0');gr.addColorStop(1,'#ffefc2');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.strokeStyle='#e0a800';g.lineWidth=16;g.strokeRect(30,30,W-60,H-60);g.strokeStyle='#4a2a8a';g.lineWidth=4;g.strokeRect(58,58,W-116,H-116);
  g.textAlign='center';g.textBaseline='middle';
  g.font='56px '+FONT;[[100,110],[W-100,110],[100,H-110],[W-100,H-110]].forEach(([x,y])=>g.fillText('⭐',x,y));
  g.fillStyle='#4a2a8a';g.font='800 112px '+F;g.fillText('CHỨNG NHẬN',W/2,190);
  g.fillStyle='#5a4a8a';g.font='700 40px '+F;g.fillText('Khu vui chơi OplaKid trân trọng trao cho bé',W/2,278);
  const name=(state.nick||'Bé OplaKid').slice(0,24);let sz=150;g.font='800 '+sz+'px '+F;
  while(g.measureText(name).width>W-420&&sz>50){sz-=6;g.font='800 '+sz+'px '+F;}
  g.fillStyle='#c2410c';g.fillText(name,W/2,440);const nw=Math.min(W-420,g.measureText(name).width+80);
  g.strokeStyle='#e0a800';g.lineWidth=7;g.beginPath();g.moveTo(W/2-nw/2,505);g.lineTo(W/2+nw/2,505);g.stroke();
  g.fillStyle='#3b3566';g.font='700 46px '+F;g.fillText('đã vượt qua bài kiểm tra',W/2,585);
  g.fillStyle='#4a2a8a';g.font='800 118px '+F;g.fillText(S.icon+' '+S.name.toUpperCase(),W/2,712);
  g.fillStyle='#5a4a8a';g.font='700 38px '+F;g.fillText(S.desc,W/2,792,W-360);
  g.font='58px '+FONT;g.fillStyle='#000';g.fillText('⭐⭐⭐⭐⭐',W/2,855);
  const d=new Date(certDate(S.id));g.fillStyle='#3b3566';g.font='700 36px '+F;g.fillText('Ngày '+d.getDate()+' tháng '+(d.getMonth()+1)+' năm '+d.getFullYear(),W/2,H-92);
  g.fillStyle='#e0a800';g.beginPath();g.arc(W-205,H-250,92,0,Math.PI*2);g.fill();g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.arc(W-205,H-250,76,0,Math.PI*2);g.stroke();
  g.fillStyle='#fff';g.font='800 28px '+F;g.fillText('OplaKid',W-205,H-290);g.font='800 56px '+F;g.fillText(S.name.replace('Cấp độ ',''),W-205,H-245);g.font='700 24px '+F;g.fillText('Cấp độ',W-205,H-205);
  try{await new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const h=330,w=im.width/im.height*h;g.drawImage(im,110,H-h-90,w,h);ok();};im.onerror=no;im.src='/logo.png';});}catch(e){}
}
$('#cert-back').addEventListener('click',()=>show('home'));
$('#cert-print').addEventListener('click',()=>window.print());
$('#cert-dl').addEventListener('click',()=>{
  $('#cert-canvas').toBlob(b=>{if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='chung-chi-oplakid-'+certStage+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);},'image/png');
});

/* ================= Góp ý của ba mẹ ================= */
const FB_KIND={idea:'💡 Ý tưởng',bug:'🐞 Báo lỗi',praise:'❤️ Điều em thích',other:'💬 Khác'};
let fbRating=0;
(function(){
  const box=$('#fb-rate');
  for(let n=1;n<=5;n++){const b=document.createElement('button');b.type='button';b.textContent='⭐';b.setAttribute('aria-label',n+' sao');b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>{fbRating=fbRating===n?0:n;paintRate();});box.appendChild(b);}
})();
function paintRate(){$$('#fb-rate button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i<fbRating)));}
$('#f-fb').addEventListener('submit',async e=>{
  e.preventDefault();const f=e.currentTarget,msg=$('#fb-msg');msg.textContent='';msg.style.color='';busy(f,true);
  try{
    await api('POST','/api/feedback',{kind:f.kind.value,rating:fbRating,message:f.message.value,contact:f.contact.checked});
    f.message.value='';f.contact.checked=false;fbRating=0;paintRate();msg.textContent='Cảm ơn ba mẹ! OplaKid đã nhận được góp ý.';
  }catch(err){msg.textContent=err.message;msg.style.color='var(--bad)';}
  busy(f,false);
});
$('#to-feedback').addEventListener('click',()=>{if(!uid)return;stopAll();show('parent');setTimeout(()=>$('#fb-box').scrollIntoView({behavior:'smooth',block:'start'}),50);});
async function loadFeedback(){
  const list=$('#fb-list'),note=$('#fb-admin-note');
  try{
    const r=await api('GET','/api/feedback');list.innerHTML='';
    note.textContent=r.items.length?r.items.length+' góp ý gần nhất (tối đa 200). Email chỉ hiện khi ba mẹ đồng ý liên hệ.':'Chưa có góp ý nào.';
    r.items.forEach(it=>{
      const d=document.createElement('div');d.className='fbitem';
      const h=document.createElement('div');h.className='fbhead';
      h.textContent=(FB_KIND[it.kind]||FB_KIND.other)+(it.rating?'  '+'⭐'.repeat(it.rating):'')+'  ·  '+new Date(it.createdAt).toLocaleString('vi-VN')+(it.email?'  ·  '+it.email:'');
      const p=document.createElement('p');p.className='fbmsg';p.textContent=it.message;
      const x=document.createElement('button');x.type='button';x.className='chip';x.textContent='Xoá';
      x.addEventListener('click',async()=>{if(!confirm('Xoá góp ý này?'))return;try{await api('DELETE','/api/feedback/'+encodeURIComponent(it.id));loadFeedback();}catch(e){note.textContent=e.message;}});
      d.append(h,p,x);list.appendChild(d);
    });
  }catch(e){note.textContent=e.message;}
}
$('#fb-reload').addEventListener('click',loadFeedback);

/* ================= Parent ================= */
function renderParent(){
  if(me&&me.admin)loadFeedback();
  const tm=todayMin();$('#p-today').textContent=Math.round(tm)+' phút';
  $('#p-limit-note').textContent='Giới hạn đang đặt: '+state.limit+' phút mỗi ngày'+(extraToday()?', hôm nay đã cho thêm '+extraToday()+' phút':'')+'.';
  const wk=Date.now()-7*864e5,ws=state.sessions.filter(s=>s.t>=wk);
  $('#p-week').textContent=ws.length+' buổi';
  $('#p-week-note').textContent='Tổng '+Math.round(ws.reduce((a,s)=>a+s.secs/60,0))+' phút luyện tập.';
  const groups=STAGES.map(S=>[s=>{const f=stageOfLesson(s.unit,s.step);return !!f&&f.id===S.id;},S.icon+' '+S.name+' ('+stageDone(S).join('/')+' bài)']).concat([[s=>s.unit==='race','Đua với bóng ma'],[s=>s.unit==='game','Trò chơi']]);
  $('#p-acc').innerHTML=groups.map(([m,n])=>{const ss=state.sessions.filter(m);
    const v=ss.length?Math.round(ss.reduce((a,s)=>a+s.acc,0)/ss.length*100)+'%':'chưa chơi';
    return '<div style="display:flex;justify-content:space-between;border-bottom:1px solid var(--line);padding:4px 0"><span>'+esc(n)+'</span><b>'+v+'</b></div>';}).join('');
  $('#p-exam').innerHTML=STAGES.map(S=>{const ex=state.exams[S.id],has=!!state.certs[S.id];
    const v=has?'✅ Đã qua'+(ex&&ex.tries?' ('+ex.tries+' lần thi, tốt nhất '+ex.best+'%)':''):stageComplete(S)?(ex&&ex.tries?'Chưa qua ('+ex.tries+' lần thi, tốt nhất '+ex.best+'%)':'Chưa thi'):'Chưa học xong';
    return '<div style="display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--line);padding:4px 0"><span>'+esc(S.icon+' '+S.name)+'</span><b style="text-align:right">'+esc(v)+'</b></div>';}).join('');
  const rec=state.sessions.slice(-5);
  $('#p-speed').textContent=rec.length?Math.round(rec.reduce((a,s)=>a+(s.wpm||0),0)/rec.length)+' WPM':'Chưa có dữ liệu';
  $('#p-done').textContent='Đã xong '+FLAT.filter(x=>state.best[x.u+':'+x.s]).length+' trên '+FLAT.length+' bài học.';
  $('#p-ghosts').innerHTML=Object.entries(TRACKS).map(([id,t])=>{const g=state.ghosts[id];
    return '<div class="ghost-row"><span>'+esc(t.name)+'</span><span><b>'+(g&&g.wpm?g.wpm+' WPM':'Tập sự')+'</b>'+(g?' <button type="button" data-ghost="'+id+'">Đặt lại</button>':'')+'</span></div>';}).join('');
  $$('#p-ghosts [data-ghost]').forEach(b=>b.addEventListener('click',()=>{delete state.ghosts[b.dataset.ghost];save();renderParent();}));
  const heat=buildKB($('#kb-heat'),true,true);const vals=Object.values(state.miss),mx=vals.length?Math.max(...vals):0;
  Object.entries(state.miss).forEach(([ch,c])=>{const el=heat[baseOf(ch)];if(!el||!c)return;const tot=(+el.dataset.c||0)+c;el.dataset.c=tot;
    const p=Math.round(15+70*Math.min(1,tot/mx));el.style.background='color-mix(in srgb, var(--bad) '+p+'%, var(--key))';el.style.color=p>50?'#fff':'';el.title=tot+' lần nhầm';});
  const top=Object.entries(state.miss).sort((a,b)=>b[1]-a[1]).slice(0,5);
  $('#p-miss-note').textContent=top.length?'Nhầm nhiều nhất: '+top.map(([k,c])=>(k===' '?'phím cách':k)+' ('+c+')').join(', ')+'. Phím càng đỏ, bé càng hay nhầm.':'Chưa có lần gõ nhầm nào được ghi lại.';
  const h=state.sessions.slice(-10).reverse();
  $('#p-hist').innerHTML=h.length?h.map(s=>{const d=new Date(s.t);
    return '<tr><td>'+d.toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+'</td><td>'+esc(modeName(s))+'</td><td>'+(s.unit==='chess'||s.unit==='build'?'–':Math.round(s.acc*100)+'%')+'</td><td>'+(s.unit==='chess'||s.unit==='quiz'||s.unit==='build'?'–':(s.wpm||0))+'</td><td>'+fmtTime(s.secs)+'</td></tr>';}).join(''):'<tr><td colspan="5">Chưa có buổi nào.</td></tr>';
  $('#set-unlock').checked=!!state.unlockAll;setSync(syncMsg);
  $('#set-limit').value=String(state.limit);$('#set-sound').checked=state.sound;$('#set-music').checked=state.music;$('#set-chat').checked=state.chat;$('#set-speak').checked=state.speak;
}
function resetGhosts(){if(confirm('Đặt lại tốc độ của tất cả bóng ma về bóng ma tập sự?')){state.ghosts={};save();if(screen==='parent')renderParent();else renderHome();}}
$('#ghost-reset-all').addEventListener('click',resetGhosts);
$('#ghost-reset-home').addEventListener('click',resetGhosts);
$('#set-limit').addEventListener('change',e=>{state.limit=normLimit(+e.target.value);save();renderParent();});
$('#set-sound').addEventListener('change',e=>{state.sound=e.target.checked;save();syncToggles();});
$('#set-chat').addEventListener('change',e=>{state.chat=e.target.checked;save();renderChat();});
$('#set-music').addEventListener('change',e=>{state.music=e.target.checked;save();syncToggles();musicSync();});
$('#set-speak').addEventListener('change',e=>{state.speak=e.target.checked;save();syncToggles();});
$('#set-unlock').addEventListener('change',e=>{state.unlockAll=e.target.checked;save();stageSel=null;});
$('#reset').addEventListener('click',()=>{if(confirm('Xoá toàn bộ lịch sử, kỷ lục và bóng ma của bé này?')){const keep={avatar:state.avatar,nick:state.nick,sound:state.sound,music:state.music,speak:state.speak,chat:state.chat,look:state.look,limit:state.limit,kbFull:state.kbFull,unlockAll:state.unlockAll,gdur:state.gdur};state=Object.assign(clone(DEFAULTS),keep);save();renderParent();}});

/* ================= Đua với các bạn (máy chủ điều khiển) ================= */
let room=null,online=null,publicRaces=[],pendingJoin=null,progT=0,lobbyTimer=null;
const TEAM={A:{name:'Đội Đỏ',ico:'🔴',col:'#e5484d'},B:{name:'Đội Xanh',ico:'🔵',col:'#2b7fd0'}};
const STAGE_BY_ID=id=>STAGES.find(s=>s.id===id)||STAGES[0];
const myNick=()=>(state.nick||'').trim()||'Bạn mới';
function rsend(m){if(room&&room.send&&room.connected()){room.send(m);return true;}raceNote('Đang kết nối máy chủ, em thử lại sau vài giây nhé.');return false;}
function raceNote(t){const el=$('#o-avail');if(el)el.textContent=t;const s=$('#o-status');if(screen==='online'&&s&&t)s.textContent=t;}
const me4=()=>({stage:curStage().id,nick:myNick(),av:state.avatar});
function myWpm(){const v=Object.values(state.bestWpm||{}).filter(x=>x>0).sort((a,b)=>a-b);return v.length?Math.min(120,v[Math.floor(v.length/2)]):0;}   /* tốc độ gõ thường ngày của bé, để máy vào chơi ngang trình */
function raceQuick(){guardStart(()=>{if(rsend(Object.assign({t:'race.quick',wpm:myWpm()},me4())))raceNote('Đang tìm bạn đua…');});}
let lastBotLevel=1;
function raceBot(level){lastBotLevel=level;guardStart(()=>{rsend(Object.assign({t:'race.bot',level},me4()));});}
function raceJoinId(id){guardStart(()=>{rsend(Object.assign({t:'race.join',id},me4()));});}
function raceJoinCode(code){guardStart(()=>{rsend(Object.assign({t:'race.join',code},me4()));});}
function setHash(h){try{if(h)location.hash=h;else history.replaceState(null,'',location.pathname+location.search);}catch(e){try{location.hash='';}catch(_){}}}
function leaveRoomSilently(){if(online&&room&&room.connected())room.send({t:'race.leave'});online=null;setHash('');clearInterval(lobbyTimer);}
function leaveRoom(){stopAll();leaveRoomSilently();show('home');setTab('race');}
function setMyPresence(){}
function clearPresence(){}
function showOnline(){show('online');renderOnline();clearInterval(lobbyTimer);lobbyTimer=setInterval(()=>{if(screen==='online')renderOnline();else clearInterval(lobbyTimer);},500);}
function onlineAvailable(){
  const ok=!!(room&&room.connected());
  $$('[data-quick],[data-bot]').forEach(b=>b.disabled=!ok);
  if(!$('#o-avail').dataset.keep)$('#o-avail').textContent=ok?'':'Đang kết nối máy chủ… Trong lúc chờ, em vẫn đua với bóng ma được.';
}
function hashJoin(){
  const m=/^#dua-([a-z0-9]{5})$/.exec(location.hash||'');
  if(!m||!curPid)return;
  if(online&&online.code===m[1])return;
  if(room&&room.connected())raceJoinCode(m[1]);else pendingJoin=m[1];
}

function onRaceMsg(m){
  if(m.t==='races'){publicRaces=Array.isArray(m.list)?m.list:[];publicRaces.at=performance.now();if(screen==='home')renderPublicRaces();return;}
  if(m.t==='race.error'){$('#o-avail').textContent=m.text;if(screen==='online')$('#o-status').textContent=m.text;return;}
  if(m.t==='race.left'){online=null;return;}
  if(m.t!=='race'||!m.race)return;
  const r=m.race;r.at=performance.now();
  const prev=online;online=r;
  if(r.code)setHash('dua-'+r.code);else if(prev&&prev.code)setHash('');
  if((r.status==='countdown'||r.status==='racing')&&!(game&&game.online&&game.raceId===r.id)&&!(prev&&prev.id===r.id&&prev.myDone)){startOnlineRace(r);return;}
  if(prev&&prev.id===r.id)r.myDone=prev.myDone;
  if(game&&game.online&&game.raceId===r.id){
    if(r.status==='done'){stopAll();showOnline();return;}
    return;
  }
  if(screen!=='online'&&screen!=='play')showOnline();else if(screen==='online')renderOnline();
}

function startOnlineRace(r){
  stopAll();
  game={kind:'race',online:true,raceId:r.id,unit:'race',step:'online',adv:!!(stageById(r.stage)||{}).adv,text:r.text,pos:0,errs:0,chars:0,start:0,times:[],missLocal:{},go:false,locked:false,timed:0};
  show('play');syncToggles();$('#pic').hidden=true;$('#race').hidden=false;$('#dots').innerHTML='';$('#race-timer').hidden=true;
  $$('#race .lane.static').forEach(x=>x.hidden=true);$('#olanes').hidden=false;$('#olanes').innerHTML='';
  startWpm();renderTarget(r.text,true);showNext(null);renderOnlineLanes();
  const goAt=performance.now()+(r.status==='countdown'?r.startIn:0),cd=$('#countdown'),gm=game;let last=null;
  const tickCd=()=>{
    if(game!==gm)return;
    const left=goAt-performance.now();
    if(left>0){const n=Math.ceil(left/1000);if(n!==last){last=n;cd.hidden=false;cd.textContent=n;beep(520,.1);}gm.cdTimer=setTimeout(tickCd,50);return;}
    cd.textContent='Đi!';beep(880,.15);setTimeout(()=>{cd.hidden=true;},500);
    gm.go=true;gm.goAt=performance.now()-(r.status==='racing'?r.elapsed:0);gm.start=gm.goAt;showNext(gm.text[0]);loop();
  };
  tickCd();
}
function onlineProgress(){
  if(!game||!game.online)return;const now=performance.now();
  if(now-progT>120||game.pos>=game.text.length){progT=now;room&&room.send({t:'race.prog',pos:game.pos});}
}
function racePlayers(){
  if(!online)return [];
  return online.players.map(p=>p.me&&game&&game.online&&game.raceId===online.id?Object.assign({},p,{pos:Math.max(p.pos,game.pos)}):p);
}
function renderOnlineLanes(){
  if(!game||!game.online||!online)return;
  const box=$('#olanes'),len=game.text.length||1,seen=new Set();
  racePlayers().forEach(p=>{
    seen.add(p.id);let el=box.querySelector('[data-k="'+p.id+'"]');
    if(!el){el=document.createElement('div');el.className='lane'+(p.team?' team-'+p.team:'')+(p.me?' melane':'');el.dataset.k=p.id;
      el.innerHTML='<span class="runner"><span class="rv"></span><span class="rn"></span></span>';box.appendChild(el);}
    const ru=el.firstChild,rv=ru.firstChild,rn=ru.lastChild,av=p.av||'🙂',nm=(p.nick||'Bạn')+(p.me?' (em)':'')+(p.done&&p.rank?' #'+p.rank:'');
    if(rv.textContent!==av)rv.textContent=av;if(rn.textContent!==nm)rn.textContent=nm;
    ru.style.left='calc('+Math.min(1,(p.done?len:p.pos)/len)+' * (100% - 84px))';el.classList.toggle('gone',!!p.left);
  });
  [...box.children].forEach(el=>{if(!seen.has(el.dataset.k))el.remove();});
}
function finishOnline(){
  cancelAnimationFrame(game.raf);clearInterval(wpmTimer);game.done=true;
  const total=game.times[game.times.length-1],acc=game.chars/Math.max(1,game.chars+game.errs),wpm=wpmOf(game.chars,total/1000);
  $('#wpm').textContent=wpm;
  if(room){room.send({t:'race.prog',pos:game.pos});room.send({t:'race.finish',errs:game.errs});}
  if(online)online.myDone=true;
  record({unit:'race',step:'online',acc,chars:game.chars,errs:game.errs,secs:total/1000,wpm});
  beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);
  const rid=game.raceId;
  setTimeout(()=>{if(online&&online.id===rid&&screen==='play'){stopAll();showOnline();}},1100);
}

function fmtSec(ms){return (ms/1000).toFixed(1).replace('.',',')+' giây';}
function playerLine(p,r){
  const len=Math.max(1,r.text.length);
  if(r.status==='waiting')return p.bot?'Máy sẵn sàng':'Sẵn sàng';
  if(r.status==='countdown')return 'Chuẩn bị…';
  if(p.done&&p.ms!=null)return 'Về đích '+fmtSec(p.ms)+', '+Math.round(len/5/(p.ms/60000))+' WPM'+(r.teams&&p.points?', +'+p.points+' điểm':'');
  if(p.left)return 'Đã rời cuộc đua';
  return r.status==='done'?'Chạy được '+Math.round(p.pos/len*100)+'% đường'+(r.teams&&p.points?', +'+p.points+' điểm':''):'Đang gõ '+Math.round(p.pos/len*100)+'%';
}
function playerRow(p,r){
  const li=document.createElement('li');li.className='oplayer'+(p.me?' me':'')+(p.team?' team-'+p.team:'');
  const medal=p.rank===1?'🥇':p.rank===2?'🥈':p.rank===3?'🥉':p.rank?String(p.rank):'';
  const a=document.createElement('span');a.className='orank';a.textContent=r.status==='done'?medal:'';
  const av=document.createElement('span');av.className='oav';av.textContent=p.av||'🙂';
  const nm=document.createElement('span');nm.className='onick';nm.textContent=p.nick||'Bạn';
  if(p.me){const t=document.createElement('em');t.textContent=' (em)';nm.appendChild(t);}
  if(p.bot){const t=document.createElement('em');t.textContent=' máy';nm.appendChild(t);}
  const st=document.createElement('span');st.className='ostat';st.textContent=playerLine(p,r);
  li.append(a,av,nm,st);return li;
}
function emptyRow(){const li=document.createElement('li');li.className='oplayer empty';li.innerHTML='<span class="orank"></span><span class="oav">⏳</span><span class="onick">Đang chờ bạn…</span><span class="ostat"></span>';return li;}
function renderOnline(){
  const r=online;if(!r)return;
  const S=STAGE_BY_ID(r.stage),since=(performance.now()-(r.at||0));
  $('#o-mode-l').textContent=r.label;$('#o-stage-l').textContent=S.icon+' '+S.name;
  $('#o-title').textContent=r.mode==='bot'?'Đua với máy':'Đua với các bạn';
  $('#o-share').hidden=!r.code;if(r.code){$('#o-code2').textContent=r.code.toUpperCase();}
  const humans=r.players.filter(p=>!p.bot).length,missing=r.cap-r.players.length;
  let st='';
  if(r.status==='waiting'){
    const fill=r.fillIn!=null?Math.max(0,Math.ceil((r.fillIn-since)/1000)):null;
    st='Còn thiếu '+missing+' bạn.'+(fill!=null?' Nếu chưa đủ người, máy sẽ vào chơi cùng sau '+fill+' giây.':' Gửi mã phòng cho bạn để cùng đua.');
  }else if(r.status==='countdown')st='Sắp bắt đầu!';
  else if(r.status==='racing'){const mine=r.players.find(p=>p.me);st=mine&&mine.done?'Em về đích rồi! Chờ các bạn khác về nốt…':'Các bạn đang đua…';}
  else{
    if(r.teams&&r.results){const w=r.results.winner;st=(w==='draw'?'Hai đội hoà nhau!':TEAM[w].ico+' '+TEAM[w].name+' thắng!')+' '+TEAM.A.name+' '+r.results.A+' điểm, '+TEAM.B.name+' '+r.results.B+' điểm. Về đích càng sớm, đội càng được nhiều điểm.';}
    else{const mine=r.players.find(p=>p.me);st=mine&&mine.rank===1?'Em về nhất! 🎉':mine&&mine.rank?'Em về thứ '+mine.rank+'. Cố lên lượt sau nhé!':'Cuộc đua đã kết thúc.';}
  }
  $('#o-status').textContent=st;
  const box=$('#o-teams');box.innerHTML='';box.classList.toggle('two',!!r.teams);
  const sorted=list=>r.status==='done'?list.slice().sort((a,b)=>(a.rank||99)-(b.rank||99)):list;
  if(r.teams){
    ['A','B'].forEach(t=>{const col=document.createElement('div');col.className='teamcol team-'+t;
      const h=document.createElement('h2');h.textContent=TEAM[t].ico+' '+TEAM[t].name+(r.results?' – '+r.results[t]+' điểm':'');col.appendChild(h);
      const ol=document.createElement('ol');ol.className='oplayers';const ps=r.players.filter(p=>p.team===t);
      sorted(ps).forEach(p=>ol.appendChild(playerRow(p,r)));for(let i=ps.length;i<r.cap/2;i++)ol.appendChild(emptyRow());
      col.appendChild(ol);box.appendChild(col);});
  }else{
    const ol=document.createElement('ol');ol.className='oplayers';sorted(r.players).forEach(p=>ol.appendChild(playerRow(p,r)));
    for(let i=r.players.length;i<r.cap;i++)ol.appendChild(emptyRow());box.appendChild(ol);
  }
  $('#o-fill').hidden=!(r.status==='waiting'&&(r.age||0)+since>=8000);
  $('#o-again').hidden=r.status!=='done';
  $('#o-again').innerHTML=(r.mode==='bot'?'Đua với máy lần nữa':'Đua tiếp')+' <kbd>Enter</kbd>';
}
function againRace(){
  const r=online;if(!r)return;
  if(r.mode==='bot'){raceBot(lastBotLevel);return;}
  raceQuick();
}
function fillRace(){if(online&&online.status==='waiting')rsend({t:'race.fill'});}

function renderPublicRaces(){
  const box=$('#pub-races');if(!box)return;
  const S=curStage();$('#rz-title').textContent='Đua với các bạn '+S.name+' '+S.icon;
  const since=performance.now()-(publicRaces.at||0);
  const list=publicRaces.filter(r=>r.stage===S.id);box.innerHTML='';
  if(!list.length){const li=document.createElement('li');li.className='pubrace none';li.textContent='Chưa có cuộc đua nào đang chờ ở '+S.name+'. Bấm Đua ngay để mở cuộc đua mới, các bạn khác sẽ thấy và vào cùng.';box.appendChild(li);return;}
  list.forEach(r=>{
    const li=document.createElement('li');li.className='pubrace';
    const mode=document.createElement('b');mode.textContent='Đua với bạn';
    const avs=document.createElement('span');avs.className='pavs';
    for(let i=0;i<r.cap;i++){const s=document.createElement('span');s.className='slot'+(i<r.avs.length?' on':'');s.textContent=i<r.avs.length?r.avs[i]:'';avs.appendChild(s);}
    const need=document.createElement('span');need.className='need';need.textContent='Còn thiếu '+(r.cap-r.n)+' người';
    const b=document.createElement('button');b.type='button';b.className='chip go';b.textContent='Vào đua';b.addEventListener('click',()=>raceJoinId(r.id));
    li.append(mode,avs,need,b);box.appendChild(li);
  });
}

$$('[data-quick]').forEach(b=>b.addEventListener('click',()=>raceQuick()));
$$('[data-bot]').forEach(b=>b.addEventListener('click',()=>raceBot(+b.dataset.bot)));
$('#o-leave').addEventListener('click',leaveRoom);
$('#o-home').addEventListener('click',leaveRoom);
$('#o-fill').addEventListener('click',e=>{e.currentTarget.blur();fillRace();});
$('#o-again').addEventListener('click',e=>{e.currentTarget.blur();againRace();});
window.addEventListener('hashchange',hashJoin);

/* ---- Kết nối thời gian thực tới máy chủ (ai đang online, phòng đua) ---- */
function createRoom(){
  let ws=null,mePeer=null,snap=Object.freeze([]),conn=false,closed=false,retry=0;const mine={},peerHs=[],connHs=[],msgHs=[];
  function connect(){
    ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/ws');
    ws.onopen=()=>{conn=true;retry=0;connHs.forEach(h=>h(true));if(Object.keys(mine).length)ws.send(JSON.stringify({t:'presence',patch:mine}));};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(_){return;}
      if(m.t==='hello'){mePeer=m.you;if(m.ver){if(!window.__ver)window.__ver=m.ver;else if(window.__ver!==m.ver)window.dispatchEvent(new CustomEvent('oplakid-newver'));}}
      else if(m.t==='peers'&&Array.isArray(m.peers)){
        snap=Object.freeze(m.peers.map(p=>Object.freeze({peer:p.peer,by:null,isMe:p.peer===mePeer,sameTab:p.peer===mePeer,kind:'viewer',guest:false,presence:Object.freeze(p.presence||{}),updatedAt:p.updatedAt})));
        const ch={peers:snap,joined:[],left:[],updated:[]};peerHs.forEach(h=>h(ch));
      }else msgHs.forEach(h=>h(m));};
    ws.onclose=()=>{conn=false;connHs.forEach(h=>h(false));if(!closed)setTimeout(connect,Math.min(15000,500*Math.pow(2,retry++)));};
    ws.onerror=()=>{};
  }
  connect();
  return {
    presence(patch){for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=patch[k];}
      if(ws&&ws.readyState===1)ws.send(JSON.stringify({t:'presence',patch}));return Promise.resolve();},
    peers:()=>snap,me:()=>mePeer,
    onPeers(h){peerHs.push(h);setTimeout(()=>h({peers:snap,joined:snap,left:[],updated:[]}),0);return ()=>{const i=peerHs.indexOf(h);if(i>=0)peerHs.splice(i,1);};},
    connected:()=>conn,
    onConnection(h){connHs.push(h);setTimeout(()=>h(conn),0);return ()=>{const i=connHs.indexOf(h);if(i>=0)connHs.splice(i,1);};},
    send(m){if(ws&&ws.readyState===1)ws.send(JSON.stringify(m));},
    onMsg(h){msgHs.push(h);},
    close(){closed=true;if(ws)ws.close();}
  };
}
function startRealtime(){
  if(room)return;room=createRoom();onlineAvailable();
  room.onPeers(()=>updateOnlineCount());
  room.onMsg(onRaceMsg);room.onMsg(onChatMsg);room.onMsg(onChessMsg);room.onMsg(onProfileMsg);room.onMsg(onFriendMsg);room.onMsg(onHouseMsg);room.onMsg(onCoMsg);
  setInterval(()=>{if(screen==='world'&&room&&room.connected())room.send({t:'profile.recent'});},45000);
  updateOnlineCount();lastPresKey='';updateLobbyPresence();
  room.onConnection(c=>{onlineAvailable();
    if(c){lastPresKey='';updateLobbyPresence();setTimeout(()=>frSend({t:'friend.list'}),600);if(pendingJoin&&curPid){const pj=pendingJoin;pendingJoin=null;raceJoinCode(pj);}}
    else if(online){online=null;if(screen==='online'||(game&&game.online)){stopAll();show('home');setTab('race');$('#o-avail').textContent='Mất kết nối nên em đã rời cuộc đua. Em thử lại nhé.';}}});
}
function stopRealtime(){if(room){room.close();room=null;}online=null;updateOnlineCount();onlineAvailable();}

/* ================= Login (kid profiles) ================= */
let npAv='🐯';
function profileSummary(pid){
  const st=loadState(pid);const S=curStageOf(st);const all=FLAT.filter(x=>x.g===S.id);
  return S.icon+' '+S.name+': '+all.filter(x=>st.best[x.u+':'+x.s]).length+'/'+all.length;
}
let editingPid=null,editBack=null;
function renderLogin(){
  const box=$('#profiles');box.innerHTML='';
  profiles.list.forEach((p,i)=>{
    const wrap=document.createElement('div');wrap.className='pwrap';
    const b=document.createElement('button');b.type='button';b.className='profile'+(p.id===profiles.cur?' last':'');
    const av=document.createElement('span');av.className='pav';av.textContent=p.av||'🙂';
    const nm=document.createElement('span');nm.className='pnm';nm.textContent=p.nick||'Bé';
    const sm=document.createElement('span');sm.className='psm';sm.textContent=profileSummary(p.id);
    b.append(av,nm,sm);
    if(i<9){const k=document.createElement('kbd');k.textContent=String(i+1);b.appendChild(k);}
    b.addEventListener('click',()=>login(p.id));wrap.appendChild(b);
    const ed=document.createElement('button');ed.type='button';ed.className='pedit';ed.textContent='✏️';ed.title='Đổi tên hoặc nhân vật';ed.setAttribute('aria-label','Đổi tên hoặc nhân vật của '+(p.nick||'bé'));
    ed.addEventListener('click',e=>{e.stopPropagation();editBack=null;openEditProfile(p.id);});wrap.appendChild(ed);box.appendChild(wrap);
  });
  const add=document.createElement('button');add.type='button';add.className='profile add';
  add.innerHTML='<span class="pav">➕</span><span class="pnm">Thêm bạn mới</span><span class="psm">Mỗi bạn có tiến độ riêng</span>';
  add.addEventListener('click',openNewProfile);box.appendChild(add);
  $('#newprof').hidden=!!profiles.list.length&&$('#newprof').dataset.open!=='1';
  $('#l-hint').hidden=!profiles.list.length;
  setSync(syncMsg);
  const npa=$('#np-av');npa.querySelectorAll('.av').forEach(x=>x.remove());
  AVATARS.forEach(a=>{const b=document.createElement('button');b.type='button';b.className='av';b.textContent=a;b.setAttribute('aria-pressed',String(a===npAv));
    b.addEventListener('click',()=>{npAv=a;renderLogin();});npa.appendChild(b);});
}
function resetProfileForm(){editingPid=null;$('#np-title').textContent='Thêm bạn mới';$('#np-ok').textContent='Tạo và vào học';$('#np-nick').value='';$('#np-err').textContent='';}
function openNewProfile(){resetProfileForm();npLook=null;$('#newprof').dataset.open='1';$('#newprof').hidden=false;renderLogin();refreshLookUI();setTimeout(()=>$('#np-nick').focus(),0);}
function openEditProfile(pid){
  const pe=profiles.list.find(x=>x.id===pid);if(!pe)return;
  resetProfileForm();editingPid=pid;npAv=pe.av||'🐯';npLook=validLook(pe.look)?pe.look:null;
  $('#np-title').textContent='Đổi tên hoặc nhân vật';$('#np-ok').textContent='Lưu';$('#np-nick').value=pe.nick||'';
  $('#newprof').dataset.open='1';show('login');renderLogin();$('#newprof').hidden=false;refreshLookUI();setTimeout(()=>$('#np-nick').focus(),0);
}
function saveProfileEdit(){
  const nick=$('#np-nick').value.trim().slice(0,12);
  if(!nick){$('#np-nick').focus();$('#np-err').textContent='Em nhập biệt danh trước nhé.';return;}
  const pid=editingPid,pe=profiles.list.find(x=>x.id===pid);if(!pe){resetProfileForm();return;}
  pe.nick=nick;pe.av=npAv;pe.look=validLook(npLook)?npLook:null;
  const st=pid===curPid?state:loadState(pid);st.nick=nick;st.avatar=npAv;st.look=pe.look;st.updatedAt=Date.now();writeJSON(K('p:'+pid),st);
  if(db){const snap=JSON.stringify(st),u=st.updatedAt;queueWrite('p-'+pid,()=>sDoc(pid),()=>({json:snap,updatedAt:u}));}
  saveProfiles();
  if(pid===curPid){renderWho();lastPresKey='';updateLobbyPresence();}
  $('#newprof').dataset.open='0';resetProfileForm();
  if(editBack==='home'&&pid===curPid){editBack=null;show('home');}else renderLogin();
}
$('#to-rename').addEventListener('click',()=>{if(!uid||!curPid)return;stopAll();editBack='home';openEditProfile(curPid);});
function createProfile(){
  if(editingPid)return saveProfileEdit();
  const nick=$('#np-nick').value.trim().slice(0,12);
  if(!nick){$('#np-nick').focus();$('#np-err').textContent='Em nhập biệt danh trước nhé.';return;}
  const id=newId();const lk=validLook(npLook)?npLook:null;profiles.list.push({id,nick,av:npAv,look:lk});
  writeJSON(K('p:'+id),Object.assign(clone(DEFAULTS),{nick,avatar:npAv,look:lk,updatedAt:Date.now()}));
  saveProfiles();$('#np-nick').value='';$('#np-err').textContent='';$('#newprof').dataset.open='0';
  login(id);
}
function login(pid){
  stopAll();if(online)leaveRoomSilently();
  curPid=pid;profiles.cur=pid;writeJSON(K('profiles'),profiles);
  state=loadState(pid);const pe=profiles.list.find(x=>x.id===pid);
  if(pe){if(!state.nick)state.nick=pe.nick;state.avatar=pe.av||state.avatar;if(validLook(pe.look))state.look=pe.look;}
  stageSel=null;kbFullNow=null;syncToggles();renderWho();openWorld();
  cloudPullState(pid);hashJoin();
}
function renderWho(){const w=$('#who');if(!curPid){w.hidden=true;return;}w.hidden=false;$('#who-av').textContent=state.avatar;$('#who-nm').textContent=state.nick||'Bé';}
$('#np-ok').addEventListener('click',createProfile);
$('#np-cancel').addEventListener('click',()=>{const back=editBack;$('#newprof').dataset.open='0';resetProfileForm();editBack=null;if(back==='home'&&curPid)show('home');else renderLogin();});
$('#np-nick').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();createProfile();}});
$('#who').addEventListener('click',()=>{stopAll();if(online)leaveRoomSilently();show('login');});
$('#del-profile').addEventListener('click',()=>{
  if(!curPid)return;const pe=profiles.list.find(x=>x.id===curPid);
  if(!confirm('Xoá hồ sơ “'+(pe?pe.nick:'')+'” cùng toàn bộ tiến độ của bé này?'))return;
  profiles.list=profiles.list.filter(x=>x.id!==curPid);try{localStorage.removeItem(K('p:'+curPid));}catch(e){}
  if(db){const pid=curPid;sDoc(pid).delete().catch(()=>{});}
  profiles.cur=profiles.list[0]?profiles.list[0].id:null;curPid=null;saveProfiles();renderWho();show('login');
});

/* ================= Stage locking ================= */
function stageDoneFor(st,S){const all=FLAT.filter(x=>x.g===S.id&&!x.b);return [all.filter(x=>st.best[x.u+':'+x.s]).length,all.length];}
function stageUnlockedFor(st,S){const i=STAGES.indexOf(S);if(i<=0||st.unlockAll)return true;const [d,n]=stageDoneFor(st,STAGES[i-1]);return d>=n;}
function curStageOf(st){
  const open=STAGES.filter(S=>stageUnlockedFor(st,S));
  return open.find(S=>{const [d,n]=stageDoneFor(st,S);return d<n;})||open[open.length-1];
}
const stageUnlocked=S=>stageUnlockedFor(state,S);
const stageComplete=S=>{const [d,n]=stageDoneFor(state,S);return n>0&&d>=n;};   // xong hết bài chính của cấp độ
const curStage=()=>curStageOf(state);
function nextLesson(){
  const S=curStage();
  const inStage=FLAT.find(x=>x.g===S.id&&!state.best[x.u+':'+x.s]);
  if(inStage)return inStage;
  return FLAT.find(x=>{const s=stageById(x.g);return s&&stageUnlocked(s)&&!state.best[x.u+':'+x.s];})||null;
}
function continueLearning(){const n=nextLesson();if(n)startLesson(n.u,n.s);}

/* ================= Lobby presence: who is online ================= */
let lastPresKey='';
function updateLobbyPresence(){
  if(!room||!curPid)return;
  const gS=game&&game.kind==='lesson'?stageOfLesson(game.unit,game.step):null,vS=screen==='home'&&stageSel?STAGES.find(x=>x.id===stageSel):null;
  const S=gS||(vS&&stageUnlocked(vS)?vS:curStage()),act=screen==='parent'?'parent':screen==='chess'?'chess':screen==='quiz'?'quiz':['xq','math','space','bio','sci','code','build'].includes(screen)?screen:screen==='online'||((screen==='play'||screen==='game')&&game&&game.online)?'race':(screen==='play'||screen==='game'||screen==='results')?'learn':'yard',p={nick:myNick(),av:state.avatar,stage:S?S.id:'bo',where:screen,act,elo:chessElo(),pid:curPid,stats:myStats(),look:validLook(state.look)?state.look:null};
  const k=JSON.stringify(p);if(k===lastPresKey)return;lastPresKey=k;
  room.presence(p).catch(()=>{});
}
function onlinePeople(){
  if(!room)return [];
  return room.peers().filter(p=>p.presence&&typeof p.presence.stage==='string');
}
function updateOnlineCount(){
  const pill=$('#online-pill');if(!room||!curPid||screen==='login'){pill.hidden=true;$('#onstrip').hidden=true;return;} // chọn bé xong mới thấy ai online
  pill.hidden=false;const ppl=onlinePeople(),n=ppl.length;$('#online-n').textContent=n;
  if(screen==='world')renderWorldList();
  renderOnlineStrip(ppl);
}
function renderOnlineStrip(ppl){
  const box=$('#onstrip');if(!room||!ppl.length){box.hidden=true;return;}
  box.hidden=false;$('#os-n').textContent=ppl.length;
  const c={};STAGES.forEach(S=>{c[S.id]=0;});ppl.forEach(p=>{const k=p.presence.stage;c[k in c?k:'bo']++;});
  const zs=STAGES.filter(S=>c[S.id]>0);$('#os-zones').textContent=zs.length?zs.map(S=>S.icon+' '+S.name+': '+c[S.id]).join(' · '):'';
  const avs=$('#os-avs');avs.innerHTML='';
  ppl.slice(0,16).forEach(p=>{const s=document.createElement('span');s.className='osav'+(p.isMe&&p.sameTab?' me':'');s.textContent=String(p.presence.av||'🙂').slice(0,8);avs.appendChild(s);});
  if(ppl.length>16){const s=document.createElement('span');s.className='osmore';s.textContent='+'+(ppl.length-16);avs.appendChild(s);}
}

/* ================= 3D stadium ================= */
const ZONE_COLORS=[0x36a653,0x2b7fd0,0xee9124,0x8763d1,0xe4508a,0x14b8a6,0xf5b700,0xe5484d,0x6b4ce6,0x2d3142];
const ZONES=STAGES.map((S,i)=>({id:S.id,name:S.name,icon:S.icon,color:ZONE_COLORS[i],speed:.12+i*.2,a0:0}));
let W3=null,threeP=null;
function loadThree(){
  if(window.THREE)return Promise.resolve(window.THREE);
  if(threeP)return threeP;
  threeP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='/vendor/three.min.js';
    s.onload=()=>window.THREE?res(window.THREE):rej(new Error('no three'));s.onerror=rej;document.head.appendChild(s);});
  return threeP;
}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0)/4294967295;}
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const FONT='system-ui,"Segoe UI","Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
function canvasTex(T,w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=4;return t;}
function kidSprite(T,av,nick,ring,isMe,dark){
  const tex=canvasTex(T,256,300,(g,w)=>{
    g.fillStyle=isMe?'rgba(255,214,90,.97)':'rgba(255,255,255,.95)';g.beginPath();g.arc(w/2,104,92,0,Math.PI*2);g.fill();
    g.lineWidth=12;g.strokeStyle=ring;g.stroke();
    g.textAlign='center';g.textBaseline='middle';g.font='110px '+FONT;g.fillText(av,w/2,110);
    g.font='800 44px '+FONT;const tw=Math.min(w-10,g.measureText(nick).width+28);
    g.fillStyle=dark?'rgba(20,22,40,.85)':'rgba(255,255,255,.92)';const x=(w-tw)/2;
    g.beginPath();if(g.roundRect)g.roundRect(x,222,tw,58,29);else g.rect(x,222,tw,58);g.fill();
    g.fillStyle=isMe?'#b8860b':(dark?'#ece8ff':'#2a2350');g.fillText(nick,w/2,252,w-24);
  });
  const sp=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sp.scale.set(4.2,4.9,1);return sp;
}
function drawBoard(){
  if(!W3)return;const c=actCounts(),n=Object.values(c).reduce((a,b)=>a+b,0),more=n-c.race-c.learn-c.yard-c.parent-c.chess-c.quiz,key=JSON.stringify(c);if(W3.boardKey===key)return;W3.boardKey=key;
  const cv=W3.boardCanvas,g=cv.getContext('2d'),w=cv.width,h=cv.height;
  const grd=g.createLinearGradient(0,0,0,h);grd.addColorStop(0,'#2b2a6b');grd.addColorStop(1,'#4a3f9a');g.fillStyle=grd;g.fillRect(0,0,w,h);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe066';g.font='800 66px '+FONT;g.fillText('KHU VUI CHƠI OPLAKID',w/2,84);
  g.fillStyle='#ffffff';g.font='700 56px '+FONT;g.fillText('🟢 '+n+' bạn đang online',w/2,170);
  g.font='700 34px '+FONT;g.fillText('⌨️ '+c.learn+' gõ phím  ♞ '+c.chess+' cờ  🧩 '+c.quiz+' đố vui  🎓 '+more+' lớp khác  🏃 '+c.race+' đua  🌳 '+c.yard+' dạo',w/2,244);
  W3.boardTex.needsUpdate=true;
}
/* Trường lớn: 3 lớp học (84 chỗ ngồi và đứng), sân chạy rộng, Góc phụ huynh rộng (48 chỗ). Tối đa MAX_KIDS bạn được vẽ để máy không bị nặng. */
const TZ=37,TRX=2.4,TRZ=1.2,MAX_KIDS=150;   // Sân đua riêng (có hàng rào và cổng) nằm phía trước sân trường
const YARD={x0:-26,x1:24,z0:-6.5,z1:20},PARENT={x:30,z:10};   // YARD: sân trường, nơi các bạn đang ở trang chính đi dạo
const TYPING_ROOMS=[-17.5],QUIZ_X=0,CHESS_X=17.5,ROOMS=[-17.5,0,17.5],ROOM_W=17.5,DESK_COLS=[-5.4,-1.8,1.8,5.4];
/* Dãy lớp phía sau: Toán, Vũ trụ, Sinh học, Khoa học, Lập trình, Cờ tướng, Lớp học xây (mỗi lớp một phòng nhỏ, có chỗ ngồi và chỗ đứng) */
const ROW2_Z=-33,ROW2_W=12;
const CLASSES2=[
  {act:'space',name:'LỚP VŨ TRỤ',icon:'🪐',col:'#4a3f9a',board:['Hệ Mặt Trời','☀️ ☿ ♀ 🌍 ♂ ♃ ♄'],go:()=>showSpace()},
  {act:'bio',name:'LỚP SINH HỌC',icon:'🫀',col:'#d94a5c',board:['Cơ thể của em','🫀 🫁 🧠 🦴'],go:()=>showBio()},
  {act:'sci',name:'LỚP KHOA HỌC',icon:'🔬',col:'#14a38a',board:['Em làm nhà khoa học!','💧 🌱 💡 ⚙️'],go:()=>showSci()},
  {act:'math',name:'LỚP TOÁN',icon:'➗',col:'#e4508a',board:['Hôm nay mình học toán!','2 + 3 = 5   ×   ÷'],go:()=>showMath()},
  {act:'code',name:'LỚP LẬP TRÌNH',icon:'🤖',col:'#2b7fd0',board:['Xếp khối cho robot!','🤖 ➡️ ⭐ 🏁'],go:()=>showCode()},
  {act:'xq',name:'LỚP CỜ TƯỚNG',icon:'🐘',col:'#b3261e',board:['Tướng, sĩ, tượng, xe!','帥 仕 相 俥 傌 炮'],go:()=>showXq()},
  {act:'build',name:'LỚP HỌC XÂY',icon:'🏗',col:'#ee9124',board:['Xây nhà bằng khối','🏠 🚗 🌳 🐶'],go:()=>showBuild()}
].map((c,i)=>Object.assign(c,{x:(i-3)*ROW2_W}));
const R2SEATS={};
CLASSES2.forEach(c=>{const a=[];
  for(let r=0;r<2;r++)[-3,0,3].forEach(dx=>a.push({x:c.x+dx,z:ROW2_Z-4.2+r*2.8+1.2,yaw:Math.PI}));        // 6 chỗ ngồi
  for(let i=0;i<8;i++)a.push({x:c.x-4.2+i*1.2,z:ROW2_Z+5.4,stand:true,yaw:Math.PI});                         // 8 chỗ đứng
  R2SEATS[c.act]=a;});
const PSLOTS=Array.from({length:48},(_,i)=>{const ring=Math.min(5,Math.floor(i/8)),a=(i%8)/8*Math.PI*2+ring*.4,r=2.1+ring*.55;return {x:PARENT.x+Math.cos(a)*r,z:PARENT.z+Math.sin(a)*r*.8};});
const CHESS_TABLES=(()=>{const a=[];for(let r=0;r<2;r++)DESK_COLS.forEach(dx=>a.push({x:CHESS_X+dx,z:-17.4+r*4.6}));return a;})();   // 8 bàn cờ
const SEATS=(()=>{const a=[];
  TYPING_ROOMS.forEach(cx=>{for(let r=0;r<4;r++)DESK_COLS.forEach(dx=>a.push({x:cx+dx,z:-18+r*2.4+1.2}));});      // 32 chỗ ngồi gõ phím
  TYPING_ROOMS.forEach(cx=>{for(let i=0;i<12;i++)a.push({x:cx-7.5+i*1.36,z:-8.9,stand:true});});                  // 24 chỗ đứng ở cuối lớp
  return a;})();
const QSEATS=(()=>{const a=[];
  for(let r=0;r<4;r++)DESK_COLS.forEach(dx=>a.push({x:QUIZ_X+dx,z:-18+r*2.4+1.2,yaw:Math.PI}));                       // 16 chỗ ngồi đố vui
  for(let i=0;i<12;i++)a.push({x:QUIZ_X-7.5+i*1.36,z:-8.9,stand:true,yaw:Math.PI});
  return a;})();
const CSEATS=(()=>{const a=[];
  CHESS_TABLES.forEach(t=>{a.push({x:t.x,z:t.z-1.35,yaw:0});a.push({x:t.x,z:t.z+1.35,yaw:Math.PI});});            // 16 chỗ ngồi, hai bạn đối diện nhau
  for(let i=0;i<12;i++)a.push({x:CHESS_X-7.5+i*1.36,z:-8.9,stand:true,yaw:Math.PI});                              // 12 chỗ đứng xem
  return a;})();
let SEATLIST=null;   // chỗ ngồi theo từng lớp (cờ vua, đố vui và dãy lớp sau)
function initWorld(T){
  SEATLIST=Object.assign({chess:CSEATS,quiz:QSEATS},R2SEATS);
  const host=$('#world3d');host.innerHTML='';
  const dark=matchMedia('(prefers-color-scheme: dark)').matches;
  const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
  host.appendChild(renderer.domElement);
  const scene=new T.Scene();
  scene.background=canvasTex(T,4,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,dark?'#0d1030':'#6ec3ff');gr.addColorStop(.55,dark?'#2a2160':'#bfe6ff');gr.addColorStop(1,dark?'#3b2a55':'#fff4d6');g.fillStyle=gr;g.fillRect(0,0,w,h);});
  scene.fog=new T.Fog(dark?0x231b45:0xd8efff,120,300);
  const cam=new T.PerspectiveCamera(45,1,.1,500);
  scene.add(new T.HemisphereLight(dark?0x9aa6ff:0xffffff,dark?0x223322:0x7fae6f,dark?.75:.95));
  const sun=new T.DirectionalLight(0xffffff,dark?.45:.75);sun.position.set(10,25,18);scene.add(sun);
  const M=c=>new T.MeshLambertMaterial({color:c});
  const box=(w,h,d,c,x,y,z,par)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);(par||scene).add(m);return m;};
  const tree=(x,z)=>{box(.7,2.6,.7,0x7a4b24,x,1.3,z);const f=new T.Mesh(new T.SphereGeometry(2.3,14,10),M(dark?0x2c7a3f:0x3fae56));f.position.set(x,4.3,z);scene.add(f);};

  /* Sân trường: cỏ, đường chạy lớn */
  const ground=new T.Mesh(new T.PlaneGeometry(420,420),M(dark?0x2f6e3a:0x86d07c));ground.rotation.x=-Math.PI/2;scene.add(ground);
  const field=new T.Group();field.position.set(0,0,TZ);field.scale.set(TRX,1,TRZ);scene.add(field);
  const inner=new T.Mesh(new T.CircleGeometry(4.6,64),M(dark?0x3a8247:0x9be08f));inner.rotation.x=-Math.PI/2;inner.position.y=.01;field.add(inner);
  const track=new T.Mesh(new T.RingGeometry(4.6,6.6,96),new T.MeshLambertMaterial({color:dark?0x96503e:0xd9735c,side:T.DoubleSide}));track.rotation.x=-Math.PI/2;track.position.y=.02;field.add(track);
  [5.1,5.6,6.1].forEach(r=>{const l=new T.Mesh(new T.RingGeometry(r,r+.04,128),new T.MeshBasicMaterial({color:0xffffff}));l.rotation.x=-Math.PI/2;l.position.y=.03;field.add(l);});
  box(TRX*2,.03,.5,0xffffff,TRX*5.6,.04,TZ);                                          // vạch đích

  /* Toà nhà trường: hai lớp Gõ phím (16 bàn học mỗi lớp) và một lớp Cờ vua (8 bàn cờ), mở mặt trước */
  const wall=dark?0xb9a98c:0xffe9b8,roofC=0xd9534f,deskTop=0xe7b66b,deskLeg=0x8a6a3a,chairC=[0x2b7fd0,0xe4508a,0x36a653,0x8763d1,0xee9124];
  const chalkTex=canvasTex(T,512,154,(g,w,h)=>{g.fillStyle='#1f5a43';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 36px '+FONT;g.fillText('Hôm nay mình tập gõ phím!',w/2,48);g.font='700 44px '+FONT;g.fillText('A S D F   J K L ;',w/2,108);});
  const quizChalk=canvasTex(T,512,154,(g,w,h)=>{g.fillStyle='#5a3a1f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 40px '+FONT;g.fillText('Đố vui và ô chữ!',w/2,48);g.font='700 52px '+FONT;g.fillText('❓ 🔤 🧠 ⭐',w/2,106);});
  const chessChalk=canvasTex(T,512,154,(g,w,h)=>{g.fillStyle='#1f4a5a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 38px '+FONT;g.fillText('Đi một nước, nghĩ thật kỹ!',w/2,48);g.font='700 56px '+FONT;g.fillText('♜ ♞ ♝ ♛ ♚ ♟',w/2,106);});
  const boardTop=canvasTex(T,256,256,(g,w)=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++){g.fillStyle=(r+c)%2?'#7aa75b':'#f1e3c3';g.fillRect(c*w/8,r*w/8,w/8,w/8);}g.strokeStyle='#3a2a1a';g.lineWidth=6;g.strokeRect(3,3,w-6,w-6);});
  ROOMS.forEach((cx,ri)=>{
    const chess=cx===CHESS_X;
    box(ROOM_W-.2,.3,13.4,dark?0xa08a64:0xe9d3a3,cx,.15,-14.6);                      // sàn lớp
    box(ROOM_W,5,.4,wall,cx,2.5,-21.2);box(ROOM_W+.4,.5,1.2,roofC,cx,5.25,-21.1);   // tường sau và mái hiên
    box(.4,5,13.4,wall,cx+ROOM_W/2,2.5,-14.6);if(ri===0)box(.4,5,13.4,wall,cx-ROOM_W/2,2.5,-14.6);
    box(8.4,2.8,.2,0x8b5a2b,cx,3.2,-20.9);
    const chalk=new T.Mesh(new T.PlaneGeometry(8,2.4),new T.MeshBasicMaterial({map:chess?chessChalk:cx===QUIZ_X?quizChalk:chalkTex}));chalk.position.set(cx,3.2,-20.78);scene.add(chalk);
    if(!chess){
      box(3,.9,1.3,0xb5651d,cx,.75,-19.4);box(.2,.9,.2,0xb5651d,cx-1.3,.45,-19.4);box(.2,.9,.2,0xb5651d,cx+1.3,.45,-19.4);   // bàn cô giáo
      for(let r=0;r<4;r++)DESK_COLS.forEach((dx,c)=>{
        const x=cx+dx,z=-18+r*2.4;
        box(2.2,.12,1.1,deskTop,x,1.05,z);box(.1,1,.1,deskLeg,x-1,.55,z-.4);box(.1,1,.1,deskLeg,x+1,.55,z-.4);box(.1,1,.1,deskLeg,x-1,.55,z+.4);box(.1,1,.1,deskLeg,x+1,.55,z+.4);
        box(.9,.04,.5,0x2d3142,x,1.13,z);box(.8,.5,.05,0x2d3142,x,1.4,z-.25).rotation.x=-.25;   // bàn phím và màn hình
        const cc=chairC[(r+c+ri)%chairC.length];box(.9,.1,.9,cc,x,.55,z+1.2);box(.9,.8,.1,cc,x,1,z+1.62);box(.08,.5,.08,deskLeg,x-.35,.28,z+1.2);box(.08,.5,.08,deskLeg,x+.35,.28,z+1.2);
      });
    }else{
      CHESS_TABLES.forEach((tb,i)=>{
        const x=tb.x,z=tb.z;
        box(2.3,.12,2.1,deskTop,x,1.05,z);[[-1,-.9],[1,-.9],[-1,.9],[1,.9]].forEach(([dx,dz])=>box(.1,1,.1,deskLeg,x+dx,.55,z+dz));
        const bt=new T.Mesh(new T.PlaneGeometry(1.7,1.7),new T.MeshBasicMaterial({map:boardTop}));bt.rotation.x=-Math.PI/2;bt.position.set(x,1.125,z);scene.add(bt);
        [-1,1].forEach(sd=>{const cc=chairC[(i+(sd>0?1:0))%chairC.length],cz=z+sd*1.35;
          box(.9,.1,.9,cc,x,.55,cz);box(.9,.8,.1,cc,x,1,cz+sd*.42);box(.08,.5,.08,deskLeg,x-.35,.28,cz);box(.08,.5,.08,deskLeg,x+.35,.28,cz);});
      });
    }
  });
  /* Dãy lớp phía sau toà nhà chính */
  CLASSES2.forEach((c,i)=>{
    const x=c.x,z=ROW2_Z;
    box(ROW2_W-.2,.3,11,dark?0xa08a64:0xe9d3a3,x,.15,z);
    box(ROW2_W,5,.4,wall,x,2.5,z-5.7);box(ROW2_W+.4,.5,1.2,roofC,x,5.25,z-5.6);
    box(.4,5,11,wall,x+ROW2_W/2,2.5,z);if(i===0)box(.4,5,11,wall,x-ROW2_W/2,2.5,z);
    box(7.4,2.4,.2,0x8b5a2b,x,3.2,z-5.4);
    const bd=new T.Mesh(new T.PlaneGeometry(7,2),new T.MeshBasicMaterial({map:canvasTex(T,512,146,(g,w,h)=>{g.fillStyle='#1f4a5a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 38px '+FONT;g.fillText(c.board[0],w/2,44,w-20);g.font='700 46px '+FONT;g.fillText(c.board[1],w/2,100,w-20);})}));
    bd.position.set(x,3.2,z-5.28);scene.add(bd);
    for(let r=0;r<2;r++)[-3,0,3].forEach((dx,k)=>{
      const dz=z-4.2+r*2.8,cc=chairC[(r+k+i)%chairC.length];
      box(2.2,.12,1.1,deskTop,x+dx,1.05,dz);box(.1,1,.1,deskLeg,x+dx-1,.55,dz);box(.1,1,.1,deskLeg,x+dx+1,.55,dz);
      box(.9,.1,.9,cc,x+dx,.55,dz+1.2);box(.9,.8,.1,cc,x+dx,1,dz+1.62);
    });
  });
  /* Biển điện tử lớn trên lớp giữa */
  const sign=new T.Mesh(new T.BoxGeometry(15,4.4,.4),M(0x22253d));sign.position.set(0,9,-21.2);scene.add(sign);
  const boardCanvas=document.createElement('canvas');boardCanvas.width=1024;boardCanvas.height=300;
  const boardTex=new T.CanvasTexture(boardCanvas);
  const board=new T.Mesh(new T.PlaneGeometry(14.2,4.15),new T.MeshBasicMaterial({map:boardTex}));board.position.set(0,9,-20.97);scene.add(board);
  box(.5,3.8,.5,0x22253d,-6.5,7.1,-21.1);box(.5,3.8,.5,0x22253d,6.5,7.1,-21.1);
  /* Cây, ghế đá, cột cờ */
  [[-30,-3],[-22,-6.6],[22,-6.6],[-31,9],[-31,21],[-27,31],[27,31],[-27,45],[27,45],[34,-5],[34,22]].forEach(([x,z])=>tree(x,z));
  [[-9,-6.9],[9,-6.9],[-14,-6.9],[14,-6.9]].forEach(([x,z])=>{box(2.6,.15,.7,0x9b6b3a,x,.55,z);box(.12,.5,.12,0x555555,x-.9,.28,z);box(.12,.5,.12,0x555555,x+.9,.28,z);});
  /* Cờ đỏ sao vàng: cột cờ lớn bên trái sân, cờ nhỏ trên mái mỗi lớp học */
  const flagTex=canvasTex(T,480,320,(g,w,h)=>{g.fillStyle='#da251d';g.fillRect(0,0,w,h);g.fillStyle='#ffff00';g.beginPath();
    for(let i=0;i<10;i++){const r=i%2?96*.382:96,a=-Math.PI/2+i*Math.PI/5;const x=w/2+Math.cos(a)*r,y=h/2+8+Math.sin(a)*r;if(i)g.lineTo(x,y);else g.moveTo(x,y);}g.closePath();g.fill();});
  const flagMat=new T.MeshBasicMaterial({map:flagTex,side:T.DoubleSide});
  box(.2,11.5,.2,0xdddddd,-31,5.75,-2);const knob=new T.Mesh(new T.SphereGeometry(.28,10,8),M(0xf5b700));knob.position.set(-31,11.6,-2);scene.add(knob);
  const flagGeo=new T.PlaneGeometry(5.4,3.6,18,1);flagGeo.translate(2.7,0,0);const flag=new T.Mesh(flagGeo,flagMat);flag.position.set(-30.9,9.5,-2);scene.add(flag);
  const flagBase=flagGeo.attributes.position.array.slice();

  /* Sân đua riêng: có hàng rào trắng và cổng ở phía trường */
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2,d=Math.atan2(Math.sin(a+Math.PI/2),Math.cos(a+Math.PI/2));if(Math.abs(d)<.16)continue;
    box(.18,1,.18,0xffffff,Math.cos(a)*7.4*TRX,.5,TZ+Math.sin(a)*7.4*TRZ);}
  [-3.6,3.6].forEach(dx=>box(.4,3.8,.4,0xe5484d,dx,1.9,TZ-7.4*TRZ));
  const gate=new T.Mesh(new T.PlaneGeometry(8,1.6),new T.MeshBasicMaterial({map:canvasTex(T,512,100,(g,w,h)=>{g.fillStyle='#e5484d';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 56px '+FONT;g.fillText('🏁 SÂN ĐUA',w/2,h/2+3,w-30);})}));
  gate.position.set(0,3.6,TZ-7.4*TRZ);scene.add(gate);

  /* Biển tên lớp: bấm vào biển hoặc vào lớp để vào game */
  const links=[];
  const roomSign=(txt,x,w,link,col,y,z)=>{
    const m=new T.Mesh(new T.PlaneGeometry(w,2.4),new T.MeshBasicMaterial({map:canvasTex(T,1024,Math.round(1024*2.4/w),(g,cw,ch)=>{g.fillStyle=col;g.fillRect(0,0,cw,ch);g.strokeStyle='#fff';g.lineWidth=10;g.strokeRect(6,6,cw-12,ch-12);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 '+Math.round(ch*.5)+'px '+FONT;g.fillText(txt,cw/2,ch/2+4,cw-60);})}));
    m.position.set(x,y||7,z||-20.8);m.userData.link=link;scene.add(m);links.push(m);
  };
  const hitBox=(x,w,link,z,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,5,d||12.4),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.position.set(x,2.6,z||-14.6);m.userData.link=link;scene.add(m);links.push(m);};
  roomSign('⌨️ LỚP GÕ PHÍM',-17.5,9,'typing','#2b7fd0');
  roomSign('🧩 LỚP ĐỐ VUI',QUIZ_X,9,'quiz','#ee9124');
  roomSign('♞ LỚP CỜ VUA',CHESS_X,9,'chess','#36a653');
  hitBox(-17.5,17.4,'typing');hitBox(QUIZ_X,17.4,'quiz');hitBox(CHESS_X,17.4,'chess');
  CLASSES2.forEach(c=>{roomSign(c.icon+' '+c.name,c.x,ROW2_W-1,c.act,c.col,12,ROW2_Z-5.2);[-1,1].forEach(sd=>box(.3,11.4,.3,0xdddddd,c.x+sd*(ROW2_W/2-1.2),5.7,ROW2_Z-5.3));hitBox(c.x,ROW2_W-.4,c.act,ROW2_Z,10.4);});
  const props={flag,flagBase};

  /* Góc phụ huynh: nhà chờ rộng có bàn nước; các bạn đang ở Góc phụ huynh trong ứng dụng sẽ đứng ở đây */
  {const px=PARENT.x,pz=PARENT.z;
    box(10,.25,8,dark?0x8c7a62:0xe3cfa6,px,.125,pz);
    [[-4.7,-3.6],[4.7,-3.6],[-4.7,3.6],[4.7,3.6]].forEach(([dx,dz])=>box(.35,3.6,.35,0x8b5a2b,px+dx,2,pz+dz));
    const roof=new T.Mesh(new T.ConeGeometry(6.6,2.1,4),new T.MeshLambertMaterial({color:0x8763d1,transparent:true,opacity:.55}));roof.position.set(px,4.9,pz);roof.rotation.y=Math.PI/4;scene.add(roof);
    const tb=new T.Mesh(new T.CylinderGeometry(1,1,.8,16),M(0xb5651d));tb.position.set(px,.65,pz);scene.add(tb);
    box(.35,.3,.35,0xffffff,px-.3,1.2,pz+.1);box(.35,.3,.35,0xffe0e6,px+.35,1.2,pz-.2);
    const sg=new T.Mesh(new T.PlaneGeometry(6.4,1.5),new T.MeshBasicMaterial({map:canvasTex(T,512,120,(g,w,h)=>{g.fillStyle='#4a2a8a';g.fillRect(0,0,w,h);g.fillStyle='#ffe066';g.textAlign='center';g.textBaseline='middle';g.font='800 44px '+FONT;g.fillText('👪 GÓC PHỤ HUYNH',w/2,h/2+3,w-40);})}));
    sg.position.set(px,6.9,pz+4.3);scene.add(sg);}

  const kids=new T.Group();scene.add(kids);
  const shadowTex=canvasTex(T,64,64,(g,w,h)=>{const gr=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
  W3={T,renderer,scene,cam,kids,host,props,sprites:new Map(),seatOf:new Map(),pslot:new Map(),cslot:new Map(),links,pops:[],angle:0,zoom:1,touched:false,drag:null,aspect:2,raf:0,t0:performance.now(),last:performance.now(),dark,shadowTex,shadowGeo:new T.PlaneGeometry(1.8,1.8),shadowMat:new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),boardCanvas,boardTex,boardKey:'',totalOnline:0,ray:new T.Raycaster()};
  const el=renderer.domElement;el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{W3.drag={x:e.clientX,y:e.clientY,a:W3.angle,moved:false};el.setPointerCapture(e.pointerId);});
  el.addEventListener('pointermove',e=>{const d=W3.drag;if(!d)return;if(Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y)>6)d.moved=true;if(d.moved){W3.touched=true;W3.angle=Math.max(-1.2,Math.min(1.2,d.a-(e.clientX-d.x)*.008));}});
  el.addEventListener('pointerup',e=>{const d=W3.drag;W3.drag=null;if(d&&!d.moved)worldClick(e);});el.addEventListener('pointercancel',()=>{W3.drag=null;});
  el.addEventListener('wheel',e=>{e.preventDefault();zoomWorld(e.deltaY>0?1.1:.9);},{passive:false});
  let hoverT=0;el.addEventListener('pointermove',e=>{if(!W3||W3.drag||e.timeStamp-hoverT<90)return;hoverT=e.timeStamp;const r=el.getBoundingClientRect();W3.ray.setFromCamera({x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1},W3.cam);el.style.cursor=W3.ray.intersectObjects(W3.links,false)[0]?'pointer':'';});
  new ResizeObserver(sizeWorld).observe(host);sizeWorld();drawBoard();
}
function zoomWorld(f){if(W3)W3.zoom=Math.max(.45,Math.min(1.5,W3.zoom*f));}
/* ================= Nhân vật 3D tuỳ chỉnh: màu da, tóc, trang phục và phụ kiện ================= */
const LOOK_SKIN=[0xf6d2b0,0xeac09a,0xd29a6e,0xb07848,0x8d5a3b,0x5e3b26];
const LOOK_HAIRC=[0x2b1d14,0x5a3b22,0x161616,0xc9a15b,0xb5441f,0xe8d36a,0x6b4ce6,0xe4508a];
const LOOK_SHIRT=[0xe5484d,0x2b7fd0,0xf5b700,0x36a653,0x8763d1,0xee9124,0xe4508a,0x14b8a6,0xffffff,0x2d3142,0x7cc4ff,0xa3d977];
const LOOK_PANTS=[0x3b4a7a,0x2d3142,0x6b4f2a,0x4a7a52,0xc9c9d6,0x8b2c3a,0x2a6f97,0xf1c27d];
const LOOK_HAIRS=['Ngắn','Dài','Búi tóc','Xù'],LOOK_BOTTOM=['Quần','Váy'];
const LOOK_HAT=['Không','Nón lưỡi trai','Nón lá','Vương miện','Mũ phù thủy','Tai mèo','Tai nghe','Nơ tóc'];
const LOOK_GLASS=['Không','Kính tròn','Kính râm'],LOOK_BACK=['Không','Ba lô','Áo choàng','Cánh thiên thần'],LOOK_NECK=['Không','Nơ cổ','Khăn quàng','Huy chương'];
/* Thứ tự 10 số: da, kiểu tóc, màu tóc, áo, màu quần hoặc váy, quần/váy, đầu, kính, lưng, cổ. LOOK_N là số lựa chọn của từng mục. */
const LOOK_N=[6,4,8,12,8,2,8,3,4,4];
const LOOK_DEF=[
  {i:0,label:'Màu da',colors:LOOK_SKIN},{i:1,label:'Kiểu tóc',names:LOOK_HAIRS},{i:2,label:'Màu tóc',colors:LOOK_HAIRC},
  {i:3,label:'Màu áo',colors:LOOK_SHIRT},{i:5,label:'Quần hay váy',names:LOOK_BOTTOM},{i:4,label:'Màu quần, váy',colors:LOOK_PANTS},
  {i:6,label:'Đầu',names:LOOK_HAT},{i:7,label:'Kính',names:LOOK_GLASS},{i:8,label:'Sau lưng',names:LOOK_BACK},{i:9,label:'Cổ và ngực',names:LOOK_NECK}
];
const validLook=l=>Array.isArray(l)&&l.length===10&&l.every((v,i)=>Number.isInteger(v)&&v>=0&&v<LOOK_N[i]);
const defaultLook=key=>[Math.floor(hashStr(key+'k')*4),0,Math.floor(hashStr(key+'h')*4),Math.floor(hashStr(key+'s')*8),0,0,0,0,0,0];
const KGEO={},KMAT={};   // dùng chung hình dạng và màu giữa các bạn để cảnh nhẹ hơn
function makeKid(T,key,look){
  const L=validLook(look)?look:defaultLook(key);
  const geo=(k,f)=>KGEO[k]||(KGEO[k]=f()),mat=c=>KMAT[c]||(KMAT[c]=new T.MeshLambertMaterial({color:c}));
  const mesh=(gk,gf,c,x,y,z,par)=>{const m=new T.Mesh(geo(gk,gf),mat(c));m.position.set(x,y,z);par.add(m);return m;};
  const sph=(r,ws=14,hs=10,...rest)=>()=>new T.SphereGeometry(r,ws,hs,...rest);
  const g=new T.Group(),body=new T.Group();g.add(body);
  const skinC=LOOK_SKIN[L[0]],hairC=LOOK_HAIRC[L[2]],shirtC=LOOK_SHIRT[L[3]],pantsC=LOOK_PANTS[L[4]],accC=LOOK_SHIRT[(L[3]+4)%12],skirt=L[5]===1;
  mesh('torso',()=>new T.CylinderGeometry(.3,.34,.8,10),shirtC,0,1.05,0,body);
  mesh('head',sph(.38),skinC,0,1.8,0,body);
  mesh('hair',sph(.4,14,8,0,Math.PI*2,0,Math.PI*.55),hairC,0,1.84,0,body);
  if(L[1]===1)mesh('hairL',()=>new T.BoxGeometry(.62,.8,.16),hairC,0,1.5,-.3,body);
  else if(L[1]===2)mesh('bun',sph(.2),hairC,0,2.27,-.05,body);
  else if(L[1]===3)[[0,2.22],[-.3,2.1],[.3,2.1]].forEach(([x,y])=>mesh('puff',sph(.22),hairC,x,y,0,body));
  [-.14,.14].forEach(x=>mesh('eye',sph(.05,6,6),0x111111,x,1.8,.35,body));
  const hat=L[6];
  if(hat===1){mesh('cap',sph(.43,14,8,0,Math.PI*2,0,Math.PI*.5),accC,0,1.86,0,body);mesh('brim',()=>new T.BoxGeometry(.5,.04,.34),accC,0,1.88,.4,body).rotation.x=.12;}
  else if(hat===2)mesh('nonla',()=>new T.ConeGeometry(.8,.5,18),0xe8d08a,0,2.24,0,body);
  else if(hat===3){mesh('crownb',()=>new T.CylinderGeometry(.3,.34,.2,12),0xf5b700,0,2.2,0,body);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;mesh('crownp',()=>new T.ConeGeometry(.07,.22,6),0xf5b700,Math.cos(a)*.27,2.4,Math.sin(a)*.27,body);}}
  else if(hat===4){mesh('wiz',()=>new T.ConeGeometry(.42,.95,14),0x5a3ea8,0,2.62,0,body);mesh('wizb',()=>new T.CylinderGeometry(.62,.62,.04,16),0x5a3ea8,0,2.14,0,body);}
  else if(hat===5)[-1,1].forEach(sd=>{mesh('ear',()=>new T.ConeGeometry(.15,.32,4),hairC,sd*.25,2.2,0,body).rotation.z=-sd*.3;});
  else if(hat===6){mesh('hpb',()=>new T.TorusGeometry(.42,.05,8,16,Math.PI),0x333333,0,1.8,0,body);[-1,1].forEach(sd=>{mesh('hpc',()=>new T.CylinderGeometry(.12,.12,.1,12),0xe5484d,sd*.43,1.8,0,body).rotation.z=Math.PI/2;});}
  else if(hat===7){[-1,1].forEach(sd=>{mesh('bowc',()=>new T.ConeGeometry(.1,.22,8),0xe4508a,sd*.13,2.18,.28,body).rotation.z=sd*Math.PI/2;});mesh('bowm',sph(.06,8,6),0xe4508a,0,2.18,.28,body);}
  if(L[7]===1){[-.14,.14].forEach(x=>mesh('gl1',()=>new T.TorusGeometry(.1,.02,8,16),0x222222,x,1.82,.37,body));mesh('glb',()=>new T.BoxGeometry(.08,.02,.02),0x222222,0,1.83,.38,body);}
  else if(L[7]===2){[-.14,.14].forEach(x=>mesh('gl2',()=>new T.BoxGeometry(.2,.12,.04),0x111111,x,1.82,.37,body));mesh('glb',()=>new T.BoxGeometry(.08,.02,.02),0x111111,0,1.83,.38,body);}
  if(L[8]===1)mesh('bp',()=>new T.BoxGeometry(.5,.6,.2),accC,0,1.1,-.33,body);
  else if(L[8]===2)mesh('cape',()=>new T.BoxGeometry(.66,.95,.05),0xd63a3a,0,1,-.3,body).rotation.x=.1;
  else if(L[8]===3)[-1,1].forEach(sd=>{const w=mesh('wing',()=>new T.SphereGeometry(.3,10,8),0xffffff,sd*.4,1.3,-.28,body);w.scale.set(.25,1.35,.7);w.rotation.z=sd*.45;});
  if(L[9]===1){[-1,1].forEach(sd=>{mesh('bowt',()=>new T.ConeGeometry(.09,.18,8),0xe5484d,sd*.1,1.48,.3,body).rotation.z=sd*Math.PI/2;});mesh('bowtm',sph(.05,8,6),0xe5484d,0,1.48,.3,body);}
  else if(L[9]===2){mesh('scarf',()=>new T.TorusGeometry(.28,.07,8,14),0xe5484d,0,1.5,0,body).rotation.x=Math.PI/2;mesh('scarft',()=>new T.BoxGeometry(.12,.4,.05),0xe5484d,.17,1.28,.32,body);}
  else if(L[9]===3){mesh('medal',()=>new T.CylinderGeometry(.08,.08,.02,12),0xf5b700,0,1.18,.34,body).rotation.x=Math.PI/2;mesh('medalr',()=>new T.BoxGeometry(.07,.28,.02),0x2b7fd0,0,1.34,.33,body);}
  const limb=(gk,w,h,d,c,px,py,oy)=>{const p=new T.Group();p.position.set(px,py,0);const m=new T.Mesh(geo(gk,()=>new T.BoxGeometry(w,h,d)),mat(c));m.position.y=oy;p.add(m);body.add(p);return p;};
  const legC=skirt?skinC:pantsC;
  const legL=limb('leg',.2,.65,.22,legC,-.14,.65,-.325),legR=limb('leg',.2,.65,.22,legC,.14,.65,-.325);
  [legL,legR].forEach(l=>mesh('shoe',()=>new T.BoxGeometry(.22,.12,.3),0x222222,0,-.65,.04,l));
  if(skirt)mesh('skirt',()=>new T.CylinderGeometry(.27,.43,.4,14),pantsC,0,.78,0,body);
  const armL=limb('arm',.14,.6,.14,shirtC,-.43,1.4,-.3),armR=limb('arm',.14,.6,.14,shirtC,.43,1.4,-.3);
  return {g,body,legL,legR,armL,armR};
}
function setKidMesh(k,key,look){
  const T=W3.T;if(k.g)W3.kids.remove(k.g);
  const kid=makeKid(T,key,look);kid.g.userData.key=key;
  const sh=new T.Mesh(W3.shadowGeo,W3.shadowMat);sh.rotation.x=-Math.PI/2;sh.position.y=.05;kid.g.add(sh);
  if(k.sp&&k.sp.material&&k.sp.material.map)k.sp.material.map.dispose();
  Object.assign(k,{g:kid.g,body:kid.body,legL:kid.legL,legR:kid.legR,armL:kid.armL,armR:kid.armR,sp:null,sig:'',bubble:null,lookSig:validLook(look)?look.join(','):'d'});
  W3.kids.add(kid.g);
}

/* ---- Xem trước và chọn trang phục trong form hồ sơ ---- */
let npLook=null,LP=null;
const hexC=c=>'#'+c.toString(16).padStart(6,'0');
function renderLookOpts(){
  const box=$('#look-opts');box.innerHTML='';const cur=npLook||defaultLook('preview');
  LOOK_DEF.forEach(d=>{
    const row=document.createElement('div');row.className='lrow';const lab=document.createElement('span');lab.className='llab';lab.textContent=d.label;row.appendChild(lab);
    const n=d.colors?d.colors.length:d.names.length;
    for(let j=0;j<n;j++){
      const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(cur[d.i]===j));
      if(d.colors){b.className='sw';b.style.background=hexC(d.colors[j]);b.setAttribute('aria-label',d.label+' '+(j+1));}
      else{b.className='chip';b.textContent=d.names[j];}
      b.addEventListener('click',()=>{npLook=(npLook||defaultLook('preview')).slice();npLook[d.i]=j;renderLookOpts();updateLookPreview();});
      row.appendChild(b);
    }
    box.appendChild(row);
  });
}
async function updateLookPreview(){
  try{
    const T=await loadThree();
    if(!LP){
      const cv=$('#look-canvas'),r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(1);r.setSize(cv.width,cv.height,false);
      const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x88aa88,1.1));const sun=new T.DirectionalLight(0xffffff,.7);sun.position.set(3,6,5);sc.add(sun);
      const cam=new T.PerspectiveCamera(30,cv.width/cv.height,.1,50);cam.position.set(0,2.0,6.6);cam.lookAt(0,1.5,0);
      LP={T,r,sc,cam,kid:null,rot:.5,raf:0,key:''};
    }
    const look=validLook(npLook)?npLook:null,k=look?look.join(','):'d';
    if(LP.key!==k||!LP.kid){if(LP.kid)LP.sc.remove(LP.kid.g);LP.kid=makeKid(LP.T,'preview',look);LP.sc.add(LP.kid.g);LP.key=k;}
    if(!LP.raf)lookPreviewLoop();
  }catch(e){const cv=$('#look-canvas');if(cv)cv.style.display='none';}
}
function lookPreviewLoop(){
  if(!LP||$('#newprof').hidden||screen!=='login'){if(LP)LP.raf=0;return;}
  LP.rot+=.018;const t=performance.now()/1000;
  LP.kid.g.rotation.y=LP.rot;LP.kid.armL.rotation.x=Math.sin(t*2)*.1;LP.kid.armR.rotation.x=-Math.sin(t*2)*.1;
  LP.r.render(LP.sc,LP.cam);LP.raf=requestAnimationFrame(lookPreviewLoop);
}
function refreshLookUI(){renderLookOpts();updateLookPreview();}
$('#look-rand').addEventListener('click',()=>{npLook=LOOK_N.map(n=>Math.floor(Math.random()*n));refreshLookUI();});
$('#look-reset').addEventListener('click',()=>{npLook=null;refreshLookUI();});

function sizeWorld(){if(!W3)return;const w=W3.host.clientWidth,h=W3.host.clientHeight;W3.renderer.setSize(w,h,false);W3.renderer.domElement.style.width=w+'px';W3.renderer.domElement.style.height=h+'px';W3.aspect=w/Math.max(1,h);W3.cam.aspect=W3.aspect;W3.cam.updateProjectionMatrix();}
const ACT_ICON={race:'🏃',learn:'⌨️',yard:'🌳',parent:'👪',chess:'♞',quiz:'🧩',xq:'🐘',math:'➗',space:'🪐',bio:'🫀',sci:'🔬',code:'🤖',build:'🏗'};
const actOf=p=>ACT_ICON[p.presence.act]?p.presence.act:'yard';
function actCounts(){const c={};Object.keys(ACT_ICON).forEach(k=>{c[k]=0;});onlinePeople().forEach(p=>{c[actOf(p)]++;});return c;}
function syncKids(){
  if(!W3)return;const {sprites,seatOf}=W3;
  const all=onlinePeople(),mine=all.filter(p=>p.isMe&&p.sameTab),others=all.filter(p=>!(p.isMe&&p.sameTab));
  W3.totalOnline=all.length;const people=mine.concat(others).slice(0,MAX_KIDS),seen=new Set();
  if(screen==='world')$('#w-note').textContent=all.length>MAX_KIDS?'Trường đông quá! Mình chỉ vẽ '+MAX_KIDS+' bạn đầu tiên nhé.':(room?'':'Đang kết nối máy chủ…');
  people.forEach(p=>{
    const key=p.peer;seen.add(key);const z=ZONES.find(x=>x.id===p.presence.stage)||ZONES[0],act=actOf(p);
    const look=validLook(p.presence.look)?p.presence.look:null,ls=look?look.join(','):'d';
    const nick=String(p.presence.nick||'Một bạn').slice(0,12)+(p.isMe&&p.sameTab?' (em)':''),av=String(p.presence.av||'🙂').slice(0,8);
    let k=sprites.get(key);
    if(!k){const h=hashStr(key);k={key,x:-8+h*16,z:23,yaw:Math.PI,ph:h*Math.PI*2,lane:hashStr(key+'l'),wx:0,wz:-3,wt:0,jump:0,sp:null,sig:'',lookSig:'',seated:false,act};setKidMesh(k,key,look);sprites.set(key,k);}
    else if(k.lookSig!==ls)setKidMesh(k,key,look);
    k.act=act;k.z0=z;
    const sig=nick+'|'+av+'|'+z.id;
    if(k.sig!==sig){k.sig=sig;if(k.sp){k.g.remove(k.sp);if(k.sp.material.map)k.sp.material.map.dispose();}k.sp=kidSprite(W3.T,av,nick,hex(z.color),p.isMe&&p.sameTab,W3.dark);k.sp.scale.set(2.5,2.93,1);k.g.add(k.sp);}
  });
  [...sprites.keys()].forEach(key=>{if(!seen.has(key)){W3.kids.remove(sprites.get(key).g);sprites.delete(key);seatOf.delete(key);W3.pslot.delete(key);W3.cslot.delete(key);}});
  /* chia chỗ: bạn nào đang học thì có một chỗ trong lớp, bạn ở Góc phụ huynh thì có chỗ đứng quanh bàn */
  const usedP=new Set();sprites.forEach((k,key)=>{if(k.act==='parent'&&W3.pslot.has(key))usedP.add(W3.pslot.get(key));else if(k.act!=='parent')W3.pslot.delete(key);});
  sprites.forEach((k,key)=>{if(k.act==='parent'&&!W3.pslot.has(key)){let i=0;while(usedP.has(i)&&i<PSLOTS.length-1)i++;usedP.add(i);W3.pslot.set(key,i);}});
  Object.keys(SEATLIST).forEach(a=>{const list=SEATLIST[a],usedC=new Set();
    sprites.forEach((k,key)=>{const e=W3.cslot.get(key);if(k.act===a&&e&&e.a===a)usedC.add(e.i);else if(e&&k.act!==e.a)W3.cslot.delete(key);});
    [...sprites.entries()].sort((x,y)=>x[0]<y[0]?-1:1).forEach(([key,k])=>{const e=W3.cslot.get(key);if(k.act===a&&!(e&&e.a===a)){let i=0;while(usedC.has(i)&&i<list.length-1)i++;usedC.add(i);W3.cslot.set(key,{a,i});}});});
  const used=new Set();sprites.forEach((k,key)=>{if(k.act==='learn'&&seatOf.has(key))used.add(seatOf.get(key));else if(k.act!=='learn')seatOf.delete(key);});
  sprites.forEach((k,key)=>{if(k.act==='learn'&&!seatOf.has(key)){let i=0;while(used.has(i)&&i<SEATS.length-1)i++;used.add(i);seatOf.set(key,i);}});
  drawBoard();
}
function pokeKid(e){
  if(!W3)return;const r=W3.renderer.domElement.getBoundingClientRect();
  W3.ray.setFromCamera({x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1},W3.cam);
  const hit=W3.ray.intersectObjects(W3.kids.children,true)[0];if(!hit)return false;
  let o=hit.object;while(o&&!(o.userData&&o.userData.key))o=o.parent;if(!o)return false;
  const k=W3.sprites.get(o.userData.key);if(!k)return false;k.jump=1;openProfile({peer:o.userData.key});
  const em=['👋','⭐','💖','😄','🎉'][Math.floor(Math.random()*5)];
  const sp=new W3.T.Sprite(new W3.T.SpriteMaterial({map:canvasTex(W3.T,128,128,(g,w)=>{g.textAlign='center';g.textBaseline='middle';g.font='96px '+FONT;g.fillText(em,w/2,w/2+6);}),transparent:true,depthWrite:false}));
  sp.scale.set(1.3,1.3,1);sp.position.set(k.g.position.x,4.2,k.g.position.z);W3.scene.add(sp);W3.pops.push({sp,t:performance.now()});
  return true;
}
function goTyping(){stopAll();show('home');}
function goChess(){showChess();}
function goQuiz(){showQuiz();}
function worldClick(e){
  if(!W3)return;
  if(pokeKid(e))return;
  const r=W3.renderer.domElement.getBoundingClientRect();
  W3.ray.setFromCamera({x:((e.clientX-r.left)/r.width)*2-1,y:-((e.clientY-r.top)/r.height)*2+1},W3.cam);
  const h=W3.ray.intersectObjects(W3.links,false)[0];if(!h)return;
  const lk=h.object.userData.link,c2=CLASSES2.find(c=>c.act===lk);if(c2)c2.go();else if(lk==='chess')goChess();else if(lk==='quiz')goQuiz();else goTyping();
}
/* đi tới dãy lớp sau (hoặc từ đó ra sân) thì vòng qua lối bên hông, không xuyên qua toà nhà chính */
function routeWorld(k,tx,tz){
  const toBack=tz<-23,s=(k.x<0?-1:1)*31,corridor=Math.abs(k.x)>=29;
  if(toBack){
    if(k.z<-23)return [tx,tz];                               // đã ở dãy sau
    if(corridor)return [s,-26];                              // đi dọc lối bên hông
    return k.z>-4?[s,k.z]:[tx,tz];                           // từ sân đi ngang ra lối bên hông
  }
  if(k.z<-4){                                                // từ dãy sau (hoặc đang trên lối bên hông) ra sân
    if(corridor)return [s,-4];
    if(k.z<-23)return [s,k.z];
  }
  return [tx,tz];
}
function worldLoop(){
  if(!W3||screen!=='world'){if(W3)W3.raf=0;return;}
  const now=performance.now(),t=(now-W3.t0)/1000,dt=Math.min(.05,(now-W3.last)/1000);W3.last=now;
  const ang=W3.angle+(W3.touched?0:Math.sin(t*.15)*.3),R=34*W3.zoom*Math.max(1,2.1/W3.aspect),H=27*W3.zoom;
  W3.cam.position.set(Math.sin(ang)*R,H,6+Math.cos(ang)*R);W3.cam.lookAt(0,.5,-5);
  {const P=W3.props;if(P){const pa=P.flag.geometry.attributes.position;for(let j=0;j<pa.count;j++){const x=P.flagBase[j*3];pa.array[j*3+2]=Math.sin(x*1.3-t*3.2)*.2*(x/5.4);}pa.needsUpdate=true;}}
  W3.sprites.forEach((k,key)=>{
    let tx,tz,spd,seat=null,cs=null;
    if(k.act==='race'){const th=k.ph+t*(.38+.08*Math.max(0,ZONES.indexOf(k.z0))),r=5.1+k.lane*1;tx=Math.cos(th)*r*TRX;tz=TZ+Math.sin(th)*r*TRZ;spd=16;}
    else if(k.act==='learn'){seat=SEATS[W3.seatOf.get(key)||0];tx=seat.x;tz=seat.z;spd=7;}
    else if(k.act==='parent'){const ps=PSLOTS[W3.pslot.get(key)||0];tx=ps.x;tz=ps.z;spd=3;}
    else if(SEATLIST[k.act]){const e=W3.cslot.get(key)||{a:k.act,i:0},L=SEATLIST[e.a]||SEATLIST[k.act];cs=L[e.i]||L[0];tx=cs.x;tz=cs.z;spd=7;}
    else{if(now>k.wt||Math.hypot(k.wx-k.x,k.wz-k.z)<.2){k.wx=YARD.x0+Math.random()*(YARD.x1-YARD.x0);k.wz=YARD.z0+Math.random()*(YARD.z1-YARD.z0);k.wt=now+3000+Math.random()*5000;}tx=k.wx;tz=k.wz;spd=1.7;}
    {const rt=routeWorld(k,tx,tz);tx=rt[0];tz=rt[1];}
    const dx=tx-k.x,dz=tz-k.z,d=Math.hypot(dx,dz),step=Math.min(d,spd*dt);
    if(d>.001){k.x+=dx/d*step;k.z+=dz/d*step;}
    const moving=d>.12;
    if(moving){const ty=Math.atan2(dx,dz);let df=ty-k.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));k.yaw+=df*Math.min(1,dt*10);}
    const csk=!!SEATLIST[k.act],csit=csk&&!moving&&cs&&!cs.stand,sitting=(k.act==='learn'&&!moving&&seat&&!seat.stand)||csit;
    if(sitting){let df=(csit?cs.yaw:Math.PI)-k.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));k.yaw+=df*Math.min(1,dt*10);}
    else if(csk&&!moving&&cs&&cs.stand){let df=Math.PI-k.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));k.yaw+=df*Math.min(1,dt*10);}
    else if(k.act==='learn'&&!moving&&seat&&seat.stand){let df=Math.PI-k.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));k.yaw+=df*Math.min(1,dt*10);}
    if(k.act==='parent'&&!moving){const ty=Math.atan2(PARENT.x-k.x,PARENT.z-k.z);let df=ty-k.yaw;df=Math.atan2(Math.sin(df),Math.cos(df));k.yaw+=df*Math.min(1,dt*8);}
    const w=Math.sin(t*(k.act==='race'?11:7)+k.ph);let by=0,lean=0,la=0,aa=0;
    if(sitting){by=-.1;k.legL.rotation.x=k.legR.rotation.x=-Math.PI/2;k.armL.rotation.x=-1.15+Math.sin(t*(csit?2:15)+k.ph)*(csit?.3:.14);k.armR.rotation.x=-1.15+Math.cos(t*(csit?1.7:13)+k.ph)*(csit?.3:.14);}
    else if(moving){const f=k.act==='race'?1:.5;la=w*f;aa=-w*f*.9;k.legL.rotation.x=la;k.legR.rotation.x=-la;k.armL.rotation.x=-aa;k.armR.rotation.x=aa;by=Math.abs(w)*(k.act==='race'?.14:.05);lean=k.act==='race'?.2:.04;}
    else if(k.act==='parent'){k.legL.rotation.x=k.legR.rotation.x=0;k.armL.rotation.x=-.5+Math.sin(t*3+k.ph)*.35;k.armR.rotation.x=Math.sin(t*1.7+k.ph*2)*.12;by=Math.max(0,Math.sin(t*2+k.ph*3))**10*.12;}
    else{k.legL.rotation.x=k.legR.rotation.x=0;k.armL.rotation.x=Math.sin(t*2+k.ph)*.08;k.armR.rotation.x=-Math.sin(t*2+k.ph)*.08;by=Math.max(0,Math.sin(t*2.5+k.ph*3))**12*.25;}
    let spin=0;if(k.jump>0){k.jump=Math.max(0,k.jump-dt*1.4);by+=Math.sin((1-k.jump)*Math.PI)*1.1;spin=(1-k.jump)*Math.PI*2;k.armL.rotation.x=k.armR.rotation.x=-2.6;}
    if(k.bubble&&now>k.bubble.until){k.g.remove(k.bubble.sp);k.bubble=null;}
    k.body.position.y=by;k.body.rotation.x=lean;k.g.position.set(k.x,0,k.z);k.g.rotation.y=k.yaw+spin;
    if(k.sp)k.sp.position.y=3.15+by*.6+(sitting?-.1:0);
  });
  for(let i=W3.pops.length-1;i>=0;i--){const p=W3.pops[i],a=(now-p.t)/1400;if(a>=1){W3.scene.remove(p.sp);W3.pops.splice(i,1);continue;}p.sp.position.y=4.2+a*2.2;p.sp.material.opacity=1-a;}
  W3.renderer.render(W3.scene,W3.cam);W3.raf=requestAnimationFrame(worldLoop);
}
function renderWorldList(){
  const people=onlinePeople();
  $('#w-total').textContent=room?(people.length+' bạn đang online'):'Chưa kết nối';
  const box=$('#w-zones');box.innerHTML='';
  const CLS=['learn','race','chess','quiz','xq','math','space','bio','sci','code','build'],byAct=a=>people.filter(p=>actOf(p)===a);
  const typing=people.filter(p=>['learn','race'].includes(actOf(p))),chess=byAct('chess'),quiz=byAct('quiz'),other=people.filter(p=>!CLS.includes(actOf(p)));
  const me=p=>p.isMe&&p.sameTab;
  const kid=(p,badge)=>{const s=document.createElement('button');s.type='button';s.className='wkid'+(me(p)?' me':'');s.title='Xem hồ sơ';s.addEventListener('click',()=>openProfile({peer:p.peer}));
    s.textContent=ACT_ICON[actOf(p)]+' '+String(p.presence.av||'🙂').slice(0,8)+' '+String(p.presence.nick||'Một bạn').slice(0,12)+(me(p)?' (em)':'');
    if(badge){const b=document.createElement('span');b.className='wbadge';b.textContent=badge;s.appendChild(b);}return s;};
  const card=(title,color,list,fmt,head,empty)=>{
    const d=document.createElement('section');d.className='wzone';d.style.setProperty('--zc',color);
    const h=document.createElement('h2');h.textContent=title+' ('+list.length+')';d.appendChild(h);
    if(head)d.appendChild(head);
    const ul=document.createElement('div');ul.className='wkids';
    list.slice(0,300).forEach(p=>ul.appendChild(fmt(p)));
    if(!list.length){const s=document.createElement('span');s.className='wnone';s.textContent=empty||'Chưa có ai';ul.appendChild(s);}
    d.appendChild(ul);box.appendChild(d);};
  const lv=document.createElement('div');lv.className='wlvs';
  ZONES.forEach(z=>{const n=typing.filter(p=>(p.presence.stage||'bo')===z.id).length;if(!n)return;const c=document.createElement('span');c.className='wlv';c.style.setProperty('--zc',hex(z.color));c.textContent=z.name+': '+n;lv.appendChild(c);});
  {
    const head=document.createElement('div');
    fr.incoming.forEach(r=>{const d=document.createElement('div');d.className='frreq';d.append(document.createTextNode('🔔 '+String(r.av||'🙂').slice(0,8)+' '+String(r.nick||'Một bạn').slice(0,12)+' muốn kết bạn '));
      const ok=document.createElement('button');ok.type='button';ok.className='chip go';ok.textContent='Đồng ý';ok.addEventListener('click',()=>frSend({t:'friend.ok',hid:r.hid}));
      const no=document.createElement('button');no.type='button';no.className='chip';no.textContent='Không';no.addEventListener('click',()=>frSend({t:'friend.no',hid:r.hid}));
      d.append(ok,no);head.appendChild(d);});
    card('👫 Bạn bè','#e4508a',fr.friends,f=>{
      const w=document.createElement('span');w.className='frrow';
      const b=document.createElement('button');b.type='button';b.className='wkid';b.title='Xem hồ sơ';
      b.textContent=(f.online?'🟢 ':'⚪ ')+String(f.av||'🙂').slice(0,8)+' '+String(f.nick||'Một bạn').slice(0,12);
      const sp=document.createElement('span');sp.className='wbadge';sp.textContent=f.online?(ACT_TXT[f.act]||ACT_TXT.yard):'online '+ago((Date.now()-f.seen)/1000);b.appendChild(sp);b.addEventListener('click',()=>openProfile({hid:f.hid}));
      w.appendChild(b);
      {const hv=document.createElement('button');hv.type='button';hv.className='chip';hv.textContent='🏠 Thăm nhà';hv.addEventListener('click',()=>visitHouse(f.hid));w.appendChild(hv);}
      if(f.online){const iv=document.createElement('button');iv.type='button';iv.className='chip go';iv.textContent='♞ Mời chơi cờ';iv.addEventListener('click',()=>inviteFriend(f.hid));w.appendChild(iv);}
      return w;},head.children.length?head:null,'Chưa có bạn bè. Bấm vào một bạn, rồi bấm Kết bạn nhé.');
  }
  card('⌨️ Đang gõ phím','#2b7fd0',typing,p=>{const z=ZONES.find(x=>x.id===p.presence.stage)||ZONES[0];return kid(p,z.name);},lv.children.length?lv:null);
  card('♞ Đang chơi cờ','#36a653',chess.slice().sort((a,b)=>(b.presence.elo||0)-(a.presence.elo||0)),p=>{const e=Number.isFinite(p.presence.elo)?p.presence.elo:OC.ELO.START;return kid(p,OC.ELO.tier(e).icon+' '+e);},null);
  card('🧩 Đang đố vui','#ee9124',quiz,p=>kid(p,''),null);
  card('🐘 Đang chơi cờ tướng','#b3261e',byAct('xq'),p=>kid(p,''),null);
  card('➗ Lớp Toán','#e4508a',byAct('math'),p=>kid(p,''),null);
  card('🪐 Lớp Vũ trụ','#4a3f9a',byAct('space'),p=>kid(p,''),null);
  card('🫀 Lớp Sinh học','#d94a5c',byAct('bio'),p=>kid(p,''),null);
  card('🔬 Lớp Khoa học','#14a38a',byAct('sci'),p=>kid(p,''),null);
  card('🤖 Lớp Lập trình','#2b7fd0',byAct('code'),p=>kid(p,''),null);
  card('🏗 Lớp học xây','#ee9124',byAct('build'),p=>kid(p,''),null);
  if(recentKids.length){
    card('🕒 Vừa online','#8d8aa8',recentKids,r=>{const b=document.createElement('button');b.type='button';b.className='wkid';b.title='Xem hồ sơ';
      b.textContent=String(r.av||'🙂').slice(0,8)+' '+String(r.nick||'Một bạn').slice(0,12);
      const sp=document.createElement('span');sp.className='wbadge';sp.textContent=ago((Date.now()-r.seen)/1000);b.appendChild(sp);b.addEventListener('click',()=>openProfile({hid:r.hid}));return b;},null);
  }
  card('🌳 Đi dạo','#8763d1',other,p=>kid(p,actOf(p)==='parent'?'Góc phụ huynh':''),null);
  syncKids();
}
function openWorld(){
  if(!curPid)return;
  if(room&&room.connected())room.send({t:'profile.recent'});
  stopAll();show('world');renderWorldList();renderChat();
  $('#w-note').textContent=room?'':'Đang kết nối máy chủ…';
  loadThree().then(T=>{if(!W3)initWorld(T);sizeWorld();syncKids();if(!W3.raf)worldLoop();})
    .catch(()=>{$('#world3d').innerHTML='<p class="note" style="padding:20px">Không tải được hình 3D. Danh sách các bạn vẫn ở bên dưới.</p>';});
}
$('#online-pill').addEventListener('click',openWorld);
$('#os-world').addEventListener('click',openWorld);
$('#w-zin').addEventListener('click',()=>zoomWorld(.85));
$('#w-zout').addEventListener('click',()=>zoomWorld(1.18));

/* ================= Keyboard shortcuts ================= */
let resultsAt=0;
function handleShortcut(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return false;
  const ae=document.activeElement;
  if(ae&&(ae.tagName==='TEXTAREA'||ae.tagName==='SELECT'||(ae.tagName==='INPUT'&&!['checkbox','radio','button'].includes(ae.type))))return false;
  if(ae&&ae.tagName==='INPUT')ae.blur();
  if(!$('#handtip').hidden){if(e.key==='Enter'||e.key==='Escape'||e.code==='Space'){e.preventDefault();closeHandTip();}return true;}
  if(!$('#rest').hidden){if(e.key==='Enter'){e.preventDefault();$('#rest-ok').click();}return true;}
  if(screen==='cert'){if(e.key==='Escape'){e.preventDefault();show('home');}return true;}
  if(e.repeat&&screen!=='play'&&screen!=='game'&&screen!=='home')return true;
  if(screen==='results'){
    e.preventDefault();if(e.repeat||performance.now()-resultsAt<700)return true;
    if(e.code==='Space'){if(resAgain)resAgain();}
    else if(e.key==='Enter'){if(resNext)resNext();else show('home');}
    else if(e.key==='Escape')show('home');
    return true;
  }
  if(screen==='home'&&e.key==='Enter'){e.preventDefault();continueLearning();return true;}
  if(screen==='online'){
    if(e.key==='Enter'){e.preventDefault();if(!$('#o-again').hidden)againRace();else if(!$('#o-fill').hidden)fillRace();return true;}
    if(e.key==='Escape'){leaveRoom();return true;}
    return false;
  }
  if(screen==='auth')return false;
  if(screen==='login'){
    if(/^Digit[1-9]$/.test(e.code)){const p=profiles.list[+e.code.slice(5)-1];if(p){e.preventDefault();login(p.id);}return true;}
    if(e.key==='Enter'){const p=profiles.list.find(x=>x.id===profiles.cur)||profiles.list[0];if(p){e.preventDefault();login(p.id);}else openNewProfile();return true;}
    return true;
  }
  if(screen==='parent'&&e.key==='Escape'){showHub();return true;}
  if(screen==='chess'&&e.key==='Escape'){$('#c-back').click();return true;}
  if(screen==='xq'&&e.key==='Escape'){$('#xq-back').click();return true;}
  if(screen==='code'&&e.key==='Escape'){$('#code-back').click();return true;}
  if(screen==='quiz'&&e.key==='Escape'){$('#q-back').click();return true;}
  if(screen==='build'&&e.key==='Escape'){if($('#s-build').classList.contains('bdfull'))bdFull(false);else $('#bd-back').click();return true;}
  if(screen==='space'&&e.key==='Escape'){if($('#s-space').classList.contains('spfull'))spFull(false);else $('#sp-back').click();return true;}
  if(screen==='bio'&&e.key==='Escape'){$('#bio-back').click();return true;}
  if(screen==='sci'&&e.key==='Escape'){$('#sci-back').click();return true;}
  if(screen==='math'&&e.key==='Escape'){$('#math-back').click();return true;}
  return false;
}

$('#cont').addEventListener('click',e=>{e.currentTarget.blur();continueLearning();});
/* ================= Tài khoản ba mẹ ================= */
let resetToken=null;
function authMode(m){
  ['login','register','forgot','reset'].forEach(x=>{$('#f-'+x).hidden=x!==m;});
  $$('[data-auth]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.auth===m)));
  $('#auth-tabs').hidden=m==='reset';
  $('#a-err').textContent='';$('#a-msg').textContent='';
  const f=$('#f-'+m);const first=f&&f.querySelector('input');if(first&&screen==='auth')setTimeout(()=>first.focus(),0);
}
$$('[data-auth]').forEach(b=>b.addEventListener('click',()=>authMode(b.dataset.auth)));
$('#to-forgot').addEventListener('click',()=>authMode('forgot'));
$('#back-login').addEventListener('click',()=>authMode('login'));
function busy(form,on){form.querySelectorAll('button,input').forEach(x=>x.disabled=on);}
async function submitAuth(form,fn){
  $('#a-err').textContent='';$('#a-msg').textContent='';busy(form,true);
  try{await fn();}catch(e){$('#a-err').textContent=e.message;}
  busy(form,false);
}
$('#f-login').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;submitAuth(f,async()=>{
  const r=await api('POST','/api/auth/login',{email:f.email.value,password:f.password.value});f.password.value='';await afterAuth(r.user);});});
$('#f-register').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;submitAuth(f,async()=>{
  if(f.password.value!==f.password2.value)throw new Error('Hai mật khẩu chưa giống nhau.');
  const r=await api('POST','/api/auth/register',{email:f.email.value,password:f.password.value,consent:f.consent.checked});
  f.password.value='';f.password2.value='';await afterAuth(r.user);});});
$('#f-forgot').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;submitAuth(f,async()=>{
  await api('POST','/api/auth/forgot',{email:f.email.value});
  $('#a-msg').textContent='Nếu email này có tài khoản, chúng tôi đã gửi link đặt lại mật khẩu. Bạn kiểm tra hộp thư (cả mục Spam) nhé.';});});
$('#f-reset').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;submitAuth(f,async()=>{
  if(f.password.value!==f.password2.value)throw new Error('Hai mật khẩu chưa giống nhau.');
  const r=await api('POST','/api/auth/reset',{token:resetToken,password:f.password.value});resetToken=null;f.password.value='';f.password2.value='';await afterAuth(r.user);});});

async function afterAuth(user){
  me=user;uid=user.id;db=true;
  loadProfilesLocal();curPid=null;state=clone(DEFAULTS);
  $('#acct-email').textContent=user.email;$('#fb-admin').hidden=!user.admin;
  setSync('Đang đồng bộ…');
  startRealtime();
  await cloudPullProfiles();
  renderWho();show('login');
  if(!profiles.list.length)openNewProfile();
}
function signedOut(){
  stopAll();if(online)leaveRoomSilently();stopRealtime();
  me=null;uid=null;db=null;curPid=null;profiles={list:[],cur:null,updatedAt:0};state=clone(DEFAULTS);
  syncToggles();renderWho();authMode('login');show('auth');
}
const doLogout=async()=>{try{await api('POST','/api/auth/logout');}catch(e){}signedOut();};
$('#logout').addEventListener('click',doLogout);$('#logout-top').addEventListener('click',doLogout);
$('#f-chpw').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;$('#acct-msg').textContent='';busy(f,true);
  try{await api('POST','/api/auth/password',{oldPassword:f.old.value,newPassword:f.nw.value});f.old.value='';f.nw.value='';$('#acct-msg').textContent='Đã đổi mật khẩu. Các máy khác đã bị đăng xuất.';}
  catch(err){$('#acct-msg').textContent=err.message;}busy(f,false);});
$('#del-acct').addEventListener('click',()=>{$('#f-del').hidden=false;$('#f-del').password.focus();});
$('#f-del').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;$('#acct-msg').textContent='';busy(f,true);
  try{await api('POST','/api/account/delete',{password:f.password.value});
    const pre='bgp:'+uid+':';Object.keys(localStorage).filter(k=>k.startsWith(pre)).forEach(k=>localStorage.removeItem(k));
    signedOut();$('#a-msg').textContent='Tài khoản và toàn bộ dữ liệu của các bé đã được xoá.';}
  catch(err){$('#acct-msg').textContent=err.message;}busy(f,false);});
$('#o-copy').addEventListener('click',async e=>{
  if(!online)return;const link=location.origin+'/#dua-'+online.code,b=e.currentTarget;
  try{await navigator.clipboard.writeText(link);b.textContent='Đã sao chép link';}catch(_){b.textContent=link;}
  setTimeout(()=>{b.textContent='Sao chép link mời bạn';},2500);
});
const AUTH_ERRS={nouser:'Gmail này chưa có tài khoản. Bấm “Đăng ký” trước nhé.',consent:'Ba mẹ hãy tick ô đồng ý trước nhé.',many:'Bạn thử quá nhiều lần. Đợi một lát rồi thử lại.',off:'Chưa dùng được Google. Bạn đăng ký bằng email nhé.',google:'Đăng nhập Google chưa được. Bạn thử lại nhé.',locked:'Tài khoản này đang bị khoá. Ba mẹ hãy liên hệ OplaKid nhé.'};
function setupGoogle(){
  const reg=document.querySelector('[data-google=register]'),cb=$('#f-register').consent;
  const sync=()=>{reg.classList.toggle('off',!cb.checked);reg.href='/auth/google/start?mode=register'+(cb.checked?'&consent=1':'');};
  cb.addEventListener('change',sync);sync();
  reg.addEventListener('click',e=>{if(!cb.checked){e.preventDefault();$('#a-err').textContent=AUTH_ERRS.consent;}});
  api('GET','/api/auth/providers').then(r=>{if(r.google)$$('[data-google]').forEach(a=>a.hidden=false);}).catch(()=>{});
}
async function bootstrap(){
  setupGoogle();
  const params=new URLSearchParams(location.search),rt=params.get('reset'),ae=params.get('auth_err');
  if(ae){try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}show('auth');authMode(ae==='nouser'?'register':'login');$('#a-err').textContent=AUTH_ERRS[ae]||AUTH_ERRS.google;return;}
  if(rt){resetToken=rt;try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}show('auth');authMode('reset');return;}
  try{const r=await api('GET','/api/auth/me');await afterAuth(r.user);}
  catch(e){show('auth');authMode('login');}
}

/* ================= Cờ vua (bộ luật và máy chơi cờ nằm trong chess.js; ván online do máy chủ kiểm tra) ================= */
const OC=window.OplaChess;
const CH_GLYPH={1:'♟',2:'♞',3:'♝',4:'♜',5:'♛',6:'♚'},CH_VS='︎';
const CH_NAME={1:'tốt',2:'mã',3:'tượng',4:'xe',5:'hậu',6:'vua'},CH_VAL={1:1,2:3,3:3,4:5,5:9,6:0};
const CH_START={1:8,2:2,3:2,4:2,5:1};
const CH_LEVEL={1:'Dễ',2:'Vừa',3:'Khó'};
let chessOpen=[];
let cprefs={vs:'bot',level:2,color:'w',tc:10},cg=null,cClockT=null,cNet=null;   // cNet: ván online đang chờ hoặc đang chơi
const chessRec=()=>state.chess||{w:0,l:0,d:0};
const chessElo=()=>{const e=state.chess&&state.chess.elo;return Number.isFinite(e)?e:OC.ELO.START;};
const chessGamesN=()=>(state.chess&&state.chess.n)||0;
const eloTxt=r=>{const t=OC.ELO.tier(r);return t.icon+' '+t.name+' · '+r+' điểm';};
const cFmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const cSide=c=>c===1?'w':'b';

function renderWorldButtons(){
  const r=chessRec(),done=FLAT.filter(x=>state.best[x.u+':'+x.s]).length;
  $('#w-chess-rec').textContent=eloTxt(chessElo())+((r.w+r.l+r.d)?' · Thắng '+r.w+' · Thua '+r.l:'');
  {const x=xqRec();$('#w-xq-rec').textContent=(x.w+x.l+x.d)?'Thắng '+x.w+' · Hoà '+x.d+' · Thua '+x.l:'Chơi với máy, 3 mức';}
  {const n=Object.keys(codeDone()).length;$('#w-code-rec').textContent=n?'Đã xong '+n+'/'+OCD.LEVELS.length+' bài':'Xếp khối lệnh cho robot';}
  $('#w-typing-rec').textContent='Đã xong '+done+'/'+FLAT.length+' bài';
  const sb=(state.qbest||{}).space,sn=spSeenCount();
  const sn2=sciSeenCount(),sb2=(state.qbest||{}).sci;
  {const done=[1,2,3,4,5].filter(g=>(state.qbest||{})['math'+g]!=null).length;$('#w-math-rec').textContent=done?'Đã chơi '+done+'/5 cấp':'Cấp 1 đến Cấp 5, như lớp 1 đến lớp 5';}
  $('#w-sci-rec').textContent=sn2||sb2!=null?'Đã khám phá '+sn2+'/'+OplaScience.TOPICS.length+' chủ đề'+(sb2!=null?' · Đố vui '+sb2+'/10':''):'Nước, lực, cây cối, con vật';
  const bn=bioSeenCount(),bb=(state.qbest||{}).bio;
  $('#w-bio-rec').textContent=bn||bb!=null?'Đã khám phá '+bn+'/'+OplaBody.ORGANS.length+' bộ phận'+(bb!=null?' · Đố vui '+bb+'/10':''):'Cơ thể người';
  $('#w-space-rec').textContent=sn||sb!=null?'Đã khám phá '+sn+'/8 hành tinh'+(sb!=null?' · Đố vui '+sb+'/10':''):'Hệ Mặt Trời và các hành tinh';
}
function showHub(){stopAll();if(online)leaveRoomSilently();chessLeaveGame(true);if(qg&&qg.tick)clearInterval(qg.tick);qg=null;openWorld();}
function showChess(){stopAll();show('chess');if(!cg)renderChessLobby();else{$('#c-lobby').hidden=true;$('#c-game').hidden=false;chessRender();}}
function renderChessLobby(){
  $('#c-lobby').hidden=false;$('#c-game').hidden=true;syncChatWrap();
  const r=chessRec();$('#c-rec').textContent=(r.w+r.l+r.d)?'Em đã thắng '+r.w+' ván, hoà '+r.d+' ván, thua '+r.l+' ván.':'Em chưa chơi ván nào. Chơi thử với máy ở mức Dễ nhé!';
  {const e=chessElo(),t=OC.ELO.tier(e),nx=OC.ELO.nextTier(e),el=$('#c-elo');
    el.textContent='';const b=document.createElement('b');b.textContent=t.icon+' '+t.name+' · '+e+' điểm';
    el.append(b,document.createTextNode(nx?'. Còn '+(nx.min-e)+' điểm nữa lên hạng '+nx.icon+' '+nx.name+'.':'. Em đang ở hạng cao nhất!'));
    const bar=$('#c-elobar');bar.style.width=Math.round(nx?Math.max(0,Math.min(1,(e-t.min)/(nx.min-t.min)))*100:100)+'%';}
  $$('[data-cvs]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cvs===cprefs.vs)));
  $$('[data-clevel]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.clevel===cprefs.level)));
  $$('[data-ccolor]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ccolor===cprefs.color)));
  $$('[data-ctc]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.ctc===cprefs.tc)));
  $$('#c-lobby [data-only]').forEach(el=>{el.hidden=el.dataset.only!==cprefs.vs;});
  const waiting=!!(cNet&&cNet.waiting);renderChessOpen();
  $('#c-play').hidden=waiting;$('#c-wait').hidden=!waiting;
  {const w=$('#c-wait .lede');if(w)w.textContent=cNet&&cNet.friend?'Em đã mời bạn rồi. Đang chờ bạn ấy vào chơi…':'Đang chờ bạn vào chơi… Lời mời đã hiện trong khung trò chuyện ở Khu vui chơi.';}
  $('#c-play').textContent=cprefs.vs==='bot'?'▶ Chơi với máy':'🔎 Tìm bạn chơi cờ';
}
$$('[data-cvs]').forEach(b=>b.addEventListener('click',()=>{cprefs.vs=b.dataset.cvs;$('#c-note').textContent='';renderChessLobby();}));
$$('[data-clevel]').forEach(b=>b.addEventListener('click',()=>{cprefs.level=+b.dataset.clevel;renderChessLobby();}));
$$('[data-ccolor]').forEach(b=>b.addEventListener('click',()=>{cprefs.color=b.dataset.ccolor;renderChessLobby();}));
$$('[data-ctc]').forEach(b=>b.addEventListener('click',()=>{cprefs.tc=+b.dataset.ctc;renderChessLobby();}));
$('#c-play').addEventListener('click',()=>{$('#c-note').textContent='';if(cprefs.vs==='bot')chessStartBot();else chessStartNet();});
$('#w-go-chess').addEventListener('click',goChess);
$('#w-go-typing').addEventListener('click',goTyping);
$('#to-school').addEventListener('click',()=>{if(chessLeaveOk())showHub();});
const chessLeaveOk=()=>!(cg&&!cg.over&&cg.mode==='net'&&cg.started)||confirm('Thoát là đầu hàng đó. Em muốn thoát không?');
$('#c-back').addEventListener('click',()=>{if(!$('#c-game').hidden||(cNet&&cNet.waiting)){if(!chessLeaveOk())return;}showHub();});
$('#brand').addEventListener('click',()=>{if(uid&&curPid&&screen!=='login'&&screen!=='auth'&&chessLeaveOk())showHub();});

/* ----- bắt đầu ván ----- */
function syncChatWrap(){   // khung trò chuyện chung: ở trường (trên danh sách các bạn) và ở phòng chờ cờ vua
  const w=$('#chat-wrap');if(!w)return;
  const inW=screen==='world',inC=screen==='chess'&&!$('#c-lobby').hidden;
  if(inW&&w.parentNode!==$('#s-world'))$('#s-world').insertBefore(w,$('#w-zones'));
  else if(inC&&w.parentNode!==$('#c-lobby'))$('#c-lobby').appendChild(w);
  w.hidden=!(inW||inC);
}
function chessNew(o){
  $('#c-say').hidden=true;$('#c-saylog').innerHTML='';
  cg=Object.assign({pos:OC.Pos.start(),my:1,sel:-1,legal:[],last:null,flip:false,over:false,result:null,sans:[],hint:null,thinking:false,
    clock:null,clockAt:0,t0:performance.now(),names:{w:{nick:'Trắng',av:'⚪'},b:{nick:'Đen',av:'⚫'}},drawOffer:null,boardBuilt:false},o);
  cg.flip=cg.my===-1;
  $('#c-lobby').hidden=true;$('#c-game').hidden=false;$('#c-over').hidden=true;$('#c-promo').hidden=true;syncChatWrap();
  chessBuildBoard();chessRender();
  clearInterval(cClockT);cClockT=setInterval(chessClockTick,250);
}
function chessStartBot(){guardStart(()=>{
  const my=cprefs.color==='r'?(Math.random()<.5?1:-1):cprefs.color==='w'?1:-1;
  const tc=cprefs.tc;
  chessLeaveGame(true);
  chessNew({mode:'bot',my,level:cprefs.level,tc,clock:tc?{w:tc*60000,b:tc*60000}:null,clockAt:performance.now(),
    names:{w:my===1?{nick:myNick(),av:state.avatar}:{nick:'Máy '+CH_LEVEL[cprefs.level],av:'🤖',elo:OC.ELO.BOT[cprefs.level]},b:my===-1?{nick:myNick(),av:state.avatar}:{nick:'Máy '+CH_LEVEL[cprefs.level],av:'🤖',elo:OC.ELO.BOT[cprefs.level]}}});
  if(my===-1)chessBotMove();
});}
function chessStartNet(){guardStart(()=>{
  if(!room||!room.connected()){$('#c-note').textContent='Đang kết nối máy chủ. Em thử lại sau vài giây, hoặc chơi với máy nhé.';return;}
  cNet={waiting:true};room.send({t:'chess.quick',tc:cprefs.tc,elo:chessElo(),n:chessGamesN()});renderChessLobby();
});}
function chessLeaveGame(silent){
  clearInterval(cClockT);cClockT=null;
  if(cNet||(cg&&cg.mode==='net')){if(room&&room.connected())room.send({t:'chess.leave'});}
  cNet=null;cg=null;
  if(!silent){renderChessLobby();}
}
$('#c-wait-cancel').addEventListener('click',()=>{chessLeaveGame(false);});
$('#c-wait-bot').addEventListener('click',()=>{chessLeaveGame(true);cprefs.vs='bot';chessStartBot();});

/* ----- bàn cờ ----- */
function chessBuildBoard(){
  const bd=$('#c-board');bd.innerHTML='';
  for(let i=0;i<64;i++){
    const d=document.createElement('button');d.type='button';d.className='sq';d.dataset.i=String(i);d.setAttribute('role','gridcell');
    d.addEventListener('click',()=>chessClick(+d.dataset.s));bd.appendChild(d);
  }
}
const chessSqName=s=>OC.sqName(s);
function chessRender(){
  if(!cg)return;
  const g=cg,pos=g.pos,bd=$('#c-board'),cells=bd.children;
  const checkSq=!g.over&&pos.inCheck()?pos.kingSq(pos.turn):-1;
  const legalTo=new Map();for(const m of g.legal)legalTo.set(m.t,(legalTo.get(m.t)||0)+1);
  for(let i=0;i<64;i++){
    const s=g.flip?63-i:i,el=cells[i],v=pos.b[s],r=s>>3,f=s&7;
    el.dataset.s=String(s);
    let cls='sq '+((r+f)%2===0?'lt':'dk');
    if(g.last&&(g.last.f===s||g.last.t===s))cls+=' lm';
    if(g.sel===s)cls+=' sel';
    if(s===checkSq)cls+=' chk';
    if(g.hint&&(g.hint.f===s||g.hint.t===s))cls+=' ht';
    if(legalTo.has(s))cls+=v?' lgc':' lg';
    el.className=cls;
    el.textContent=v?CH_GLYPH[Math.abs(v)]+CH_VS:'';
    if(v)el.classList.add(v>0?'pw':'pb');
    const rank=i%8===0?String(8-r):'',file=i>=56?'abcdefgh'[f]:'';
    if(rank)el.dataset.rank=rank;else delete el.dataset.rank;
    if(file)el.dataset.file=file;else delete el.dataset.file;
    el.setAttribute('aria-label',(v?(v>0?'trắng ':'đen ')+CH_NAME[Math.abs(v)]+' ':'ô trống ')+chessSqName(s));
  }
  chessRenderPanels();chessRenderStatus();chessRenderMoves();
  const mine=!g.over&&g.pos.turn===g.my&&!g.thinking&&!(g.mode==='net'&&!g.started);
  $('#c-hint').hidden=g.mode!=='bot';$('#c-undo').hidden=g.mode!=='bot';
  $('#c-draw').hidden=g.mode!=='net';
  $('#c-hint').disabled=!mine;$('#c-undo').disabled=g.over||g.thinking||g.sans.length<(g.my===1?2:3);
  $('#c-resign').hidden=g.over;
  $('#c-draw').disabled=g.over||!!g.drawOffer||g.sans.length<2;
  const dr=$('#c-drawbox');dr.hidden=!(g.mode==='net'&&g.drawOffer&&g.drawOffer!==cSide(g.my)&&!g.over);
}
function chessCaptured(color){   // quân của "color" đã bị ăn
  const cnt={1:0,2:0,3:0,4:0,5:0};
  for(const v of cg.pos.b)if(v&&(v>0?1:-1)===color&&Math.abs(v)<6)cnt[Math.abs(v)]++;
  const out=[];for(const t of [5,4,3,2,1]){for(let k=0;k<Math.max(0,CH_START[t]-cnt[t]);k++)out.push(t);}
  return out;
}
function chessMaterial(){let s=0;for(const v of cg.pos.b)if(v&&Math.abs(v)<6)s+=(v>0?1:-1)*CH_VAL[Math.abs(v)];return s;}
function chessRenderPanels(){
  const g=cg,mat=chessMaterial();
  const fill=(el,color)=>{
    const nm=g.names[cSide(color)],cap=chessCaptured(-color),lead=color===1?mat:-mat;
    el.innerHTML='';
    const av=document.createElement('span');av.className='cav';av.textContent=nm.av;
    const n=document.createElement('span');n.className='cnm';n.textContent=nm.nick+(color===g.my&&g.mode!=='bot'?' (em)':'');
    const eo=color===g.my?chessElo():nm.elo;
    if(Number.isFinite(eo)){const e=document.createElement('span');e.className='celo2';e.textContent=OC.ELO.tier(eo).icon+' '+eo;e.title=OC.ELO.tier(eo).name+', '+eo+' điểm';n.append(' ',e);}
    const c=document.createElement('span');c.className='ccap';c.textContent=cap.map(t=>CH_GLYPH[t]+CH_VS).join('')+(lead>0?' +'+lead:'');
    const k=document.createElement('span');k.className='cclk';k.dataset.c=cSide(color);k.hidden=!g.clock;
    el.append(av,n,c,k);el.classList.toggle('turn',!g.over&&g.pos.turn===color);
  };
  fill($('#c-top'),-g.my);fill($('#c-bot'),g.my);chessClockTick();
}
function chessClockNow(){
  const g=cg;if(!g||!g.clock)return null;
  const c={w:g.clock.w,b:g.clock.b};
  if(!g.over&&(g.mode==='bot'||g.started)){const mv=cSide(g.pos.turn);c[mv]=Math.max(0,c[mv]-(performance.now()-g.clockAt));}
  return c;
}
function chessClockCommit(){const g=cg;if(g&&g.clock){g.clock=chessClockNow();}if(g)g.clockAt=performance.now();}
function chessClockTick(){
  const g=cg;if(!g||!g.clock)return;
  const c=chessClockNow();
  $$('#c-game .cclk').forEach(el=>{const ms=c[el.dataset.c];el.textContent=cFmt(ms);el.classList.toggle('low',ms<20000);});
  if(g.mode==='bot'&&!g.over&&c[cSide(g.pos.turn)]<=0)chessEnd(g.pos.turn===1?'b':'w','timeout');
}
function chessRenderStatus(){
  const g=cg,el=$('#c-status');let t='';
  if(g.over)t=g.resultText||'Ván cờ đã xong.';
  else if(g.mode==='net'&&!g.started)t='Đang chờ bạn vào…';
  else if(g.thinking)t='Máy đang nghĩ…';
  else{
    const my=g.pos.turn===g.my,chk=g.pos.inCheck();
    t=(my?'Đến lượt em ('+(g.my===1?'quân trắng':'quân đen')+')':'Đến lượt '+g.names[cSide(g.pos.turn)].nick)+(chk?'. Chiếu!':'.');
    if(my&&chk)t+=' Vua của em đang bị chiếu, hãy cứu vua.';
  }
  el.textContent=t;el.classList.toggle('chk',!g.over&&g.pos.inCheck());
}
function chessRenderMoves(){
  const ol=$('#c-moves');ol.innerHTML='';
  for(let i=0;i<cg.sans.length;i+=2){
    const li=document.createElement('li');li.textContent=(i/2+1)+'. '+cg.sans[i]+(cg.sans[i+1]?'  '+cg.sans[i+1]:'');ol.appendChild(li);
  }
  ol.scrollTop=ol.scrollHeight;
}

/* ----- đi quân ----- */
function chessClick(s){
  const g=cg;if(!g||g.over||g.thinking||g.pos.turn!==g.my||(g.mode==='net'&&!g.started))return;
  const v=g.pos.b[s],mine=v&&(v>0?1:-1)===g.my;
  if(g.sel>=0){
    const cand=g.legal.filter(m=>m.t===s);
    if(cand.length){
      if(cand[0].pr){chessAskPromo(cand);return;}
      chessPlay(cand[0]);return;
    }
  }
  if(mine&&s!==g.sel){g.sel=s;g.legal=g.pos.legal().filter(m=>m.f===s);g.hint=null;beep(520,.03,'triangle',.04);}
  else{g.sel=-1;g.legal=[];}
  chessRender();
}
function chessAskPromo(cand){
  const box=$('#c-promo'),row=$('#c-promo-row');row.innerHTML='';
  [5,4,3,2].forEach(t=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=CH_GLYPH[t]+CH_VS+' '+CH_NAME[t];
    b.addEventListener('click',()=>{box.hidden=true;const m=cand.find(x=>x.pr===t);if(m)chessPlay(m);});row.appendChild(b);});
  box.hidden=false;
}
function chessSound(m,st){
  if(st==='checkmate')return;
  if(m.cap){beep(300,.09,'triangle',.07);setTimeout(()=>beep(220,.08,'triangle',.06),60);}else beep(430,.05,'triangle',.05);
}
function chessPlay(m){
  const g=cg;
  g.sel=-1;g.legal=[];g.hint=null;$('#c-promo').hidden=true;
  const san=g.pos.san(m),from=chessSqName(m.f),to=chessSqName(m.t);
  chessClockCommit();g.pos.make(m);g.sans.push(san);g.last={f:m.f,t:m.t};
  const st=g.pos.status();
  chessSound(m,st);
  if(g.mode==='net'){
    room.send({t:'chess.move',from,to,pr:m.pr?'qrbn'[[5,4,3,2].indexOf(m.pr)]:undefined});
    chessRender();return;
  }
  if(st==='checkmate'){chessRender();chessEnd(cSide(-g.pos.turn),'checkmate');return;}
  if(st){chessRender();chessEnd('d',st);return;}
  chessRender();
  chessBotMove();
}
function chessBotMove(){
  const g=cg;if(!g||g.over||g.mode!=='bot')return;
  g.thinking=true;chessRender();
  setTimeout(()=>{
    if(cg!==g||g.over)return;
    const m=OC.bestMove(g.pos,g.level);g.thinking=false;
    if(!m){chessRender();return;}
    const san=g.pos.san(m);chessClockCommit();g.pos.make(m);g.sans.push(san);g.last={f:m.f,t:m.t};
    const st=g.pos.status();chessSound(m,st);chessRender();
    if(st==='checkmate')chessEnd(cSide(-g.pos.turn),'checkmate');else if(st)chessEnd('d',st);
  },380+Math.random()*320);
}
$('#c-hint').addEventListener('click',()=>{
  const g=cg;if(!g||g.over||g.thinking||g.pos.turn!==g.my)return;
  const m=OC.bestMove(g.pos,3);if(m){g.hint={f:m.f,t:m.t};g.sel=-1;g.legal=[];chessRender();$('#c-status').textContent='Gợi ý: thử đi quân ở ô sáng vàng nhé.';}
});
$('#c-undo').addEventListener('click',()=>{
  const g=cg;if(!g||g.mode!=='bot'||g.over||g.thinking||g.pos.turn!==g.my||g.sans.length<(g.my===1?2:3))return;
  chessClockCommit();
  for(let k=0;k<2;k++){g.pos.undo();g.sans.pop();}
  g.last=g.pos.stack.length?{f:g.pos.stack[g.pos.stack.length-1].m.f,t:g.pos.stack[g.pos.stack.length-1].m.t}:null;
  chessClockCommit();g.sel=-1;g.legal=[];g.hint=null;chessRender();
});
$('#c-flip').addEventListener('click',()=>{if(cg){cg.flip=!cg.flip;chessRender();}});
$('#c-resign').addEventListener('click',()=>{
  const g=cg;if(!g||g.over)return;
  if(!confirm('Em muốn đầu hàng ván này không?'))return;
  if(g.mode==='net'){if(g.started)room.send({t:'chess.resign'});else chessLeaveGame(false);}
  else chessEnd(g.my===1?'b':'w','resign');
});
$('#c-draw').addEventListener('click',()=>{if(cg&&cg.mode==='net'&&!cg.over){room.send({t:'chess.draw',a:'offer'});$('#c-status').textContent='Em đã xin hoà. Chờ bạn trả lời nhé.';}});
$('#c-draw-yes').addEventListener('click',()=>{room.send({t:'chess.draw',a:'accept'});});
$('#c-draw-no').addEventListener('click',()=>{room.send({t:'chess.draw',a:'decline'});});

/* ----- kết thúc ván ----- */
function chessEnd(winner,reason,ratings){
  const g=cg;if(!g||g.over)return;
  g.over=true;g.sel=-1;g.legal=[];g.hint=null;
  const meW=cSide(g.my),res=winner==='d'?'d':winner===meW?'w':'l';
  const R=OC.REASONS[reason]||reason,aborted=reason==='aborted'||g.sans.length<2;
  g.resultText=aborted?'Ván cờ bị huỷ vì chưa đi đủ nước, không tính điểm.':res==='w'?'Em thắng rồi! ('+R+') 🎉':res==='l'?'Em thua rồi ('+R+'). Lần sau em sẽ giỏi hơn!':'Hoà cờ ('+R+').';
  let eloLine='';
  if(!aborted){
    const r=state.chess=Object.assign({w:0,l:0,d:0,elo:OC.ELO.START,n:0},state.chess);
    if(!(g.mode==='net'&&reason==='abandoned'&&res==='l'))r[res==='w'?'w':res==='l'?'l':'d']++;
    const before=chessElo();let after=before;
    if(g.mode==='net'&&ratings&&ratings[meW])after=ratings[meW].after;
    else if(g.mode==='bot')after=Math.max(OC.ELO.MIN,before+OC.ELO.delta(before,OC.ELO.BOT[g.level],res==='w'?1:res==='d'?.5:0,0,16));
    r.elo=after;r.n=(r.n||0)+1;
    const d=after-before,t0=OC.ELO.tier(before),t1=OC.ELO.tier(after);
    eloLine='Điểm Elo: '+(d>=0?'+':'')+d+' ('+before+' → '+after+')'+(t1.name!==t0.name?(after>before?'. Lên hạng '+t1.icon+' '+t1.name+'! 🎉':'. Xuống hạng '+t1.icon+' '+t1.name+'.'):'.');
    g.elo={before,after};
    const secs=Math.max(5,(performance.now()-g.t0)/1000);
    record({unit:'chess',step:g.mode==='bot'?'Máy '+CH_LEVEL[g.level]:'Bạn online',acc:1,wpm:0,chars:0,errs:0,secs});
    updateLobbyPresence();
  }else save();
  if(res==='w'&&!aborted){beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);cheer(3);}
  else if(res==='d'||aborted){beep(520,.15,'sine',.06);}
  else{beep(260,.2,'triangle',.06);setTimeout(()=>beep(200,.25,'triangle',.06),150);}
  chessRender();
  $('#c-over-title').textContent=aborted?'Ván cờ bị huỷ':res==='w'?'Em thắng! 🎉':res==='l'?'Em thua rồi':'Hoà cờ';
  $('#c-over-sub').textContent=g.resultText;
  $('#c-over-elo').textContent=eloLine;$('#c-over-elo').hidden=!eloLine;
  $('#c-over').hidden=false;
}
$('#c-again').addEventListener('click',()=>{
  const g=cg;if(!g)return;
  if(g.mode==='bot'){chessLeaveGame(true);chessStartBot();}
  else{chessLeaveGame(true);cNet=null;chessStartNet();showChess();}
});
$('#c-lobbybtn').addEventListener('click',()=>{chessLeaveGame(false);});

/* ----- ván online: nhận trạng thái từ máy chủ ----- */
function chessBuildSay(list){
  const box=$('#c-saypick');box.innerHTML='';
  list.forEach((txt,id)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=txt;
    b.addEventListener('click',e=>{e.currentTarget.blur();const now=performance.now();if(!cg||cg.mode!=='net'||now<cg.sayCool)return;cg.sayCool=now+1200;room.send({t:'chess.say',id});});box.appendChild(b);});
}
function chessSayLog(side,id){
  const g=cg;if(!g||!g.sayList)return;const t=g.sayList[id];if(!t)return;
  const log=$('#c-saylog'),d=document.createElement('div');d.className='saymsg'+(side===cSide(g.my)?' me':'');
  const nm=document.createElement('b');nm.textContent=(g.names[side]?g.names[side].nick:'Bạn')+': ';d.append(nm,document.createTextNode(t));log.appendChild(d);
  while(log.children.length>6)log.removeChild(log.firstChild);log.scrollTop=log.scrollHeight;
  if(side!==cSide(g.my))beep(660,.05,'sine',.05);
}
function onChessMsg(m){
  if(m.t==='chess.say'){chessSayLog(m.side,m.id);return;}
  if(m.t==='chess.open'){chessOpen=Array.isArray(m.list)?m.list.filter(x=>x&&typeof x.id==='string'):[];if(screen==='chess'&&!$('#c-lobby').hidden)renderChessOpen();renderChat();return;}
  if(m.t==='chess.error'){$('#c-note').textContent=m.text||'';if(cg&&cg.mode==='net'){chessResync();$('#c-status').textContent=m.text||'';}return;}
  if(m.t==='chess.left'){
    if(cNet&&cNet.waiting&&!cg){cNet=null;if(screen==='chess')renderChessLobby();if(m.why==='wait')$('#c-note').textContent='Chưa có bạn nào vào chơi. Em thử lại hoặc chơi với máy nhé.';}
    return;
  }
  if(m.t!=='chess'||!m.g)return;
  const s=m.g;
  if(s.status==='waiting'){
    if(!cg){cNet={waiting:true,id:s.id};if(screen==='chess')renderChessLobby();}
    return;
  }
  const first=!cg||cg.mode!=='net'||cg.id!==s.id;
  if(first){
    cNet={id:s.id};
    if(screen!=='chess')show('chess');
    chessNew({mode:'net',id:s.id,my:s.you==='b'?-1:1,started:true,tc:s.tc});
  }
  chessApplySnap(s);
}
function chessApplySnap(s){
  const g=cg,pos=OC.Pos.start();
  if(Array.isArray(s.says)&&!g.sayList){g.sayList=s.says;g.sayCool=0;chessBuildSay(s.says);$('#c-saylog').innerHTML='';$('#c-say').hidden=false;}
  for(const u of s.moves){const mv=pos.fromUci(u);if(!mv)return;pos.make(mv);}
  const prevN=g.sans.length;
  g.snap=s;g.pos=pos;g.sans=s.sans.slice();g.names={w:s.white||g.names.w,b:s.black||g.names.b};
  g.last=s.lastMove?{f:OC.sqIdx(s.lastMove.from),t:OC.sqIdx(s.lastMove.to)}:null;
  g.sel=-1;g.legal=[];g.hint=null;g.drawOffer=s.drawOffer;
  g.clock=s.tc?{w:s.clocks.w,b:s.clocks.b}:null;g.clockAt=performance.now();
  if(s.moves.length>prevN&&pos.turn===g.my&&pos.stack.length)chessSound(pos.stack[pos.stack.length-1].m,null);
  chessRender();
  if(s.status==='over'&&!g.over&&s.result)chessEnd(s.result.winner,s.result.reason,s.result.ratings);
}
function chessResync(){const g=cg;if(!g||g.mode!=='net'||!g.snap)return;chessApplySnap(g.snap);}
function chessJoinFromChat(rid){guardStart(()=>{
  if(!room||!room.connected())return;
  if(cg&&cg.mode==='net'&&!cg.over){return;}
  cprefs.vs='net';cNet={waiting:false};show('chess');renderChessLobby();$('#c-note').textContent='';room.send({t:'chess.join',id:rid,elo:chessElo(),n:chessGamesN()});
});}

function renderChessOpen(){
  const ol=$('#c-open');if(!ol)return;ol.innerHTML='';
  const mine=cNet&&cNet.id,list=chessOpen.filter(x=>x.id!==mine);
  if(!list.length){const li=document.createElement('li');li.className='pubrace none';li.textContent='Chưa có bạn nào đang chờ. Bấm "Tìm bạn chơi cờ", các bạn khác sẽ thấy lời mời của em.';ol.appendChild(li);return;}
  list.forEach(x=>{const li=document.createElement('li');li.className='pubrace';
    const b=document.createElement('b');b.textContent=String(x.av||'🙂').slice(0,8)+' '+String(x.nick||'Một bạn').slice(0,12);
    const tm=document.createElement('span');tm.className='need';tm.style.color='var(--muted)';tm.textContent=(Number.isFinite(x.elo)?OC.ELO.tier(x.elo).icon+' '+x.elo+' điểm · ':'')+(x.tc?x.tc+' phút':'Không tính giờ');
    const go=document.createElement('button');go.type='button';go.className='chip go';go.textContent='Chơi cờ';go.addEventListener('click',()=>chessJoinFromChat(x.id));
    li.append(b,tm,go);ol.appendChild(li);});
}

/* ================= Đố vui: trắc nghiệm và ô chữ, tiếng Anh và tiếng Việt, ba mức từ dễ tới khó ================= */
const parseQ=t=>t.trim().split('\n').map(l=>{const a=l.split('|');return {q:a[0],a:a[1],w:[a[2],a[3],a[4]],l:+a[5]};});
const QE=parseQ(`What color is the sun?|yellow|blue|green|purple|1
How many legs does a dog have?|four|two|six|eight|1
A cat says ...|meow|moo|quack|woof|1
We drink ...|water|chair|book|shoe|1
Which one is a fruit?|apple|table|pencil|shirt|1
Which animal can fly?|bird|fish|cow|pig|1
What is 2 + 3?|five|four|six|seven|1
The opposite of big is ...|small|tall|fast|hot|1
I see with my ...|eyes|ears|nose|hands|1
A ... gives us milk.|cow|duck|frog|bee|1
We wear ... on our feet.|shoes|a hat|gloves|a scarf|1
What color is grass?|green|pink|white|gray|1
Which one is a pet?|dog|lion|tiger|wolf|1
Ice is ...|cold|hot|warm|dry|1
The moon comes out at ...|night|noon|morning|lunch|1
A ... has wheels.|car|egg|leaf|cup|1
We sleep in a ...|bed|bag|box|bus|1
Which shape is round?|circle|square|triangle|star|1
Bees make ...|honey|milk|bread|rice|1
Hello! How are you?|I am fine.|It is red.|Yes, a cat.|Two apples.|1
What is your name?|My name is Mai.|I am seven.|It is a dog.|Yes, I do.|1
How old are you?|I am eight.|I am fine.|It is blue.|My name is Nam.|1
She ... a book.|reads|read|reading|readings|2
I ... a student.|am|is|are|be|2
They ... playing football.|are|is|am|be|2
There ... three cats.|are|is|am|be|2
He ... to school by bus.|goes|go|going|gone|2
Where do fish live?|in water|in a tree|in a car|in a bag|2
The plural of "child" is ...|children|childs|childes|childen|2
The day after Monday is ...|Tuesday|Sunday|Friday|Wednesday|2
How many days are in a week?|seven|five|ten|twelve|2
Which month comes after March?|April|May|June|February|2
You use a ... to write.|pen|spoon|plate|shoe|2
My mother's sister is my ...|aunt|uncle|cousin|brother|2
I brush my teeth ... the morning.|in|on|at|under|2
The cat is ... the table.|under|have|and|eat|2
Which word is a verb?|run|happy|blue|table|2
Which word is an adjective?|tall|jump|book|quickly|2
The past of "go" is ...|went|goed|gone|going|2
A person who teaches is a ...|teacher|doctor|farmer|driver|2
A ... helps sick people.|doctor|baker|pilot|singer|2
We use an umbrella when it is ...|rainy|sunny|hot|dry|2
What is 12 + 8?|twenty|eighteen|fifteen|twenty-two|2
Which one is a vegetable?|carrot|banana|cake|milk|2
Which animal is the biggest?|elephant|cat|dog|mouse|2
If it rains, we ... stay at home.|will|did|are|has|3
She has lived here ... 2020.|since|for|during|while|3
He is ... than his brother.|taller|more tall|tallest|most tall|3
I have ... apples than you.|more|most|many|much|3
Which sentence is correct?|She doesn't like milk.|She don't like milk.|She not like milk.|She no likes milk.|3
The book ... by many children.|is read|reads|is reading|has read|3
The opposite of "ancient" is ...|modern|old|dirty|slow|3
A synonym of "big" is ...|large|tiny|short|thin|3
"Beautiful" means ...|very pretty|very small|very cold|very fast|3
Which word has a silent "k"?|knee|king|kite|key|3
Which word is a pronoun?|they|run|green|under|3
Which word rhymes with "light"?|night|lamp|fish|ball|3
The plural of "mouse" is ...|mice|mouses|mices|mousies|3
A baby cat is called a ...|kitten|puppy|calf|lamb|3
What is the capital of England?|London|Paris|Rome|Tokyo|3
We live on the planet ...|Earth|Mars|Venus|Jupiter|3
Water freezes at ... degrees Celsius.|0|10|50|100|3
Which one is a mammal?|whale|shark|trout|crab|3
A word that describes a verb is an ...|adverb|noun|pronoun|article|3
"I'm" is short for ...|I am|I will|I have|I do|3
"Delicious" means very ...|tasty|noisy|heavy|late|3
The sun rises in the ...|east|west|north|south|3
Which one is a continent?|Asia|France|Tokyo|Nile|3
What color is a banana?|yellow|blue|red|black|1
What color is snow?|white|green|brown|pink|1
How many eyes do you have?|two|one|three|five|1
A fish lives in ...|water|a nest|a tree|a bed|1
We eat soup with a ...|spoon|pen|key|book|1
Which one is a color?|red|run|jump|eat|1
A ... says quack.|duck|dog|cat|cow|1
I hear with my ...|ears|eyes|nose|feet|1
Which animal has a very long neck?|giraffe|rabbit|frog|snake|1
Which one is a day of the week?|Monday|April|winter|morning|1
We use scissors to cut ...|paper|water|air|milk|1
How many fingers are on one hand?|five|four|six|ten|1
Which one is a toy?|ball|bread|rice|soap|1
A baby dog is a ...|puppy|kitten|calf|chick|1
What is 5 + 4?|nine|eight|ten|seven|2
The opposite of "hot" is ...|cold|warm|dry|sunny|2
She ... a cat.|has|have|are|do|2
What falls from the clouds when it rains?|water|sand|leaves|stones|2
Which one is a season?|summer|Monday|morning|Sunday|2
"Big" and "large" mean ...|the same|the opposite|a number|a color|2
Which word is a noun?|table|quickly|run|happy|2
Which letter is a vowel?|E|B|D|T|2
My father's brother is my ...|uncle|aunt|cousin|sister|2
What do you say in the morning?|Good morning!|Good night!|Goodbye!|Sorry!|2
Which animal lives on a farm?|sheep|tiger|panda|monkey|2
How many months are in a year?|twelve|ten|eleven|thirteen|2
The plural of "dog" is ...|dogs|doges|dogies|dogen|2
Which one is a shape?|circle|banana|pencil|window|2
Which word is spelled correctly?|friend|freind|frend|frined|3
The past of "eat" is ...|ate|eated|eaten|eating|3
The opposite of "always" is ...|never|often|usually|sometimes|3
"Enormous" means ...|very big|very small|very old|very slow|3
What is the capital of Vietnam?|Hanoi|Hue|Da Nang|Can Tho|3
Which planet is closest to the Sun?|Mercury|Venus|Earth|Mars|3
A group of fish is called a ...|school|herd|flock|pack|3
An animal that eats only plants is a ...|herbivore|carnivore|predator|hunter|3
The word "quickly" is an ...|adverb|adjective|noun|article|3
The past of "buy" is ...|bought|buyed|boughten|buying|3
He is the ... student in the class.|best|good|well|more good|3
Which word means the same as "begin"?|start|stop|finish|end|3
I look forward ... meeting you.|to|at|on|for|3
Which one is a synonym of "happy"?|glad|sad|angry|tired|3`);
const QV=parseQ(`Con vật nào kêu "gâu gâu"?|con chó|con mèo|con gà|con vịt|1
Quả nào có màu vàng?|quả chuối|quả cà chua|quả nho|quả dâu|1
Mặt trời mọc ở hướng nào?|hướng đông|hướng tây|hướng nam|hướng bắc|1
Một tuần có mấy ngày?|bảy ngày|năm ngày|mười ngày|ba ngày|1
Con gì có cái vòi dài?|con voi|con mèo|con thỏ|con gà|1
Mùa nào nóng nhất?|mùa hè|mùa đông|mùa xuân|mùa thu|1
Chữ cái đứng sau chữ "a" trong bảng chữ cái là chữ nào?|ă|b|c|d|1
Con vật nào sống dưới nước?|con cá|con chó|con gà|con bò|1
Em dùng gì để viết chữ?|cái bút|cái thìa|đôi đũa|cái bát|1
Ban đêm trên trời có gì?|trăng và sao|mặt trời|cầu vồng|nắng vàng|1
Con gà trống gáy vào lúc nào?|sáng sớm|nửa đêm|buổi trưa|buổi tối|1
Lá cây thường có màu gì?|xanh lá|đỏ|tím|đen|1
Quả nào có vỏ gai?|quả mít|quả chuối|quả cam|quả nho|1
Em dùng mắt để làm gì?|nhìn|nghe|ngửi|nếm|1
Em dùng tai để làm gì?|nghe|nhìn|ngửi|chạy|1
Con vật nào được gọi là "chúa sơn lâm"?|con hổ|con gà|con ếch|con cua|1
Bà ngoại là mẹ của ai?|mẹ|ba|chú|anh|1
Từ trái nghĩa với "to" là gì?|nhỏ|cao|dài|nặng|1
Con vật nào biết bay?|con chim|con cá|con ốc|con bò|1
Một năm có mấy mùa?|bốn mùa|hai mùa|ba mùa|năm mùa|1
Giữa lá cờ Việt Nam có hình gì?|ngôi sao vàng|mặt trăng|con rồng|bông hoa|1
Đồ chơi nào thường có ở Tết Trung thu?|đèn ông sao|pháo hoa|cây mai|bánh chưng|1
Con vật nào đẻ trứng?|con gà|con chó|con mèo|con bò|1
"Có công mài sắt, có ngày nên ___"|kim|dao|cơm|nhà|2
"Uống nước nhớ ___"|nguồn|sông|bình|ly|2
"Ăn quả nhớ kẻ trồng ___"|cây|vườn|đất|hoa|2
"Gần mực thì đen, gần đèn thì ___"|rạng|tối|mờ|xanh|2
"Ba cây chụm lại nên hòn ___ cao"|núi|đá|cây|nhà|2
Từ nào chỉ con vật?|con trâu|cái bàn|quả cam|bông hoa|2
Từ nào chỉ đồ dùng học tập?|thước kẻ|con mèo|cái nồi|quả bóng|2
Từ đồng nghĩa với "chăm chỉ" là ...|siêng năng|lười biếng|nhút nhát|vội vàng|2
Từ trái nghĩa với "buồn" là ...|vui|khóc|mệt|giận|2
Từ trái nghĩa với "nhanh" là ...|chậm|mạnh|cao|xa|2
Thủ đô của Việt Nam là gì?|Hà Nội|Huế|Đà Nẵng|Cần Thơ|2
Sông nào chảy qua Hà Nội?|sông Hồng|sông Hương|sông Cửu Long|sông Đồng Nai|2
Đảo lớn nhất Việt Nam là ...|Phú Quốc|Cát Bà|Côn Đảo|Lý Sơn|2
Vịnh Hạ Long thuộc tỉnh nào?|Quảng Ninh|Hải Phòng|Nghệ An|Khánh Hòa|2
7 x 3 = ?|21|24|18|27|2
36 : 6 = ?|6|5|7|9|2
Một giờ có bao nhiêu phút?|60 phút|30 phút|100 phút|24 phút|2
Một ngày có bao nhiêu giờ?|24 giờ|12 giờ|60 giờ|30 giờ|2
Bộ phận nào của cây hút nước?|rễ|lá|hoa|quả|2
Nước sôi ở bao nhiêu độ C?|100 độ|50 độ|0 độ|200 độ|2
Hành tinh chúng ta đang sống tên là gì?|Trái Đất|Sao Hỏa|Mặt Trăng|Sao Kim|2
Tết Nguyên đán có loại bánh nào?|bánh chưng|bánh trung thu|bánh xèo|bánh mì|2
"Ếch ngồi đáy giếng" nói về người ...|hiểu biết hạn hẹp|rất giỏi bơi|thích nuôi ếch|sống dưới nước|3
"Đi một ngày đàng, học một ___ khôn"|sàng|ngày|điều|bài|3
"Học ăn, học nói, học gói, học ___"|mở|đi|chạy|cười|3
Từ nào là từ láy?|lấp lánh|bàn ghế|học sinh|quần áo|3
Từ nào là từ ghép?|bàn ghế|long lanh|xinh xắn|lung linh|3
Câu nào dùng dấu chấm hỏi đúng?|Bạn tên là gì?|Bạn tên là gì.|Bạn tên là gì!|Bạn tên là gì,|3
"Xinh đẹp" thuộc loại từ nào?|tính từ|động từ|danh từ|đại từ|3
"Chạy" thuộc loại từ nào?|động từ|tính từ|danh từ|đại từ|3
"Học sinh" thuộc loại từ nào?|danh từ|động từ|tính từ|quan hệ từ|3
Tập truyện thơ "Truyện Kiều" do ai sáng tác?|Nguyễn Du|Nguyễn Trãi|Tố Hữu|Nam Cao|3
Ngày Quốc khánh của Việt Nam là ngày nào?|2 tháng 9|30 tháng 4|1 tháng 5|20 tháng 11|3
Đỉnh núi cao nhất Việt Nam là ...|Fansipan|Bà Đen|Ngọc Linh|Yên Tử|3
Chợ nổi nổi tiếng ở miền nào?|miền Tây|miền Bắc|Tây Nguyên|miền Trung|3
15 x 4 = ?|60|45|50|64|3
Hình vuông có cạnh 5 cm. Chu vi là ...|20 cm|10 cm|25 cm|15 cm|3
Số nào chia hết cho 5?|35|32|41|28|3
Số lớn nhất có hai chữ số là ...|99|98|100|90|3
Một nửa của 18 là ...|9|8|6|12|3
Từ trái nghĩa với "dũng cảm" là ...|nhút nhát|mạnh mẽ|thông minh|vui vẻ|3
Từ đồng nghĩa với "to lớn" là ...|khổng lồ|nhỏ bé|thấp bé|ngắn ngủi|3
Con vật nào thuộc loài thú?|con cá voi|con cá mập|con cá rô|con tôm|3
Con vật nào kêu "meo meo"?|con mèo|con chó|con gà|con bò|1
Quả nào có màu đỏ?|quả cà chua|quả chuối|lá cây|quả dưa chuột|1
Bầu trời ban ngày thường có màu gì?|màu xanh|màu đen|màu nâu|màu hồng|1
Mùa nào lạnh nhất?|mùa đông|mùa hè|mùa thu|mùa xuân|1
Em đánh răng bằng gì?|bàn chải|cái lược|cái thìa|cái khăn|1
Em đựng sách vở trong cái gì?|cái cặp|cái nồi|cái chảo|cái giỏ cá|1
Con vật nào sống trên cây và thích ăn chuối?|con khỉ|con cá|con rùa|con cua|1
Con vật nào có hai chân và biết gáy?|con gà trống|con chó|con mèo|con cá|1
Cầu vồng có mấy màu?|bảy màu|hai màu|ba màu|mười màu|1
Em rửa tay bằng gì cho sạch?|nước và xà phòng|cát|bùn|dầu|1
Đèn giao thông màu nào báo phải dừng lại?|đèn đỏ|đèn xanh|đèn trắng|đèn tím|1
Em ngủ ở trên cái gì?|cái giường|cái bàn|cái ghế|cái tủ|1
"Chị ngã, em ___"|nâng|cười|chạy|ngồi|2
"Lá lành đùm lá ___"|rách|vàng|xanh|to|2
"Có chí thì ___"|nên|hỏng|thôi|buồn|2
"Thương người như thể thương ___"|thân|nhà|ta|bạn|2
Ngày Quốc tế Thiếu nhi là ngày nào?|1 tháng 6|1 tháng 5|20 tháng 11|8 tháng 3|2
Ngày Nhà giáo Việt Nam là ngày nào?|20 tháng 11|8 tháng 3|1 tháng 6|2 tháng 9|2
Ngày Quốc tế Phụ nữ là ngày nào?|8 tháng 3|1 tháng 6|2 tháng 9|30 tháng 4|2
Cố đô Huế nằm ở miền nào?|miền Trung|miền Bắc|miền Nam|Tây Nguyên|2
Cầu Rồng nằm ở thành phố nào?|Đà Nẵng|Hà Nội|Cần Thơ|Hải Phòng|2
Chùa Một Cột ở thành phố nào?|Hà Nội|Huế|Đà Nẵng|Cần Thơ|2
Từ nào chỉ màu sắc?|xanh lam|chạy nhảy|nhanh nhẹn|to lớn|2
Từ nào chỉ hoạt động?|chạy|xinh|đỏ|cao|2
8 x 7 = ?|56|54|63|48|2
72 : 8 = ?|9|8|7|12|2
Nước đá tan ra thì thành gì?|nước|khói|cát|đất|2
Cây cần gì để lớn lên?|nước và ánh sáng|đá và cát|dầu và lửa|giấy và kéo|2
"Tay làm hàm ___"|nhai|nghỉ|đau|ngủ|3
"Nhanh như ___"|cắt|rùa|ốc|trâu|3
"Khỏe như ___"|voi|thỏ|mèo|gà|3
"Đen như ___"|than|tuyết|sữa|bông|3
Từ nào là danh từ?|cái bàn|chạy|đẹp|nhanh|3
Từ nào là tính từ?|xinh xắn|đọc|quyển vở|ngôi nhà|3
Trong câu "Mẹ em đang nấu cơm.", từ nào chỉ hoạt động?|nấu|mẹ|em|cơm|3
Ai đã nhổ tre đánh giặc Ân trong truyện cổ tích?|Thánh Gióng|Sơn Tinh|Chử Đồng Tử|Lạc Long Quân|3
Ai đã làm ra bánh chưng dâng vua Hùng?|Lang Liêu|Sơn Tinh|Thánh Gióng|Mai An Tiêm|3
Ai là người trồng ra quả dưa hấu trong truyện cổ tích?|Mai An Tiêm|Lang Liêu|Thạch Sanh|Chử Đồng Tử|3
Trong truyện Thạch Sanh, vật nào ăn mãi không hết?|niêu cơm|cây đàn|cung tên|chiếc rìu|3
Biển Đông nằm ở phía nào của Việt Nam?|phía Đông|phía Tây|phía Bắc|phía Nam|3
Nước nào ở phía bắc, giáp Việt Nam?|Trung Quốc|Lào|Campuchia|Thái Lan|3
Hình chữ nhật dài 6 cm, rộng 4 cm. Chu vi là ...|20 cm|10 cm|24 cm|14 cm|3
Hình chữ nhật dài 7 cm, rộng 3 cm. Diện tích là ...|21 cm²|20 cm²|10 cm²|24 cm²|3
Số nào chia hết cho 2?|48|45|37|51|3`);
/* ô chữ: đáp án|gợi ý (mức tính theo độ dài đáp án) */
const parseX=t=>t.trim().split('\n').map(l=>{const a=l.split('|');return {w:a[0],c:a[1]};});
const XE=parseX(`CAT|A pet that says meow
DOG|A pet that says woof
SUN|It shines in the day
RED|The color of an apple
PIG|A farm animal that likes mud
HAT|You wear it on your head
BED|You sleep on it
BUS|You ride it to school
EGG|A hen lays it
COW|It gives us milk
EYE|You see with it
EAR|You hear with it
MOON|It shines at night
BLUE|The color of the sky
FISH|It swims in water
BIRD|It can fly
BOOK|You read it
MILK|A cow gives it
HAND|You have five fingers on it
DUCK|It says quack
BALL|You kick or throw it
TREE|It has leaves and a trunk
CAKE|A sweet food for birthdays
APPLE|A red or green fruit
HORSE|You can ride this animal
TIGER|A big orange cat with stripes
LEMON|A sour yellow fruit
WATER|You drink it
GREEN|The color of grass
SCHOOL|Children learn here
FLOWER|A rose is one
MOTHER|Your mom
FATHER|Your dad
SISTER|A girl in your family
ORANGE|A fruit and a color
YELLOW|The color of a banana
PENCIL|You write with it
TEACHER|She helps you learn
WINTER|The coldest season
SUMMER|The hottest season
RABBIT|A fluffy animal with long ears
MONKEY|It loves bananas
GARDEN|You grow flowers here
WINDOW|You look through it
KITCHEN|You cook in this room
BANANA|A long yellow fruit
BROTHER|A boy in your family
ELEPHANT|The biggest land animal
BUTTERFLY|An insect with colorful wings
HOSPITAL|A doctor works here
LIBRARY|You borrow books here
MOUNTAIN|A very high hill
RAINBOW|It has seven colors after rain
COMPUTER|You type on it
DINOSAUR|A giant animal from long ago
TELEPHONE|You call people with it
UMBRELLA|You open it when it rains
SANDWICH|Bread with cheese or ham
CHOCOLATE|A sweet brown treat
YESTERDAY|The day before today
TOMORROW|The day after today
VEGETABLE|A carrot is one
AIRPLANE|It flies in the sky
PLAYGROUND|Children play here
BIRTHDAY|The day you were born
FOOTBALL|Players kick this ball
SHOULDER|It is between your neck and arm
PRINCESS|A king's daughter
KANGAROO|An animal from Australia that jumps
CALENDAR|It shows days and months
BREAD|We eat it with butter
CHAIR|You sit on it
CLOCK|It shows the time
RIVER|Water that flows to the sea
SHEEP|A farm animal with wool
SNAKE|A long animal with no legs
TRAIN|It runs on rails
SPOON|You eat soup with it
SHOE|You wear it on your foot
FROG|A green animal that jumps and says ribbit`);
const XV=parseX(`MEO|Con vật kêu meo meo
CHO|Con vật trung thành, kêu gâu gâu
GA|Con vật gáy ò ó o
CA|Con vật bơi dưới nước
BAN|Em ngồi học ở cái ... này
BUT|Em dùng nó để viết
MAT|Em nhìn bằng cái này
TAI|Em nghe bằng cái này
NHA|Nơi em ở cùng ba mẹ
MUA|Nước rơi từ mây xuống
SAO|Lấp lánh trên trời đêm
HOA|Hồng, cúc, lan đều là loài này
CAY|Có rễ, thân và lá
BO|Con vật cho sữa
VIT|Con vật kêu cạp cạp
XE|Có bánh để đi
AO|Em mặc nó
THO|Con vật có đôi tai dài
KHI|Con vật leo cây, thích ăn chuối
VOI|Con vật có vòi dài
HO|Chúa sơn lâm
CUA|Con vật bò ngang
ECH|Con vật nhảy trên lá sen
TOM|Con vật nhỏ sống dưới nước, có râu
DEN|Màu của than
DO|Màu của lá cờ Tổ quốc
TAY|Em có hai cái này để cầm
CHAN|Em có hai cái này để đi
MUI|Em ngửi bằng cái này
SACH|Em đọc cái này để học
TRANG|Nó sáng vào ban đêm
NUOC|Em uống nó mỗi ngày
GAO|Nấu thành cơm
GIO|Thổi làm lá bay
MAY|Trắng bồng bềnh trên trời
TRUONG|Nơi em đến học mỗi ngày
THUOC|Cái dùng để kẻ đường thẳng
CHUOI|Quả vàng dài, khỉ rất thích
XOAI|Quả vàng ngọt, chín vào mùa hè
CHUOT|Con vật mà mèo hay bắt
TRAU|Con vật giúp bác nông dân cày ruộng
BONG|Em đá cái này ở sân
XANH|Màu của lá cây
VANG|Màu của ngôi sao trên cờ
MIENG|Em ăn bằng cái này
HANOI|Thủ đô của Việt Nam
SAIGON|Tên cũ của Thành phố Hồ Chí Minh
DANANG|Thành phố có cầu Rồng bên sông Hàn
FANSIPAN|Đỉnh núi cao nhất Việt Nam
HALONG|Vịnh có nhiều đảo đá vôi, di sản thế giới
PHUQUOC|Đảo ngọc lớn nhất Việt Nam
TRUNGTHU|Tết của các bạn nhỏ, có đèn ông sao
BANHCHUNG|Bánh vuông ngày Tết
THUVIEN|Nơi em mượn sách đọc
BENHVIEN|Nơi bác sĩ khám bệnh
CAUVONG|Bảy sắc sau cơn mưa
NONLA|Chiếc mũ truyền thống của Việt Nam
AODAI|Trang phục truyền thống của phụ nữ Việt
HOCSINH|Em là một ...
GIAOVIEN|Người dạy em học
BONGDA|Môn thể thao có hai đội, một quả bóng, hai khung thành
MAYBAY|Phương tiện bay trên trời
XEDAP|Xe có hai bánh, đạp bằng chân
TAUHOA|Phương tiện chạy trên đường ray
KHUNGLONG|Loài vật khổng lồ đã tuyệt chủng
SUTU|Vua rừng xanh, có bờm
HOASEN|Quốc hoa của Việt Nam
DUAHAU|Quả vỏ xanh, ruột đỏ, ngọt mát mùa hè
CAMAP|Loài cá dữ ở biển, có răng sắc
NGUA|Con vật chạy nhanh, người ta cưỡi
DONGHO|Em xem giờ trên nó
BANGDEN|Cô giáo viết phấn lên nó
CAPSACH|Em đeo sau lưng khi đến lớp
GHE|Em ngồi lên nó
TIVI|Em xem phim hoạt hình trên nó
SONGHONG|Dòng sông chảy qua Hà Nội
CANTHO|Thành phố lớn ở miền Tây
NHATRANG|Thành phố biển nổi tiếng ở Khánh Hòa
MUAHE|Mùa nóng nhất, em được nghỉ học
CAUTHANG|Em đi lên tầng bằng nó
NGOISAO|Lấp lánh trên trời đêm
BUOM|Côn trùng có đôi cánh nhiều màu
CHIMSE|Loài chim nhỏ hay đậu mái nhà
BAPCAI|Rau lá cuộn tròn thành búp
CARAT|Củ màu cam, thỏ rất thích
BANHMI|Món ăn sáng, ổ dài, ruột xốp`);
const xLevel=(w,lang)=>lang==='vi'?(w.length<=3?1:w.length<=5?2:3):(w.length<=4?1:w.length<=6?2:3);
const Q_LANG={en:'Tiếng Anh',vi:'Tiếng Việt'},Q_LEVEL={1:'Dễ',2:'Vừa',3:'Khó'};
let qprefs={game:'quiz',lang:'en',level:1,dau:false},qg=null;

function qMath(l){
  const r=n=>1+Math.floor(Math.random()*n);let a,b,op,ans;
  if(l===1){a=r(10);b=r(10);op=Math.random()<.5?'+':'-';if(op==='-'&&b>a)[a,b]=[b,a];ans=op==='+'?a+b:a-b;}
  else if(l===2){a=r(9)+1;b=r(9)+1;op='x';ans=a*b;}
  else{a=r(30)+10;b=r(40)+10;op=Math.random()<.5?'+':'-';if(op==='-'&&b>a)[a,b]=[b,a];ans=op==='+'?a+b:a-b;}
  const w=new Set();while(w.size<3){const d=ans+(r(6)*(Math.random()<.5?1:-1));if(d!==ans&&d>=0)w.add(d);}
  return {q:a+' '+op+' '+b+' = ?',a:String(ans),w:[...w].map(String),l};
}
function qEngGen(l){
  const pool=PICS.filter(w=>l===1?w[0].length<=4:l===2?w[0].length>=4&&w[0].length<=6:w[0].length>=5);
  const w=rand(pool),other=n=>shuffle(PICS.filter(x=>x[0]!==w[0])).slice(0,3),t=Math.floor(Math.random()*3);
  if(t===0)return {q:w[1]+'  What is this?',a:w[0],w:other().map(x=>x[0]),l};
  if(t===1)return {q:'"'+w[0]+'" nghĩa là gì?',a:w[2],w:other().map(x=>x[2]),l};
  return {q:'"'+w[2]+'" tiếng Anh là gì?',a:w[0],w:other().map(x=>x[0]),l};
}
function qBuild(lang,l){
  const bank=(lang==='en'?QE:QV).filter(x=>x.l===l),out=shuffle(bank).slice(0,lang==='en'?5:7);
  while(out.length<10)out.push(lang==='en'?qEngGen(l):qMath(l));
  return shuffle(out).map(x=>({q:x.q,a:x.a,opts:shuffle([x.a].concat(x.w))}));
}
function renderQuizLobby(){
  $('#q-lobby').hidden=false;$('#q-game').hidden=true;$('#q-over').hidden=true;
  $$('[data-qgame]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.qgame===qprefs.game)));
  $$('[data-qlang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.qlang===qprefs.lang)));
  $$('[data-qlevel]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.qlevel===qprefs.level)));
  const k=qKey(),best=(state.qbest||{})[k];
  $('#q-best').textContent=best!=null?'Kỷ lục của em ở mục này: '+(qprefs.game==='quiz'?best+'/10 câu đúng':qprefs.game==='lop'?best+' điểm':best+' sao')+'.':'Em chưa chơi mục này.';
  $('#q-credit').hidden=qprefs.game!=='lop';$('#q-dau-row').hidden=!(qprefs.game==='lop'&&qprefs.lang==='vi');
  $$('[data-qdau]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.qdau==='1')===qprefs.dau)));
  const nB=(qprefs.lang==='en'?QE:QV).filter(x=>x.l===qprefs.level).length,nX=(qprefs.lang==='en'?XE:XV).filter(x=>xLevel(x.w,qprefs.lang)===qprefs.level).length;
  if(qprefs.game==='lop'){$('#q-bank').textContent='Mỗi lần có 10 câu: chữ cái bị xáo trộn trên bảng đen, em gõ đáp án trước khi hết giờ. Kho hơn 800 câu.';}
  else $('#q-bank').textContent=qprefs.game==='quiz'?'Mỗi lần chơi có 10 câu mới, lấy từ kho '+nB+' câu viết sẵn và nhiều câu tự tạo.':'Mỗi lần có một ô chữ mới ghép từ kho '+nX+' từ ở mức này.';
}
const qKey=()=>qprefs.game+':'+qprefs.lang+':'+qprefs.level;
function showQuiz(){stopAll();show('quiz');if(!qg)renderQuizLobby();}
function quizEnd(stars,title,sub,score){
  const g=qg;if(!g)return;g.over=true;clearInterval(g.tick);
  const k=qKey();state.qbest=Object.assign({},state.qbest);
  if(state.qbest[k]==null||score>state.qbest[k])state.qbest[k]=score;
  record({unit:'quiz',step:(qprefs.game==='quiz'?'Đố vui ':qprefs.game==='lop'?'Lớp học chữ ':'Ô chữ ')+Q_LANG[qprefs.lang]+' '+Q_LEVEL[qprefs.level].toLowerCase(),acc:g.acc!=null?g.acc:1,wpm:0,chars:0,errs:0,secs:Math.max(5,(performance.now()-g.t0)/1000)});
  if(stars>=2)cheer(stars);
  $('#q-game').hidden=true;$('#q-over').hidden=false;
  $('#q-stars').innerHTML=[1,2,3].map(n=>'<span class="'+(n<=stars?'':'off')+'">⭐</span>').join('');
  $('#q-over-title').textContent=title;$('#q-over-sub').textContent=sub;
}
function quizStart(){guardStart(()=>{
  stopAll();$('#q-lobby').hidden=true;$('#q-over').hidden=true;$('#q-game').hidden=false;
  $('#dv-lop').hidden=true;
  if(qprefs.game==='quiz')quizPlay();else if(qprefs.game==='cross')crossPlay();else lopPlay();
});}
/* ---- đố vui trắc nghiệm ---- */
function quizPlay(){
  const g=qg={kind:'quiz',qs:qBuild(qprefs.lang,qprefs.level),i:0,ok:0,t0:performance.now(),locked:false,over:false,streak:0};
  $('#dv-quiz').hidden=false;$('#dv-cross').hidden=true;
  const render=()=>{
    const q=g.qs[g.i];g.locked=false;
    $('#q-hud').textContent='Câu '+(g.i+1)+'/'+g.qs.length+' · Đúng '+g.ok;
    $('#dv-q').textContent=q.q;$('#dv-fb').textContent='';
    const box=$('#dv-opts');box.innerHTML='';
    q.opts.forEach((o,k)=>{const b=document.createElement('button');b.type='button';b.className='dvopt';b.textContent=(k+1)+'. '+o;b.dataset.v=o;
      b.addEventListener('click',()=>pick(b));box.appendChild(b);});
  };
  const pick=b=>{
    if(g.locked||g.over)return;g.locked=true;const q=g.qs[g.i],good=b.dataset.v===q.a;
    $$('#dv-opts .dvopt').forEach(x=>{if(x.dataset.v===q.a)x.classList.add('ok');x.disabled=true;});
    if(good){g.ok++;g.streak++;beep(780,.08);setTimeout(()=>beep(1040,.1),90);$('#dv-fb').textContent=g.streak>=3?'Đúng rồi! Em đúng liên tiếp '+g.streak+' câu! 🔥':'Đúng rồi! 🎉';}
    else{g.streak=0;b.classList.add('bad');beep(200,.15,'triangle',.06);$('#dv-fb').textContent='Chưa đúng. Đáp án là: '+q.a;}
    setTimeout(()=>{if(g.over||qg!==g)return;g.i++;if(g.i>=g.qs.length){g.acc=g.ok/g.qs.length;quizEnd(g.ok>=9?3:g.ok>=6?2:1,'Em trả lời đúng '+g.ok+'/'+g.qs.length+' câu!',g.ok===g.qs.length?'Tuyệt vời! Em đúng hết rồi.':'Thử mức khó hơn hoặc chơi lại để có kết quả tốt hơn nhé.',g.ok);}else render();},good?900:1700);
  };
  g.onKey=e=>{const n=+e.key;if(n>=1&&n<=4){const b=$$('#dv-opts .dvopt')[n-1];if(b)pick(b);}};
  render();
}

/* ---- Lớp học chữ: chữ cái bị xáo trộn trên bảng đen, bé gõ đáp án (ý tưởng từ game Lớp Học Chữ, giấy phép MIT) ---- */
let LOP=null;
async function lopLoad(){
  if(LOP)return LOP;
  const txt=await (await fetch('/lop-hoc-chu.txt',{cache:'no-cache'})).text();
  const topics=[];let cur=null;
  for(const ln of txt.split('\n')){
    if(ln.startsWith('//'))continue;
    if(ln.startsWith('# ')){cur={name:ln.slice(2).trim(),noun:'',items:[]};cur.en=cur.name.startsWith('Tiếng Anh');topics.push(cur);}
    else if(ln.startsWith('>')&&cur)cur.noun=ln.slice(1).trim();
    else if(cur&&ln.includes('|')){const p=ln.split('|').map(x=>x.trim());if(p.length>=3&&p[0])cur.items.push({a:p[0],h:p[1],l:+p[2]||2,alt:(p[3]||'').split(',').map(x=>x.trim()).filter(Boolean),topic:cur.name,noun:cur.noun});}
  }
  LOP={topics};return LOP;
}
const LOP_TIME={1:60,2:45,3:30},LOP_SHOWHINT=['Lịch sử Việt Nam','Tiếng Anh','Tiếng kêu','Từ trái nghĩa'];
async function lopPlay(){
  let data;
  try{data=await lopLoad();}catch(e){$('#q-game').hidden=true;$('#q-lobby').hidden=false;$('#q-bank').textContent='Chưa tải được câu hỏi. Em kiểm tra mạng rồi thử lại nhé.';return;}
  const en=qprefs.lang==='en',dau=!en&&qprefs.dau,all=data.topics.filter(t=>t.en===en).flatMap(t=>t.items);
  let pool=shuffle(all.filter(i=>i.l===qprefs.level));
  if(pool.length<10)pool=pool.concat(shuffle(all.filter(i=>Math.abs(i.l-qprefs.level)===1)));
  const g=qg={kind:'lop',qs:pool.slice(0,10),i:0,score:0,ok:0,streak:0,t0:performance.now(),over:false,locked:true,dau};
  $('#dv-quiz').hidden=true;$('#dv-cross').hidden=true;$('#dv-lop').hidden=false;
  const inp=$('#lop-in'),dur=LOP_TIME[qprefs.level]*1000;
  inp.placeholder=dau?'Gõ có dấu (bật bộ gõ tiếng Việt)':'Gõ đáp án, không cần dấu';
  const letters=s=>[...s.normalize('NFC').toUpperCase().replace(/\s+/g,'')].map(ch=>dau?ch:foldVn(ch).toUpperCase());
  const norm=s=>{const u=s.normalize('NFC').toUpperCase().replace(/\s+/g,'');return dau?u:foldVn(u).toUpperCase();};
  function hud(){$('#lop-q').textContent='Câu '+Math.min(g.i+1,g.qs.length)+'/'+g.qs.length;$('#lop-score').textContent=g.score+' điểm';$('#q-hud').textContent=g.ok+' câu đúng';}
  function show(){
    const q=g.qs[g.i];g.q=q;g.tries=0;g.hints=0;g.locked=false;g.tStart=performance.now();
    g.accept=new Set([norm(q.a)].concat(q.alt.map(norm)));
    const L=letters(q.a);let sh=shuffle(L),t=0;while(t++<12&&sh.join('')===L.join('')&&L.length>1)sh=shuffle(L);
    g.first=L[0];g.tiles=sh;
    const words=q.a.split(/\s+/).filter(Boolean);
    $('#lop-tiles').innerHTML='';sh.forEach(ch=>{const d=document.createElement('span');d.className='ctile';d.textContent=ch;$('#lop-tiles').appendChild(d);});
    const auto=LOP_SHOWHINT.includes(q.topic);
    $('#lop-say').textContent='Câu '+(g.i+1)+'. '+q.noun+' '+(words.length>1?'Gồm '+words.length+' từ, '+L.length+' chữ cái.':'Gồm '+L.length+' chữ cái.')+(auto?' '+q.h:'');
    $('#lop-sub').textContent=(auto?'':'Bấm 💡 Gợi ý nếu em cần cô giúp.')+(words.length>1?' Đáp án có '+words.length+' từ: '+words.map(w=>w.length).join(' + ')+' chữ cái.':'');
    inp.value='';inp.classList.remove('bad');inp.disabled=false;$('#lop-fb').textContent='';inp.focus();hud();
  }
  function finish(good,reason){
    if(g.locked||g.over)return;g.locked=true;inp.disabled=true;
    const left=Math.max(0,dur-(performance.now()-g.tStart));let pts=0;
    if(good){g.ok++;g.streak++;pts=Math.max(3,10+Math.round(10*left/dur)-3*g.hints)+(g.streak>=3?5:0);g.score+=pts;
      beep(780,.08);setTimeout(()=>beep(1040,.1),90);$('#lop-fb').textContent='Đúng rồi! +'+pts+' điểm'+(g.streak>=3?' (đúng liên tiếp '+g.streak+' câu 🔥)':'');}
    else{g.streak=0;beep(200,.15,'triangle',.06);$('#lop-fb').textContent=(reason==='time'?'Hết giờ! ':'')+'Đáp án là: '+g.q.a;}
    $('#lop-tiles').querySelectorAll('.ctile').forEach((x,k)=>{x.classList.toggle('first',good);});
    hud();
    setTimeout(()=>{if(g.over||qg!==g)return;g.i++;if(g.i>=g.qs.length)end();else show();},good?1100:2200);
  }
  function end(){
    clearInterval(g.tick);g.acc=g.ok/g.qs.length;
    const stars=g.score>=150?3:g.score>=90?2:1;
    quizEnd(stars,'Em được '+g.score+' điểm!','Em trả lời đúng '+g.ok+'/'+g.qs.length+' câu.'+(g.ok===g.qs.length?' Tuyệt vời!':' Thử mức khác hoặc chơi lại để nhiều điểm hơn nhé.'),g.score);
  }
  function check(v){const n=norm(v);if(!n)return null;if(g.accept.has(n))return 'ok';return 'no';}
  function submit(){
    if(g.locked||g.over)return;const v=inp.value,r=check(v);if(r===null)return;
    if(r==='ok'){finish(true);return;}
    g.tries++;inp.classList.remove('bad');void inp.offsetWidth;inp.classList.add('bad');beep(200,.1,'triangle',.05);
    const hintDau=dau&&g.accept.has(foldVn(v.normalize('NFC').toUpperCase().replace(/\s+/g,'')).toUpperCase())===false&&[...g.accept].some(a=>foldVn(a).toUpperCase()===foldVn(v.normalize('NFC').toUpperCase().replace(/\s+/g,'')).toUpperCase());
    if(g.tries>=3){finish(false);return;}
    $('#lop-fb').textContent=hintDau?'Gần đúng rồi, em kiểm tra lại dấu nhé. (còn '+(3-g.tries)+' lần)':'Chưa đúng, em thử lại nhé. (còn '+(3-g.tries)+' lần)';
  }
  inp.oninput=e=>{if(!e.isComposing&&check(inp.value)==='ok')finish(true);};
  inp.addEventListener('compositionend',()=>{if(check(inp.value)==='ok')finish(true);});
  inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit();}};
  $('#lop-ok').onclick=submit;
  $('#lop-skip').onclick=()=>{if(!g.locked)finish(false);};
  $('#lop-hint').onclick=()=>{
    if(g.locked||g.over)return;g.hints++;const q=g.q;
    if(g.hints===1&&!LOP_SHOWHINT.includes(q.topic)){$('#lop-say').textContent+=' Gợi ý: '+q.h;}
    else{[...$('#lop-tiles').children].forEach(x=>{if(x.textContent===g.first&&!$('#lop-tiles .first'))x.classList.add('first');});$('#lop-fb').textContent='Chữ cái đầu tiên là: '+g.first;}
    inp.focus();
  };
  g.tick=setInterval(()=>{
    if(g.locked||g.over)return;const left=Math.max(0,dur-(performance.now()-g.tStart));
    $('#lop-time').textContent=Math.ceil(left/1000)+' giây';const bar=$('#lop-timebar');bar.style.width=(left/dur*100)+'%';bar.classList.toggle('low',left<10000);
    if(left<=0)finish(false,'time');
  },200);
  show();
}

/* ---- ô chữ ---- */
function crossGen(lang,level){
  const bank=(lang==='en'?XE:XV).filter(x=>xLevel(x.w,lang)===level);
  const want=level===1?5:level===2?7:6;
  let best=null;
  for(let attempt=0;attempt<80;attempt++){
    const ws=shuffle(bank).slice(0,want+4).sort((a,b)=>b.w.length-a.w.length),cells=new Map(),placed=[];
    const get=(r,c)=>cells.get(r+','+c);
    const can=(w,r,c,dr,dc)=>{
      if(get(r-dr,c-dc)||get(r+dr*w.length,c+dc*w.length))return false;
      let cross=0;
      for(let i=0;i<w.length;i++){const rr=r+dr*i,cc=c+dc*i,ex=get(rr,cc);
        if(ex){if(ex!==w[i])return false;cross++;}
        else if(get(rr+dc,cc+dr)||get(rr-dc,cc-dr))return false;}
      return placed.length===0||cross>0&&cross<w.length;
    };
    const put=(it,r,c,dr,dc)=>{for(let i=0;i<it.w.length;i++)cells.set((r+dr*i)+','+(c+dc*i),it.w[i]);placed.push({w:it.w,c:it.c,r,col:c,dir:dr?'down':'across'});};
    for(const it of ws){
      if(placed.length>=want)break;
      if(!placed.length){put(it,0,0,0,1);continue;}
      const opts=[];
      for(const p of placed){const dr=p.dir==='across'?1:0,dc=p.dir==='across'?0:1;
        for(let i=0;i<p.w.length;i++)for(let j=0;j<it.w.length;j++){if(p.w[i]!==it.w[j])continue;
          const r=(p.dir==='across'?p.r:p.r+i)-dr*j,c=(p.dir==='across'?p.col+i:p.col)-dc*j;
          if(can(it.w,r,c,dr,dc))opts.push([r,c,dr,dc]);}}
      if(opts.length){const o=rand(opts);put(it,...o);}
    }
    let mr=0,mc=0;cells.forEach((v,k)=>{const [r,c]=k.split(',').map(Number);mr=Math.max(mr,r);mc=Math.max(mc,c);});
    const area=(mr+1)*(mc+1);
    if(!best||placed.length>best.placed.length||(placed.length===best.placed.length&&area<best.area))best={placed,cells,area};
  }
  const minR=Math.min(...best.placed.map(p=>p.r)),minC=Math.min(...best.placed.map(p=>p.col));
  best.placed.forEach(p=>{p.r-=minR;p.col-=minC;});
  const grid=new Map();best.placed.forEach(p=>{for(let i=0;i<p.w.length;i++)grid.set((p.r+(p.dir==='down'?i:0))+','+(p.col+(p.dir==='across'?i:0)),p.w[i]);});
  let H=0,W=0;grid.forEach((v,k)=>{const [r,c]=k.split(',').map(Number);H=Math.max(H,r+1);W=Math.max(W,c+1);});
  const nums=new Map();let n=0;
  const starts=[...best.placed].sort((a,b)=>a.r-b.r||a.col-b.col);
  starts.forEach(p=>{const k=p.r+','+p.col;if(!nums.has(k))nums.set(k,++n);p.n=nums.get(k);});
  return {placed:best.placed,grid,H,W,nums};
}
function crossPlay(){
  const X=crossGen(qprefs.lang,qprefs.level);
  const g=qg={kind:'cross',X,t0:performance.now(),hints:0,checks:0,vals:new Map(),sel:null,dir:'across',over:false,wrong:new Set()};
  $('#dv-quiz').hidden=true;$('#dv-cross').hidden=false;
  const gr=$('#xw-grid');gr.innerHTML='';gr.style.setProperty('--cols',X.W);gr.style.gridTemplateColumns='repeat('+X.W+',var(--cs))';
  for(let r=0;r<X.H;r++)for(let c=0;c<X.W;c++){
    const k=r+','+c,el=document.createElement('div');el.dataset.k=k;
    if(X.grid.has(k)){el.className='xc';if(X.nums.has(k)){const nn=document.createElement('i');nn.textContent=X.nums.get(k);el.appendChild(nn);}
      const sp=document.createElement('b');el.appendChild(sp);el.addEventListener('click',()=>xSelect(k));}
    else el.className='xe';
    gr.appendChild(el);
  }
  const cl=$('#xw-clues');cl.innerHTML='';
  [['across','Hàng ngang'],['down','Hàng dọc']].forEach(([d,t])=>{
    const h=document.createElement('h3');h.textContent=t;cl.appendChild(h);
    const ol=document.createElement('ol');ol.className='xclue';
    X.placed.filter(p=>p.dir===d).sort((a,b)=>a.n-b.n).forEach(p=>{const li=document.createElement('li');li.value=p.n;li.dataset.n=p.n+d;
      li.textContent=p.c+' ('+p.w.length+' chữ)';li.addEventListener('click',()=>{g.dir=d;xSelect(p.r+','+p.col,true);});ol.appendChild(li);});
    cl.appendChild(ol);
  });
  xSelect(X.placed[0].r+','+X.placed[0].col,true);xPaint();
  $('#xw-in').value='';
}
const xWordAt=(g,k,dir)=>{const [r,c]=k.split(',').map(Number);return g.X.placed.find(p=>p.dir===dir&&(dir==='across'?p.r===r&&c>=p.col&&c<p.col+p.w.length:p.col===c&&r>=p.r&&r<p.r+p.w.length));};
function xSelect(k,keepDir){
  const g=qg;if(!g||g.over)return;
  if(!keepDir&&g.sel===k){const o=g.dir==='across'?'down':'across';if(xWordAt(g,k,o))g.dir=o;}
  else if(!xWordAt(g,k,g.dir)){const o=g.dir==='across'?'down':'across';if(xWordAt(g,k,o))g.dir=o;}
  g.sel=k;xPaint();$('#xw-in').focus({preventScroll:true});
}
function xPaint(){
  const g=qg;if(!g||g.kind!=='cross')return;
  const cur=g.sel?xWordAt(g,g.sel,g.dir):null,inW=new Set();
  if(cur)for(let i=0;i<cur.w.length;i++)inW.add((cur.r+(cur.dir==='down'?i:0))+','+(cur.col+(cur.dir==='across'?i:0)));
  $$('#xw-grid .xc').forEach(el=>{const k=el.dataset.k;el.querySelector('b').textContent=g.vals.get(k)||'';
    el.classList.toggle('inw',inW.has(k));el.classList.toggle('sel',k===g.sel);el.classList.toggle('wrong',g.wrong.has(k));});
  $$('#xw-clues li').forEach(li=>li.classList.toggle('cur',!!cur&&li.dataset.n===cur.n+cur.dir));
  $('#q-hud').textContent='Đã điền '+[...g.vals.values()].filter(Boolean).length+'/'+g.X.grid.size+' ô';
}
function xMove(step){
  const g=qg;if(!g||!g.sel)return;const cur=xWordAt(g,g.sel,g.dir);if(!cur)return;
  const [r,c]=g.sel.split(',').map(Number),nr=r+(g.dir==='down'?step:0),nc=c+(g.dir==='across'?step:0),k=nr+','+nc;
  if(g.X.grid.has(k)&&xWordAt(g,k,g.dir)===cur)g.sel=k;
}
function xType(ch){
  const g=qg;if(!g||g.over||!g.sel)return;
  const L=foldVn(ch).toUpperCase();if(!/^[A-Z]$/.test(L))return;
  g.vals.set(g.sel,L);g.wrong.delete(g.sel);beep(560,.04,'triangle',.04);xMove(1);xPaint();
}
function xBack(){const g=qg;if(!g||g.over||!g.sel)return;if(g.vals.get(g.sel)){g.vals.delete(g.sel);g.wrong.delete(g.sel);}else{xMove(-1);if(g.vals.get(g.sel)){g.vals.delete(g.sel);}}xPaint();}
function xCheck(){
  const g=qg;if(!g||g.over)return;g.checks++;g.wrong=new Set();let allOk=true;
  g.X.grid.forEach((L,k)=>{const v=g.vals.get(k);if(v&&v!==L)g.wrong.add(k);if(v!==L)allOk=false;});
  xPaint();
  if(allOk){const stars=g.hints===0&&g.checks<=2?3:g.hints<=2?2:1;g.acc=1;beep(880,.1);setTimeout(()=>beep(1175,.1),110);
    quizEnd(stars,'Em giải xong ô chữ rồi! 🎉','Em dùng '+g.hints+' lần gợi ý và kiểm tra '+g.checks+' lần.',stars);}
  else $('#xw-msg').textContent=g.wrong.size?'Có '+g.wrong.size+' ô chưa đúng, đã tô đỏ. Em sửa lại nhé.':'Các chữ đã điền đều đúng. Em điền tiếp nhé!';
}
function xHint(){const g=qg;if(!g||g.over||!g.sel)return;g.hints++;g.vals.set(g.sel,g.X.grid.get(g.sel));g.wrong.delete(g.sel);xMove(1);xPaint();$('#xw-msg').textContent='Đã mở một chữ.';}
$('#xw-in').addEventListener('input',e=>{const v=e.target.value;e.target.value='';if(v)for(const ch of v)xType(ch);});
$('#xw-in').addEventListener('keydown',e=>{
  const g=qg;if(!g||g.kind!=='cross')return;
  if(e.key==='Backspace'){e.preventDefault();xBack();}
  else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();g.dir=e.key==='ArrowRight'?'across':'down';xMove(1);xPaint();}
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();g.dir=e.key==='ArrowLeft'?'across':'down';xMove(-1);xPaint();}
  else if(e.key==='Enter'){e.preventDefault();xCheck();}
});
$('#xw-check').addEventListener('click',xCheck);
$('#xw-hint').addEventListener('click',xHint);
$('#xw-grid').addEventListener('click',()=>{if(qg&&qg.kind==='cross')$('#xw-in').focus({preventScroll:true});});
document.addEventListener('keydown',e=>{if(screen==='quiz'&&qg&&qg.kind==='quiz'&&!e.ctrlKey&&!e.metaKey&&qg.onKey)qg.onKey(e);});
$$('[data-qgame]').forEach(b=>b.addEventListener('click',()=>{qprefs.game=b.dataset.qgame;renderQuizLobby();}));
$$('[data-qlang]').forEach(b=>b.addEventListener('click',()=>{qprefs.lang=b.dataset.qlang;renderQuizLobby();}));
$$('[data-qlevel]').forEach(b=>b.addEventListener('click',()=>{qprefs.level=+b.dataset.qlevel;renderQuizLobby();}));
$$('[data-qdau]').forEach(b=>b.addEventListener('click',()=>{qprefs.dau=b.dataset.qdau==='1';renderQuizLobby();}));
$('#q-play').addEventListener('click',quizStart);
$('#q-again').addEventListener('click',()=>{$('#q-over').hidden=true;quizStart();});
$('#q-lobbybtn').addEventListener('click',()=>{if(qg&&qg.tick)clearInterval(qg.tick);qg=null;$('#q-hud').textContent='';renderQuizLobby();});
$('#q-back').addEventListener('click',()=>showHub());
$('#w-go-quiz').addEventListener('click',()=>showQuiz());


/* ================= Hồ sơ của bạn khác ================= */
let recentKids=[];
const ago=sec=>{sec=Math.max(0,Math.round(sec));return sec<90?'vừa xong':sec<3600?Math.round(sec/60)+' phút trước':sec<86400?Math.round(sec/3600)+' giờ trước':sec<172800?'hôm qua':Math.round(sec/86400)+' ngày trước';};
const ACT_TXT={race:'đang đua gõ phím',learn:'đang gõ phím',chess:'đang chơi cờ vua',quiz:'đang chơi đố vui',xq:'đang chơi cờ tướng',math:'đang học toán',space:'đang học vũ trụ',bio:'đang học sinh học',sci:'đang học khoa học',code:'đang học lập trình',build:'đang ở lớp học xây',parent:'ở Góc phụ huynh',yard:'đang đi dạo'};
function myStats(){
  const r=state.chess||{};let qb=0,xb=0;
  for(const [k,v] of Object.entries(state.qbest||{})){if(k.startsWith('quiz:'))qb=Math.max(qb,v);else if(k.startsWith('cross:'))xb=Math.max(xb,v);}
  let lv=1;STAGES.forEach((S,i)=>{if(stageUnlocked(S))lv=i+1;});
  return {lv,done:FLAT.filter(x=>state.best[x.u+':'+x.s]).length,cw:r.w||0,cl:r.l||0,cd:r.d||0,qb,xb};
}
function openProfile(ref){
  if(!room||!room.connected())return;
  pfHid='';$('#pf-actions').innerHTML='';$('#pf-av').textContent='⏳';$('#pf-name').textContent='Đang tải…';$('#pf-status').textContent='';$('#pf-body').innerHTML='';
  $('#profile-modal').hidden=false;
  room.send(Object.assign({t:'profile.get'},ref));
}
const closeProfile=()=>{$('#profile-modal').hidden=true;};
$('#pf-close').addEventListener('click',closeProfile);
$('#profile-modal').addEventListener('click',e=>{if(e.target.id==='profile-modal')closeProfile();});
function pfRow(ico,title,text){const d=document.createElement('div');d.className='pfrow';const i=document.createElement('span');i.className='pico';i.textContent=ico;
  const w=document.createElement('div'),b=document.createElement('b'),t=document.createElement('span');b.textContent=title;t.textContent=text;w.append(b,t);d.append(i,w);return d;}
function onProfileMsg(m){
  if(m.t==='profile.recent'){recentKids=Array.isArray(m.list)?m.list.filter(x=>x&&typeof x.hid==='string'):[];if(screen==='world')renderWorldList();return;}
  if(m.t!=='profile'||$('#profile-modal').hidden)return;
  pfHid=m.missing?'':(m.hid||'');pfNoPid=!!m.noPid;
  if(m.missing){$('#pf-av').textContent='🤷';$('#pf-name').textContent='Chưa xem được hồ sơ';$('#pf-status').textContent='Bạn này vừa rời đi hoặc chưa có hồ sơ.';$('#pf-body').innerHTML='';return;}
  $('#pf-av').textContent=String(m.av||'🙂').slice(0,8);$('#pf-name').textContent=String(m.nick||'Một bạn').slice(0,12);
  $('#pf-status').textContent=m.online?'🟢 Đang online · '+(ACT_TXT[m.act]||ACT_TXT.yard):'⚪ Online lần cuối: '+ago((Date.now()-m.seen)/1000);
  const S=STAGES[Math.max(0,Math.min(STAGES.length-1,(m.lv||1)-1))],body=$('#pf-body');body.innerHTML='';
  const known=m.done>=0,eloOk=Number.isFinite(m.elo)&&m.elo>=0,t=OC.ELO.tier(eloOk?m.elo:OC.ELO.START),n=(m.cw||0)+(m.cl||0)+(m.cd||0);
  body.appendChild(pfRow('⌨️','Gõ phím',S.icon+' Cấp độ '+(m.lv||1)+(known?' · đã xong '+m.done+'/'+FLAT.length+' bài':' · chưa biết đã xong bao nhiêu bài')));
  body.appendChild(pfRow('♞','Cờ vua',!eloOk||m.cw<0?'Chưa có thông tin':t.icon+' '+t.name+' · '+m.elo+' điểm'+(n?' · thắng '+m.cw+', hoà '+m.cd+', thua '+m.cl:' · chưa chơi ván nào')));
  renderPfActions();
  body.appendChild(pfRow('🧩','Đố vui',m.qb<0?'Chưa có thông tin':(m.qb||m.xb)?'Đố vui cao nhất '+m.qb+'/10 câu · ô chữ '+(m.xb?'⭐'.repeat(m.xb):'chưa giải'):'Chưa chơi'));
}


/* ================= Kết bạn và mời chơi ================= */
let fr={me:'',friends:[],incoming:[],outgoing:[]},pfHid='',pfNoPid=false,pfOnline=false,toastT=0;
const frSend=m=>{if(room&&room.connected())room.send(m);};
function toast(text,btns,ms){
  clearTimeout(toastT);$('#toast-text').textContent=text;const box=$('#toast-btns');box.innerHTML='';
  (btns||[]).forEach(([label,fn,go])=>{const b=document.createElement('button');b.type='button';b.className='chip'+(go?' go':'');b.textContent=label;b.addEventListener('click',()=>{$('#toast').hidden=true;clearTimeout(toastT);fn();});box.appendChild(b);});
  $('#toast').hidden=false;toastT=setTimeout(()=>{$('#toast').hidden=true;},ms||15000);
}
function inviteFriend(hid){guardStart(()=>{
  if(!room||!room.connected())return;
  if(cg&&cg.mode==='net'&&!cg.over){toast('Em đang chơi một ván cờ rồi.',[],4000);return;}
  cprefs.vs='net';cNet={waiting:true,friend:true};show('chess');renderChessLobby();$('#c-note').textContent='';
  room.send({t:'friend.invite',hid,tc:cprefs.tc,elo:chessElo(),n:chessGamesN()});
});}
window.addEventListener('oplakid-newver',()=>toast('OplaKid có bản mới! Em bấm Tải lại để dùng tính năng mới nhé.',[['Tải lại',()=>location.reload(),true],['Để sau',()=>{}]],600000));
function onFriendMsg(m){
  if(m.t==='friend.list'){
    const had=new Set(fr.incoming.map(x=>x.hid));
    fr={me:m.me||'',friends:Array.isArray(m.friends)?m.friends:[],incoming:Array.isArray(m.incoming)?m.incoming:[],outgoing:Array.isArray(m.outgoing)?m.outgoing:[]};
    const fresh=fr.incoming.find(x=>!had.has(x.hid));
    if(fresh&&had.size>=0&&screen!=='play'&&screen!=='game'&&!(cg&&!cg.over))toast(String(fresh.av||'🙂').slice(0,8)+' '+String(fresh.nick||'Một bạn').slice(0,12)+' muốn kết bạn với em',[['Đồng ý',()=>frSend({t:'friend.ok',hid:fresh.hid}),true],['Để sau',()=>{}]],20000);
    if(screen==='world')renderWorldList();
    if(!$('#profile-modal').hidden)renderPfActions();
    return;
  }
  if(m.t==='friend.error'){toast(m.text||'Chưa làm được, em thử lại nhé.',[],5000);return;}
  if(m.t==='friend.invite.fail'){if(cNet&&cNet.friend){cNet=null;if(screen==='chess')renderChessLobby();}toast('Bạn ấy vừa rời đi nên chưa mời được.',[],5000);return;}
  if(m.t==='friend.invite'&&m.from&&typeof m.rid==='string'){
    const nm=String(m.from.av||'🙂').slice(0,8)+' '+String(m.from.nick||'Một bạn').slice(0,12);
    toast(nm+' mời em chơi cờ vua ('+(m.tc?m.tc+' phút':'không tính giờ')+')',[['Chơi',()=>chessJoinFromChat(m.rid),true],['Để sau',()=>{}]],60000);
  }
}
function frState(hid){return fr.friends.some(f=>f.hid===hid)?'friend':fr.incoming.some(f=>f.hid===hid)?'incoming':fr.outgoing.includes(hid)?'outgoing':'none';}
function renderPfActions(){
  const box=$('#pf-actions');box.innerHTML='';
  if(!pfHid&&pfNoPid){const p=document.createElement('p');p.className='note';p.style.margin='0';p.textContent='Bạn này chưa cập nhật phiên bản mới nên chưa kết bạn được. Nhắc bạn ấy tải lại trang (Ctrl+Shift+R) nhé.';box.appendChild(p);return;}
  if(!pfHid||pfHid===fr.me)return;
  const add=(label,fn,go)=>{const b=document.createElement('button');b.type='button';b.className='chip'+(go?' go':'');b.textContent=label;b.addEventListener('click',fn);box.appendChild(b);};
  const st=frState(pfHid);
  if(st==='none')add('➕ Kết bạn',()=>frSend({t:'friend.req',hid:pfHid}),true);
  else if(st==='outgoing'){add('⏳ Đã gửi lời mời',()=>{});box.lastChild.disabled=true;add('Huỷ lời mời',()=>frSend({t:'friend.no',hid:pfHid}));}
  else if(st==='incoming'){add('Đồng ý kết bạn',()=>frSend({t:'friend.ok',hid:pfHid}),true);add('Không',()=>frSend({t:'friend.no',hid:pfHid}));}
  else{
    const f=fr.friends.find(x=>x.hid===pfHid);
    add('✅ Bạn bè',()=>{});box.lastChild.disabled=true;
    add('🏠 Thăm nhà',()=>{closeProfile();visitHouse(pfHid);});
    if(f&&f.online)add('♞ Mời chơi cờ',()=>{closeProfile();inviteFriend(pfHid);},true);
    add('Huỷ kết bạn',()=>{if(confirm('Em muốn huỷ kết bạn không?'))frSend({t:'friend.no',hid:pfHid});});
  }
}



/* ================= Xây nhà (khối 3D, lưu theo hồ sơ bé) ================= */
function createBuilder(host){
  let readOnly=false,coop=null,coPend=[],coT=0;

    const W=32,D=32,H=16,N=W*D*H,idx=(x,y,z)=>x+W*(z+D*y);
  /* ---- các loại khối ---- */
  const BL=[
    {id:1,name:'Cỏ',kind:'grass'},{id:2,name:'Đất',base:[134,96,67],n:18},{id:3,name:'Đá',base:[128,128,132],n:22},
    {id:4,name:'Gỗ ván',kind:'plank'},{id:5,name:'Gạch',kind:'brick'},{id:6,name:'Thân cây',kind:'log'},{id:7,name:'Lá cây',kind:'leaf'},
    {id:8,name:'Kính',kind:'glass'},{id:9,name:'Cát',base:[222,205,150],n:14},
    {id:10,name:'Đỏ',base:[214,62,66],n:10},{id:11,name:'Xanh dương',base:[52,120,214],n:10},{id:12,name:'Vàng',base:[245,200,40],n:10},{id:13,name:'Hồng',base:[240,130,180],n:10},{id:14,name:'Trắng',base:[238,238,242],n:8},
    {id:15,name:'Ngói đỏ',kind:'tile'},{id:16,name:'Tường vàng',base:[238,205,120],n:10},{id:17,name:'Đen',base:[40,40,46],n:8},{id:18,name:'Nâu',base:[104,70,38],n:12},
    {id:19,name:'Cam',base:[240,140,40],n:10},{id:20,name:'Nước',kind:'water'},{id:21,name:'Xanh lá',base:[60,150,60],n:14},{id:22,name:'Xám',base:[122,122,128],n:12}
  ];
  const byId=Object.fromEntries(BL.map(b=>[b.id,b]));
  const rnd=(()=>{let s=7;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();
  function drawTex(b,top){
    const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');
    const fill=(r,gc,bl)=>{g.fillStyle='rgb('+r+','+gc+','+bl+')';};
    const noise=(base,n)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const d=(rnd()-.5)*n*2;fill(base[0]+d,base[1]+d,base[2]+d);g.fillRect(x,y,1,1);}};
    if(b.kind==='grass'){
      if(top==='top')noise([92,170,62],16);
      else if(top==='bottom')noise([134,96,67],18);
      else{noise([134,96,67],18);for(let x=0;x<16;x++){const h=3+Math.floor(rnd()*3);for(let y=0;y<h;y++){const d=(rnd()-.5)*20;fill(92+d,170+d,62+d);g.fillRect(x,y,1,1);}}}
    }else if(b.kind==='plank'){noise([196,150,90],10);g.fillStyle='rgba(90,55,20,.55)';for(let y=3;y<16;y+=4)g.fillRect(0,y,16,1);g.fillRect(5,0,1,3);g.fillRect(11,4,1,4);g.fillRect(3,8,1,4);g.fillRect(9,12,1,4);}
    else if(b.kind==='brick'){noise([170,70,56],12);g.fillStyle='rgba(225,215,205,.85)';for(let y=0;y<16;y+=4)g.fillRect(0,y,16,1);for(let r=0;r<4;r++){const off=r%2?0:4;for(let x=off;x<16;x+=8)g.fillRect(x,r*4,1,4);}}
    else if(b.kind==='log'){noise([112,80,46],10);if(top==='top'||top==='bottom'){noise([186,150,96],10);g.strokeStyle='rgba(100,70,40,.7)';g.strokeRect(2.5,2.5,11,11);g.strokeRect(5.5,5.5,5,5);}else{g.fillStyle='rgba(60,40,20,.45)';for(let x=2;x<16;x+=4)g.fillRect(x,0,1,16);}}
    else if(b.kind==='leaf'){noise([58,140,52],26);g.fillStyle='rgba(20,70,25,.55)';for(let i=0;i<22;i++)g.fillRect(Math.floor(rnd()*16),Math.floor(rnd()*16),1,1);}
    else if(b.kind==='tile'){noise([196,84,52],12);g.fillStyle='rgba(120,40,24,.6)';for(let y=3;y<16;y+=4)g.fillRect(0,y,16,1);for(let r=0;r<4;r++){const off=r%2?0:3;for(let x=off;x<16;x+=6)g.fillRect(x,r*4,1,4);}}
    else if(b.kind==='water'){g.fillStyle='rgba(40,110,210,.7)';g.fillRect(0,0,16,16);g.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<5;i++)g.fillRect(Math.floor(rnd()*13),Math.floor(rnd()*16),3,1);}
    else if(b.kind==='glass'){g.fillStyle='rgba(190,230,255,.28)';g.fillRect(0,0,16,16);g.strokeStyle='rgba(255,255,255,.9)';g.strokeRect(.5,.5,15,15);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(3,3,3,1);g.fillRect(3,3,1,3);}
    else noise(b.base,b.n);
    const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return {t,c};
  }

  /* ---- thế giới ---- */
  const world=new Uint8Array(N);
  function flatGround(){world.fill(0);for(let z=0;z<D;z++)for(let x=0;x<W;x++)world[idx(x,0,z)]=1;}
  const get=(x,y,z)=>(x<0||y<0||z<0||x>=W||y>=H||z>=D)?0:world[idx(x,y,z)];
  const solid=(x,y,z)=>{if(y<0)return true;const t=get(x,y,z);return t!==0;};
  function sample(){
    flatGround();
    const put=(x,y,z,t)=>{if(x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<D)world[idx(x,y,z)]=t;};
    const x0=10,z0=10,w=9,d=7;
    for(let x=x0;x<x0+w;x++)for(let z=z0;z<z0+d;z++)put(x,0,z,4);
    for(let y=1;y<=4;y++)for(let x=x0;x<x0+w;x++)for(let z=z0;z<z0+d;z++){
      const edge=x===x0||x===x0+w-1||z===z0||z===z0+d-1;if(!edge)continue;
      let t=y%2?5:5;
      if(z===z0+d-1&&x===x0+4&&y<=2)t=0;                 // cửa
      if(y===2&&((z===z0&&(x===x0+2||x===x0+6))||(x===x0&&z===z0+3)||(x===x0+w-1&&z===z0+3)))t=8;   // cửa sổ
      put(x,y,z,t);
    }
    for(let k=0;k<3;k++){for(let x=x0-1+k;x<=x0+w-k;x++)for(let z=z0-1+k;z<=z0+d-k;z++){const edge=x===x0-1+k||x===x0+w-k||z===z0-1+k||z===z0+d-k;if(edge||k===2)put(x,5+k,z,10);}}
    for(let y=1;y<=4;y++)put(x0-3,y,z0+2,6);for(let y=4;y<=6;y++)for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(Math.abs(dx)+Math.abs(dz)<4)put(x0-3+dx,y,z0+2+dz,7);
    for(let i=0;i<6;i++){put(x0+4,0,z0+d+i,9);}
    for(const [fx,fz] of [[x0+1,z0+d+1],[x0+7,z0+d+2],[x0+2,z0+d+4]])put(fx,1,fz,12+(fx%2));
  }
  /* ---- three.js ---- */
  const stage=$('#bd-stage'),cv=$('#bd-cv');
  const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(60,1,.1,200);camera.rotation.order='YXZ';
  const dark=host.dark();
  scene.background=new THREE.Color(dark?0x1a2150:0x8fd3ff);scene.fog=new THREE.Fog(dark?0x1a2150:0x8fd3ff,60,140);
  scene.add(new THREE.HemisphereLight(0xffffff,0x6c7a60,.9));
  const sun=new THREE.DirectionalLight(0xffffff,.55);sun.position.set(20,40,10);scene.add(sun);
  const outer=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({color:dark?0x1b3f24:0x3f8a3c}));outer.rotation.x=-Math.PI/2;outer.position.set(W/2,-.51,D/2);scene.add(outer);
  const clip=new THREE.Plane(new THREE.Vector3(0,-1,0),H);renderer.clippingPlanes=[clip];let maxY=H;
  const geo=new THREE.BoxGeometry(1,1,1);
  const meshes={};
  BL.forEach(b=>{
    let mat;
    if(b.kind==='grass'){const s=drawTex(b,'side').t,tp=drawTex(b,'top').t,bt=drawTex(b,'bottom').t;const m=t=>new THREE.MeshLambertMaterial({map:t});mat=[m(s),m(s),m(tp),m(bt),m(s),m(s)];}
    else if(b.kind==='log'){const s=drawTex(b,'side').t,tp=drawTex(b,'top').t;const m=t=>new THREE.MeshLambertMaterial({map:t});mat=[m(s),m(s),m(tp),m(tp),m(s),m(s)];}
    else if(b.kind==='glass')mat=new THREE.MeshLambertMaterial({map:drawTex(b).t,transparent:true,opacity:.55,depthWrite:false});
    else if(b.kind==='water')mat=new THREE.MeshLambertMaterial({map:drawTex(b).t,transparent:true,opacity:.7,depthWrite:false});
    else mat=new THREE.MeshLambertMaterial({map:drawTex(b).t});
    const mesh=new THREE.InstancedMesh(geo,mat,N);mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);meshes[b.id]=mesh;
  });
  const opaque=(x,y,z)=>{const t=get(x,y,z);return t!==0&&t!==8&&t!==20;};
  function rebuild(){
    const cnt={};BL.forEach(b=>cnt[b.id]=0);let total=0;
    for(let y=0;y<H;y++)for(let z=0;z<D;z++)for(let x=0;x<W;x++){
      const t=world[idx(x,y,z)];if(!t)continue;total++;
      if(y>0&&opaque(x-1,y,z)&&opaque(x+1,y,z)&&opaque(x,y+1,z)&&opaque(x,y-1,z)&&opaque(x,y,z-1)&&opaque(x,y,z+1))continue;
      const a=meshes[t].instanceMatrix.array,o=cnt[t]*16;a[o]=1;a[o+5]=1;a[o+10]=1;a[o+15]=1;a[o+12]=x+.5;a[o+13]=y+.5;a[o+14]=z+.5;cnt[t]++;
    }
    BL.forEach(b=>{const m=meshes[b.id];m.count=cnt[b.id];m.instanceMatrix.needsUpdate=true;});
    $('#bd-count').textContent=(total-W*D)+' khối đã xây';
  }
  /* ---- khung chọn ---- */
  const edge=new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01,1.01,1.01));
  const selB=new THREE.LineSegments(edge,new THREE.LineBasicMaterial({color:0x2ecc71}));selB.visible=false;scene.add(selB);
  const selX=new THREE.LineSegments(edge,new THREE.LineBasicMaterial({color:0xff4d4d}));selX.visible=false;scene.add(selX);
  const border=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W,.02,D)),new THREE.LineBasicMaterial({color:0xffffff}));border.position.set(W/2,1.01,D/2);scene.add(border);

  /* ---- camera ---- */
  let view='orbit',theta=.8,phi=.95,radius=27,target=new THREE.Vector3(W/2,2,D/2);
  const player={x:W/2,y:1,z:D/2+6,vy:0,yaw:Math.PI,pitch:0,ground:false,fly:false};
  function placeCamera(){
    if(view==='orbit'){
      camera.position.set(target.x+radius*Math.sin(phi)*Math.sin(theta),target.y+radius*Math.cos(phi),target.z+radius*Math.sin(phi)*Math.cos(theta));
      camera.lookAt(target);
    }else{camera.position.set(player.x,player.y+1.55,player.z);camera.rotation.set(player.pitch,player.yaw,0);}
  }
  function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  new ResizeObserver(resize).observe(stage);resize();

  /* ---- chọn khối bằng tia (quét lưới) ---- */
  const v=new THREE.Vector3();
  function ray(px,py){
    const r=cv.getBoundingClientRect();v.set(((px-r.left)/r.width)*2-1,-((py-r.top)/r.height)*2+1,.5).unproject(camera);
    const o=camera.position.clone(),d=v.sub(o).normalize();
    let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z),px0=x,py0=y,pz0=z;
    const sx=d.x>0?1:-1,sy=d.y>0?1:-1,sz=d.z>0?1:-1;
    const tdx=Math.abs(1/d.x),tdy=Math.abs(1/d.y),tdz=Math.abs(1/d.z);
    let tx=d.x===0?1e9:((sx>0?x+1-o.x:o.x-x)*tdx),ty=d.y===0?1e9:((sy>0?y+1-o.y:o.y-y)*tdy),tz=d.z===0?1e9:((sz>0?z+1-o.z:o.z-z)*tdz),t=0;
    for(let i=0;i<120&&t<60;i++){
      if(x>=0&&y>=0&&z>=0&&x<W&&y<maxY&&z<D&&world[idx(x,y,z)]&&!(x===Math.floor(o.x)&&y===Math.floor(o.y)&&z===Math.floor(o.z)))return {hit:[x,y,z],prev:[px0,py0,pz0]};
      px0=x;py0=y;pz0=z;
      if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=tdx;}else if(ty<tz){y+=sy;t=ty;ty+=tdy;}else{z+=sz;t=tz;tz+=tdz;}
    }
    return null;
  }
  let hover=null,tool='build',cur=1;
  function updateHover(px,py){
    hover=ray(px,py);selB.visible=selX.visible=false;ghost.visible=false;if(!hover||readOnly)return;
    const [hx,hy,hz]=hover.hit,[bx,by,bz]=hover.prev;
    if(tool==='tpl'&&curTpl){const o=tplOrigin(hover.prev);ghost.position.set(o[0],o[1],o[2]);ghost.visible=true;return;}
    if(tool==='break'){selX.position.set(hx+.5,hy+.5,hz+.5);selX.visible=true;}
    else if(bx>=0&&by>=0&&bz>=0&&bx<W&&by<H&&bz<D&&!get(bx,by,bz)){selB.position.set(bx+.5,by+.5,bz+.5);selB.visible=true;}
  }

  /* ---- sửa thế giới, đi lại, lưu ---- */
  const undo=[];let saveT=0;
  function coOut(ops){if(!coop)return;coPend.push(...ops);if(coT)return;coT=setTimeout(()=>{coT=0;while(coPend.length)coop.send({t:'co.set',ops:coPend.splice(0,800)});},40);}
  function setBlock(x,y,z,t,rec=true){
    if(readOnly||x<0||y<0||z<0||x>=W||y>=H||z>=D)return false;const i=idx(x,y,z),old=world[i];if(old===t)return false;
    if(y===0&&t===0)return false;                                // không đào mất mặt đất
    if(rec&&!coop){undo.push([[i,old,t]]);if(undo.length>80)undo.shift();}
    world[i]=t;coOut([[i,t]]);rebuild();queueSave();return true;
  }
  function overlapsPlayer(x,y,z){
    if(view!=='walk')return false;
    return x+1>player.x-.3&&x<player.x+.3&&y+1>player.y&&y<player.y+1.8&&z+1>player.z-.3&&z<player.z+.3;
  }
  function act(px,py,alt){
    if(readOnly){say('Em đang thăm nhà bạn nên chỉ được xem thôi nhé.');return;}
    updateHover(px,py);if(!hover)return;
    if(tool==='tpl'&&curTpl&&!alt){placeTpl(hover.prev);updateHover(px,py);return;}
    const t=alt?(tool==='break'?'build':'break'):(tool==='tpl'?'build':tool);
    if(t==='break'){const [x,y,z]=hover.hit;if(setBlock(x,y,z,0)){blip(200,.05);}else if(y===0)say('Mặt đất không phá được nhé.');}
    else{const [x,y,z]=hover.prev;if(!get(x,y,z)&&!overlapsPlayer(x,y,z)&&setBlock(x,y,z,cur))blip(520+cur*20,.05);}
    updateHover(px,py);
  }
  $('#bd-b-undo').onclick=doUndo;
  function doUndo(){if(readOnly)return;if(coop){coop.send({t:'co.undo'});return;}const u=undo.pop();if(!u)return;for(let k=u.length-1;k>=0;k--)world[u[k][0]]=u[k][1];rebuild();queueSave();}
  const ser=()=>{const out=[];let last=world[0],n=0;for(let i=0;i<N;i++){if(world[i]===last)n++;else{out.push(last+':'+n);last=world[i];n=1;}}out.push(last+':'+n);return out.join(',');};
  function deser(s){try{const a=new Uint8Array(N);let i=0;for(const p of s.split(',')){const [t,n]=p.split(':').map(Number);for(let k=0;k<n&&i<N;k++)a[i++]=t;}if(i!==N)return false;world.set(a);return true;}catch(e){return false;}}
    let dirty=false;
  function save(manual){dirty=false;const rle=ser();if(rle.length>60000){say('Nhà phức tạp quá nên chưa lưu được. Em bớt khối nhé.');return;}try{host.save(JSON.stringify({v:1,w:W,h:H,d:D,rle,at:Date.now()}));if(host.publish)host.publish(rle);$('#bd-saved').textContent='Đã lưu lúc '+new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});if(manual)say('Đã lưu nhà của em! 💾');}catch(e){$('#bd-saved').textContent='Chưa lưu được trên máy này.';}}
  function queueSave(){if(readOnly||(coop&&coop.role==='guest'))return;dirty=true;clearTimeout(saveT);saveT=setTimeout(()=>save(false),700);}
  function load(){try{const j=JSON.parse(host.load()||'null');if(j&&j.v===1&&j.w===W&&j.h===H&&j.d===D&&deser(j.rle)){$('#bd-saved').textContent='Đã mở nhà đã lưu.';return true;}}catch(e){}return false;}
  $('#bd-b-save').onclick=()=>save(true);
  $('#bd-b-sample').onclick=()=>{ask('Xây nhà mẫu? Nhà em đang xây sẽ bị thay thế.',()=>{sample();undo.length=0;rebuild();queueSave();});};
  $('#bd-b-clear').onclick=()=>{ask('Xoá hết, chỉ còn mặt đất trống?',()=>{flatGround();undo.length=0;rebuild();queueSave();});};
  function ask(t,fn){$('#bd-confirm-t').textContent=t;$('#bd-confirm').hidden=false;$('#bd-c-yes').onclick=()=>{$('#bd-confirm').hidden=true;fn();};$('#bd-c-no').onclick=()=>{$('#bd-confirm').hidden=true;};}
  let toastT=0;function say(t){const e=$('#bd-toast');e.textContent=t;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,2200);}

  /* ---- âm thanh ---- */
  let AC=null,snd=host.sound();
  function blip(f,d){if(!snd)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.04,AC.currentTime);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d+.02);}catch(e){}}
  $('#bd-b-sound').onclick=e=>{snd=!snd;e.currentTarget.setAttribute('aria-pressed',String(snd));e.currentTarget.textContent=snd?'🔊':'🔇';};

  /* ---- thanh chọn khối ---- */
  const hot=$('#bd-hot');
  /* ---- mẫu dựng sẵn mang màu sắc Việt Nam ---- */
  const TPL=[];
  function mk(cat,name,icon,fn){
    const m=new Map();
    const p=(x,y,z,id)=>m.set(x+','+y+','+z,[x,y,z,id]);
    const b=(x,y,z,w,h,d,id)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<d;k++)p(x+i,y+j,z+k,id);};
    const shell=(x,y,z,w,h,d,id)=>{for(let i=0;i<w;i++)for(let k=0;k<d;k++)if(i===0||k===0||i===w-1||k===d-1)for(let j=0;j<h;j++)p(x+i,y+j,z+k,id);};
    const roof=(x,y,z,w,d,id)=>{let i=0;while(w-2*i>0&&d-2*i>0){b(x+i,y+i,z+i,w-2*i,1,d-2*i,id);i++;}};
    fn({p,b,shell,roof});
    let v=[...m.values()].filter(a=>a[3]);const mx=Math.min(...v.map(a=>a[0])),my=Math.min(...v.map(a=>a[1])),mz=Math.min(...v.map(a=>a[2]));
    v=v.map(a=>[a[0]-mx,a[1]-my,a[2]-mz,a[3]]);
    TPL.push({cat,name,icon,vox:v});
  }
  /* cờ */
  mk('co','Cờ Việt Nam','🇻🇳',({p,b})=>{
    b(0,0,0,1,6,1,22);
    ['RRYRR','RYYYR','RRYRR'].forEach((row,r)=>[...row].forEach((c,i)=>p(1+i,5-r,0,c==='Y'?12:10)));
  });
  mk('co','Cột cờ lớn','🚩',({p,b})=>{
    b(0,0,0,3,1,3,3);b(1,1,1,1,11,1,14);
    ['RRRYRRR','RRYYYRR','RYYYYYR','RRYYYRR','RRRYRRR'].forEach((row,r)=>[...row].forEach((c,i)=>p(2+i,11-r,1,c==='Y'?12:10)));
    p(1,12,1,12);
  });
  /* nhà */
  mk('nha','Nhà ngói','🏠',({p,b,shell,roof})=>{
    b(0,0,0,7,1,5,3);shell(0,1,0,7,3,5,16);
    p(3,1,4,0);p(3,2,4,0);p(3,1,4,18);p(3,2,4,18);
    for(const [x,z] of [[1,4],[5,4],[0,2],[6,2],[2,0],[4,0]])p(x,2,z,8);
    roof(-1,4,-1,9,7,15);b(3,0,5,1,1,1,3);
  });
  mk('nha','Nhà sàn','🛖',({p,b,shell,roof})=>{
    for(const [x,z] of [[0,0],[3,0],[6,0],[0,3],[3,3],[6,3]])b(x,0,z,1,3,1,6);
    b(0,3,0,7,1,4,4);shell(0,4,0,7,2,4,4);p(3,4,3,0);p(3,5,3,0);
    for(const [x,z] of [[1,3],[5,3],[2,0],[4,0]])p(x,5,z,8);
    roof(-1,6,-1,9,6,15);p(3,2,4,4);p(3,1,5,4);p(3,0,6,4);
  });
  mk('nha','Nhà phố','🏘️',({p,b,shell})=>{
    shell(0,0,0,4,5,5,13);b(0,5,0,4,1,5,15);b(1,6,1,2,1,3,15);
    p(1,0,4,0);p(1,1,4,0);p(1,0,4,18);p(1,1,4,18);
    for(const [x,y] of [[1,3],[2,3],[1,4],[2,4],[2,1]])p(x,y,4,8);
    b(0,2,5,4,1,1,22);
  });
  /* xe */
  mk('xe','Xe máy','🛵',({p})=>{
    p(0,0,0,17);p(0,0,2,17);p(0,1,0,22);p(0,1,1,10);p(0,1,2,22);p(0,2,1,17);p(0,2,2,12);p(0,3,2,17);
  });
  mk('xe','Xe đạp','🚲',({p})=>{
    p(0,0,0,17);p(0,0,2,17);p(0,1,1,22);p(0,2,0,10);p(0,2,2,22);p(0,1,2,22);
  });
  mk('xe','Xích lô','🛺',({p,b})=>{
    p(-1,0,0,17);p(1,0,0,17);b(-1,1,0,3,1,2,10);b(-1,2,0,3,1,1,10);b(-1,3,0,3,1,2,12);
    p(0,1,2,22);p(0,2,3,17);p(0,0,4,17);p(0,2,4,22);
  });
  mk('xe','Ô tô','🚗',({p,b})=>{
    for(const [x,z] of [[0,1],[2,1],[0,3],[2,3]])p(x,0,z,17);
    b(0,1,0,3,1,5,10);b(0,2,1,3,1,3,10);
    p(0,2,2,8);p(2,2,2,8);p(1,2,1,8);p(0,1,0,12);p(2,1,0,12);
  });
  mk('xe','Ghe thuyền','⛵',({p,b})=>{
    b(-1,0,-1,5,1,9,20);
    for(let z=0;z<7;z++)p(1,1,z,18);b(0,2,1,3,1,5,18);b(0,3,2,1,1,3,4);b(2,3,2,1,1,3,4);
    b(1,3,3,1,4,1,6);b(2,4,3,1,3,3,14);
  });
  /* con vật */
  mk('vat','Trâu','🐃',({p,b})=>{
    b(0,1,1,2,2,3,22);for(const [x,z] of [[0,1],[1,1],[0,3],[1,3]])p(x,0,z,17);
    b(0,2,0,2,1,1,22);p(-1,3,0,14);p(2,3,0,14);p(-1,2,0,14);p(2,2,0,14);p(0,2,4,17);
  });
  mk('vat','Gà','🐔',({p})=>{
    p(0,0,0,19);p(0,1,0,14);p(0,1,1,14);p(0,2,0,14);p(0,3,0,10);p(0,2,-1,12);p(0,2,1,14);
  });
  mk('vat','Heo','🐖',({p,b})=>{
    b(0,1,1,2,2,3,13);for(const [x,z] of [[0,1],[1,1],[0,3],[1,3]])p(x,0,z,13);b(0,1,0,2,2,1,13);p(0,3,0,13);p(1,3,0,13);p(0,2,-1,10);p(1,2,-1,10);
  });
  mk('vat','Chó','🐕',({p})=>{
    p(0,0,0,18);p(0,0,1,18);p(0,1,0,18);p(0,1,1,18);p(0,2,-1,18);p(0,1,-1,18);p(0,3,-1,17);p(0,2,2,18);
  });
  mk('vat','Mèo','🐈',({p})=>{
    p(0,0,0,19);p(0,0,1,19);p(0,1,0,19);p(0,1,1,19);p(0,2,0,19);p(0,3,0,19);p(0,2,2,19);p(0,3,2,19);
  });
  mk('vat','Rồng','🐉',({p})=>{
    for(let i=0;i<10;i++){const y=1+Math.round(Math.sin(i*.9)*1.2)+1;p(0,y,i+1,i%3===0?12:21);if(i%2===0)p(0,y-1,i+1,21);}
    p(0,3,0,12);p(0,4,0,12);p(-1,5,0,10);p(1,5,0,10);p(0,3,-1,10);p(0,1,11,12);
  });
  mk('vat','Ao cá','🐟',({p,b})=>{
    b(0,0,0,6,2,6,20);for(const [x,z] of [[1,1],[3,3],[4,1],[2,4]]){p(x,0,z,19);p(x,0,z+1,14);}
  });
  /* cây */
  mk('cay','Cây dừa','🌴',({p,b})=>{
    b(0,0,0,1,8,1,6);for(let d=1;d<=3;d++){const y=8-(d>=3?1:0);p(d,y,0,7);p(-d,y,0,7);p(0,y,d,7);p(0,y,-d,7);}
    p(0,8,0,7);p(1,7,0,18);p(-1,7,0,18);p(0,7,1,18);
  });
  mk('cay','Bụi tre','🎋',({p})=>{
    for(const [x,z,h] of [[0,0,9],[1,1,11],[2,0,8],[0,2,7]]){for(let y=0;y<h;y++)p(x,y,z,21);p(x,h,z,7);p(x+1,h-1,z,7);p(x-1,h-1,z,7);p(x,h-1,z+1,7);}
  });
  mk('cay','Ao sen','🪷',({p,b})=>{
    b(0,0,0,7,1,7,20);for(const [x,z] of [[1,4],[5,1],[4,5]])p(x,1,z,21);for(const [x,z] of [[2,2],[4,4],[3,5]]){p(x,1,z,13);}
    p(2,1,3,21);p(5,1,3,21);
  });
  /* nội thất */
  mk('noi','Giường','🛏️',({p,b})=>{b(0,0,0,2,1,3,4);b(0,1,1,2,1,2,11);b(0,1,0,2,1,1,14);b(0,2,0,2,1,1,4);});
  mk('noi','Bàn ghế','🪑',({p,b})=>{
    b(0,1,0,3,1,2,4);for(const [x,z] of [[0,0],[2,0],[0,1],[2,1]])p(x,0,z,6);
    p(-1,0,0,4);p(-2,0,0,4);p(-2,1,0,4);p(3,0,1,4);p(4,0,1,4);p(4,1,1,4);
  });
  mk('noi','Bàn học','📚',({p,b})=>{
    b(0,1,0,3,1,2,4);p(0,0,0,6);p(2,0,0,6);p(0,0,1,6);p(2,0,1,6);
    p(0,2,0,10);p(1,2,0,11);p(2,2,1,12);p(0,2,1,21);p(1,0,1,4);
  });
  mk('noi','Sofa','🛋️',({b})=>{b(0,0,0,3,1,2,10);b(0,1,1,3,1,1,10);b(-1,0,0,1,2,2,10);b(3,0,0,1,2,2,10);});
  mk('noi','Tủ quần áo','🚪',({p,b})=>{b(0,0,0,2,3,1,18);p(0,1,-1,12);p(1,1,-1,12);});
  mk('noi','Tủ lạnh','🧊',({p,b})=>{b(0,0,0,1,3,1,14);p(0,2,-1,22);p(0,1,-1,22);});
  mk('noi','Tivi','📺',({p,b})=>{b(0,0,0,3,1,1,4);b(0,1,0,3,2,1,17);p(1,1,-1,11);p(1,2,-1,11);});
  mk('noi','Quạt đứng','🌀',({p,b})=>{p(0,0,0,22);p(0,1,0,22);p(0,2,0,22);p(0,3,0,22);p(-1,4,0,14);p(1,4,0,14);p(0,4,0,22);p(0,5,0,14);p(0,3,-1,14);});
  mk('noi','Bếp','🍳',({p,b})=>{
    b(0,0,0,4,1,2,14);p(1,1,0,17);p(2,1,0,17);p(1,2,0,22);p(0,1,1,12);p(3,1,0,11);
  });
  mk('noi','Bàn thờ','🕯️',({p,b})=>{b(0,0,0,3,2,2,18);b(0,2,0,3,1,2,18);p(0,3,0,10);p(2,3,0,10);p(1,3,0,19);p(1,3,1,12);});
  mk('noi','Máy giặt','🧺',({p,b})=>{b(0,0,0,2,2,2,14);p(0,1,-1,8);p(1,1,-1,8);});
  const TABS=[{id:'khoi',name:'🧱 Khối'},{id:'co',name:'🇻🇳 Cờ'},{id:'nha',name:'🏠 Nhà'},{id:'noi',name:'🛋 Trong nhà'},{id:'xe',name:'🚲 Xe'},{id:'vat',name:'🐾 Con vật'},{id:'cay',name:'🌴 Cây'}];
  let curTpl=null,rot=0,tab='khoi';
  const avg={};BL.forEach(b=>{const c=drawTex(b,'side').c.getContext('2d').getImageData(0,0,16,16).data;let r=0,g=0,bl=0;for(let i=0;i<256;i++){r+=c[i*4];g+=c[i*4+1];bl+=c[i*4+2];}avg[b.id]=(Math.round(r/256)<<16)|(Math.round(g/256)<<8)|Math.round(bl/256);});
  function rotated(t,r){
    let v=t.vox;
    for(let k=0;k<r;k++){const d=Math.max(...v.map(a=>a[2]))+1;v=v.map(a=>[d-1-a[2],a[1],a[0],a[3]]);}
    const mx=Math.min(...v.map(a=>a[0])),mz=Math.min(...v.map(a=>a[2]));return v.map(a=>[a[0]-mx,a[1],a[2]-mz,a[3]]);
  }
  const ghost=new THREE.Group();ghost.visible=false;scene.add(ghost);
  const ghostMat={};
  function buildGhost(){
    while(ghost.children.length)ghost.remove(ghost.children[0]);
    if(!curTpl)return;
    const cube=new THREE.BoxGeometry(1,1,1);
    for(const [x,y,z,id] of rotated(curTpl,rot)){const m=ghostMat[id]||(ghostMat[id]=new THREE.MeshBasicMaterial({color:avg[id],transparent:true,opacity:.5,depthWrite:false}));const c=new THREE.Mesh(cube,m);c.position.set(x+.5,y+.5,z+.5);ghost.add(c);}
  }
  function tplOrigin(prev){const v=rotated(curTpl,rot),w=Math.max(...v.map(a=>a[0]))+1,d=Math.max(...v.map(a=>a[2]))+1;return [prev[0]-Math.floor(w/2),prev[1],prev[2]-Math.floor(d/2)];}
  function placeTpl(prev){
    const [ox,oy,oz]=tplOrigin(prev),grp=[];
    for(const [x,y,z,id] of rotated(curTpl,rot)){
      const X=ox+x,Y=oy+y,Z=oz+z;if(X<0||Y<0||Z<0||X>=W||Y>=H||Z>=D)continue;
      const i=idx(X,Y,Z);if(world[i]!==0)continue;grp.push([i,0,id]);world[i]=id;
    }
    if(!grp.length){say('Chỗ này chưa đặt được. Em chọn chỗ trống khác nhé.');return false;}
    if(coop)coOut(grp.map(g=>[g[0],g[2]]));else{undo.push(grp);if(undo.length>80)undo.shift();}rebuild();queueSave();blip(440,.06);setTimeout(()=>blip(660,.08),70);return true;
  }
  function buildTabs(){
    const t=$('#bd-tabs');t.innerHTML='';
    TABS.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='bdtab';b.setAttribute('role','tab');b.setAttribute('aria-selected',String(x.id===tab));b.textContent=x.name;b.onclick=()=>{tab=x.id;if(tab==='khoi'){setTool('build');}buildTabs();buildHot();};t.appendChild(b);});
  }
  function buildHot(){
    hot.innerHTML='';
    if(tab==='khoi'){
      BL.forEach((b,i)=>{
        const s=document.createElement('button');s.type='button';s.className='bdslot';s.dataset.id=b.id;s.setAttribute('aria-pressed',String(tool==='build'&&b.id===cur));s.title=b.name;
        const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(drawTex(b,'side').c,0,0);s.appendChild(c);
        const n=document.createElement('span');n.textContent=b.name;const k=document.createElement('small');k.textContent=i<9?String(i+1):'';s.append(n,k);
        s.onclick=()=>pickBlock(b.id);hot.appendChild(s);
      });
    }else{
      TPL.filter(t=>t.cat===tab).forEach((t,i)=>{
        const s=document.createElement('button');s.type='button';s.className='bdslot';s.setAttribute('aria-pressed',String(tool==='tpl'&&curTpl===t));s.title=t.name;
        const e=document.createElement('span');e.className='bdem';e.textContent=t.icon;const n=document.createElement('span');n.textContent=t.name;const k=document.createElement('small');k.textContent=i<9?String(i+1):'';s.append(e,n,k);
        s.onclick=()=>pickTpl(t);hot.appendChild(s);
      });
    }
  }
  function pickTpl(t){curTpl=t;rot=0;tool='tpl';$('#bd-b-build').setAttribute('aria-pressed','false');$('#bd-b-break').setAttribute('aria-pressed','false');$('#bd-b-rot').hidden=false;buildGhost();buildHot();say('Mẫu '+t.name+': bấm vào đất để đặt, nút Xoay để quay.');}
  $('#bd-b-rot').onclick=()=>{if(curTpl){rot=(rot+1)%4;buildGhost();}};

  buildTabs();buildHot();
  function pickBlock(id){cur=id;setTool('build');buildHot();}
  function setTool(t){tool=t;$('#bd-b-build').setAttribute('aria-pressed',String(t==='build'));$('#bd-b-break').setAttribute('aria-pressed',String(t==='break'));$('#bd-b-rot').hidden=t!=='tpl';ghost.visible=false;selB.visible=selX.visible=false;if(t==='build'&&tab!=='khoi'){tab='khoi';buildTabs();}buildHot();}
  $('#bd-b-build').onclick=()=>setTool('build');$('#bd-b-break').onclick=()=>setTool('break');

  /* ---- góc nhìn: từ trên hoặc đi bộ ---- */
  const coarse=matchMedia('(pointer:coarse)').matches;
  function setView(m){
    view=m;const walk=m==='walk';
    $('#bd-b-view').textContent=walk?'🏗 Từ trên':'🚶 Đi bộ';$('#bd-b-fly').hidden=!walk;$('#bd-pad').hidden=!(walk&&coarse);$('#bd-jump').hidden=!(walk&&coarse);
    $('#bd-hint').textContent=walk?'Kéo để nhìn quanh. W A S D để đi, Space để nhảy. Bấm vào khối để xây hoặc phá.':'Kéo để xoay. Lăn chuột để phóng to. Bấm vào khối để xây.';
    if(walk){player.x=W/2;player.z=D/2+6;let y=H-2;while(y>0&&!solid(Math.floor(player.x),y-1,Math.floor(player.z)))y--;player.y=Math.max(1,y);player.vy=0;player.yaw=0;player.pitch=-.15;}
    selB.visible=selX.visible=false;
  }
  $('#bd-b-cut').oninput=e=>{maxY=+e.target.value;clip.constant=maxY;hover=null;selB.visible=selX.visible=false;ghost.visible=false;};
  $('#bd-b-view').onclick=()=>setView(view==='orbit'?'walk':'orbit');
  $('#bd-b-fly').onclick=()=>toggleFly();
  function toggleFly(){player.fly=!player.fly;player.vy=0;$('#bd-b-fly').setAttribute('aria-pressed',String(player.fly));}

  /* ---- chuột và cảm ứng ---- */
  let down=null;
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:false,btn:e.button};});
  cv.addEventListener('pointermove',e=>{
    if(down){
      const dx=e.clientX-down.lx,dy=e.clientY-down.ly;
      if(Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)>7)down.moved=true;
      if(down.moved){
        if(view==='orbit'){theta-=dx*.008;phi=Math.max(.15,Math.min(1.5,phi-dy*.008));}
        else{player.yaw-=dx*.006;player.pitch=Math.max(-1.4,Math.min(1.4,player.pitch-dy*.006));}
      }
      down.lx=e.clientX;down.ly=e.clientY;
    }else updateHover(e.clientX,e.clientY);
  });
  cv.addEventListener('pointerup',e=>{const d=down;down=null;if(d&&!d.moved)act(e.clientX,e.clientY,d.btn===2);});
  cv.addEventListener('pointercancel',()=>{down=null;});
  cv.addEventListener('wheel',e=>{e.preventDefault();radius=Math.max(8,Math.min(50,radius*(e.deltaY>0?1.08:.92)));},{passive:false});
  const keys={};
  addEventListener('keydown',e=>{
    if(!host.active())return;
    if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
    const k=e.key.toLowerCase();keys[k]=true;
    if(k==='b')setTool('build');else if(k==='x')setTool('break');else if(k==='z')doUndo();else if(k==='f'&&view==='walk')toggleFly();
    else if(k==='r'&&curTpl&&tool==='tpl'){rot=(rot+1)%4;buildGhost();}
    else if(/^[1-9]$/.test(k)){if(tab==='khoi'){if(BL[+k-1])pickBlock(BL[+k-1].id);}else{const l=TPL.filter(t=>t.cat===tab);if(l[+k-1])pickTpl(l[+k-1]);}}
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k)&&view==='walk')e.preventDefault();
  });
  addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
  document.querySelectorAll('#bd-pad button').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{keys[k]=false;}));});
  $('#bd-jump').addEventListener('pointerdown',e=>{e.preventDefault();keys[' ']=true;});
  $('#bd-jump').addEventListener('pointerup',()=>{keys[' ']=false;});

  /* ---- đi bộ có va chạm ---- */
  function blocked(x,y,z){
    for(const [dx,dz] of [[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])for(const yy of [0.01,0.9,1.7])if(solid(Math.floor(x+dx),Math.floor(y+yy),Math.floor(z+dz)))return true;
    return false;
  }
  function physics(dt){
    const sp=player.fly?9:5;let mx=0,mz=0;
    if(keys.w||keys.arrowup)mz-=1;if(keys.s||keys.arrowdown)mz+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1;
    const l=Math.hypot(mx,mz)||1;mx/=l;mz/=l;
    const c=Math.cos(player.yaw),s=Math.sin(player.yaw),wx=(mx*c+mz*s)*sp*dt,wz=(-mx*s+mz*c)*sp*dt;
    if(!blocked(player.x+wx,player.y,player.z))player.x+=wx;
    if(!blocked(player.x,player.y,player.z+wz))player.z+=wz;
    player.x=Math.max(.4,Math.min(W-.4,player.x));player.z=Math.max(.4,Math.min(D-.4,player.z));
    if(player.fly){player.vy=((keys[' ']?1:0)-(keys.shift?1:0))*7;}
    else{player.vy-=26*dt;if(player.ground&&keys[' ']){player.vy=8.5;}}
    let ny=player.y+player.vy*dt;player.ground=false;
    if(!blocked(player.x,ny,player.z))player.y=ny;else{if(player.vy<0){player.ground=true;player.y=Math.ceil(ny-1e-6);}player.vy=0;}
    if(player.y<1&&!player.fly){player.y=1;player.vy=0;player.ground=true;}
    player.y=Math.min(player.y,H+3);
  }
  let last=performance.now();
  let running=false,raf=0;
  function frame(t){if(!running)return;if(!host.active()){running=false;return;}const dt=Math.min(.05,(t-last)/1000);last=t;if(view==='walk')physics(dt);placeCamera();renderer.render(scene,camera);raf=requestAnimationFrame(frame);}

  function reload(){readOnly=false;if(!load())sample();undo.length=0;rebuild();setView('orbit');}
  function visit(rle){const keep=world.slice();if(!deser(rle)){world.set(keep);return false;}readOnly=true;undo.length=0;rebuild();setView('orbit');return true;}
  reload();
  return {
    start(){if(running)return;running=true;last=performance.now();resize();raf=requestAnimationFrame(frame);},
    reload,visit,
    rle:ser,
    coStart(role,rle,send){if(!deser(rle))return false;readOnly=false;coop={role,send};coPend=[];undo.length=0;rebuild();setView('orbit');return true;},
    coOp(ops){for(const [i,t] of ops)if(i>=0&&i<N)world[i]=t;rebuild();hover=null;queueSave();},
    coSync(rle){if(deser(rle)){rebuild();queueSave();}},
    coEnd(){coop=null;coPend=[];reload();},
    coOn:()=>!!coop,
    flush(){if(readOnly||(coop&&coop.role==='guest'))return;clearTimeout(saveT);if(dirty)save(false);},
    resize
  };

}

let BD=null,bdT0=0,bdCo=null;
/* ---- xây chung ---- */
const coSend=m=>{if(room&&room.connected())room.send(m);};
function coBegin(m){
  if(!m||!BD)return;
  if(!BD.coStart(m.role,m.rle,coSend)){toast('Chưa mở được nhà chung, em thử lại nhé.',[],4000);return;}
  bdCo={role:m.role,owner:m.owner,members:m.members||[]};coRender();
}
function coStop(){
  const was=bdCo;bdCo=null;if(BD&&BD.coOn())BD.coEnd();
  $('#s-build').classList.remove('bdco','bdowner','bdguest');$('#bd-co').hidden=true;$('#bd-co-pick').hidden=true;
  return was;
}
function coRender(){
  if(!bdCo)return;
  const sec=$('#s-build'),own=bdCo.role==='owner';
  sec.classList.add('bdco');sec.classList.toggle('bdowner',own);sec.classList.toggle('bdguest',!own);
  $('#bd-co').hidden=false;
  $('#bd-co-t').textContent=own?'🤝 Đang xây chung nhà của em với:':'🤝 Đang xây chung với:';
  const box=$('#bd-co-m');box.innerHTML='';
  bdCo.members.forEach(mm=>{const c=document.createElement('span');c.className='chip';c.textContent=String(mm.av||'🙂').slice(0,8)+' '+String(mm.nick||'Bạn').slice(0,12)+(mm.hid===bdCo.owner?' (chủ nhà)':'');
    if(own&&mm.hid!==bdCo.owner){const x=document.createElement('button');x.type='button';x.className='chip';x.textContent='✖';x.title='Mời bạn này ra';x.setAttribute('aria-label','Mời '+mm.nick+' ra');x.addEventListener('click',()=>coSend({t:'co.kick',hid:mm.hid}));c.appendChild(x);}
    box.appendChild(c);});
  $('#bd-co-end').textContent=own?'Dừng xây chung':'Rời đi';
}
function onCoMsg(m){
  if(typeof m.t!=='string'||!m.t.startsWith('co.'))return;
  if(m.t==='co.state'){showBuild(null,{role:m.role,rle:m.rle,owner:m.owner,members:m.members});return;}
  if(m.t==='co.members'){if(bdCo){bdCo.members=Array.isArray(m.members)?m.members:[];bdCo.owner=m.owner||bdCo.owner;coRender();}return;}
  if(m.t==='co.op'){if(bdCo&&BD&&Array.isArray(m.ops))BD.coOp(m.ops);return;}
  if(m.t==='co.sync'){if(bdCo&&BD&&typeof m.rle==='string')BD.coSync(m.rle);return;}
  if(m.t==='co.end'){if(!bdCo)return;const msg=m.why==='kick'?'Chủ nhà mời em ra khỏi nhà chung.':m.why==='closed'?'Chủ nhà đã dừng xây chung.':'Em đã rời nhà chung.';coStop();bdBanner(null);toast(msg,[],5000);return;}
  if(m.t==='co.fail'){toast(m.why==='full'?'Nhà chung đầy rồi (tối đa 4 bạn).':m.why==='offline'?'Bạn ấy vừa rời đi nên chưa mời được.':'Nhà chung này đã đóng rồi.',[],5000);return;}
  if(m.t==='co.invite'&&m.from&&typeof m.from.hid==='string'){
    const nm=String(m.from.av||'🙂').slice(0,8)+' '+String(m.from.nick||'Một bạn').slice(0,12);
    toast(nm+' mời em cùng xây nhà',[['Vào xây',()=>coSend({t:'co.join',hid:m.from.hid}),true],['Để sau',()=>{}]],60000);
  }
}
function coInvitePick(){
  const box=$('#bd-co-pick');box.innerHTML='';
  const on=fr.friends.filter(f=>f.online&&!(bdCo&&bdCo.members.some(x=>x.hid===f.hid)));
  if(!on.length){const p=document.createElement('span');p.className='bdnote';p.textContent='Chưa có bạn bè nào đang online để mời.';box.appendChild(p);}
  on.forEach(f=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=String(f.av||'🙂').slice(0,8)+' '+String(f.nick||'Bạn').slice(0,12);b.addEventListener('click',()=>{coSend({t:'co.invite',hid:f.hid});b.disabled=true;b.textContent+=' ✓ đã mời';});box.appendChild(b);});
  box.hidden=false;
}
$('#bd-b-coop').addEventListener('click',()=>{
  if(!room||!room.connected()){toast('Chưa kết nối máy chủ nên chưa xây chung được.',[],4000);return;}
  if(!fr.friends.length){toast('Em cần có bạn bè (đã đồng ý kết bạn) mới xây chung được.',[],5000);return;}
  if(!BD||bdView)return;
  BD.flush();coSend({t:'co.open',rle:BD.rle()});
  setTimeout(()=>{if(bdCo&&bdCo.role==='owner')coInvitePick();},400);
});
$('#bd-co-inv').addEventListener('click',()=>{const b=$('#bd-co-pick');if(b.hidden){coInvitePick();b.hidden=false;}else b.hidden=true;});
$('#bd-co-reset').addEventListener('click',()=>{if(bdCo&&bdCo.role==='owner')coSend({t:'co.reset'});});
$('#bd-co-end').addEventListener('click',()=>{coSend({t:'co.leave'});coStop();bdBanner(null);if(room&&room.connected())room.send({t:'house.get'});});

async function showBuild(visitMsg,coMsg){
  stopAll();show('build');
  let T;try{T=await loadThree();}catch(e){$('#bd-saved').textContent='Chưa tải được hình 3D. Em kiểm tra mạng rồi thử lại nhé.';return;}
  if(screen!=='build')return;
  const host={
    load:()=>state.build&&typeof state.build.rle==='string'?JSON.stringify(state.build):null,
    save:str=>{try{state.build=JSON.parse(str);save();}catch(e){}},
    active:()=>screen==='build',
    dark:()=>matchMedia('(prefers-color-scheme: dark)').matches||document.documentElement.dataset.theme==='dark',
    sound:()=>state.sound!==false,
    publish:rle=>{if(!bdCo&&room&&room.connected())room.send({t:'house.save',rle});}
  };
  if(!BD)BD=createBuilder(host);
  else BD.reload();
  if(coMsg){bdView=null;bdBanner(null);coBegin(coMsg);}
  else if(visitMsg&&visitMsg.rle&&BD.visit(visitMsg.rle)){bdView={hid:visitMsg.hid,nick:visitMsg.nick,av:visitMsg.av};bdBanner(visitMsg);}
  else{bdView=null;bdBanner(null);if(room&&room.connected())room.send({t:'house.get'});}
  bdT0=bdT0||performance.now();BD.start();
}
let bdView=null;
function bdBanner(m){
  const sec=$('#s-build'),ban=$('#bd-banner');
  sec.classList.toggle('bdvisit',!!bdView);
  if(!m){ban.hidden=true;return;}
  ban.hidden=false;
  const own=!!m.own;
  $('#bd-banner-t').textContent=own?(m.likes?'❤ '+m.likes+' bạn thích nhà của em':''):'🏠 Đang thăm nhà của '+String(m.av||'🙂').slice(0,8)+' '+String(m.nick||'bạn').slice(0,12)+' · chỉ được xem'+(m.likes?' · ❤ '+m.likes:'');
  const like=$('#bd-like'),home=$('#bd-home');
  like.hidden=own;home.hidden=own;like.disabled=!!m.liked;like.textContent=m.liked?'❤ Đã thích':'🤍 Thích nhà này';
  ban.hidden=own&&!m.likes;
}
function visitHouse(hid){
  if(!room||!room.connected()){toast('Chưa kết nối máy chủ nên chưa thăm nhà được.',[],4000);return;}
  bdPendingVisit=true;room.send({t:'house.get',hid});
}
let bdPendingVisit=false;
function onHouseMsg(m){
  if(m.t!=='house')return;
  if(m.error){bdPendingVisit=false;toast('Em chỉ thăm được nhà của bạn bè thôi nhé.',[],4000);return;}
  if(bdPendingVisit&&!m.own){bdPendingVisit=false;if(m.empty||!m.rle){toast(String(m.nick||'Bạn')+' chưa xây nhà nào để thăm.',[],4000);return;}showBuild(m);return;}
  if(screen==='build'){if(m.own&&!bdView)bdBanner(m);else if(bdView&&m.hid===bdView.hid)bdBanner(m);}
}
function bdLeave(){
  if(bdCo){if(room&&room.connected())room.send({t:'co.leave'});coStop();}
  if(BD)BD.flush();
  if(bdT0){const secs=(performance.now()-bdT0)/1000;bdT0=0;if(secs>=15)record({unit:'build',step:'Lớp học xây',acc:1,wpm:0,chars:0,errs:0,secs});}
}
$('#w-go-build').addEventListener('click',showBuild);
$('#bd-back').addEventListener('click',()=>showHub());
/* Toàn màn hình: phủ màn Xây nhà lên cả cửa sổ (dùng được cả trên iPhone), và nếu trình duyệt cho phép thì ẩn luôn thanh trình duyệt. */
function bdFull(on){
  const sec=$('#s-build'),b=$('#bd-b-full');
  on=!!on;if(sec.classList.contains('bdfull')===on)return;
  sec.classList.toggle('bdfull',on);document.documentElement.classList.toggle('bdfull-on',on);
  b.setAttribute('aria-pressed',String(on));b.textContent=on?'⛶ Thoát toàn màn hình':'⛶ Toàn màn hình';
  const de=document.documentElement,fs=document.fullscreenElement||document.webkitFullscreenElement;
  try{
    if(on&&!fs){const r=de.requestFullscreen||de.webkitRequestFullscreen;if(r){const p=r.call(de);if(p&&p.catch)p.catch(()=>{});}}
    else if(!on&&fs){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x){const p=x.call(document);if(p&&p.catch)p.catch(()=>{});}}
  }catch(e){}
  if(BD)requestAnimationFrame(()=>BD.resize());
}
$('#bd-b-full').addEventListener('click',e=>{e.currentTarget.blur();bdFull(!$('#s-build').classList.contains('bdfull'));});
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{if(!(document.fullscreenElement||document.webkitFullscreenElement))bdFull(false);}));
$('#bd-like').addEventListener('click',()=>{if(bdView)room&&room.send({t:'house.like',hid:bdView.hid});});
$('#bd-home').addEventListener('click',()=>showBuild());


/* ================= Đố vui dùng chung cho các lớp khoa học (Vũ trụ, Sinh học) =================
   p là tiền tố id trong index.html (sp, bio); o.build() trả về 10 câu {q,a,e,opts}; kỷ lục lưu ở state.qbest[o.key]. */
let clsQ=null;
function makeClassQuiz(o){
  const E=n=>$('#'+o.p+'-'+n),api={},K=()=>typeof o.key==='function'?o.key():o.key,ST=()=>typeof o.step==='function'?o.step():o.step;
  api.reset=()=>{clsQ=null;};
  api.lobby=()=>{
    api.reset();E('q-lobby').hidden=false;E('q-game').hidden=true;E('q-over').hidden=true;E('hud').textContent='';
    const b=(state.qbest||{})[K()];E('q-best').textContent=b!=null?'Kỷ lục của em: '+b+'/10 câu đúng.':o.none;
  };
  api.start=()=>guardStart(()=>{
    const g=clsQ={p:o.p,qs:o.build(),i:0,ok:0,locked:false,t0:performance.now(),streak:0};
    E('q-lobby').hidden=true;E('q-over').hidden=true;E('q-game').hidden=false;
    const render=()=>{
      const q=g.qs[g.i];g.locked=false;
      E('hud').textContent='Câu '+(g.i+1)+'/'+g.qs.length+' · Đúng '+g.ok;
      E('q').textContent=q.q;E('fb').textContent='';E('next').hidden=true;
      const box=E('opts');box.innerHTML='';
      q.opts.forEach((t,k)=>{const b=document.createElement('button');b.type='button';b.className='dvopt';b.textContent=(k+1)+'. '+t;b.dataset.v=t;b.addEventListener('click',()=>pick(b));box.appendChild(b);});
    };
    const pick=b=>{
      if(g.locked||clsQ!==g)return;g.locked=true;const q=g.qs[g.i],good=b.dataset.v===q.a;
      $$('#'+o.p+'-opts .dvopt').forEach(x=>{if(x.dataset.v===q.a)x.classList.add('ok');x.disabled=true;});
      if(good){g.ok++;g.streak++;beep(780,.08);setTimeout(()=>beep(1040,.1),90);}
      else{g.streak=0;b.classList.add('bad');beep(200,.15,'triangle',.06);}
      E('fb').textContent=(good?(g.streak>=3?'Đúng rồi! Em đúng liên tiếp '+g.streak+' câu! 🔥 ':'Đúng rồi! 🎉 '):'Chưa đúng. Đáp án là: '+q.a+'. ')+q.e;
      const last=g.i+1>=g.qs.length;E('next').textContent=last?'Xem kết quả':'Câu tiếp theo';E('next').hidden=false;E('next').focus({preventScroll:true});
    };
    g.next=()=>{
      if(!g.locked||clsQ!==g)return;g.i++;
      if(g.i<g.qs.length){render();return;}
      const stars=g.ok>=9?3:g.ok>=6?2:1;
      state.qbest=Object.assign({},state.qbest);if(state.qbest[K()]==null||g.ok>state.qbest[K()])state.qbest[K()]=g.ok;
      record({unit:o.unit,step:ST(),acc:g.ok/g.qs.length,wpm:0,chars:0,errs:0,secs:Math.max(5,(performance.now()-g.t0)/1000)});
      if(stars>=2)cheer(stars);
      E('q-game').hidden=true;E('q-over').hidden=false;E('hud').textContent='';
      E('stars').innerHTML=[1,2,3].map(n=>'<span class="'+(n<=stars?'':'off')+'">⭐</span>').join('');
      E('over-title').textContent='Em trả lời đúng '+g.ok+'/'+g.qs.length+' câu!';
      E('over-sub').textContent=g.ok===g.qs.length?'Tuyệt vời! Em đúng hết rồi.':(o.overSub||'Em xem lại phần Khám phá hoặc chơi lại để được nhiều sao hơn nhé.');
      clsQ=null;
    };
    render();
  });
  api.init=()=>{E('q-play').addEventListener('click',api.start);E('again').addEventListener('click',api.start);E('next').addEventListener('click',()=>{if(clsQ&&clsQ.p===o.p&&clsQ.next)clsQ.next();});};
  return api;
}
document.addEventListener('keydown',e=>{
  if(!clsQ||(screen!=='space'&&screen!=='bio'&&screen!=='sci'&&screen!=='math')||e.ctrlKey||e.metaKey||e.altKey)return;
  const n=+e.key,nx=$('#'+clsQ.p+'-next');
  if(n>=1&&n<=4&&!clsQ.locked){const b=$$('#'+clsQ.p+'-opts .dvopt')[n-1];if(b)b.click();}
  else if((e.key==='Enter'||e.key===' ')&&clsQ.locked&&document.activeElement!==nx){e.preventDefault();clsQ.next();}
});
const spQuiz=makeClassQuiz({p:'sp',key:'space',unit:'space',step:'Đố vui vũ trụ',none:'Em chưa chơi đố vui vũ trụ.',build:()=>OplaSpace.buildQuiz()});
const sciQuiz=makeClassQuiz({p:'sci',key:'sci',unit:'sci',step:'Đố vui khoa học',none:'Em chưa chơi đố vui khoa học.',build:()=>OplaScience.buildQuiz()});
let mathGrade=1;
const mathQuiz=makeClassQuiz({p:'math',key:()=>'math'+mathGrade,unit:'math',step:()=>'Lớp Toán cấp '+mathGrade,none:'Em chưa chơi đố Toán ở cấp này.',overSub:'Em đọc lời giải sau mỗi câu rồi chơi lại để được nhiều sao hơn nhé.',build:()=>OplaMath.buildQuiz(mathGrade)});
const bioQuiz=makeClassQuiz({p:'bio',key:'bio',unit:'bio',step:'Đố vui cơ thể người',none:'Em chưa chơi đố vui cơ thể.',build:()=>OplaBody.buildQuiz()});

/* ================= Lớp Vũ trụ (dữ liệu, câu đố và hình 3D nằm trong public/space.js) ================= */
let SP=null,spT0=0,spSel=null,spInit=false;
const spSeenCount=()=>Object.keys((state.space&&state.space.seen)||{}).length;
function spLeave(){
  if(SP)SP.stop();
  if(spT0){const secs=(performance.now()-spT0)/1000;spT0=0;if(secs>=15)record({unit:'space',step:'Lớp Vũ trụ',acc:1,wpm:0,chars:0,errs:0,secs});}
}
function spInfoOf(id){return id==='sun'?OplaSpace.SUN:OplaSpace.PLANETS.find(p=>p.id===id);}
function spRenderList(){
  const seen=(state.space&&state.space.seen)||{};
  $('#sp-list').innerHTML=[OplaSpace.SUN].concat(OplaSpace.PLANETS).map(P=>'<button class="chip spb" type="button" data-sp="'+P.id+'" aria-pressed="'+(spSel===P.id)+'"><i style="background:'+P.color+'" aria-hidden="true"></i>'+esc(P.name)+(seen[P.id]?' ✓':'')+'</button>').join('');
  $$('#sp-list [data-sp]').forEach(b=>b.addEventListener('click',()=>spSelect(b.dataset.sp,true)));
  const n=spSeenCount();
  $('#sp-progress').textContent=n>=8?'🏅 Em đã khám phá cả 8 hành tinh! Em là nhà thám hiểm vũ trụ.':'Em đã khám phá '+n+'/8 hành tinh. Bấm vào từng hành tinh để xem nhé.';
}
function spRenderInfo(){
  const P=spSel&&spInfoOf(spSel),box=$('#sp-info');
  if(!P){box.innerHTML='<h2>Chọn một hành tinh</h2><p>Em bấm vào Mặt Trời hoặc một hành tinh trong hình, hoặc bấm vào tên ở trên, để xem điều thú vị về nó.</p>';return;}
  const fmt=n=>String(n).replace('.',',');
  const sz=P.id==='earth'?'Hành tinh để so sánh':P.size<1?'Chỉ bằng '+fmt(P.size)+' Trái Đất':P.sizeNote||'Rộng gấp '+fmt(P.size)+' lần Trái Đất';
  const w=Math.max(4,Math.round(Math.sqrt(Math.min(P.size,11.2)/11.2)*100));
  box.innerHTML='<h2>'+esc(P.icon+' '+P.name)+'</h2><p class="spkind" style="--c:'+P.color+'">'+esc(P.kind)+'</p>'
    +'<div class="spsize" aria-label="'+esc(sz)+'"><span>'+esc(sz)+'</span><div class="spbar"><i style="width:'+w+'%;background:'+P.color+'"></i></div></div>'
    +'<ul class="spfacts">'+P.facts.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>'
    +'<dl class="spstats">'+P.stats.map(r=>'<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>').join('')+'</dl>';
}
function spSelect(id,fromList){
  spSel=id||null;
  if(SP&&fromList)SP.select(spSel);
  if(spSel&&spSel!=='sun'){
    const seen=Object.assign({},state.space&&state.space.seen);
    if(!seen[spSel]){seen[spSel]=1;state.space=Object.assign({},state.space,{seen});save();
      if(Object.keys(seen).length===8){cheer(3);toast('🏅 Em đã khám phá cả 8 hành tinh!',[],5000);}}
    beep(660,.08);
  }
  $('#sp-hint').hidden=!!spSel;spRenderList();spRenderInfo();
}
function spTab(which){
  const q=which==='quiz';
  $('#sp-explore').hidden=q;$('#sp-quiz').hidden=!q;
  $('#sp-tab-explore').setAttribute('aria-pressed',String(!q));$('#sp-tab-quiz').setAttribute('aria-pressed',String(q));
  if(q){spFull(false);if(SP)SP.stop();spQuiz.lobby();}else if(SP){SP.start();}
}
async function showSpace(){
  stopAll();show('space');
  if(!spInit){spInit=true;
    $('#sp-tab-explore').addEventListener('click',()=>spTab('explore'));$('#sp-tab-quiz').addEventListener('click',()=>spTab('quiz'));
    spQuiz.init();
    $('#sp-to-explore').addEventListener('click',()=>spTab('explore'));
    window.addEventListener('resize',()=>{if(SP&&screen==='space')SP.resize();});
  }
  spQuiz.reset();spT0=spT0||performance.now();
  spSel=null;spRenderList();spRenderInfo();spTab('explore');
  $('#sp-hint').hidden=false;
  let T;try{T=await loadThree();}catch(e){$('#sp-hint').textContent='Chưa tải được hình 3D. Em kiểm tra mạng rồi thử lại nhé. Em vẫn đọc được thông tin bên dưới.';return;}
  if(screen!=='space')return;
  if(!SP)SP=OplaSpace.createSolar(T,$('#sp-cv'),{onSelect:id=>spSelect(id,false)});
  SP.select(null);
  if(!$('#sp-explore').hidden)SP.start();
}
$('#w-go-space').addEventListener('click',showSpace);
$('#sp-back').addEventListener('click',()=>{spQuiz.reset();showHub();});
/* Toàn màn hình cho mô hình Hệ Mặt Trời: phủ lên cả cửa sổ, và nếu trình duyệt cho phép thì ẩn luôn thanh trình duyệt. */
function spFull(on){
  const sec=$('#s-space'),b=$('#sp-full');
  on=!!on;if(sec.classList.contains('spfull')===on)return;
  sec.classList.toggle('spfull',on);document.documentElement.classList.toggle('spfull-on',on);
  b.setAttribute('aria-pressed',String(on));b.textContent=on?'⛶ Thoát toàn màn hình':'⛶ Toàn màn hình';
  const de=document.documentElement,fs=document.fullscreenElement||document.webkitFullscreenElement;
  try{
    if(on&&!fs){const r=de.requestFullscreen||de.webkitRequestFullscreen;if(r){const p=r.call(de);if(p&&p.catch)p.catch(()=>{});}}
    else if(!on&&fs){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x){const p=x.call(document);if(p&&p.catch)p.catch(()=>{});}}
  }catch(e){}
  if(SP)requestAnimationFrame(()=>SP.resize());
}
$('#sp-full').addEventListener('click',e=>{e.currentTarget.blur();spFull(!$('#s-space').classList.contains('spfull'));});
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{if(!(document.fullscreenElement||document.webkitFullscreenElement))spFull(false);}));


/* ================= Lớp Sinh học (dữ liệu, hình SVG và câu đố nằm trong public/body.js) ================= */
let bioT0=0,bioSys=null,bioSel=null,bioInit=false;
const bioSeenCount=()=>Object.keys((state.bio&&state.bio.seen)||{}).length;
function bioLeave(){
  if(bioT0){const secs=(performance.now()-bioT0)/1000;bioT0=0;if(secs>=15)record({unit:'bio',step:'Lớp Sinh học',acc:1,wpm:0,chars:0,errs:0,secs});}
}
const bioSysOf=id=>OplaBody.SYSTEMS.find(x=>x.id===id);
function bioRenderLists(){
  const seen=(state.bio&&state.bio.seen)||{};
  $('#bio-sys').innerHTML=OplaBody.SYSTEMS.map(S=>{const all=S.organs.every(o=>seen[o.id]);
    return '<button class="chip spb" type="button" data-bsys="'+S.id+'" aria-pressed="'+(bioSys===S.id)+'"><i style="background:'+S.color+'" aria-hidden="true"></i>'+esc(S.icon+' '+S.name)+(all?' ✓':'')+'</button>';}).join('');
  $$('#bio-sys [data-bsys]').forEach(b=>b.addEventListener('click',()=>bioSetSys(b.dataset.bsys)));
  const S=bioSysOf(bioSys);
  $('#bio-organs').innerHTML=S.organs.map(o=>'<button class="chip spb" type="button" data-borg="'+o.id+'" aria-pressed="'+(bioSel===o.id)+'"><i style="background:'+S.color+'" aria-hidden="true"></i>'+esc(o.name)+(seen[o.id]?' ✓':'')+'</button>').join('');
  $$('#bio-organs [data-borg]').forEach(b=>b.addEventListener('click',()=>bioPick(b.dataset.borg)));
  const n=bioSeenCount(),tot=OplaBody.ORGANS.length;
  $('#bio-progress').textContent=n>=tot?'🏅 Em đã khám phá hết '+tot+' bộ phận! Em là bác sĩ nhí.':'Em đã khám phá '+n+'/'+tot+' bộ phận. Chọn một hệ rồi bấm vào từng bộ phận nhé.';
}
function bioRenderInfo(){
  const S=bioSysOf(bioSys),O=bioSel&&S.organs.find(o=>o.id===bioSel),box=$('#bio-info');
  if(!O){box.innerHTML='<h2>'+esc(S.icon+' '+S.name)+'</h2><p>'+esc(S.intro)+'</p><p class="note">Em bấm vào một bộ phận trên hình hoặc bấm vào tên ở trên để xem.</p>';return;}
  box.innerHTML='<h2>'+esc(O.name)+'</h2><p class="spkind" style="--c:'+S.color+'">'+esc(S.icon+' '+S.name)+'</p><ul class="spfacts">'+O.facts.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul>';
}
function bioMarkSvg(){
  const fig=$('#bio-fig');
  $$('#bio-fig .bsys').forEach(g=>{const on=g.dataset.sys===bioSys;g.classList.toggle('on',on);g.classList.toggle('has-sel',on&&!!bioSel);});
  $$('#bio-fig .bo').forEach(g=>g.classList.toggle('sel',g.dataset.organ===bioSel));
  fig.dataset.sys=bioSys;
}
function bioSetSys(id){bioSys=id;bioSel=null;bioMarkSvg();bioRenderLists();bioRenderInfo();beep(520,.06);}
function bioPick(id){
  const S=bioSysOf(bioSys);if(!S.organs.some(o=>o.id===id))return;
  bioSel=id;
  const seen=Object.assign({},state.bio&&state.bio.seen);
  if(!seen[id]){seen[id]=1;state.bio=Object.assign({},state.bio,{seen});save();
    if(Object.keys(seen).length===OplaBody.ORGANS.length){cheer(3);toast('🏅 Em đã khám phá hết các bộ phận!',[],5000);}}
  beep(660,.08);bioMarkSvg();bioRenderLists();bioRenderInfo();
}
function bioTab(which){
  const q=which==='quiz';
  $('#bio-explore').hidden=q;$('#bio-quiz').hidden=!q;
  $('#bio-tab-explore').setAttribute('aria-pressed',String(!q));$('#bio-tab-quiz').setAttribute('aria-pressed',String(q));
  if(q)bioQuiz.lobby();
}
function showBio(){
  stopAll();show('bio');
  if(!bioInit){bioInit=true;
    $('#bio-fig').innerHTML=OplaBody.svg();
    $('#bio-fig').addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.bo');if(g)bioPick(g.dataset.organ);});
    $('#bio-fig').addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const g=e.target.closest&&e.target.closest('.bo');if(g){e.preventDefault();bioPick(g.dataset.organ);}});
    $('#bio-tab-explore').addEventListener('click',()=>bioTab('explore'));$('#bio-tab-quiz').addEventListener('click',()=>bioTab('quiz'));
    $('#bio-to-explore').addEventListener('click',()=>bioTab('explore'));
    bioQuiz.init();
  }
  bioQuiz.reset();bioT0=bioT0||performance.now();
  bioSys=bioSys||'circ';bioSel=null;bioMarkSvg();bioRenderLists();bioRenderInfo();bioTab('explore');
}
$('#w-go-bio').addEventListener('click',showBio);
$('#bio-back').addEventListener('click',()=>{bioQuiz.reset();showHub();});


/* ================= Lớp Khoa học (chủ đề, hoạt động và câu đố nằm trong public/science.js) ================= */
let sciT0=0,sciCur=null,sciStop=null,sciInit=false;
const sciSeenCount=()=>Object.keys((state.sci&&state.sci.seen)||{}).length;
function sciLeave(){
  if(sciStop){sciStop();sciStop=null;}
  if(sciT0){const secs=(performance.now()-sciT0)/1000;sciT0=0;if(secs>=15)record({unit:'sci',step:'Lớp Khoa học',acc:1,wpm:0,chars:0,errs:0,secs});}
}
function sciMark(id){
  const seen=Object.assign({},state.sci&&state.sci.seen);
  if(seen[id])return;
  seen[id]=1;state.sci=Object.assign({},state.sci,{seen});save();
  if(Object.keys(seen).length===OplaScience.TOPICS.length){cheer(3);toast('🏅 Em đã khám phá hết các chủ đề khoa học!',[],5000);}
  sciRenderTopics();
}
function sciRenderTopics(){
  const seen=(state.sci&&state.sci.seen)||{};
  $('#sci-topics').innerHTML=OplaScience.TOPICS.map(T=>'<button class="chip spb" type="button" data-sct="'+T.id+'" aria-pressed="'+(sciCur===T.id)+'"><i style="background:'+T.color+'" aria-hidden="true"></i>'+esc(T.icon+' '+T.name)+(seen[T.id]?' ✓':'')+'</button>').join('');
  $$('#sci-topics [data-sct]').forEach(b=>b.addEventListener('click',()=>sciOpen(b.dataset.sct)));
  const n=sciSeenCount(),tot=OplaScience.TOPICS.length;
  $('#sci-progress').textContent=n>=tot?'🏅 Em đã khám phá hết '+tot+' chủ đề! Em là nhà khoa học nhí.':'Em đã khám phá '+n+'/'+tot+' chủ đề. Chọn một chủ đề rồi thử chơi nhé.';
}
function sciOpen(id){
  const T=OplaScience.TOPICS.find(x=>x.id===id);if(!T)return;
  if(sciStop){sciStop();sciStop=null;}
  sciCur=id;
  $('#sci-title').textContent=T.icon+' '+T.name;$('#sci-intro').textContent=T.intro;$('#sci-actnote').textContent='👉 '+T.act;
  $('#sci-facts').innerHTML=T.facts.map(f=>'<li>'+esc(f)+'</li>').join('');
  const host=$('#sci-act');host.innerHTML='';
  sciStop=OplaScience.mount(id,host,{touch:()=>{beep(600,.05);sciMark(id);}});
  sciRenderTopics();
}
function sciTab(which){
  const q=which==='quiz';
  $('#sci-explore').hidden=q;$('#sci-quiz').hidden=!q;
  $('#sci-tab-explore').setAttribute('aria-pressed',String(!q));$('#sci-tab-quiz').setAttribute('aria-pressed',String(q));
  if(q){if(sciStop){sciStop();sciStop=null;}sciQuiz.lobby();}
  else sciOpen(sciCur||OplaScience.TOPICS[0].id);
}
function showSci(){
  stopAll();show('sci');
  if(!sciInit){sciInit=true;
    $('#sci-tab-explore').addEventListener('click',()=>sciTab('explore'));$('#sci-tab-quiz').addEventListener('click',()=>sciTab('quiz'));
    $('#sci-to-explore').addEventListener('click',()=>sciTab('explore'));
    sciQuiz.init();
  }
  sciQuiz.reset();sciT0=sciT0||performance.now();
  sciTab('explore');
}
$('#w-go-sci').addEventListener('click',showSci);
$('#sci-back').addEventListener('click',()=>{sciQuiz.reset();showHub();});

/* ================= Nav & input ================= */
function exitToHome(){const wasOnline=game&&game.online;stopAll();if(wasOnline){leaveRoomSilently();show('home');setTab('race');}else show('home');}
$$('.exit').forEach(b=>b.addEventListener('click',exitToHome));
$('#to-parent').addEventListener('click',()=>{stopAll();show('parent');});
$('#p-back').addEventListener('click',()=>showHub());
$$('.tg-sound').forEach(b=>b.addEventListener('click',()=>{state.sound=!state.sound;save();syncToggles();}));
$$('.tg-music').forEach(b=>b.addEventListener('click',e=>{e.currentTarget.blur();state.music=!state.music;save();syncToggles();musicSync();}));
$$('.tg-speak').forEach(b=>b.addEventListener('click',()=>{state.speak=!state.speak;save();syncToggles();}));
$('#kbt').addEventListener('click',e=>{e.currentTarget.blur();state.kbFull=!state.kbFull;save();syncToggles();if($('#deck').hidden===false)ensureKB(needFull());else kbFullNow=null;});
$('#rest-ok').addEventListener('click',()=>{$('#rest').hidden=true;pending=null;show('home');});
$('#rest-more').addEventListener('click',()=>{$('#rest').hidden=true;state.extra={d:new Date().toDateString(),m:extraToday()+MORE_MIN};save();const f=pending;pending=null;if(f)f();});

let vShift=false;
function setVShift(v){vShift=v;['ShiftL','ShiftR'].forEach(k=>{if(KEYS[k])KEYS[k].classList.toggle('held',v);});}
function pressVirtual(k){
  if(k==='ShiftL'||k==='ShiftR'){setVShift(!vShift);return;}
  if(MODL[k]){flashKey(k);return;}
  let ch=k;if(vShift){ch=LETTERS.includes(k)?k.toUpperCase():(SHIFT_OF[k]||k);setVShift(false);}
  input(ch);
}
const CODE={Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Space:' '};
for(let d=0;d<10;d++)CODE['Digit'+d]=String(d);
let imeTimer=0;
function showImeWarn(){const w=$('#ime-warn');w.hidden=false;clearTimeout(imeTimer);imeTimer=setTimeout(()=>{w.hidden=true;},12000);}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!$('#profile-modal').hidden){closeProfile();return;}
  if(e.isComposing||e.key==='Process'||e.keyCode===229){
    const t=document.activeElement&&document.activeElement.tagName;
    if(t!=='INPUT'&&t!=='TEXTAREA')showImeWarn();
    return;
  }
  if(e.key==='Escape'&&(screen==='play'||screen==='game')){exitToHome();return;}
  if(handleShortcut(e))return;
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(e.isComposing||e.key==='Process'||e.keyCode===229)return;
  if(!$('#rest').hidden)return;
  const tag=document.activeElement&&document.activeElement.tagName;
  if(tag==='SELECT'||tag==='INPUT')return;
  if(!['home','play','game'].includes(screen))return;
  if(e.code==='ShiftLeft'||e.code==='ShiftRight'){flashKey(e.code==='ShiftLeft'?'ShiftL':'ShiftR');return;}
  let b=null;if(/^Key[A-Z]$/.test(e.code))b=e.code.slice(3).toLowerCase();else if(e.code in CODE)b=CODE[e.code];
  if(b===null)return;e.preventDefault();
  const caps=!!(e.getModifierState&&e.getModifierState('CapsLock'));
  $('#capsnote').hidden=!(caps&&screen==='play');
  const ch=LETTERS.includes(b)?((e.shiftKey!==caps)?b.toUpperCase():b):(e.shiftKey?(SHIFT_OF[b]||b):b);
  input(ch);
});

if(window.matchMedia&&matchMedia('(pointer:coarse)').matches){
  $('#ime-tip').hidden=false;$('#ime-tip').textContent='Trên điện thoại có thể chạm vào bàn phím trên màn hình để thử, nhưng muốn luyện ngón tay đúng thì cần máy tính có bàn phím thật.';
}
/* ================= Cờ tướng (luật và máy chơi cờ nằm trong public/xiangqi.js) ================= */
const OX=window.OplaXiangqi;
const XQ_LEVEL={1:'Dễ',2:'Vừa',3:'Khó'},XQ_START={1:5,2:2,3:2,4:2,5:2,6:2},XQ_CELL=52,XQ_PAD=34,XQ_NS='http://www.w3.org/2000/svg';
let xprefs={level:2,color:'r'},xg=null;
const xqRec=()=>state.xq||{w:0,l:0,d:0};
const xqSide=c=>c===1?'r':'b';
function showXq(){stopAll();show('xq');if(!xg)renderXqLobby();else{$('#xq-lobby').hidden=true;$('#xq-game').hidden=false;xqRender();}}
function renderXqLobby(){
  $('#xq-lobby').hidden=false;$('#xq-game').hidden=true;
  const r=xqRec();$('#xq-rec').textContent=(r.w+r.l+r.d)?'Em đã thắng '+r.w+' ván, hoà '+r.d+' ván, thua '+r.l+' ván.':'Em chưa chơi ván nào. Chơi thử với máy ở mức Dễ nhé!';
  $$('[data-xlevel]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.xlevel===xprefs.level)));
  $$('[data-xcolor]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.xcolor===xprefs.color)));
}
$$('[data-xlevel]').forEach(b=>b.addEventListener('click',()=>{xprefs.level=+b.dataset.xlevel;renderXqLobby();}));
$$('[data-xcolor]').forEach(b=>b.addEventListener('click',()=>{xprefs.color=b.dataset.xcolor;renderXqLobby();}));
$('#w-go-xq').addEventListener('click',showXq);
$('#xq-back').addEventListener('click',()=>{xg=null;showHub();});
$('#xq-play').addEventListener('click',()=>xqStart());
function xqStart(){guardStart(()=>{
  const mine=xprefs.color==='r'?1:xprefs.color==='b'?-1:(Math.random()<.5?1:-1);   // r: đỏ (đi trước), b: đen, x: ngẫu nhiên
  xg={pos:OX.Pos.start(),my:mine,level:xprefs.level,sel:-1,legal:[],last:null,flip:mine===-1,over:false,thinking:false,sans:[],hint:null,t0:performance.now(),resultText:''};
  $('#xq-lobby').hidden=true;$('#xq-game').hidden=false;$('#xq-over').hidden=true;
  xqRender();
  if(mine===-1)xqBotMove();
});}
const xqPt=(g,s)=>{const r=(s/9)|0,c=s%9,dr=g.flip?9-r:r,dc=g.flip?8-c:c;return [XQ_PAD+dc*XQ_CELL,XQ_PAD+dr*XQ_CELL];};
function xqEl(tag,attrs,parent){const e=document.createElementNS(XQ_NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function xqRender(){
  const g=xg;if(!g)return;
  const W=8*XQ_CELL+XQ_PAD*2,Hh=9*XQ_CELL+XQ_PAD*2,pos=g.pos;
  const svg=xqEl('svg',{viewBox:'0 0 '+W+' '+Hh,class:'xqsvg',role:'grid','aria-label':'Bàn cờ tướng'});
  xqEl('rect',{x:2,y:2,width:W-4,height:Hh-4,rx:14,fill:'#f2dca4',stroke:'#3b2a14','stroke-width':4},svg);
  const P=(r,c)=>xqPt(g,r*9+c),ln=(a,b)=>{xqEl('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#5a3a1a','stroke-width':2,'stroke-linecap':'round'},svg);};
  for(let r=0;r<10;r++)ln(P(r,0),P(r,8));
  ln(P(0,0),P(9,0));ln(P(0,8),P(9,8));
  for(let c=1;c<8;c++){ln(P(0,c),P(4,c));ln(P(5,c),P(9,c));}
  ln(P(0,3),P(2,5));ln(P(0,5),P(2,3));ln(P(7,3),P(9,5));ln(P(7,5),P(9,3));
  [['楚 河',P(4,1)],['漢 界',P(4,7)]].forEach(([t,p])=>{const y=(P(4,0)[1]+P(5,0)[1])/2;xqEl('text',{x:p[0],y:y+8,'text-anchor':'middle','font-size':24,fill:'#7a5a2a',class:'xqriver'},svg).textContent=t;});
  const checkSq=!g.over&&pos.inCheck(pos.turn)?pos.kingSq(pos.turn):-1;
  const legalTo=new Map();g.legal.forEach(m=>legalTo.set(m.t,m));
  const mark=(s,col,w)=>{const p=xqPt(g,s);xqEl('circle',{cx:p[0],cy:p[1],r:25,fill:'none',stroke:col,'stroke-width':w},svg);};
  if(g.last){mark(g.last.f,'#f0b400',4);mark(g.last.t,'#f0b400',4);}
  if(g.hint){mark(g.hint.f,'#2aa7e0',4);mark(g.hint.t,'#2aa7e0',4);}
  for(let s=0;s<90;s++){
    const v=pos.b[s],p=xqPt(g,s);
    if(v){
      const red=v>0,t=Math.abs(v),gp=xqEl('g',{},svg);
      if(s===checkSq)xqEl('circle',{cx:p[0],cy:p[1],r:27,fill:'rgba(230,50,50,.35)',stroke:'#e03131','stroke-width':3},gp);
      xqEl('circle',{cx:p[0]+1.5,cy:p[1]+2.5,r:22,fill:'rgba(0,0,0,.25)'},gp);
      xqEl('circle',{cx:p[0],cy:p[1],r:22,fill:'#fbebc2',stroke:red?'#b3261e':'#1f1f1f','stroke-width':2.5},gp);
      xqEl('circle',{cx:p[0],cy:p[1],r:17.5,fill:'none',stroke:red?'#b3261e':'#1f1f1f','stroke-width':1.2},gp);
      xqEl('text',{x:p[0],y:p[1]+9,'text-anchor':'middle','font-size':26,'font-weight':700,fill:red?'#b3261e':'#1f1f1f',class:'xqhan'},gp).textContent=OX.HAN[red?'1':'-1'][t];
    }
    if(g.sel===s)xqEl('circle',{cx:p[0],cy:p[1],r:26,fill:'none',stroke:'#2a6df4','stroke-width':4},svg);
    const lm=legalTo.get(s);
    if(lm){if(lm.cap)xqEl('circle',{cx:p[0],cy:p[1],r:27,fill:'none',stroke:'rgba(40,30,70,.55)','stroke-width':4,'stroke-dasharray':'6 4'},svg);else xqEl('circle',{cx:p[0],cy:p[1],r:7,fill:'rgba(40,110,60,.7)'},svg);}
    const hit=xqEl('circle',{cx:p[0],cy:p[1],r:XQ_CELL/2,fill:'transparent',class:'xqhit','data-s':s,tabindex:'-1'},svg);
    const name=v?(v>0?'đỏ ':'đen ')+OX.NAME[Math.abs(v)]+' ':'ô trống ';
    hit.setAttribute('aria-label',name+OX.sqName(s));
    hit.addEventListener('click',()=>xqClick(s));
  }
  const bd=$('#xq-board');bd.innerHTML='';bd.appendChild(svg);
  xqRenderPanels();xqRenderStatus();xqRenderMoves();
  const mine=!g.over&&pos.turn===g.my&&!g.thinking;
  $('#xq-hint').disabled=!mine;$('#xq-undo').disabled=g.over||g.thinking||g.sans.length<(g.my===1?2:3);$('#xq-resign').hidden=g.over;
}
function xqCaptured(color){   // quân của "color" đã bị ăn
  const cnt={1:0,2:0,3:0,4:0,5:0,6:0};
  for(const v of xg.pos.b)if(v&&(v>0?1:-1)===color&&Math.abs(v)<7)cnt[Math.abs(v)]++;
  const out=[];for(const t of [3,2,4,6,5,1])for(let k=0;k<Math.max(0,XQ_START[t]-cnt[t]);k++)out.push(t);
  return out;
}
function xqRenderPanels(){
  const g=xg;
  const fill=(el,color)=>{
    const me=color===g.my,cap=xqCaptured(-color);
    el.innerHTML='';
    const av=document.createElement('span');av.className='cav';av.textContent=me?state.avatar:'🤖';
    const n=document.createElement('span');n.className='cnm';n.textContent=(me?myNick():'Máy '+XQ_LEVEL[g.level])+' ('+(color===1?'đỏ':'đen')+')';
    const c=document.createElement('span');c.className='ccap xqcap';c.textContent=cap.map(t=>OX.HAN[color===1?'-1':'1'][t]).join(' ');
    el.append(av,n,c);el.classList.toggle('turn',!g.over&&g.pos.turn===color);
  };
  fill($('#xq-top'),-g.my);fill($('#xq-bot'),g.my);
}
function xqRenderStatus(){
  const g=xg,el=$('#xq-status');let t='';
  if(g.over)t=g.resultText||'Ván cờ đã xong.';
  else if(g.thinking)t='Máy đang nghĩ…';
  else{
    const my=g.pos.turn===g.my,chk=g.pos.inCheck(g.pos.turn);
    t=(my?'Đến lượt em (quân '+(g.my===1?'đỏ':'đen')+')':'Đến lượt máy')+(chk?'. Chiếu tướng!':'.');
    if(my&&chk)t+=' Tướng của em đang bị chiếu, hãy cứu tướng.';
  }
  el.textContent=t;el.classList.toggle('chk',!g.over&&g.pos.inCheck(g.pos.turn));
}
function xqRenderMoves(){
  const ol=$('#xq-moves');ol.innerHTML='';
  for(let i=0;i<xg.sans.length;i+=2){const li=document.createElement('li');li.textContent=(i/2+1)+'. '+xg.sans[i]+(xg.sans[i+1]?'  ·  '+xg.sans[i+1]:'');ol.appendChild(li);}
  ol.scrollTop=ol.scrollHeight;
}
function xqClick(s){
  const g=xg;if(!g||g.over||g.thinking||g.pos.turn!==g.my)return;
  const v=g.pos.b[s],mine=v&&(v>0?1:-1)===g.my;
  if(g.sel>=0){const m=g.legal.find(x=>x.t===s);if(m){xqPlay(m);return;}}
  if(mine&&s!==g.sel){g.sel=s;g.legal=g.pos.legal().filter(m=>m.f===s);g.hint=null;beep(520,.03,'triangle',.04);}
  else{g.sel=-1;g.legal=[];}
  xqRender();
}
function xqDo(m){
  const g=xg,san=g.pos.text(m);
  g.pos.make(m);g.sans.push(san);g.last={f:m.f,t:m.t};g.sel=-1;g.legal=[];g.hint=null;
  if(m.cap){beep(300,.09,'triangle',.07);setTimeout(()=>beep(220,.08,'triangle',.06),60);}else beep(430,.05,'triangle',.05);
  const st=g.pos.status();
  xqRender();
  if(st==='checkmate'||st==='stalemate'){xqEnd(xqSide(-g.pos.turn),st);return true;}   // bên đến lượt mà hết nước đi là thua
  if(st){xqEnd('d',st);return true;}
  return false;
}
function xqPlay(m){const g=xg;if(xqDo(m))return;xqBotMove();void g;}
function xqBotMove(){
  const g=xg;if(!g||g.over)return;
  g.thinking=true;xqRender();
  setTimeout(()=>{
    if(xg!==g||g.over)return;
    const m=OX.bestMove(g.pos,g.level);g.thinking=false;
    if(!m){xqRender();return;}
    xqDo(m);
  },350+Math.random()*300);
}
$('#xq-hint').addEventListener('click',()=>{
  const g=xg;if(!g||g.over||g.thinking||g.pos.turn!==g.my)return;
  $('#xq-status').textContent='Đang nghĩ gợi ý…';
  setTimeout(()=>{if(xg!==g||g.over)return;const m=OX.bestMove(g.pos,3);if(m){g.hint={f:m.f,t:m.t};g.sel=-1;g.legal=[];xqRender();$('#xq-status').textContent='Gợi ý: thử đi quân ở ô viền xanh nhé.';}},30);
});
$('#xq-undo').addEventListener('click',()=>{
  const g=xg;if(!g||g.over||g.thinking||g.pos.turn!==g.my||g.sans.length<(g.my===1?2:3))return;
  for(let k=0;k<2;k++){g.pos.undo();g.sans.pop();}
  const st=g.pos.stack;g.last=st.length?{f:st[st.length-1].m.f,t:st[st.length-1].m.t}:null;
  g.sel=-1;g.legal=[];g.hint=null;xqRender();
});
$('#xq-flip').addEventListener('click',()=>{if(xg){xg.flip=!xg.flip;xqRender();}});
$('#xq-resign').addEventListener('click',()=>{const g=xg;if(!g||g.over)return;if(!confirm('Em muốn đầu hàng ván này không?'))return;xqEnd(xqSide(-g.my),'resign');});
function xqEnd(winner,reason){
  const g=xg;if(!g||g.over)return;
  g.over=true;g.sel=-1;g.legal=[];g.hint=null;
  const me=xqSide(g.my),res=winner==='d'?'d':winner===me?'w':'l',R=OX.REASONS[reason]||reason,aborted=g.sans.length<2;
  g.resultText=aborted?'Ván cờ bị huỷ vì chưa đi đủ nước, không tính.':res==='w'?'Em thắng rồi! ('+R+') 🎉':res==='l'?'Em thua rồi ('+R+'). Lần sau em sẽ giỏi hơn!':'Hoà cờ ('+R+').';
  if(!aborted){
    const r=state.xq=Object.assign({w:0,l:0,d:0},state.xq);r[res==='w'?'w':res==='l'?'l':'d']++;
    record({unit:'xq',step:'Máy '+XQ_LEVEL[g.level],acc:1,wpm:0,chars:0,errs:0,secs:Math.max(5,(performance.now()-g.t0)/1000)});
  }else save();
  if(res==='w'&&!aborted){beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);cheer(3);}
  else if(res==='d'||aborted){beep(520,.15,'sine',.06);}
  else{beep(260,.2,'triangle',.06);setTimeout(()=>beep(200,.25,'triangle',.06),150);}
  xqRender();
  $('#xq-over-title').textContent=aborted?'Ván cờ bị huỷ':res==='w'?'Em thắng! 🎉':res==='l'?'Em thua rồi':'Hoà cờ';
  $('#xq-over-sub').textContent=g.resultText;$('#xq-over').hidden=false;
}
$('#xq-again').addEventListener('click',()=>{xg=null;xqStart();});
$('#xq-lobbybtn').addEventListener('click',()=>{xg=null;renderXqLobby();});

/* ================= Lớp Toán (kho câu hỏi và phép tính theo cấp nằm trong public/math.js) ================= */
let mathT0=0,mathInit=false;
function mathLeave(){
  if(mathT0){const secs=(performance.now()-mathT0)/1000;mathT0=0;if(secs>=15)record({unit:'math',step:'Lớp Toán',acc:1,wpm:0,chars:0,errs:0,secs});}
}
function mathRender(){
  const G=OplaMath.GRADES;
  $('#math-grades').innerHTML=G.map(x=>'<button class="chip" type="button" data-mg="'+x.g+'" aria-pressed="'+(x.g===mathGrade)+'">'+esc(x.name)+((state.qbest||{})['math'+x.g]!=null?' ✓':'')+'</button>').join('');
  $$('#math-grades [data-mg]').forEach(b=>b.addEventListener('click',()=>{mathGrade=+b.dataset.mg;mathQuiz.lobby();mathRender();}));
  $('#math-topics').textContent='Cấp '+mathGrade+' học: '+G[mathGrade-1].topics+'. Mỗi lần có 10 câu từ dễ đến khó. Em đọc kỹ rồi chọn đáp án đúng nhé.';
}
function showMath(){
  stopAll();show('math');
  if(!mathInit){mathInit=true;mathQuiz.init();$('#math-to-grades').addEventListener('click',()=>{mathQuiz.lobby();mathRender();});}
  mathT0=mathT0||performance.now();
  mathQuiz.lobby();mathRender();
}
$('#w-go-math').addEventListener('click',showMath);
$('#math-back').addEventListener('click',()=>{mathQuiz.reset();showHub();});
/* ================= Lớp Lập trình (bộ chạy khối lệnh nằm trong public/code.js) ================= */
const OCD=window.OplaCode;
const CODE_ICON={go:'⬆️ Đi 1 ô',left:'↰ Quay trái',right:'↱ Quay phải',repeat:'🔁 Lặp lại',if:'❓ Nếu'};
let codeRunStates=null,codeLv=1,codeProg=[],codeSel=null,codeTimer=null,codeBusy=false,codeInit=false,codeUid=0,codeT0=0,codeDrag=null;
const codeLevel=()=>OCD.LEVELS.find(l=>l.id===codeLv);
const codeDone=()=>(state.code&&state.code.done)||{};
function codeStop(){clearInterval(codeTimer);codeTimer=null;codeBusy=false;if(codeT0){const secs=(performance.now()-codeT0)/1000;codeT0=0;if(secs>=15)record({unit:'code',step:'Lớp Lập trình',acc:1,wpm:0,chars:0,errs:0,secs});}}
function codeNewBlock(t){
  const b={t,uid:++codeUid};
  if(t==='repeat'){b.n=2;b.body=[];}
  if(t==='if'){b.c='clear';b.body=[];b.else=[];}
  return b;
}
function showCode(){
  stopAll();show('code');
  if(!codeInit){codeInit=true;
    $('#code-run').addEventListener('click',codeRun);
    $('#code-reset').addEventListener('click',()=>{codeHalt();codeRunStates=null;codeDraw(codeLevel().start,0);$('#code-msg').textContent='';});
    $('#code-clear').addEventListener('click',()=>{if(codeBusy)return;codeProg=[];codeSel=null;codeRenderProg();});
    $('#code-next').addEventListener('click',()=>{const i=OCD.LEVELS.findIndex(l=>l.id===codeLv);if(i+1<OCD.LEVELS.length)codeOpen(OCD.LEVELS[i+1].id);});
    $('#code-prog').addEventListener('dragover',e=>{if(codeDrag)e.preventDefault();});
    $('#code-prog').addEventListener('drop',e=>{e.preventDefault();codeDropTo(codeProg);});
    $('#code-palette').addEventListener('dragover',e=>{if(codeDrag&&codeDrag.mv)e.preventDefault();});
    $('#code-palette').addEventListener('drop',e=>{e.preventDefault();if(codeDrag&&codeDrag.mv)codeRemove(codeDrag.mv);codeDrag=null;codeRenderProg();});
  }
  codeT0=codeT0||performance.now();
  if(stMode==='studio')stOpen();else codeOpen(codeLv);
}
function codeHalt(){clearInterval(codeTimer);codeTimer=null;codeBusy=false;}
function codeOpen(id){
  codeHalt();codeRunStates=null;codeLv=id;const l=codeLevel();codeProg=[];codeSel=null;
  $('#code-levels').innerHTML=OCD.LEVELS.map(x=>'<button class="chip spb" type="button" data-cl="'+x.id+'" aria-pressed="'+(x.id===id)+'">Bài '+x.id+': '+esc(x.title)+(codeDone()[x.id]?' ✓':'')+'</button>').join('');
  $$('#code-levels [data-cl]').forEach(b=>b.addEventListener('click',()=>codeOpen(+b.dataset.cl)));
  $('#code-text').textContent=l.text+(l.maxBlocks?' (Tối đa '+l.maxBlocks+' khối.)':'');
  $('#code-msg').textContent='';$('#code-next').hidden=true;
  $('#code-palette').innerHTML='';
  l.blocks.forEach(t=>{
    const b=document.createElement('button');b.type='button';b.className='cblk cpal '+t;b.textContent=CODE_ICON[t];b.draggable=true;
    b.addEventListener('click',()=>{if(codeBusy)return;const tgt=codeSel||codeProg;tgt.push(codeNewBlock(t));codeRenderProg();});
    b.addEventListener('dragstart',e=>{codeDrag={nw:t};try{e.dataTransfer.setData('text/plain',t);e.dataTransfer.effectAllowed='copy';}catch(x){}});
    b.addEventListener('dragend',()=>{codeDrag=null;});
    $('#code-palette').appendChild(b);
  });
  codeRenderProg();codeDraw(l.start,0);
}
/* tìm khối trong chương trình để xoá hoặc kiểm tra có nằm trong khối khác không */
function codeRemoveFrom(list,blk){const i=list.indexOf(blk);if(i>=0){list.splice(i,1);return true;}for(const b of list){if(b.body&&codeRemoveFrom(b.body,blk))return true;if(b.else&&codeRemoveFrom(b.else,blk))return true;}return false;}
const codeRemove=blk=>codeRemoveFrom(codeProg,blk);
function codeContains(blk,list){return blk.body===list||blk.else===list||(blk.body||[]).some(b=>codeContains(b,list))||(blk.else||[]).some(b=>codeContains(b,list));}
function codeDropTo(list){
  const d=codeDrag;codeDrag=null;if(!d||codeBusy)return;
  if(d.nw){list.push(codeNewBlock(d.nw));}
  else if(d.mv&&!codeContains(d.mv,list)){codeRemove(d.mv);list.push(d.mv);}
  codeRenderProg();
}
function codeSlot(list,label){
  const el=document.createElement('div');el.className='cslot'+(codeSel===list?' sel':'');
  if(label){const lb=document.createElement('span');lb.className='cslotlb';lb.textContent=label;el.appendChild(lb);}
  list.forEach(b=>el.appendChild(codeBlockEl(b)));
  if(!list.length){const h=document.createElement('span');h.className='cempty';h.textContent='Thả khối vào đây';el.appendChild(h);}
  el.addEventListener('click',e=>{if(e.target===el||e.target.classList.contains('cempty')||e.target.classList.contains('cslotlb')){e.stopPropagation();codeSel=codeSel===list?null:list;codeRenderProg();}});
  el.addEventListener('dragover',e=>{if(codeDrag){e.preventDefault();e.stopPropagation();}});
  el.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();codeDropTo(list);});
  return el;
}
function codeBlockEl(b){
  const el=document.createElement('div');el.className='cblk '+b.t;el.draggable=true;
  const head=document.createElement('div');head.className='chead';
  const t=document.createElement('span');t.textContent=CODE_ICON[b.t];head.appendChild(t);
  if(b.t==='repeat'){
    const sel=document.createElement('select');sel.setAttribute('aria-label','Số lần lặp');
    for(let n=2;n<=OCD.MAX_REPEAT;n++){const o=document.createElement('option');o.value=n;o.textContent=n;sel.appendChild(o);}
    sel.value=String(b.n);sel.addEventListener('change',()=>{b.n=+sel.value;});sel.addEventListener('mousedown',e=>e.stopPropagation());
    const tl=document.createElement('span');tl.textContent='lần';head.append(sel,tl);
  }
  if(b.t==='if'){
    const sel=document.createElement('select');sel.setAttribute('aria-label','Điều kiện');
    [['clear','phía trước đi được'],['wall','phía trước có tường']].forEach(([v,tx])=>{const o=document.createElement('option');o.value=v;o.textContent=tx;sel.appendChild(o);});
    sel.value=b.c;sel.addEventListener('change',()=>{b.c=sel.value;});sel.addEventListener('mousedown',e=>e.stopPropagation());head.appendChild(sel);
  }
  const x=document.createElement('button');x.type='button';x.className='cdel';x.textContent='✕';x.setAttribute('aria-label','Xoá khối');
  x.addEventListener('click',e=>{e.stopPropagation();if(codeBusy)return;codeRemove(b);if(b.body===codeSel||b.else===codeSel)codeSel=null;codeRenderProg();});
  head.appendChild(x);el.appendChild(head);
  if(b.t==='repeat')el.appendChild(codeSlot(b.body));
  if(b.t==='if'){el.appendChild(codeSlot(b.body,'thì'));el.appendChild(codeSlot(b.else,'không thì'));}
  el.addEventListener('dragstart',e=>{e.stopPropagation();codeDrag={mv:b};try{e.dataTransfer.setData('text/plain','mv');e.dataTransfer.effectAllowed='move';}catch(x2){}});
  el.addEventListener('dragend',()=>{codeDrag=null;});
  return el;
}
function codeRenderProg(){
  const box=$('#code-prog');box.innerHTML='';
  const root=document.createElement('div');root.className='cslot croot'+(codeSel===null?' sel':'');
  codeProg.forEach(b=>root.appendChild(codeBlockEl(b)));
  if(!codeProg.length){const h=document.createElement('span');h.className='cempty';h.textContent='Kéo khối lệnh vào đây, hoặc bấm vào khối ở bên cạnh';root.appendChild(h);}
  box.appendChild(root);
  $('#code-count').textContent=OCD.count(codeProg)+' khối';
}
function codeDraw(st,gotIdx){
  const l=codeLevel(),g=$('#code-grid');g.style.setProperty('--cw',l.w);g.innerHTML='';
  const got=new Set();
  if(codeRunStates){for(let i=0;i<=gotIdx&&i<codeRunStates.length;i++)got.add(codeRunStates[i].x+','+codeRunStates[i].y);}
  for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++){
    const c=document.createElement('div');c.className='ccell';let t='';
    if(OCD.isWall(l,x,y))t='🧱';
    else if(l.goal.x===x&&l.goal.y===y)t='🏁';
    else if(l.stars.some(s=>s.x===x&&s.y===y)&&!got.has(x+','+y))t='⭐';
    if(st.x===x&&st.y===y){t='<span class="crobot" style="--rot:'+(st.d*90)+'deg">🤖</span><i class="cdir" style="--rot:'+(st.d*90)+'deg">▲</i>';c.classList.add('hasbot');}
    c.innerHTML=t;g.appendChild(c);
  }
  g.setAttribute('aria-label','Sân của robot, rộng '+l.w+' ô, cao '+l.h+' ô');
}
function codeStrip(list){return list.map(b=>{const o={t:b.t};if(b.t==='repeat'){o.n=b.n;o.body=codeStrip(b.body);}if(b.t==='if'){o.c=b.c;o.body=codeStrip(b.body);o.else=codeStrip(b.else);}return o;});}
function codeRun(){
  if(codeBusy)return;
  const l=codeLevel(),res=OCD.solved(l,codeStrip(codeProg));
  $('#code-next').hidden=true;
  if(res.run.reason==='invalid'){$('#code-msg').textContent=res.run.error;return;}
  if(!codeProg.length){$('#code-msg').textContent='Em kéo vài khối lệnh vào chương trình trước nhé.';return;}
  guardStart(()=>{
    const states=res.run.states;codeRunStates=states;codeBusy=true;$('#code-msg').textContent='Robot đang chạy…';let i=0;codeDraw(states[0],0);
    codeTimer=setInterval(()=>{
      i++;
      if(i>=states.length){
        codeHalt();
        $('#code-msg').textContent=OCD.MESSAGES[res.reason]||'';
        if(res.ok){
          state.code=Object.assign({done:{}},state.code);state.code.done=Object.assign({},state.code.done,{[l.id]:1});save();
          record({unit:'code',step:'Bài '+l.id+': '+l.title,acc:1,wpm:0,chars:0,errs:0,secs:Math.max(5,(performance.now()-codeT0)/1000)});
          beep(880,.1);setTimeout(()=>beep(1175,.1),110);setTimeout(()=>beep(1568,.18),220);cheer(3);
          $('#code-levels [data-cl="'+l.id+'"]').textContent='Bài '+l.id+': '+l.title+' ✓';
          const all=OCD.LEVELS.every(x=>codeDone()[x.id]);
          if(all)toast('🏅 Em đã xong tất cả các bài lập trình!',[],5000);
          if(OCD.LEVELS.findIndex(x=>x.id===l.id)+1<OCD.LEVELS.length)$('#code-next').hidden=false;
        }else beep(260,.2,'triangle',.06);
        return;
      }
      codeDraw(states[i],i);beep(i%2?430:480,.04,'triangle',.04);
    },380);
  });
}
$('#w-go-code').addEventListener('click',showCode);
$('#code-back').addEventListener('click',()=>{codeStop();showHub();});

/* ================= Lớp Lập trình: chế độ Sáng tạo (trình chạy và dự án mẫu nằm trong public/studio.js) ================= */
const OST=window.OplaStudio;
let stProj=null,stRt=null,stRaf=0,stLast=0,stSprId=null,stCat='event',stSel=null,stDrag=null,stInit=false,stMode='robot',stSaveT=0,stKeys={};
const ST_KEYMAP={' ':'space',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',d:'d',s:'s',w:'w',A:'a',D:'d',S:'s',W:'w'};
const stSprite=()=>stProj.sprites.find(s=>s.id===stSprId)||stProj.sprites[0];
const stNewId=()=>'s'+Math.random().toString(36).slice(2,7);
const stCatColor=t=>{const c=OST.CATS.find(x=>x.id===OST.catOf(t));return c?c.color:'#999';};
function stSetMode(m){
  stMode=m;
  $('#code-robot').hidden=m!=='robot';$('#code-studio').hidden=m!=='studio';
  $('#code-tab-robot').setAttribute('aria-pressed',String(m==='robot'));$('#code-tab-studio').setAttribute('aria-pressed',String(m==='studio'));
  if(m==='studio'){codeHalt();stOpen();}else stStopRun();
}
function stOpen(){
  if(!stProj){const sv=state.studio&&OST.check(state.studio)===''?JSON.parse(JSON.stringify(state.studio)):null;stProj=sv||JSON.parse(JSON.stringify(OST.SAMPLES[0].project));}
  if(!stProj.sprites.some(s=>s.id===stSprId))stSprId=stProj.sprites[0].id;
  stRender();
}
function stSave(){
  clearTimeout(stSaveT);
  stSaveT=setTimeout(()=>{
    const e=OST.check(stProj);
    if(e){$('#st-status').textContent='Chưa lưu được: '+e;return;}
    state.studio=JSON.parse(JSON.stringify(stProj));save();$('#st-status').textContent='Đã lưu dự án trong hồ sơ của em.';
  },400);
}
function stLoad(proj){stStopRun();stProj=JSON.parse(JSON.stringify(proj));stSprId=stProj.sprites[0].id;stSel=null;stRender();stSave();}
function stStopRun(){if(stRt)stRt.stop();stRt=null;cancelAnimationFrame(stRaf);stRaf=0;stKeys={};if($('#st-stage'))stDrawStage();}
function stRender(){stRenderTop();stRenderSprites();stRenderPalette();stRenderScripts();stDrawStage();}

/* ---- phần trên: dự án mẫu, nền, biến ---- */
function stRenderTop(){
  $('#st-samples').innerHTML='<button class="chip" type="button" data-sn="new">📄 Dự án trống</button>'+OST.SAMPLES.map(s=>'<button class="chip" type="button" data-sn="'+s.id+'" title="'+esc(s.text)+'">'+esc(s.name)+'</button>').join('');
  $$('#st-samples [data-sn]').forEach(b=>b.addEventListener('click',()=>{
    if(!confirm('Mở dự án này? Dự án em đang làm sẽ bị thay thế.'))return;
    const id=b.dataset.sn;stLoad(id==='new'?OST.emptyProject():OST.SAMPLES.find(s=>s.id===id).project);
    $('#st-text').textContent=id==='new'?'Dự án trống. Em thêm khối lệnh cho nhân vật nhé.':OST.SAMPLES.find(s=>s.id===id).text;
  }));
  $('#st-bg').innerHTML=Object.keys(OST.BGS).map(k=>'<option value="'+k+'">'+OST.BG_NAMES[k]+'</option>').join('');$('#st-bg').value=stProj.bg;
  $('#st-vars').innerHTML='';
}
function stRenderSprites(){
  const box=$('#st-sprites');box.innerHTML='';
  stProj.sprites.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='chip';b.setAttribute('aria-pressed',String(s.id===stSprId));b.textContent=s.emoji+' '+s.name;
    b.addEventListener('click',()=>{stSprId=s.id;stSel=null;stRender();});box.appendChild(b);});
  const sp=stSprite();
  $('#st-name').value=sp.name;
  $('#st-emoji').innerHTML=OST.EMOJIS.map(e=>'<option>'+e+'</option>').join('');$('#st-emoji').value=sp.emoji;
  $('#st-add').disabled=stProj.sprites.length>=OST.LIM.sprites;$('#st-del').disabled=stProj.sprites.length<=1;
  $('#st-addvar').disabled=stProj.vars.length>=OST.LIM.vars;
}

/* ---- sân khấu ---- */
function stDrawStage(){
  const stg=$('#st-stage');if(!stg||!stProj)return;
  const W=stg.clientWidth||400,src=stRt?stRt.sprites:stProj.sprites.map(s=>Object.assign({visible:true,say:null},s));
  stg.style.background=OST.BGS[stProj.bg];
  const have=new Map([...stg.querySelectorAll('.stspr')].map(e=>[e.dataset.id,e]));
  src.forEach(s=>{
    let el=have.get(s.id);have.delete(s.id);
    if(!el){el=document.createElement('div');el.className='stspr';el.dataset.id=s.id;
      el.innerHTML='<span class="sem"></span><span class="ssay" hidden></span>';
      el.addEventListener('pointerdown',stSprDown);stg.appendChild(el);}
    el.style.left=((s.x+200)/400*100)+'%';el.style.top=((150-s.y)/300*100)+'%';
    const em=el.firstChild;em.textContent=s.emoji;em.style.fontSize=(W*0.1*s.size/100)+'px';
    el.style.display=s.visible===false?'none':'';
    el.classList.toggle('sel',!stRt&&s.id===stSprId);
    const sy=el.lastChild;if(s.say){sy.hidden=false;sy.textContent=s.say.text;}else sy.hidden=true;
  });
  have.forEach(e=>e.remove());
  const vs=$('#st-vars');
  vs.innerHTML=stProj.vars.map(v=>'<span class="stvar">'+esc(v)+': <b>'+(stRt?Math.round((stRt.vars[v]||0)*100)/100:0)+'</b></span>').join('');
}
function stSprDown(e){
  const id=e.currentTarget.dataset.id;
  if(stRt){stRt.clickSprite(id);return;}
  stSprId=id;const sp=stSprite(),stg=$('#st-stage'),r=stg.getBoundingClientRect();
  const mv=ev=>{sp.x=Math.max(-190,Math.min(190,Math.round((ev.clientX-r.left)/r.width*400-200)));sp.y=Math.max(-140,Math.min(140,Math.round(150-(ev.clientY-r.top)/r.height*300)));stDrawStage();};
  const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);stRenderSprites();stRenderScripts();stSave();};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);
  stRenderSprites();stRenderScripts();
}
function stFrame(now){
  if(!stRt){stRaf=0;return;}
  const dt=Math.min(100,now-stLast);stLast=now;
  stRt.tick(dt);stDrawStage();
  if(!stRt.running()&&!Object.values(stKeys).some(Boolean)){/* các đoạn lệnh đã xong; vẫn giữ sân khấu để bé bấm phím hoặc bấm vào nhân vật */}
  stRaf=requestAnimationFrame(stFrame);
}
function stRun(){
  const e=OST.check(stProj);if(e){$('#st-status').textContent='Chưa chạy được: '+e;return;}
  guardStart(()=>{
    stStopRun();
    stRt=new OST.Runtime(JSON.parse(JSON.stringify(stProj)),{host:{
      sound:k=>{({meow:()=>{beep(720,.1,'sawtooth',.05);setTimeout(()=>beep(520,.16,'sawtooth',.05),110);},woof:()=>{beep(190,.09,'square',.05);setTimeout(()=>beep(160,.12,'square',.05),120);},
        pop:()=>beep(900,.05,'triangle',.08),boing:()=>{beep(260,.08,'sine',.08);setTimeout(()=>beep(420,.12,'sine',.08),80);},tada:()=>{beep(523,.1);setTimeout(()=>beep(659,.1),110);setTimeout(()=>beep(784,.2),220);}}[k]||(()=>{}))();},
      note:(hz,ms)=>beep(hz,ms/1000*.9,'sine',.08)}});
    stRt.start();stLast=performance.now();stRaf=requestAnimationFrame(stFrame);
    $('#st-status').textContent='Đang chạy. Bấm phím hoặc bấm vào nhân vật để thử nhé.';
  });
}
$('#st-run').addEventListener('click',stRun);
$('#st-stop').addEventListener('click',()=>{stStopRun();$('#st-status').textContent='Đã dừng.';});
document.addEventListener('keydown',e=>{
  if(screen!=='code'||stMode!=='studio'||!stRt||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement&&document.activeElement.tagName))return;
  const k=ST_KEYMAP[e.key];if(!k)return;
  e.preventDefault();stKeys[k]=true;stRt.setKey(k,true);if(!e.repeat||true)stRt.pressKey(k);
});
document.addEventListener('keyup',e=>{const k=ST_KEYMAP[e.key];if(k&&stRt){stKeys[k]=false;stRt.setKey(k,false);}});

/* ---- nhân vật, nền, biến ---- */
$('#st-add').addEventListener('click',()=>{
  if(stProj.sprites.length>=OST.LIM.sprites)return;
  const used=new Set(stProj.sprites.map(s=>s.emoji)),em=OST.EMOJIS.find(e=>!used.has(e))||OST.EMOJIS[0];
  const s={id:stNewId(),name:'Bạn '+(stProj.sprites.length+1),emoji:em,x:60*(stProj.sprites.length%3)-60,y:60,dir:90,size:100,scripts:[]};
  stProj.sprites.push(s);stSprId=s.id;stRender();stSave();
});
$('#st-del').addEventListener('click',()=>{
  if(stProj.sprites.length<=1||!confirm('Xoá nhân vật này và các lệnh của nó?'))return;
  const id=stSprId;stProj.sprites=stProj.sprites.filter(s=>s.id!==id);stSprId=stProj.sprites[0].id;
  const other=stProj.sprites[0].id;
  const fix=list=>{for(let i=list.length-1;i>=0;i--){const b=list[i];
    if(b.t==='toward'&&b.with===id){if(stProj.sprites.length>1)b.with=other;else list.splice(i,1);continue;}
    if(b.t==='if'&&b.c.k==='touch'&&b.c.with===id)b.c={k:'edge'};
    if(b.body)fix(b.body);if(b.else)fix(b.else);}};
  stProj.sprites.forEach(s=>s.scripts.forEach(sc=>fix(sc.body)));
  stStopRun();stSel=null;stRender();stSave();
});
$('#st-name').addEventListener('change',e=>{stSprite().name=e.target.value.replace(/[<>]/g,'').trim().slice(0,OST.LIM.name)||'Bạn';stRender();stSave();});
$('#st-emoji').addEventListener('change',e=>{stSprite().emoji=e.target.value;stRender();stSave();});
$('#st-bg').addEventListener('change',e=>{stProj.bg=e.target.value;stDrawStage();stSave();});
$('#st-addvar').addEventListener('click',()=>{
  if(stProj.vars.length>=OST.LIM.vars)return;
  const n=(prompt('Tên biến (ví dụ: điểm)')||'').replace(/[<>]/g,'').trim().slice(0,OST.LIM.name);
  if(!n||stProj.vars.includes(n))return;
  stProj.vars.push(n);stRender();stSave();
});

/* ---- bảng khối lệnh ---- */
const ST_OPS={set:'—',add:'+',sub:'−',mul:'×',rand:'đến (ngẫu nhiên)'};
const ST_NUM=(k,min,max,step)=>({num:k,min,max,step:step||1});
const ST_LABEL={
  flag:()=>['Khi bấm 🟢 cờ xanh'],key:()=>['Khi bấm phím',{sel:'key',opts:Object.entries(OST.KEYS)}],click:()=>['Khi bấm vào nhân vật này'],
  move:()=>['Đi',ST_NUM('n',-400,400),'bước'],turnr:()=>['Quay phải ↻',ST_NUM('n',0,360),'độ'],turnl:()=>['Quay trái ↺',ST_NUM('n',0,360),'độ'],setdir:()=>['Hướng',ST_NUM('n',0,359),'độ'],
  goto:()=>['Đến vị trí x',ST_NUM('x',-200,200),'y',ST_NUM('y',-150,150)],gotorand:()=>['Đến vị trí ngẫu nhiên'],toward:()=>['Quay về phía',{spr:'with'}],
  turnrand:()=>['Quay ngẫu nhiên từ',ST_NUM('a',-360,360),'đến',ST_NUM('b',-360,360),'độ'],bounce:()=>['Bật lại nếu chạm cạnh'],
  say:b=>['Nói',{txt:'text'},b.secs>0?'trong':'(mãi) thời gian',ST_NUM('secs',0,10,.5),'giây (0 là nói mãi)'],sayval:()=>['Nói giá trị',{val:'a'}],
  size:()=>['Đặt cỡ',ST_NUM('n',10,300),'%'],grow:()=>['Đổi cỡ',ST_NUM('n',-290,290),'%'],costume:()=>['Đổi hình thành',{sel:'emoji',opts:OST.EMOJIS.map(e=>[e,e])}],show:()=>['Hiện ra'],hide:()=>['Ẩn đi'],
  sound:()=>['Kêu',{sel:'s',opts:Object.entries(OST.SOUNDS)}],note:()=>['Chơi nốt',{sel:'n',num:1,opts:OST.NOTES.map((n,i)=>[i,n])},'trong',ST_NUM('beats',.25,4,.25),'nhịp'],
  repeat:()=>['Lặp',ST_NUM('n',1,100),'lần'],forever:()=>['Mãi mãi'],wait:()=>['Chờ',ST_NUM('secs',0,10,.5),'giây'],if:()=>['Nếu',{cond:1}],stopall:()=>['Dừng tất cả'],
  setvar:b=>['Đặt biến',{vname:1},'=',{val:'a'},{op:1}].concat(b.op==='set'?[]:[{val:'b'}]),changevar:()=>['Tăng biến',{vname:1},'thêm',{val:'a'}]
};
function stValEl(b,key){
  const w=document.createElement('span');w.className='stval';const cur=b[key];
  const kind=document.createElement('select');kind.innerHTML='<option value="n">số</option>'+(stProj.vars.length?'<option value="v">biến</option>':'');kind.value=cur.v!==undefined?'v':'n';
  const inner=document.createElement('span');
  const build=()=>{inner.innerHTML='';
    if(b[key].v!==undefined){const s=document.createElement('select');s.innerHTML=stProj.vars.map(v=>'<option>'+esc(v)+'</option>').join('');s.value=b[key].v;s.addEventListener('change',()=>{b[key]={v:s.value};stSave();});inner.appendChild(s);}
    else{const i=document.createElement('input');i.type='number';i.step='any';i.value=b[key].n;i.addEventListener('change',()=>{b[key]={n:Math.max(-100000,Math.min(100000,+i.value||0))};stSave();});inner.appendChild(i);}};
  kind.addEventListener('change',()=>{b[key]=kind.value==='v'?{v:stProj.vars[0]}:{n:0};build();stSave();});
  w.append(kind,inner);build();return w;
}
function stCondEl(b){
  const w=document.createElement('span'),c=b.c;
  const kind=document.createElement('select');kind.innerHTML='<option value="edge">chạm cạnh</option><option value="touch">chạm nhân vật</option><option value="key">đang giữ phím</option><option value="cmp">so sánh số</option>';kind.value=c.k;
  kind.addEventListener('change',()=>{
    const o=stProj.sprites.find(s=>s.id!==stSprId);
    if(kind.value==='touch'&&!o){alert('Em thêm một nhân vật nữa nhé.');kind.value=b.c.k;return;}
    b.c=kind.value==='edge'?{k:'edge'}:kind.value==='touch'?{k:'touch',with:o.id}:kind.value==='key'?{k:'key',key:'space'}:{k:'cmp',op:'gt',a:{n:0},b:{n:5}};
    stRenderScripts();stSave();});
  w.appendChild(kind);
  if(c.k==='touch'){const s=document.createElement('select');s.innerHTML=stProj.sprites.filter(x=>x.id!==stSprId).map(x=>'<option value="'+x.id+'">'+esc(x.emoji+' '+x.name)+'</option>').join('');s.value=c.with;s.addEventListener('change',()=>{b.c.with=s.value;stSave();});w.appendChild(s);}
  if(c.k==='key'){const s=document.createElement('select');s.innerHTML=Object.entries(OST.KEYS).map(([k,n])=>'<option value="'+k+'">'+esc(n)+'</option>').join('');s.value=c.key;s.addEventListener('change',()=>{b.c.key=s.value;stSave();});w.appendChild(s);}
  if(c.k==='cmp'){w.appendChild(stValEl(c,'a'));const o=document.createElement('select');o.innerHTML='<option value="gt">&gt;</option><option value="lt">&lt;</option><option value="eq">=</option>';o.value=c.op;o.addEventListener('change',()=>{c.op=o.value;stSave();});w.appendChild(o);w.appendChild(stValEl(c,'b'));}
  return w;
}
function stPartEl(b,p){
  if(typeof p==='string'){const s=document.createElement('span');s.textContent=p;return s;}
  if(p.num){const i=document.createElement('input');i.type='number';i.min=p.min;i.max=p.max;i.step=p.step;i.value=b[p.num];
    i.addEventListener('change',()=>{let v=+i.value;if(!Number.isFinite(v))v=0;v=Math.max(p.min,Math.min(p.max,v));if(p.num==='n'&&b.t==='repeat')v=Math.round(v);i.value=v;b[p.num]=v;if(b.t==='say')stRenderScripts();stSave();});return i;}
  if(p.txt){const i=document.createElement('input');i.type='text';i.maxLength=OST.LIM.text;i.value=b[p.txt];i.className='sttxt';i.addEventListener('change',()=>{b[p.txt]=i.value.replace(/[<>]/g,'').slice(0,OST.LIM.text);stSave();});return i;}
  if(p.sel){const s=document.createElement('select');s.innerHTML=p.opts.map(([v,l])=>'<option value="'+esc(String(v))+'">'+esc(l)+'</option>').join('');s.value=String(b[p.sel]);
    s.addEventListener('change',()=>{b[p.sel]=p.num?+s.value:s.value;stSave();});return s;}
  if(p.spr){const s=document.createElement('select');const others=stProj.sprites.filter(x=>x.id!==stSprId);s.innerHTML=others.map(x=>'<option value="'+x.id+'">'+esc(x.emoji+' '+x.name)+'</option>').join('');
    if(!others.some(x=>x.id===b.with))b.with=others.length?others[0].id:b.with;s.value=b.with;s.addEventListener('change',()=>{b.with=s.value;stSave();});return s;}
  if(p.val)return stValEl(b,p.val);
  if(p.cond)return stCondEl(b);
  if(p.vname){const s=document.createElement('select');s.innerHTML=stProj.vars.map(v=>'<option>'+esc(v)+'</option>').join('');s.value=b.name;s.addEventListener('change',()=>{b.name=s.value;stSave();});return s;}
  if(p.op){const s=document.createElement('select');s.innerHTML=Object.entries(ST_OPS).map(([k,l])=>'<option value="'+k+'">'+esc(l)+'</option>').join('');s.value=b.op;
    s.addEventListener('change',()=>{b.op=s.value;if(b.op!=='set'&&!b.b)b.b={n:2};stRenderScripts();stSave();});return s;}
  return document.createElement('span');
}
function stPreview(proto){
  const parts=ST_LABEL[proto.t](proto);
  return parts.map(p=>typeof p==='string'?p:p.num?proto[p.num]:p.txt?'“'+proto[p.txt]+'”':p.sel?(p.opts.find(o=>String(o[0])===String(proto[p.sel]))||[0,''])[1]:p.cond?(proto.c.k==='touch'?'chạm nhân vật':proto.c.k==='key'?'đang giữ phím':proto.c.k==='cmp'?'so sánh số':'chạm cạnh'):p.spr?'nhân vật':p.vname?'biến':p.op?'':p.val?(proto[p.val].n!==undefined?proto[p.val].n:'biến'):'').join(' ');
}
function stRenderPalette(){
  const cats=$('#st-cats');cats.innerHTML='';
  OST.CATS.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='stcat';b.style.setProperty('--cc',c.color);b.textContent=c.name;b.setAttribute('aria-pressed',String(c.id===stCat));
    b.addEventListener('click',()=>{stCat=c.id;stRenderPalette();});cats.appendChild(b);});
  const pal=$('#st-pal');pal.innerHTML='';
  OST.PALETTE[stCat].forEach(proto=>{
    const b=document.createElement('button');b.type='button';b.className='stblk pal';b.style.setProperty('--cc',stCatColor(proto.t));b.draggable=true;b.textContent=stPreview(proto);
    b.addEventListener('click',()=>stAddBlock(proto));
    b.addEventListener('dragstart',e=>{stDrag={nw:proto};try{e.dataTransfer.setData('text/plain',proto.t);e.dataTransfer.effectAllowed='copy';}catch(x){}});
    b.addEventListener('dragend',()=>{stDrag=null;});pal.appendChild(b);});
}

/* ---- vùng viết lệnh ---- */
function stFresh(proto){
  const b=JSON.parse(JSON.stringify(proto));
  const others=stProj.sprites.filter(x=>x.id!==stSprId);
  (function fix(x){
    if(x.t==='toward'||(x.c&&x.c.k==='touch')){if(!others.length)return false;if(x.t==='toward')x.with=others[0].id;else x.c.with=others[0].id;}
    if(['setvar','changevar'].includes(x.t)){if(!stProj.vars.length)return false;x.name=stProj.vars[0];}
    return true;})(b);
  if(b.t==='toward'||(b.c&&b.c.k==='touch')){if(!others.length)return null;}
  if(['setvar','changevar'].includes(b.t)&&!stProj.vars.length)return null;
  if(b.t==='costume')b.emoji=stSprite().emoji;
  return b;
}
function stAddBlock(proto,list){
  stStopRun();
  const b=stFresh(proto);
  if(!b){$('#st-status').textContent=proto.t==='toward'||(proto.c&&proto.c.k==='touch')?'Em thêm một nhân vật nữa để dùng khối này nhé.':'Em bấm "Tạo biến" trước nhé.';return;}
  const sp=stSprite();
  if(['flag','key','click'].includes(b.t)){if(sp.scripts.length>=OST.LIM.scripts){$('#st-status').textContent='Mỗi nhân vật có tối đa '+OST.LIM.scripts+' đoạn lệnh.';return;}sp.scripts.push({hat:b,body:[]});stSel=sp.scripts[sp.scripts.length-1].body;}
  else{
    let tgt=list||stSel;
    if(!tgt||!stAllLists(sp).includes(tgt)){if(!sp.scripts.length)sp.scripts.push({hat:{t:'flag'},body:[]});tgt=sp.scripts[sp.scripts.length-1].body;}
    tgt.push(b);
  }
  stRenderScripts();stSave();
}
function stAllLists(sp){const out=[];(function w(l){out.push(l);l.forEach(b=>{if(b.body)w(b.body);if(b.else)w(b.else);});})([]);sp.scripts.forEach(sc=>(function w(l){out.push(l);l.forEach(b=>{if(b.body)w(b.body);if(b.else)w(b.else);});})(sc.body));return out;}
function stRemove(blk){const sp=stSprite();const rm=l=>{const i=l.indexOf(blk);if(i>=0){l.splice(i,1);return true;}return l.some(b=>(b.body&&rm(b.body))||(b.else&&rm(b.else)));};return sp.scripts.some(sc=>rm(sc.body));}
function stContains(blk,list){return blk.body===list||blk.else===list||(blk.body||[]).some(b=>stContains(b,list))||(blk.else||[]).some(b=>stContains(b,list));}
function stDropTo(list){
  const d=stDrag;stDrag=null;if(!d)return;
  if(d.nw)stAddBlock(d.nw,list);
  else if(d.mv&&!stContains(d.mv,list)){stRemove(d.mv);list.push(d.mv);stRenderScripts();stSave();}
}
function stSlot(list,label){
  const el=document.createElement('div');el.className='stslot'+(stSel===list?' sel':'');
  if(label){const lb=document.createElement('span');lb.className='stslotlb';lb.textContent=label;el.appendChild(lb);}
  list.forEach(b=>el.appendChild(stBlockEl(b)));
  if(!list.length){const h=document.createElement('span');h.className='stempty';h.textContent='Thả khối vào đây';el.appendChild(h);}
  el.addEventListener('click',e=>{if(e.target===el||e.target.classList.contains('stempty')||e.target.classList.contains('stslotlb')){e.stopPropagation();stSel=stSel===list?null:list;stRenderScripts();}});
  el.addEventListener('dragover',e=>{if(stDrag){e.preventDefault();e.stopPropagation();}});
  el.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();stDropTo(list);});
  return el;
}
function stBlockEl(b,hat){
  const el=document.createElement('div');el.className='stblk'+(hat?' hat':'');el.style.setProperty('--cc',stCatColor(b.t));
  const head=document.createElement('div');head.className='sthead';
  ST_LABEL[b.t](b).forEach(p=>head.appendChild(stPartEl(b,p)));
  const x=document.createElement('button');x.type='button';x.className='stdel';x.textContent='✕';x.setAttribute('aria-label','Xoá khối');
  x.addEventListener('click',e=>{e.stopPropagation();stStopRun();if(hat){const sp=stSprite();const i=sp.scripts.findIndex(sc=>sc.hat===b);if(i>=0)sp.scripts.splice(i,1);}else stRemove(b);stRenderScripts();stSave();});
  head.appendChild(x);el.appendChild(head);
  if(b.t==='repeat'||b.t==='forever')el.appendChild(stSlot(b.body));
  if(b.t==='if'){el.appendChild(stSlot(b.body,'thì'));el.appendChild(stSlot(b.else,'không thì'));}
  if(!hat){el.draggable=true;
    el.addEventListener('dragstart',e=>{e.stopPropagation();stDrag={mv:b};try{e.dataTransfer.setData('text/plain','mv');e.dataTransfer.effectAllowed='move';}catch(x2){}});
    el.addEventListener('dragend',()=>{stDrag=null;});}
  return el;
}
function stRenderScripts(){
  const box=$('#st-scripts');box.innerHTML='';const sp=stSprite();
  $('#st-who').textContent='Lệnh của '+sp.emoji+' '+sp.name;
  sp.scripts.forEach(sc=>{
    const card=document.createElement('div');card.className='stscript';
    card.appendChild(stBlockEl(sc.hat,true));card.appendChild(stSlot(sc.body));box.appendChild(card);
  });
  if(!sp.scripts.length){const h=document.createElement('p');h.className='note';h.textContent='Chưa có lệnh nào. Em bấm khối "Khi bấm cờ xanh" ở nhóm Sự kiện, rồi thêm các khối khác nhé.';box.appendChild(h);}
  $('#st-count').textContent=sp.scripts.reduce((n,sc)=>n+1+(function c(l){return l.reduce((m,b)=>m+1+(b.body?c(b.body):0)+(b.else?c(b.else):0),0);})(sc.body),0)+' khối';
}
$('#st-scripts').addEventListener('dragover',e=>{if(stDrag&&stDrag.mv)e.preventDefault();});
$('#st-scripts').addEventListener('drop',e=>{e.preventDefault();stDrag=null;});
$('#st-pal').addEventListener('dragover',e=>{if(stDrag&&stDrag.mv)e.preventDefault();});
$('#st-cats').addEventListener('dragover',e=>{if(stDrag&&stDrag.mv)e.preventDefault();});
const stTrash=e=>{e.preventDefault();if(stDrag&&stDrag.mv){stStopRun();stRemove(stDrag.mv);stDrag=null;stRenderScripts();stSave();}};
$('#st-pal').addEventListener('drop',stTrash);$('#st-cats').addEventListener('drop',stTrash);
$('#code-tab-robot').addEventListener('click',()=>stSetMode('robot'));
$('#code-tab-studio').addEventListener('click',()=>stSetMode('studio'));

syncToggles();renderWho();bootstrap();

})();

