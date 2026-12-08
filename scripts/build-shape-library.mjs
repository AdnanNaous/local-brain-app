import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
const root='node_modules/lucide-react/dist/esm/icons';
const categories=[
 ['Arrows & connectors',/^(arrow|chevron|corner|move|undo|redo|git-|merge|split|signpost|route|shuffle)/],
 ['Flowcharts & diagrams',/^(workflow|waypoints|network|blocks|boxes|box|component|combine|group|ungroup|spline|milestone|circuit|binary|chart|square|circle|triangle|hexagon|octagon|pentagon|diamond|shapes)/],
 ['Technology',/^(cpu|cable|computer|laptop|monitor|screen|smartphone|tablet|keyboard|mouse|server|database|hard-drive|memory|usb|wifi|bluetooth|ethernet|router|plug|battery|bot|terminal|code|bug|scan|webhook)/],
 ['Science & math',/^(atom|beaker|flask|test-|microscope|telescope|dna|orbit|pipette|calculator|sigma|pi$|radical|function|variable|infinity|percent|divide|equal|plus|minus|diff|superscript|subscript|omega|ruler|magnet|scale)/],
 ['Nature & weather',/^(sun|moon|cloud|wind|snow|rain|droplet|flame|leaf|flower|tree|sprout|mountain|waves|fish|bird|cat|dog|rabbit|turtle|squirrel|paw|feather|earth|globe|shell|worm|rainbow)/],
 ['People & accessibility',/^(user|users|person|accessibility|baby|contact|hand|footprints|ear|eye|brain|heart|stethoscope|wheelchair|venetian-mask|smile|frown|laugh|angry|meh)/],
 ['Buildings & places',/^(house|home|building|landmark|castle|church|warehouse|hospital|school|store|hotel|factory|university|tent|fence|door|brick|construction|sailboat|land-plot)/],
 ['Transport',/^(car|bus|plane|train|tram|bike|motorbike|truck|tractor|ship|boat|rocket|traffic|ambulance|fuel|parking|gauge|road|cable-car|forklift)/],
 ['Food & drink',/^(apple|banana|cherry|citrus|grape|carrot|salad|sandwich|pizza|hamburger|beef|ham|drumstick|egg|fish|ice-cream|cake|cookie|candy|dessert|coffee|cup|beer|wine|martini|milk|soup|utensils|cooking|popcorn|wheat|croissant|donut|chef)/],
 ['Objects & tools',/^(wrench|hammer|axe|pickaxe|anvil|drill|screwdriver|brush|paintbrush|paint-roller|pencil|pen-|scissors|tool|knife|shovel|key|lock|lamp|lightbulb|fan|air-|sofa|armchair|bed|bath|toilet|washing|refrigerator|shirt|umbrella|backpack)/],
 ['Documents & writing',/^(file|folder|book|notebook|clipboard|sticky-note|scroll|letter|text|type|a-arrow|a-large|list|table|quote|signature|notepad|library|newspaper)/],
 ['Media & games',/^(camera|image|video|film|music|headphone|speaker|audio|volume|play|pause|stop|rewind|fast-forward|skip-|gamepad|joystick|dice|puzzle|trophy|medal|sword|shield|target|crosshair|tv|radio|podcast|clapperboard|drama|theater|disc)/],
 ['Business & finance',/^(bank|receipt|coin|coins|wallet|credit|dollar|euro|pound|yen|indian|saudi|bitcoin|badge|briefcase|shopping|package|gift|tag|ticket|percent|chart|trending|presentation|handshake|gem|crown|award)/],
 ['Communication',/^(message|mail|phone|speech|send|inbox|at-sign|antenna|rss|signal|megaphone|voicemail|bell|broadcast|languages)/],
 ['Time & travel',/^(clock|alarm|calendar|hourglass|timer|watch|compass|map|navigation|luggage|passport|flag|locate|pin|backpack)/],
 ['Interface & design',/.*/]
];
function path(tag,a){
 if(tag==='path')return a.d;
 if(tag==='line')return `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
 if(tag==='polyline'||tag==='polygon'){const points=a.points.trim().split(/[ ,]+/);let d='';for(let i=0;i<points.length;i+=2)d+=(i?'L':'M')+points[i]+' '+points[i+1];return d+(tag==='polygon'?'Z':'');}
 if(tag==='circle'||tag==='ellipse'){const x=+a.cx,y=+a.cy,rx=+(a.r??a.rx),ry=+(a.r??a.ry);return `M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0Z`;}
 if(tag==='rect'){const x=+(a.x||0),y=+(a.y||0),w=+a.width,h=+a.height,r=Math.min(+(a.rx||0),w/2,h/2);return r?`M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`:`M${x} ${y}h${w}v${h}h${-w}Z`;}
 throw new Error('Unsupported SVG primitive '+tag);
}
const pools=new Map(categories.map(([c])=>[c,[]])),seen=new Set();
for(const file of fs.readdirSync(root).filter(f=>f.endsWith('.mjs')).sort()){
 const source=fs.readFileSync(root+'/'+file,'utf8'),raw=source.match(/const __iconNode = (\[[\s\S]*?\]);/);if(!raw)continue;
 const nodes=vm.runInNewContext(raw[1]),geometry=nodes.map(([tag,a])=>path(tag,a)).join(' ');if(!geometry||/NaN|undefined/.test(geometry))throw new Error(file);
 const hash=crypto.createHash('sha256').update(geometry).digest('hex');if(seen.has(hash))continue;seen.add(hash);
 const name=file.slice(0,-4);if(/-off$/.test(name))continue;
 const category=categories.find(([,regex])=>regex.test(name))[0],label=name.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ');
 pools.get(category).push({id:'symbol-'+name,label,category,path:geometry});
}
// Balanced round-robin keeps all categories represented without padding duplicates.
const selected=[];while(selected.length<480){let added=0;for(const [category] of categories){const item=pools.get(category).shift();if(item&&selected.length<480){selected.push(item);added++;}}if(!added)throw new Error('Not enough distinct symbols');}
selected.sort((a,b)=>a.category.localeCompare(b.category)||a.label.localeCompare(b.label));
fs.writeFileSync('app/shape-library.ts','// Lucide vector symbols. ISC/MIT license: public/shape-library-license.txt\nexport const symbolCatalog='+JSON.stringify(selected,null,1)+' as const;\n');
fs.copyFileSync('node_modules/lucide-react/LICENSE','public/shape-library-license.txt');
console.log(JSON.stringify({symbols:selected.length,categories:Object.fromEntries(categories.map(([c])=>[c,selected.filter(s=>s.category===c).length]))}));
