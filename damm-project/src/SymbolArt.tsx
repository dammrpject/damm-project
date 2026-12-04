import { useId } from 'react'

const palettes: Record<string, [string,string,string]> = {
  DRAGON:['#ffe6a3','#cf573c','#521d35'], JADE:['#d8f6c2','#27866e','#123d3c'], GEM:['#e3f5ff','#4d91c9','#18365f'], BLOSSOM:['#ffe0ef','#d45c91','#67284d'], GOLD:['#fff0ad','#bd8128','#543519'], TILE:['#f5e9c9','#b49b68','#53452f'], BAMBOO:['#e5f2b9','#6d9850','#29452e'], PHOENIX:['#ffe0a2','#c75a39','#55233a'],
  TIGER:['#ffe4a2','#c67a2c','#59301e'], RED_ENVELOPE:['#ffe1c5','#c83c40','#5b1e2c'], COIN:['#fff0b5','#b88a36','#5d421d'], STRAWBERRY:['#ffe1e7','#d64b64','#6d263f'], LEMON:['#fff6b6','#d5ad37','#65501c'], GRAPE:['#f0ddff','#8760b9','#402a65'], MELON:['#e3f6c4','#5e9b68','#24543c'], CANDY:['#ffe0f3','#c45c9e','#612c69'], LOLLIPOP:['#fff0d6','#bd679d','#61335e'],
  STAR:['#fff3bd','#a17bd8','#38275f'], MOON:['#fff2ce','#a28aaf','#4b3a70'], VIOLET:['#f2ddff','#9165c4','#3f2867'], COMET:['#d9f4ff','#4e9dc9','#1b416d'], FISH:['#d9f8ff','#3b9db5','#16445c'], CRAB:['#ffe0d2','#ce6c56','#67303b'], SQUID:['#e6e0ff','#7967b5','#39305e'], PUPPY:['#ffebd4','#b77b55','#593b34'], PAW:['#ffe8db','#bd8267','#624039'], NEKO:['#fff0ce','#c58b56','#5c3b32'], LOTUS:['#ffe0f2','#c46d9e','#653354'], OUTLAW:['#f6e3bd','#a9784b','#503528'], GOLD_BAG:['#fff0b2','#c39438','#5b421c']
}
const iconKind:Record<string,string>={DRAGON:'dragon',PHOENIX:'bird',TIGER:'cat',NEKO:'cat',PUPPY:'dog',FISH:'fish',TROPIC_FISH:'fish',CRAB:'crab',SQUID:'squid',STAR:'star',COMET:'comet',MOON:'moon',GEM:'gem',CRYSTAL:'gem',JADE:'gem',COIN:'coin',GOLD:'coin',GOLD_BAG:'bag',RED_ENVELOPE:'envelope',BLOSSOM:'flower',LOTUS:'flower',STRAWBERRY:'fruit',LEMON:'fruit',GRAPE:'fruit',MELON:'fruit',CHERRY:'fruit',PINEAPPLE:'fruit',CANDY:'candy',LOLLIPOP:'candy',BAMBOO:'bamboo',TILE:'tile',BOLT:'bolt',CROWN:'crown',TEMPLE:'temple',SHIELD:'shield',URN:'urn',STORM:'storm',TRIDENT:'trident',ANCHOR:'anchor',ROD:'rod',PUFFER:'fish',BONE:'bone',PAW:'paw',BALL:'ball',KENNEL:'house',COLLAR:'ribbon',WIND_BELL:'bell',TEA:'cup',OUTLAW:'hat',HORSE:'horse',CACTUS:'cactus',REVOLVER:'star',DESERT:'mountain',PAGODA:'temple',FLAME:'flame',TALISMAN:'amulet'}
function Motif({kind}:{kind:string}) {
  const stroke='#fff5d7', sw=4
  switch(kind){
    case 'dragon': return <><path d="M24 70Q12 52 30 40L22 25 43 32Q58 17 76 30L88 22 83 43Q93 58 74 66L67 83 54 70 40 84 39 65Z" fill="#f9d78a" stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/><path d="M42 43l9 4-8 5m22-7 8 3-7 5M52 60q9 8 18 0" fill="none" stroke="#673044" strokeWidth="4" strokeLinecap="round"/><path d="M34 34l-9-12 19 5m28 2 13-12-4 20" fill="#e9a65f" stroke={stroke} strokeWidth="3"/></>
    case 'bird': return <><path d="M18 67Q40 60 45 25Q54 43 82 30Q76 58 54 73L37 86Z" fill="#ffd88e" stroke={stroke} strokeWidth={sw}/><path d="M43 55Q60 42 73 43M48 65l-4 17m13-20 8 15" fill="none" stroke="#873b45" strokeWidth="4"/><path d="M78 29l14-5-8 12" fill="#f8c45f"/></>
    case 'cat': case 'dog': return <><path d="M24 39L20 17 43 29Q57 23 70 29L84 16 82 45Q91 73 54 83Q18 76 24 39Z" fill="#f4d59d" stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/><circle cx="42" cy="49" r="4" fill="#442e39"/><circle cx="66" cy="49" r="4" fill="#442e39"/><path d="M49 62q5 6 10 0m-5-5v5" fill="none" stroke="#75434a" strokeWidth="3" strokeLinecap="round"/><path d="M28 42l-8 14m54-14 10 13" stroke="#fff0c9" strokeWidth="4" strokeLinecap="round"/></>
    case 'fish': return <><path d="M18 51Q44 15 75 49Q45 84 18 51Z" fill="#b9f0ef" stroke={stroke} strokeWidth={sw}/><path d="M73 49l17-17v36Z" fill="#efbd75" stroke={stroke} strokeWidth="3"/><circle cx="37" cy="45" r="4" fill="#20364a"/><path d="M45 34q10 15 0 31" fill="none" stroke="#388da0" strokeWidth="4"/></>
    case 'crab': return <><path d="M29 50Q50 30 72 50L68 72H33Z" fill="#f2a18a" stroke={stroke} strokeWidth={sw}/><path d="M30 47Q10 44 17 26Q30 20 37 42M70 47Q90 44 83 26Q70 20 63 42M35 70l-14 12m25-10-4 13m23-15 4 13m-2-16 14 12" fill="none" stroke={stroke} strokeWidth="5" strokeLinecap="round"/><circle cx="43" cy="49" r="3" fill="#442c39"/><circle cx="59" cy="49" r="3" fill="#442c39"/></>
    case 'squid': return <><path d="M50 17Q79 25 70 58Q64 76 50 76Q36 76 30 58Q21 25 50 17Z" fill="#d8c6ff" stroke={stroke} strokeWidth={sw}/><path d="M34 69l-10 17m22-13-2 18m18-18 5 18m4-22 12 16" stroke={stroke} strokeWidth="5" strokeLinecap="round"/><circle cx="42" cy="49" r="3" fill="#3d315c"/><circle cx="58" cy="49" r="3" fill="#3d315c"/></>
    case 'star': case 'comet': return <><path d="M50 12L61 38 89 40 68 59 74 87 50 72 26 87 32 59 11 40 39 38Z" fill="#fff0a7" stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/>{kind==='comet'&&<path d="M17 76Q42 53 60 22" fill="none" stroke="#a9e8ff" strokeWidth="8" strokeLinecap="round"/>}</>
    case 'moon': return <path d="M70 17Q40 28 43 55Q47 81 78 78Q57 99 31 77Q9 55 28 30Q46 10 70 17Z" fill="#fff0bd" stroke={stroke} strokeWidth={sw}/>
    case 'gem': return <><path d="M50 12L81 35 69 84 31 84 19 35Z" fill="#bdeaff" stroke={stroke} strokeWidth={sw}/><path d="M19 35h62M50 12v72M19 35l31 49 31-49" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="3"/></>
    case 'coin': return <><circle cx="50" cy="50" r="35" fill="#f7d36e" stroke={stroke} strokeWidth={sw}/><circle cx="50" cy="50" r="25" fill="none" stroke="#9b642b" strokeWidth="3"/><path d="M50 30v40m-13-29h24L39 62h26" fill="none" stroke="#9b642b" strokeWidth="5" strokeLinecap="round"/></>
    case 'flower': return <><path d="M50 22Q30 4 27 27Q5 33 25 50Q5 69 29 75Q32 98 50 79Q68 98 72 75Q95 69 75 50Q95 31 73 27Q68 4 50 22Z" fill="#ffd4e8" stroke={stroke} strokeWidth={sw}/><circle cx="50" cy="51" r="12" fill="#f7d36e" stroke="#fff" strokeWidth="3"/></>
    case 'fruit': return <><path d="M50 28Q20 19 22 53Q25 88 50 82Q77 89 79 53Q80 20 50 28Z" fill="#f27b82" stroke={stroke} strokeWidth={sw}/><path d="M49 29q-2-16 13-18m-13 18q-14-13-24-5" fill="none" stroke="#76ad63" strokeWidth="7" strokeLinecap="round"/><path d="M36 47l4 4m20-3 4 4m-23 13 3 2" stroke="#fff7dc" strokeWidth="4" strokeLinecap="round"/></>
    case 'candy': return <><circle cx="48" cy="43" r="27" fill="#f5c8ed" stroke={stroke} strokeWidth={sw}/><path d="M28 24Q50 48 70 24M25 49Q48 26 71 52M45 69l10 24" fill="none" stroke="#b95a9b" strokeWidth="6" strokeLinecap="round"/><path d="M73 26l13-10-2 18m-58-8L13 16l3 18" fill="#f3b6d7" stroke={stroke} strokeWidth="3"/></>
    case 'bamboo': return <><path d="M32 85V17m18 68V12m18 73V23" stroke="#8dc16e" strokeWidth="10" strokeLinecap="round"/><path d="M32 42l-19-14m37 6 18-17M68 56l18-13" stroke="#d7f0a8" strokeWidth="6" strokeLinecap="round"/><path d="M25 42h14m4-4h14m4 26h14" stroke="#426b43" strokeWidth="3"/></>
    case 'bolt': return <path d="M58 10L22 58h25l-5 33 37-52H54Z" fill="#fff08a" stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/>
    case 'crown': return <><path d="M15 34l22 17 13-29 14 29 21-17-8 48H23Z" fill="#f6d57b" stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/><path d="M23 67h54" stroke="#a16a32" strokeWidth="4"/></>
    case 'temple': return <><path d="M13 40L50 15 87 40H13Zm8 7h58v32H21Zm-8 37h74" fill="#d7c6a4" stroke={stroke} strokeWidth={sw} strokeLinejoin="round"/><path d="M39 84V57h22v27M50 15V6" stroke="#7b5b3d" strokeWidth="4"/></>
    case 'shield': return <path d="M50 12L82 25 77 59Q68 79 50 89Q32 79 23 59L18 25Z" fill="#b9d8e8" stroke={stroke} strokeWidth={sw}/>
    case 'paw': return <><ellipse cx="50" cy="65" rx="23" ry="17" fill="#eac5a5" stroke={stroke} strokeWidth={sw}/>{[28,43,59,74].map((x,i)=><ellipse key={i} cx={x} cy={35+(i%2)*-5} rx="8" ry="12" fill="#eac5a5" stroke={stroke} strokeWidth="3"/>)}</>
    case 'bag': return <><path d="M24 38h52l9 48H15Z" fill="#e8bf66" stroke={stroke} strokeWidth={sw}/><path d="M37 39q0-25 13-25t13 25" fill="none" stroke={stroke} strokeWidth="7"/><path d="M50 48v26m-10-19h20l-18 17h20" fill="none" stroke="#90602e" strokeWidth="4"/></>
    case 'envelope': return <><rect x="15" y="26" width="70" height="50" rx="7" fill="#e85f65" stroke={stroke} strokeWidth={sw}/><path d="M17 32l33 25 33-25M17 72l23-19m43 19L60 53" fill="none" stroke="#ffe5bc" strokeWidth="4"/><circle cx="50" cy="51" r="8" fill="#f4d17a"/></>
    case 'bell': return <><path d="M50 14Q28 14 28 47Q28 65 18 72H82Q72 65 72 47Q72 14 50 14Z" fill="#f3d27b" stroke={stroke} strokeWidth={sw}/><path d="M40 79q10 15 20 0" fill="none" stroke={stroke} strokeWidth="5"/></>
    case 'cup': return <><path d="M22 30h49v38q-25 24-49 0Z" fill="#d5f0dc" stroke={stroke} strokeWidth={sw}/><path d="M71 39h9q15 0 7 17l-16 5M32 20q-8-9 0-16m18 16q-8-9 0-16" fill="none" stroke={stroke} strokeWidth="4" strokeLinecap="round"/></>
    case 'flame': return <path d="M54 10Q78 38 69 56Q93 84 52 91Q13 91 28 57Q34 43 45 31Q43 49 54 51Q66 34 54 10Z" fill="#ffb65f" stroke={stroke} strokeWidth={sw}/>
    default: return <><circle cx="50" cy="50" r="29" fill="#f4dda8" stroke={stroke} strokeWidth={sw}/><text x="50" y="58" textAnchor="middle" fill="#533c35" fontSize="22" fontWeight="900">{kind.slice(0,2).toUpperCase()}</text></>
  }
}
export default function SymbolArt({symbol}:{symbol:string}){
  const [light,mid,dark]=palettes[symbol]||['#f5e8bc','#9b7ac7','#332653']
  const id=`${symbol.toLowerCase().replace(/[^a-z0-9]/g,'-')}-${useId().replace(/:/g,'')}`
  const kind=iconKind[symbol]||'medal'
  return <svg className="ue-art" viewBox="0 0 100 100" role="img" aria-label={symbol.replace(/_/g,' ')}>
    <defs>
      <radialGradient id={`orb-${id}`} cx="30%" cy="22%" r="85%"><stop offset="0" stopColor={light}/><stop offset=".62" stopColor={mid}/><stop offset="1" stopColor={dark}/></radialGradient>
      <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff9dc"/><stop offset=".5" stopColor="#d8b66d"/><stop offset="1" stopColor="#80572f"/></linearGradient>
    </defs>
    <circle cx="50" cy="50" r="47" fill={`url(#orb-${id})`} stroke={`url(#rim-${id})`} strokeWidth="3"/>
    <circle cx="50" cy="50" r="40" fill="none" stroke="#fff5d6" strokeOpacity=".7" strokeWidth="1.3" strokeDasharray="2 4"/>
    <g transform="translate(0 0)" filter="drop-shadow(0 2px 2px #24152a88)"><Motif kind={kind}/></g>
    <path d="M19 21q8-9 18-8" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round"/>
  </svg>
}
