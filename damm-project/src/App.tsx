import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Bell, ChevronDown, CircleHelp, Crown, Gamepad2, Gift, History, Home, LogOut, Menu, Search, Settings, Shield, Sparkles, Star, Wallet, X, Zap, Plus, Minus, RotateCcw, Users, ChartNoAxesCombined, Megaphone, SlidersHorizontal, Play, ArrowUpRight, Trophy } from 'lucide-react'
import UniversalGameEngine from './UniversalGameEngine'
import ArcadeGame, { isArcadeGameId } from './ArcadeGame'
import TradingGame, { isTradingGameId } from './TradingGame'
import FutsalGame, { isFutsalGameId } from './FutsalGame'
import CollectionGame from './CollectionGame'
import { COLLECTION_GAMES, getCollectionGame, isCollectionGameId } from './collectionCatalog'
import { ENGINE_PROFILES } from './engineCatalog'
import { normalizeQaMultiplier, qaMultiplierOptions } from './arcadeMath.js'
import { readRecentlyPlayedGames } from './gameHistoryStore.js'
import GameCover from './GameCover'
import './HomePlayHistory.css'
import { canMakeDeposit, consumeDepositCredit, FREE_DAILY_CREDIT_LIMIT, FREE_DAILY_DEPOSITS, grantAdDepositCredit, MAX_TOPUP_CREDIT, normalizeDepositQuota } from './depositQuota.js'
import type { DepositQuota } from './depositQuota.js'
import { createPlayerProfile, INITIAL_PLAYER_BALANCE, normalizePlayerProfiles, playerProfileKey, PLAYER_PROFILES_KEY, PLAYER_RANKS, sortPlayerLeaderboard, XP_PER_LEVEL } from './playerProgression.js'
import type { PlayerProfile, PlayerProfiles } from './playerProgression.js'
import { MAX_PLAYER_RTP } from './gameEconomy.js'
import './GameRoom.css'

type Game = { id:number; name:string; category:string; style:string; emoji:string; color:string; description:string; status:'Playable'|'Preview'|'Coming soon' }
type QASettings = { multiplier:number; scatterTarget:number; bonusFrequency:number; simulatedRtp:number; winChance:number; scatterChance:number }
type GameQASettings = Record<number,QASettings>
type User = { username:string; role:'owner'|'player'; spins:number }
type Tx = { id:number; label:string; amount:number; time:string; kind:'in'|'out' }
type PromoClaim = { welcome:boolean; daily:string; challenge:string }
const defaultQASettings:QASettings = {multiplier:1,scatterTarget:3,bonusFrequency:0,simulatedRtp:80,winChance:5,scatterChance:0.2}
const legacyDefaultQASettings:QASettings = {multiplier:1,scatterTarget:3,bonusFrequency:5,simulatedRtp:80,winChance:5,scatterChance:3}
const previousDefaultQASettings:QASettings = {multiplier:1,scatterTarget:3,bonusFrequency:0,simulatedRtp:80,winChance:15,scatterChance:1}
const seedGames: Game[] = [
 {id:1,name:'Mahjong Ways',category:'Mahjong',style:'PG Style',emoji:'MW',color:'pink',description:'Konsep cascading tiles dengan simbol mahjong.',status:'Playable'},
 {id:2,name:'Mahjong Ways 2',category:'Mahjong',style:'PG Style',emoji:'M2',color:'violet',description:'Variasi tile cascade dengan fitur bonus bertingkat.',status:'Coming soon'},
 {id:3,name:'Gates of Olympus',category:'Zeus',style:'Pragmatic Style',emoji:'TC',color:'blue',description:'Tumbling symbols dan multiplier bertema petir.',status:'Coming soon'},
 {id:4,name:'Sweet Bonanza',category:'Bonanza',style:'Pragmatic Style',emoji:'SO',color:'pink',description:'Cluster pays dengan simbol buah dan permen.',status:'Coming soon'},
 {id:5,name:'Fortune Tiger',category:'Animals',style:'PG Style',emoji:'FT',color:'orange',description:'Simbol keberuntungan dengan nuansa oriental.',status:'Coming soon'},
 {id:6,name:'Starlight Princess',category:'Fantasy',style:'Pragmatic Style',emoji:'SS',color:'violet',description:'Tema fantasi dengan simbol khusus dan multiplier.',status:'Coming soon'},
 {id:7,name:'Big Bass Bonanza',category:'Fishing',style:'Pragmatic Style',emoji:'DB',color:'blue',description:'Petualangan memancing dan koleksi nilai ikan.',status:'Coming soon'},
 {id:8,name:'The Dog House',category:'Animals',style:'Pragmatic Style',emoji:'PP',color:'orange',description:'Tema anjing dengan konsep sticky wild.',status:'Coming soon'},
 {id:9,name:'Sugar Rush',category:'Candy',style:'Pragmatic Style',emoji:'SN',color:'pink',description:'Cluster candy dengan pengali bertumbuh.',status:'Coming soon'},
 {id:10,name:'Lucky Neko',category:'Animals',style:'PG Style',emoji:'LN',color:'orange',description:'Tema maneki-neko dengan simbol keberuntungan.',status:'Coming soon'},
 {id:11,name:'Wild Bandito',category:'Adventure',style:'PG Style',emoji:'WF',color:'orange',description:'Petualangan bergaya western yang orisinal.',status:'Coming soon'},
 {id:12,name:'Dragon Treasure',category:'Mythology',style:'Original',emoji:'DT',color:'violet',description:'Tema naga dan harta karun fantasi.',status:'Coming soon'},
 {id:13,name:'Celestial Voyage',category:'Fantasy',style:'Original',emoji:'CV',color:'blue',description:'Jelajahi rasi bintang dan kumpulkan hadiah astral.',status:'Coming soon'},
 {id:14,name:'Coral Kingdom',category:'Fishing',style:'Pragmatic Style',emoji:'CK',color:'blue',description:'Selami terumbu bercahaya untuk menemukan harta laut.',status:'Coming soon'},
 {id:15,name:'Pirate Cove',category:'Adventure',style:'Original',emoji:'PC',color:'orange',description:'Ikuti peta bajak laut menuju harta karun tersembunyi.',status:'Coming soon'},
 {id:16,name:'Robot Rebellion',category:'Fantasy',style:'Original',emoji:'RR',color:'violet',description:'Nyalakan sirkuit neon dan hadapi kekacauan robot.',status:'Coming soon'},
 {id:17,name:'Enchanted Grove',category:'Fantasy',style:'Original',emoji:'EG',color:'violet',description:'Susuri hutan bulan yang dipenuhi bunga ajaib.',status:'Coming soon'},
 {id:18,name:'Volcano Vault',category:'Mythology',style:'Original',emoji:'VV',color:'orange',description:'Bangkitkan harta cair dari kawah gunung berapi.',status:'Coming soon'},
 {id:19,name:'Frostbound Crown',category:'Fantasy',style:'Original',emoji:'FC',color:'blue',description:'Temukan istana es di bawah cahaya aurora.',status:'Coming soon'},
 {id:20,name:"Pharaoh's Relic",category:'Mythology',style:'Original',emoji:'PR',color:'orange',description:'Buka kuil matahari dan temukan relik kuno.',status:'Coming soon'},
 {id:21,name:'Neon Speedway',category:'Adventure',style:'Original',emoji:'NS',color:'pink',description:'Balapan melewati malam neon untuk mengejar bintang.',status:'Coming soon'},
 {id:22,name:'Midnight Manor',category:'Fantasy',style:'Original',emoji:'MM',color:'violet',description:'Ungkap rahasia rumah tua di tengah malam.',status:'Coming soon'},
 {id:23,name:'Cosmic Cashout',category:'Crash',style:'Original Arcade',emoji:'CC',color:'blue',description:'Luncurkan roket dan amankan pengali sebelum sinyal terputus.',status:'Coming soon'},
 {id:24,name:'Skybound Flight',category:'Flight',style:'Original Arcade',emoji:'SF',color:'blue',description:'Terbang melewati checkpoint dan pilih kapan harus mendarat.',status:'Coming soon'},
 {id:25,name:'Neon Grand Prix',category:'Racing',style:'Original Arcade',emoji:'NG',color:'pink',description:'Pilih mobil, ikuti balapan, dan lihat siapa yang finis pertama.',status:'Coming soon'},
 {id:26,name:'Futsal Penalty Rush',category:'Futsal',style:'Original Arcade',emoji:'FP',color:'orange',description:'Arahkan lima tendangan penalti dan kumpulkan gol sebanyak mungkin.',status:'Coming soon'},
 {id:67,name:'Candle Trading Rush',category:'Trading',style:'Original Arcade',emoji:'CT',color:'green',description:'Amankan pengali cashout sambil memantau candlestick simulasi.',status:'Coming soon'},
]
const gameRngDefaults:Record<number,Partial<QASettings>>={
 1:{simulatedRtp:78,winChance:4,scatterChance:0.2},
 2:{simulatedRtp:82,winChance:5,scatterChance:0.15},
 3:{simulatedRtp:74,winChance:3,scatterChance:0.1},
 4:{simulatedRtp:76,winChance:4,scatterChance:0.25},
 5:{simulatedRtp:85,winChance:6,scatterChance:0.2},
 6:{simulatedRtp:72,winChance:3,scatterChance:0.15},
 7:{simulatedRtp:80,winChance:5,scatterChance:0.2},
 8:{simulatedRtp:77,winChance:4,scatterChance:0.15},
 9:{simulatedRtp:83,winChance:5,scatterChance:0.2},
 10:{simulatedRtp:75,winChance:3,scatterChance:0.1},
 11:{simulatedRtp:79,winChance:4,scatterChance:0.15},
 12:{simulatedRtp:81,winChance:5,scatterChance:0.25},
 13:{simulatedRtp:61,winChance:2,scatterChance:0.1},
 14:{simulatedRtp:64,winChance:3,scatterChance:0.15},
 15:{simulatedRtp:67,winChance:2,scatterChance:0.1},
 16:{simulatedRtp:70,winChance:3,scatterChance:0.15},
 17:{simulatedRtp:71,winChance:4,scatterChance:0.2},
 18:{simulatedRtp:86,winChance:6,scatterChance:0.3},
 19:{simulatedRtp:88,winChance:6,scatterChance:0.3},
 20:{simulatedRtp:90,winChance:7,scatterChance:0.35},
 21:{simulatedRtp:92,winChance:8,scatterChance:0.4},
 22:{simulatedRtp:94,winChance:8,scatterChance:0.45},
 23:{simulatedRtp:95,winChance:5,scatterChance:0},
 24:{simulatedRtp:94,winChance:5,scatterChance:0},
 25:{simulatedRtp:92,winChance:5,scatterChance:0},
 26:{simulatedRtp:90,winChance:5,scatterChance:0},
  67:{simulatedRtp:85,winChance:5,scatterChance:0},
 ...Object.fromEntries(COLLECTION_GAMES.map(game=>[game.id,{simulatedRtp:game.defaultRtp,winChance:5,scatterChance:0}])),
}
const collectionSeedGames:Game[]=COLLECTION_GAMES.map(game=>({id:game.id,name:game.title,category:game.category,style:game.group==='Slot'?'Original Slot':'Original Arcade',emoji:game.short,color:game.color,description:game.description,status:'Coming soon'}))
const allSeedGames=[...seedGames,...collectionSeedGames]
const defaultGameQASettings:GameQASettings=allSeedGames.reduce<GameQASettings>((settings,{id})=>{settings[id]={...defaultQASettings,...gameRngDefaults[id]};return settings},{})
const loadGameQASettings=():GameQASettings=>{
 const stored=read<Record<number,Partial<QASettings>>|null>('damm_game_qa_settings',{})??{}
 const legacy=read<Partial<QASettings>|null>('damm_qa_settings',null)
 const legacyDefaults=[legacyDefaultQASettings,previousDefaultQASettings,defaultQASettings]
 const hasCustomLegacy=Boolean(legacy&&!legacyDefaults.some(defaults=>Object.entries(defaults).every(([key,value])=>legacy[key as keyof QASettings]===value)))
 const legacyOverrides=hasCustomLegacy&&legacy?{multiplier:legacy.multiplier,scatterTarget:legacy.scatterTarget,bonusFrequency:legacy.bonusFrequency,winChance:legacy.winChance,scatterChance:legacy.scatterChance}:{}
 return allSeedGames.reduce<GameQASettings>((settings,{id})=>{
  const saved=stored[id]??{}
  const values={...defaultGameQASettings[id],...(stored[id]?{}:legacyOverrides),...saved}
  settings[id]={
   ...values,
   multiplier:normalizeQaMultiplier(values.multiplier,isArcadeGroupGame(id)),
   scatterTarget:Math.max(3,Math.min(5,Math.round(Number(values.scatterTarget)||3))),
   bonusFrequency:Math.max(0,Math.min(100,Number(values.bonusFrequency)||0)),
   simulatedRtp:Math.max(50,Math.min(100,Number(values.simulatedRtp)||50)),
   winChance:Math.max(0,Math.min(100,Number(values.winChance)||0)),
   scatterChance:Math.max(0,Math.min(15,Number(values.scatterChance)||0)),
  }
  return settings
 },{})
}
const categories = ['Semua','Slot','Arcade','Futsal','Trading','Kartu','Lomba Lari','Mancing','Crypto Demo','Taruhan Bola','Togel Demo','PG Style','Pragmatic Style','Original','Crash','Flight','Racing','Mahjong','Zeus','Bonanza','Fishing','Fruits','Jackpot','Adventure','Fantasy','Animals','Candy','Oriental','Mythology']
const money = (n:number) => 'Rp ' + Math.max(0,n).toLocaleString('id-ID')
const groups=['Slot','Arcade','Kartu','Lomba Lari','Mancing','Crypto Demo','Taruhan Bola','Togel Demo']
const gameGroup = (game:Game) => game.id<=22?'Slot':game.id<=26||isTradingGameId(game.id)?'Arcade':getCollectionGame(game.id)?.group??'Slot'
const isArcadeGroupGame = (gameId:number) => isArcadeGameId(gameId)||isFutsalGameId(gameId)||isTradingGameId(gameId)
const read = <T,>(key:string, fallback:T):T => { try { const v=localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback } catch { return fallback } }
const localDateKey=(date:Date)=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
const financialTransactionLabels=new Set(['deposit virtual','penarikan virtual','wd virtual','top up demo','top up demo dari permainan','top up saldo game','tarik saldo game'])
const isFinancialTransaction=(transaction:Tx)=>financialTransactionLabels.has(transaction.label.trim().toLowerCase())
const isTransaction=(value:unknown):value is Tx=>Boolean(value&&typeof value==='object'&&'id'in value&&typeof value.id==='number'&&'label'in value&&typeof value.label==='string'&&'amount'in value&&typeof value.amount==='number'&&'time'in value&&typeof value.time==='string'&&'kind'in value&&(value.kind==='in'||value.kind==='out'))
const readFinancialTransactions=()=>{const stored=read<unknown>('damm_tx',[]);return Array.isArray(stored)?stored.filter((transaction):transaction is Tx=>isTransaction(transaction)&&isFinancialTransaction(transaction)):[]}

export default function App() {
 const [user,setUser] = useState<User|null>(()=>{const saved=read<User|null>('damm_user',null);return saved?.role==='owner'?null:saved})
 const [guestBalance,setGuestBalance] = useState(()=>read('damm_balance',100000))
 const [ownerBalance,setOwnerBalance] = useState(0)
 const [playerProfiles,setPlayerProfiles] = useState<PlayerProfiles>(()=>normalizePlayerProfiles(read<unknown>(PLAYER_PROFILES_KEY,{})))
 const [promoClaims,setPromoClaims] = useState<Record<string,PromoClaim>>(()=>read('damm_promo_claims',{}))
 const [rankUpNotice,setRankUpNotice] = useState('')
 const activePlayerName=user?.role==='player'?user.username:user?null:'Guest'
 const activePlayerKey=activePlayerName?playerProfileKey(activePlayerName):''
 const activePlayerProfile=activePlayerKey?playerProfiles[activePlayerKey]:undefined
 const walletBalance=user?.role==='owner'?ownerBalance:user?.role==='player'?(activePlayerProfile?.balance??INITIAL_PLAYER_BALANCE):guestBalance
 const setWalletBalance:(value:number|((previous:number)=>number))=>void=value=>{
  if(user?.role==='owner')setOwnerBalance(value)
  else if(user?.role==='player'){
   const username=user.username
   setPlayerProfiles(current=>{
    const key=playerProfileKey(username)
    const profile=current[key]??createPlayerProfile(username,INITIAL_PLAYER_BALANCE)
    const nextBalance=typeof value==='function'?value(profile.balance):value
    return {...current,[key]:{...profile,balance:Math.max(0,Math.floor(nextBalance))}}
   })
  } else setGuestBalance(current=>Math.max(0,Math.floor(typeof value==='function'?value(current):value)))
 }
 const [tx,setTx] = useState<Tx[]>(readFinancialTransactions)
 const [view,setView] = useState('Beranda')
 const [selected,setSelected] = useState<Game|null>(null)
 const [query,setQuery] = useState('')
 const [category,setCategory] = useState('Semua')
 const [modal,setModal] = useState<'login'|'topup'|'withdraw'|'notice'|null>(null)
 const [gameTopupOpen,setGameTopupOpen] = useState(false)
 const [loginName,setLoginName] = useState('')
 const [loginPass,setLoginPass] = useState('')
 const [topup,setTopup] = useState(50000)
 const [withdrawAmount,setWithdrawAmount] = useState(10000)
 const [depositQuota,setDepositQuota] = useState<DepositQuota>(()=>normalizeDepositQuota(read<DepositQuota|null>('damm_deposit_quota',null),localDateKey(new Date())))
 const [adCountdown,setAdCountdown] = useState<number|null>(null)
 const [notice,setNotice] = useState('Selamat datang di DAMM PROJECT!')
 const [games,setGames] = useState<Game[]>(()=>{const stored=read<Game[]|null>('damm_games',null)??[];const storedById=new Map(stored.map(game=>[game.id,game]));const seeded=allSeedGames.map(game=>({...game,...storedById.get(game.id),emoji:game.emoji,status:'Preview' as const}));return [...seeded,...stored.filter(game=>!allSeedGames.some(seed=>seed.id===game.id)).map(game=>({...game,status:'Preview' as const}))]})
 const [forceMode,setForceMode] = useState(()=>read('damm_force_mode','Normal'))
 const [gameQASettings,setGameQASettings] = useState<GameQASettings>(loadGameQASettings)
 const [testLog,setTestLog] = useState<string[]>([])
 const [mobileMenu,setMobileMenu] = useState(false)
 const [favorites,setFavorites] = useState<number[]>(()=>read('damm_favs',[]))
 const [announcement,setAnnouncement] = useState('Selamat datang! Mainkan game favoritmu dan kumpulkan hadiah saldo game.')
 const [showAnnouncement,setShowAnnouncement] = useState(true)

 useEffect(()=>{if(user?.role==='owner')localStorage.removeItem('damm_user');else localStorage.setItem('damm_user',JSON.stringify(user))},[user])
 useEffect(()=>localStorage.setItem('damm_balance',JSON.stringify(guestBalance)),[guestBalance])
 useEffect(()=>localStorage.setItem(PLAYER_PROFILES_KEY,JSON.stringify(playerProfiles)),[playerProfiles])
 useEffect(()=>localStorage.setItem('damm_promo_claims',JSON.stringify(promoClaims)),[promoClaims])
 useEffect(()=>localStorage.setItem('damm_tx',JSON.stringify(tx)),[tx])
 useEffect(()=>localStorage.setItem('damm_deposit_quota',JSON.stringify(depositQuota)),[depositQuota])
 useEffect(()=>localStorage.setItem('damm_games',JSON.stringify(games)),[games])
 useEffect(()=>localStorage.setItem('damm_favs',JSON.stringify(favorites)),[favorites])
 useEffect(()=>localStorage.setItem('damm_game_qa_settings',JSON.stringify(gameQASettings)),[gameQASettings])
 useEffect(()=>localStorage.setItem('damm_force_mode',JSON.stringify(forceMode)),[forceMode])
 useEffect(()=>{const timer=window.setInterval(()=>{const today=localDateKey(new Date());setDepositQuota(current=>normalizeDepositQuota(current,today))},30000);return()=>window.clearInterval(timer)},[])
 useEffect(()=>{if(adCountdown===null||adCountdown===0)return;const timer=window.setTimeout(()=>setAdCountdown(current=>current===null?null:current-1),1000);return()=>window.clearTimeout(timer)},[adCountdown])
 useEffect(()=>{if(adCountdown!==0)return;setDepositQuota(current=>grantAdDepositCredit(normalizeDepositQuota(current,localDateKey(new Date()))));setAdCountdown(null)},[adCountdown])
 useEffect(()=>{
  if(!activePlayerName)return
  const key=playerProfileKey(activePlayerName)
  setPlayerProfiles(current=>current[key]?current:{...current,[key]:createPlayerProfile(activePlayerName,guestBalance)})
 },[activePlayerName])
 useEffect(()=>{
  const key=playerProfileKey('Guest')
  setPlayerProfiles(current=>{
   const profile=current[key]
   return !profile||profile.balance===guestBalance?current:{...current,[key]:{...profile,balance:guestBalance}}
  })
 },[guestBalance])
 useEffect(()=>{
  const onProgress=(event:Event)=>{
   const detail=(event as CustomEvent<{username:string;profile:PlayerProfile;reward:number;rankUps:Array<{title:string;reward:number}>}>).detail
   if(!detail?.profile||typeof detail.username!=='string')return
   const key=playerProfileKey(detail.username)
   setPlayerProfiles(current=>{
    const saved=current[key]
    return {...current,[key]:{...detail.profile,balance:saved?.balance??detail.profile.balance}}
   })
   if(key===activePlayerKey){
    if(detail.reward>0)setWalletBalance(previous=>previous+detail.reward)
    if(detail.rankUps.length)setRankUpNotice(`Naik pangkat ${detail.profile.rank}! Bonus ${money(detail.reward)} saldo game sudah ditambahkan.`)
   }
  }
  window.addEventListener('damm-player-progress',onProgress)
  return()=>window.removeEventListener('damm-player-progress',onProgress)
 },[activePlayerKey,user])

 const filtered = useMemo(()=>games.filter(g=>(category==='Semua'||g.category===category||g.style===category||gameGroup(g)===category)&&g.name.toLowerCase().includes(query.toLowerCase())),[games,category,query])
 const addTx=(label:string,amount:number,kind:'in'|'out')=>setTx(prev=>[{id:Date.now(),label,amount,kind,time:new Date().toLocaleString('id-ID')},...prev].slice(0,100))
 const login=()=>{
   const role=loginPass==='dammowner'?'owner':'player'
   const name=loginName.trim()||(role==='owner'?'owner':'player_demo')
   if(role==='owner')setOwnerBalance(1_000_000_000)
   else {
    const key=playerProfileKey(name)
    if(!playerProfiles[key])setPlayerProfiles(current=>({...current,[key]:createPlayerProfile(name,INITIAL_PLAYER_BALANCE)}))
   }
   const next:User={username:name,role,spins:0}; setUser(next); setModal(null); setView('Beranda'); setLoginName('');setLoginPass('')
 }
 const logout=()=>{if(user?.role==='owner')setOwnerBalance(0);setUser(null);setSelected(null);setView('Beranda')}
 const canDeposit=canMakeDeposit(normalizeDepositQuota(depositQuota,localDateKey(new Date())))
 const activePromoClaims=promoClaims[activePlayerKey]??{welcome:false,daily:'',challenge:''}
 const today=localDateKey(new Date())
 const dailyRounds=activePlayerProfile?.dailyDate===today?activePlayerProfile.dailyRounds:0
 const canClaimChallenge=dailyRounds>=10
 const claimPromo=(kind:'welcome'|'daily'|'challenge')=>{
  if(isAdmin)return
  const key=activePlayerKey||playerProfileKey('Guest')
  const current=promoClaims[key]??{welcome:false,daily:'',challenge:''}
  if(kind==='welcome'&&current.welcome||kind==='daily'&&current.daily===today||kind==='challenge'&&(current.challenge===today||!canClaimChallenge))return
  const reward=kind==='welcome'?5_000:kind==='daily'?1_000:500
  setWalletBalance(value=>value+reward)
  setPromoClaims(previous=>({...previous,[key]:{
   ...(previous[key]??current),
   ...(kind==='welcome'?{welcome:true}:kind==='daily'?{daily:today}:{challenge:today}),
  }}))
 }
 const completeDeposit=(close:()=>void)=>{const today=localDateKey(new Date());const quota=normalizeDepositQuota(depositQuota,today);const amount=Math.min(topup,MAX_TOPUP_CREDIT,FREE_DAILY_CREDIT_LIMIT-quota.creditUsed);if(!canMakeDeposit(quota)||amount<=0)return;setDepositQuota(consumeDepositCredit(quota,amount));setWalletBalance(v=>v+amount);addTx('Top Up Saldo Game',amount,'in');setAdCountdown(null);close()}
 const doTopup=()=>completeDeposit(()=>setModal(null))
 const doGameTopup=()=>completeDeposit(()=>setGameTopupOpen(false))
 const doWithdraw=()=>{const amount=Math.floor(withdrawAmount);if(!Number.isFinite(amount)||amount<=0||amount>walletBalance)return;setWalletBalance(value=>Math.max(0,value-amount));addTx('Tarik Saldo Game',amount,'out');setModal(null)}
 const startDemoAd=()=>{if(adCountdown!==null||canDeposit)return;setAdCountdown(5)}
 const resetBalance=()=>{setWalletBalance(100000);setTestLog(p=>[`Reset saldo ${user?.username} → Rp100.000`,...p])}
 const nav=[['Beranda',Home],['Semua Game',Gamepad2],['Populer',Zap],['Favorit',Star],['Promosi',Gift],['Level',Crown],['Leaderboard',Trophy],['Riwayat',History],['Akun',Users]] as const
 const openGame=(g:Game)=>{setSelected(g);setView('Game')}
 const toggleFav=(id:number)=>setFavorites(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id])
 const isAdmin=user?.role==='owner'
 if(view==='Game'&&selected) return <div className={`game-room game-room-${selected.id} ${selected.color} ${isArcadeGameId(selected.id)||isFutsalGameId(selected.id)||isTradingGameId(selected.id)||isCollectionGameId(selected.id)?'arcade-room':''}`}>
  <header className="game-room-header">
   <button className="game-room-back" onClick={()=>{setSelected(null);setView('Semua Game')}}>← KEMBALI KE LOBI</button>
   <div className="game-room-title"><small>LOBI PERMAINAN</small><strong>{selected.name}</strong></div>
   <div className="game-room-credit"><div><small>SALDO GAME</small><b>{money(walletBalance)}</b></div><button type="button" onClick={()=>setGameTopupOpen(true)}><Plus size={13}/> TOP UP SALDO</button></div>
  </header>
  <main className="game-room-main">
   {rankUpNotice&&<div className="rank-up-banner"><Trophy size={16}/><span>{rankUpNotice}</span><button type="button" onClick={()=>setRankUpNotice('')} aria-label="Tutup notifikasi pangkat"><X size={14}/></button></div>}
   {isArcadeGameId(selected.id)?<ArcadeGame key={selected.id} gameId={selected.id} balance={walletBalance} setBalance={setWalletBalance} forceMode={forceMode} qa={gameQASettings[selected.id]??defaultGameQASettings[selected.id]} isAdmin={isAdmin} onSpinLog={message=>setTestLog(p=>[`${new Date().toLocaleTimeString('id-ID')} — ${message}`,...p].slice(0,50))}/>:isTradingGameId(selected.id)?<TradingGame key={selected.id} balance={walletBalance} setBalance={setWalletBalance} forceMode={forceMode} qa={gameQASettings[selected.id]??defaultGameQASettings[selected.id]} isAdmin={isAdmin} onGameLog={message=>setTestLog(p=>[`${new Date().toLocaleTimeString('id-ID')} — ${message}`,...p].slice(0,50))}/>:isFutsalGameId(selected.id)?<FutsalGame key={selected.id} balance={walletBalance} setBalance={setWalletBalance} qa={gameQASettings[selected.id]??defaultGameQASettings[selected.id]} forceMode={forceMode} isAdmin={isAdmin} onGameLog={message=>setTestLog(p=>[`${new Date().toLocaleTimeString('id-ID')} — ${message}`,...p].slice(0,50))}/>:isCollectionGameId(selected.id)?<CollectionGame key={selected.id} gameId={selected.id} balance={walletBalance} setBalance={setWalletBalance} forceMode={forceMode} qa={gameQASettings[selected.id]??defaultGameQASettings[selected.id]} isAdmin={isAdmin} onGameLog={message=>setTestLog(p=>[`${new Date().toLocaleTimeString('id-ID')} — ${message}`,...p].slice(0,50))}/>:ENGINE_PROFILES[selected.id]?<UniversalGameEngine key={selected.id} gameId={selected.id} balance={walletBalance} setBalance={setWalletBalance} forceMode={forceMode} qa={gameQASettings[selected.id]??defaultGameQASettings[selected.id]} isAdmin={isAdmin} onSpinLog={message=>setTestLog(p=>[`${new Date().toLocaleTimeString('id-ID')} — ${message}`,...p].slice(0,50))}/>:<div className="game-room-unavailable">Permainan ini belum memiliki mesin.</div>}
  </main>
  <AnimatePresence>{gameTopupOpen&&<Modal title="Top Up Saldo Game" close={()=>{setGameTopupOpen(false);setAdCountdown(null)}}>
   <div className="modal-form"><DepositForm topup={topup} setTopup={setTopup} balance={walletBalance} quota={depositQuota} adCountdown={adCountdown} startDemoAd={startDemoAd} onSubmit={doGameTopup} canDeposit={canDeposit}/></div>
  </Modal>}</AnimatePresence>
 </div>
 return <div className="app-shell">
  <header className="topbar">
   <button className="icon-btn mobile-only" onClick={()=>setMobileMenu(!mobileMenu)}><Menu size={20}/></button>
   <button className="brand" onClick={()=>{setView('Beranda');setSelected(null)}}><span className="brand-mark"><Sparkles size={20}/></span><span>DAMM<span className="brand-light"> PROJECT</span><small>SLOT & ARCADE GAME</small></span></button>
   <div className="top-actions">
    <span className="demo-pill"><span/> DEMO MODE</span>
    <button className="balance-chip" onClick={()=>setModal('topup')}><Wallet size={16}/><span>{money(walletBalance)}</span><Plus size={15}/></button>
    <button className="icon-btn" onClick={()=>setModal('notice')}><Bell size={18}/></button>
    {user?<button className="profile-chip" onClick={()=>setView('Akun')}><span className="avatar">{user.username.slice(0,1).toUpperCase()}</span><span>{user.username}</span><ChevronDown size={14}/></button>:<button className="primary-btn small" onClick={()=>setModal('login')}>Masuk</button>}
   </div>
  </header>
  <div className="layout">
   <aside className={`sidebar ${mobileMenu?'open':''}`}>
    <div className="side-label">MENU UTAMA</div>
    {nav.map(([label,Icon])=><button key={label} className={`nav-item ${view===label?'active':''}`} onClick={()=>{setView(label);setSelected(null);setMobileMenu(false)}}><Icon size={18}/>{label}{label==='Favorit'&&favorites.length>0&&<b>{favorites.length}</b>}</button>)}
    {isAdmin&&<><div className="side-label admin-label">OWNER AREA</div><button className={`nav-item ${view==='Admin'?'active':''}`} onClick={()=>{setView('Admin');setSelected(null);setMobileMenu(false)}}><Shield size={18}/>Dashboard Admin</button></>}
    <div className="sidebar-bottom"><div className="support-card"><div className="support-icon"><CircleHelp size={18}/></div><b>Butuh bantuan?</b><p>Ini adalah simulator demo lokal.</p><a href="https://t.me/lovdmxzz" target="_blank" rel="noopener noreferrer" aria-label="Hubungi Telegram @lovdmxzz" style={{display:'block',margin:'8px 0',color:'inherit',textDecoration:'none'}}>Telegram @lovdmxzz <ArrowUpRight size={13}/></a><button onClick={()=>setModal('notice')}>Info platform <ArrowUpRight size={13}/></button></div><div className="side-foot">DAMM PROJECT <span>v1.0.0 • DEMO</span></div></div>
   </aside>
   <main className="main-content">
    {rankUpNotice&&<div className="rank-up-banner"><Trophy size={16}/><span>{rankUpNotice}</span><button type="button" onClick={()=>setRankUpNotice('')} aria-label="Tutup notifikasi pangkat"><X size={14}/></button></div>}
    {showAnnouncement&&<div className="announcement"><Megaphone size={15}/><span>{announcement}</span><button onClick={()=>setShowAnnouncement(false)}><X size={14}/></button></div>}
    {view==='Beranda'&&<HomeView games={games} gameQASettings={gameQASettings} openGame={openGame} toggleFav={toggleFav} favorites={favorites} setView={setView} setCategory={setCategory} balance={walletBalance}/>}
    {(view==='Semua Game'||view==='Populer'||view==='Favorit')&&<section className="page-section">
      <div className="page-heading"><div><div className="eyebrow">GAME LOBBY / CATALOG</div><h1>{view==='Semua Game'?'Semua Game':view}</h1><p>Pilih simulator berdasarkan tema dan mekanisme.</p></div><div className="catalog-count">{view==='Favorit'?favorites.length:games.length} GAME</div></div>
      <div className="search-row"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari nama game..."/></div><button className="filter-btn"><SlidersHorizontal size={16}/> Filter</button></div>
      <div className="category-scroll">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'cat active':'cat'}>{c}</button>)}</div>
      {view==='Semua Game'&&category==='Semua'
       ?<div className="game-groups">{groups.map(group=>{const groupedGames=filtered.filter(g=>gameGroup(g)===group);return groupedGames.length?<section className="game-group-section" key={group}><header><div><div className="eyebrow">{group==='Slot'?'MESIN SLOT':group==='Arcade'?'ARCADE & OLAHRAGA':group.toUpperCase()}</div><h2>{group}</h2></div><span>{groupedGames.length} game</span></header><div className="game-grid">{groupedGames.map(g=><GameCard key={g.id} game={g} rtp={gameQASettings[g.id]?.simulatedRtp??defaultGameQASettings[g.id].simulatedRtp} open={()=>openGame(g)} fav={favorites.includes(g.id)} toggleFav={()=>toggleFav(g.id)}/>)}</div></section>:null})}</div>
       :<div className="game-grid">{(view==='Favorit'?filtered.filter(g=>favorites.includes(g.id)):view==='Populer'?filtered.slice(0,8):filtered).map(g=><GameCard key={g.id} game={g} rtp={gameQASettings[g.id]?.simulatedRtp??defaultGameQASettings[g.id].simulatedRtp} open={()=>openGame(g)} fav={favorites.includes(g.id)} toggleFav={()=>toggleFav(g.id)}/>)}</div>}
      {filtered.length===0&&<div className="empty"><Gamepad2 size={30}/><b>Game tidak ditemukan</b><span>Coba kata kunci atau kategori lain.</span></div>}
    </section>}
    {view==='Promosi'&&<section className="page-section"><div className="page-heading"><div><div className="eyebrow">REWARDS CENTER</div><h1>Promosi Game</h1><p>Bonus lokal dibatasi agar saldo game tetap seimbang.</p></div></div><div className="promo-grid">{[
     {kind:'welcome' as const,icon:'🎁',title:'Bonus Selamat Datang',description:'Dapatkan sekali untuk akun lokal.',reward:5_000,claimed:activePromoClaims.welcome,ready:true},
     {kind:'daily' as const,icon:'🔥',title:'Hadiah Harian',description:'Satu klaim setiap hari.',reward:1_000,claimed:activePromoClaims.daily===today,ready:true},
     {kind:'challenge' as const,icon:'🏆',title:'Tantangan 10 Permainan',description:`Mainkan 10 ronde berbayar hari ini · progres ${Math.min(10,dailyRounds)}/10.`,reward:500,claimed:activePromoClaims.challenge===today,ready:canClaimChallenge},
    ].map(offer=><div className="promo-card" key={offer.kind}><span>{offer.icon}</span><h3>{offer.title}</h3><p>{offer.description}</p><button className="secondary-btn" disabled={isAdmin||offer.claimed||!offer.ready} onClick={()=>claimPromo(offer.kind)}>{offer.claimed?'Sudah diklaim':!offer.ready?'Belum tersedia':`Klaim Rp${offer.reward.toLocaleString('id-ID')}`}</button></div>)}</div></section>}
    {view==='Level'&&<LevelView profile={activePlayerProfile}/>}
    {view==='Leaderboard'&&<LeaderboardView profiles={playerProfiles} currentUsername={activePlayerName}/>}
    {view==='Riwayat'&&<section className="page-section"><div className="page-heading"><div><div className="eyebrow">ACCOUNT ACTIVITY</div><h1>Aktivitas Saldo Game</h1><p>Riwayat taruhan tersimpan di masing-masing game.</p></div></div><div className="table-card"><div className="table-head"><b>Top up dan perubahan saldo terbaru</b><span>{tx.length} catatan</span></div>{tx.length?tx.map(t=><div className="tx-row" key={t.id}><div className={`tx-icon ${t.kind}`}>{t.kind==='in'?<Plus size={16}/>:<Minus size={16}/>}</div><div className="tx-text"><b>{t.label}</b><small>{t.time}</small></div><strong className={t.kind==='in'?'green':'red'}>{t.kind==='in'?'+':'−'}{money(t.amount)}</strong></div>):<div className="empty"><History size={28}/><b>Belum ada aktivitas</b><span>Top up dan perubahan saldo game akan muncul di sini.</span></div>}</div></section>}
    {view==='Akun'&&<section className="page-section"><div className="page-heading"><div><div className="eyebrow">PLAYER PROFILE</div><h1>Akun</h1><p>Profil dan pengaturan akun game.</p></div></div><div className="account-card"><div className="avatar big">{user?.username?.slice(0,1).toUpperCase()||'G'}</div><div><h2>{user?.username||'Guest'}</h2><p>{user?(isAdmin?'OWNER / TEST MODE':'PLAYER GAME'):'Belum login'}</p>{!isAdmin&&activePlayerProfile&&<div className="player-rank-summary"><b>{activePlayerProfile.rank}</b><span>LEVEL {activePlayerProfile.level} · {activePlayerProfile.xp%100}/100 XP · {activePlayerProfile.roundsPlayed} ronde berbayar</span></div>}</div><div className="account-balance"><small>SALDO GAME</small><b>{money(walletBalance)}</b></div></div><div className="account-actions"><button className="secondary-btn" onClick={()=>setModal('topup')}><Wallet size={16}/> Top Up Saldo</button><button className="secondary-btn" onClick={()=>{setWithdrawAmount(Math.min(10000,walletBalance));setModal('withdraw')}}><Minus size={16}/> Tarik Saldo</button><button className="secondary-btn" onClick={resetBalance}><RotateCcw size={16}/> Reset saldo</button>{user?<button className="danger-btn" onClick={logout}><LogOut size={16}/> Keluar</button>:<button className="primary-btn" onClick={()=>setModal('login')}>Masuk / Registrasi</button>}</div></section>}
    {view==='Admin'&&isAdmin&&<AdminView games={games} setGames={setGames} balance={walletBalance} setBalance={setWalletBalance} forceMode={forceMode} setForceMode={setForceMode} gameQASettings={gameQASettings} setGameQASettings={setGameQASettings} testLog={testLog} setTestLog={setTestLog} announcement={announcement} setAnnouncement={setAnnouncement} resetBalance={resetBalance}/>}
   </main>
  </div>
  <footer className="mobile-footer"><button onClick={()=>setView('Beranda')}><Home size={18}/>Home</button><button onClick={()=>setView('Semua Game')}><Gamepad2 size={18}/>Games</button><button onClick={()=>setModal('topup')}><Wallet size={18}/>Top Up</button><button onClick={()=>setView('Akun')}><Users size={18}/>Akun</button></footer>
  <AnimatePresence>{modal&&<Modal title={modal==='login'?'Masuk ke DAMM PROJECT':modal==='topup'?'Top Up Saldo Game':modal==='withdraw'?'Tarik Saldo':'Informasi Game'} close={()=>{setModal(null);setAdCountdown(null)}}>
   {modal==='login'?<div className="modal-form"><p>Masuk dengan akun game lokal. Tidak ada pembayaran atau verifikasi identitas.</p><label>Username<input value={loginName} onChange={e=>setLoginName(e.target.value)} placeholder="Masukkan username"/></label><label>Password<input type="password" value={loginPass} onChange={e=>setLoginPass(e.target.value)} placeholder="Masukkan password"/></label><button className="primary-btn full" onClick={login}>Masuk</button><small>Akun owner dikenali otomatis dari password yang terdaftar. Ini bukan autentikasi produksi.</small></div>:modal==='topup'?<div className="modal-form"><DepositForm topup={topup} setTopup={setTopup} balance={walletBalance} quota={depositQuota} adCountdown={adCountdown} startDemoAd={startDemoAd} onSubmit={doTopup} canDeposit={canDeposit}/></div>:modal==='withdraw'?<div className="modal-form"><p>Tarik saldo hanya mengurangi kredit game dan mencatat aktivitas; tidak ada uang yang dikirim atau dibayarkan.</p><label>Jumlah saldo yang dikurangi<input type="number" min="1" max={walletBalance} step="1000" value={withdrawAmount} onChange={event=>setWithdrawAmount(Math.max(0,Math.floor(Number(event.target.value)||0)))}/></label><div className="confirm-line"><span>Sisa saldo game</span><b>{money(Math.max(0,walletBalance-withdrawAmount))}</b></div><button className="primary-btn full" disabled={withdrawAmount<=0||withdrawAmount>walletBalance} onClick={doWithdraw}>Konfirmasi Tarik Saldo</button></div>:<div className="modal-form"><div className="notice-icon"><Shield size={24}/></div><p>DAMM PROJECT adalah game hiburan. Saldo dan hadiah merupakan kredit game lokal, tidak dapat dibeli dengan uang, ditransfer, atau dicairkan.</p><button className="primary-btn full" onClick={()=>setModal(null)}>Mengerti</button></div>}
  </Modal>}</AnimatePresence>
 </div>
}

function HomeView({games,gameQASettings,openGame,toggleFav,favorites,setView,setCategory,balance}:{games:Game[],gameQASettings:GameQASettings,openGame:(g:Game)=>void,toggleFav:(id:number)=>void,favorites:number[],setView:(v:string)=>void,setCategory:(v:string)=>void,balance:number}) {
 const recentlyPlayed=useMemo(()=>readRecentlyPlayedGames(games,localStorage,6),[games])
 return <div className="home-view">
  <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="live-dot"/> SLOT GAME EXPERIENCE</div><h1>Enter the world of<br/><em>DAMM PROJECT.</em></h1><p>Jelajahi game slot dengan tema, fitur, musik, dan mekanisme yang terus dikembangkan.</p><div className="hero-buttons"><button className="primary-btn" onClick={()=>setView('Semua Game')}><Gamepad2 size={17}/> Jelajahi Game</button><button className="glass-btn" onClick={()=>setView('Promosi')}>Lihat Promosi <ArrowUpRight size={15}/></button></div><div className="hero-stats"><div><b>{games.length}</b><span>GAME TERSEDIA</span></div><div><b>100%</b><span>KREDIT GAME</span></div><div><b>24/7</b><span>MAIN KAPAN SAJA</span></div></div></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-orb"><span>DP</span><b>JACKPOT</b><strong>GAME</strong></div><div className="float-chip chip-a"><Zap size={15}/> TEST MODE</div><div className="float-chip chip-b"><Crown size={15}/> GAME REWARDS</div></div></section>
  <div className="jackpot-strip"><div className="jackpot-title"><Crown size={17}/> JACKPOT GAME</div>{[['MEGA JACKPOT','Rp 125.500.000'],['SUPER JACKPOT','Rp 45.750.000'],['DAILY JACKPOT','Rp 8.250.000']].map(([a,b])=><div className="jackpot-item" key={a}><small>{a}</small><b>{b}</b></div>)}</div>
  <section className="home-play-history"><div className="home-play-history-heading"><div><div className="eyebrow">LANJUTKAN BERMAIN</div><h2>Game terakhir dimainkan</h2></div><span>{recentlyPlayed.length} game</span></div>{recentlyPlayed.length?<div className="recently-played-games">{recentlyPlayed.map(entry=>{const game=games.find(item=>item.id===entry.gameId);if(!game)return null;return <button className="recently-played-game" type="button" key={entry.gameId} onClick={()=>openGame(game)}><span className="recently-played-cover"><GameCover gameId={game.id} title={game.name}/></span><span className="recently-played-info"><b>{game.name}</b><small>Terakhir dimainkan · {entry.lastPlayed}</small><em className={entry.lastOutcome}>{entry.lastOutcome==='win'?'Menang terakhir':entry.lastOutcome==='loss'?'Kalah terakhir':'Seri terakhir'}</em></span><ArrowUpRight size={16}/></button>})}</div>:<p className="home-play-history-empty">Game yang kamu mainkan akan muncul di sini.</p>}</section>
  <section className="section-block"><div className="section-title"><div><div className="eyebrow">HANDPICKED FOR YOU</div><h2>Game Unggulan</h2></div><button className="text-link" onClick={()=>setView('Semua Game')}>Lihat semua <ArrowUpRight size={15}/></button></div><div className="game-grid featured">{games.slice(0,4).map(g=><GameCard key={g.id} game={g} rtp={gameQASettings[g.id]?.simulatedRtp??defaultGameQASettings[g.id].simulatedRtp} open={()=>openGame(g)} fav={favorites.includes(g.id)} toggleFav={()=>toggleFav(g.id)}/>)}</div></section>
  <section className="section-block"><div className="section-title"><div><div className="eyebrow">EXPLORE COLLECTIONS</div><h2>Kelompok Game</h2></div></div><div className="category-tiles">{[['SL','Slot'],['AR','Arcade'],['KA','Kartu'],['LR','Lomba Lari'],['MA','Mancing'],['CR','Crypto Demo'],['BO','Taruhan Bola'],['TG','Togel Demo'],['FU','Futsal']].map(([e,c])=><button className="category-tile" key={c} onClick={()=>{setCategory(c);setView('Semua Game')}}><span>{e}</span><b>{c}</b><ArrowUpRight size={14}/></button>)}</div></section>
  <section className="mini-stats"><div><Users/><span>Player online</span><b>1 <small>(sesi lokal)</small></b></div><div><Activity/><span>Total spin hari ini</span><b>0</b></div><div><Wallet/><span>Saldo Game</span><b>{money(balance)}</b></div></section>
  <div className="ad-banner"><div><span>IKLAN SIMULASI</span><h3>Temukan pengalaman bermain yang berbeda.</h3><p>Area promosi demo — tidak mewakili sponsor atau layanan sungguhan.</p></div><div className="ad-art">✦</div></div>
 </div>
}
function LeaderboardView({profiles,currentUsername}:{profiles:PlayerProfiles,currentUsername:string|null}) {
 const players=sortPlayerLeaderboard(profiles,20)
 return <section className="page-section">
  <div className="page-heading"><div><div className="eyebrow">PAPAN PERINGKAT</div><h1>Leaderboard Pemain</h1><p>Diurutkan berdasarkan saldo game, lalu level.</p></div><span className="catalog-count">{players.length} PEMAIN</span></div>
  <div className="leaderboard-notice"><Shield size={15}/> Papan peringkat ini hanya tersimpan di browser/perangkat ini, bukan data online bersama.</div>
  <div className="table-card leaderboard-card"><div className="table-head"><b>Pemain dengan saldo tertinggi</b><span>Saldo · Pangkat · Level</span></div>
   {players.length?players.map((profile,index)=><div className={`leaderboard-row ${playerProfileKey(profile.username)===playerProfileKey(currentUsername??'')?'current':''}`} key={playerProfileKey(profile.username)}>
    <span className={`leaderboard-position ${index<3?'top':''}`}>{index+1}</span>
    <div className="leaderboard-player"><b>{profile.username}</b><small>{profile.rank} · Level {profile.level} · {profile.xp} XP</small></div>
    <strong>{money(profile.balance)}</strong>
   </div>):<div className="empty"><Trophy size={28}/><b>Belum ada pemain</b><span>Progress pemain akan muncul setelah ronde dimainkan.</span></div>}
  </div>
 </section>
}
function LevelView({profile}:{profile:PlayerProfile|undefined}) {
 const level=profile?.level??1
 const xp=profile?.xp??0
 const nextRank=PLAYER_RANKS.find(rank=>rank.level>level)
 const xpToNextRank=nextRank?Math.max(0,(nextRank.level-1)*XP_PER_LEVEL-xp):0
 return <section className="page-section">
  <div className="page-heading"><div><div className="eyebrow">LEVEL & HADIAH</div><h1>Progres Pemain</h1><p>Setiap ronde berbayar memberi 10 XP; level bertambah setiap 100 XP.</p></div></div>
  <div className="level-summary-card"><div><small>LEVEL SAAT INI</small><strong>{level}</strong><b>{profile?.rank??'Pemula'}</b></div><div className="level-progress-copy"><span>{xp} XP total · {xp%XP_PER_LEVEL}/{XP_PER_LEVEL} XP ke level berikutnya</span><div className="level-progress-track" role="progressbar" aria-valuenow={xp%XP_PER_LEVEL} aria-valuemin={0} aria-valuemax={XP_PER_LEVEL}><i style={{width:`${xp%XP_PER_LEVEL}%`}}/></div><small>{nextRank?`${xpToNextRank} XP lagi menuju ${nextRank.title} (Level ${nextRank.level}).`:'Pangkat tertinggi tercapai; XP dan level tetap bertambah.'}</small></div></div>
  <div className="level-rank-grid">{PLAYER_RANKS.map((rank,index)=>{
   const unlocked=level>=rank.level
   const next=nextRank?.id===rank.id
   return    <article className={`level-rank-card ${unlocked?'unlocked':''} ${next?'next':''}`} key={rank.id}>
    <span className="level-rank-number">LEVEL {rank.level}</span><h2>{rank.title}</h2>
    <strong>{rank.reward?`Bonus Rp${rank.reward.toLocaleString('id-ID')}`:'Tanpa bonus saldo'}</strong>
    <p>{rank.reward?'Hadiah promosi satu kali saat pangkat dicapai.':'Pangkat awal untuk semua pemain.'}</p>
    <small>{unlocked?'Sudah dicapai':next?`${xpToNextRank} XP menuju pangkat ini`:`Terbuka di Level ${rank.level}`}</small>
   </article>
  })}</div>
  <p className="level-benefit-note">Semua level memberi progres XP, tetapi bonus saldo hanya diberikan satu kali pada level pangkat yang tercantum. Ronde gratis tidak memberi XP. Data progres tersimpan lokal di browser ini.</p>
 </section>
}
function DepositForm({topup,setTopup,balance,quota,adCountdown,startDemoAd,onSubmit,canDeposit}:{topup:number,setTopup:(value:number)=>void,balance:number,quota:DepositQuota,adCountdown:number|null,startDemoAd:()=>void,onSubmit:()=>void,canDeposit:boolean}) {
 const remaining=Math.max(0,FREE_DAILY_DEPOSITS-quota.freeUsed)
 const creditRemaining=Math.max(0,FREE_DAILY_CREDIT_LIMIT-quota.creditUsed)
 const acceptedTopup=Math.min(topup,MAX_TOPUP_CREDIT,creditRemaining)
 return <>
  <p>Top up menambahkan kredit lokal saja. Maksimal {FREE_DAILY_DEPOSITS} kali gratis per hari, sampai {money(MAX_TOPUP_CREDIT)} per transaksi; jatah reset pukul 00.00 waktu lokal.</p>
  <div className="deposit-quota"><b>Top up gratis hari ini: {quota.freeUsed}/{FREE_DAILY_DEPOSITS}</b><span>Sisa kredit harian: {money(creditRemaining)} · reset pukul 00.00 waktu lokal.</span>{quota.adCredits>0&&<strong>{quota.adCredits} kredit top up dari iklan demo tersedia</strong>}</div>
  <div className="amount-grid">{[5000,10000,25000,50000].map(value=><button type="button" key={value} disabled={value>creditRemaining} className={topup===value?'amount active':'amount'} onClick={()=>setTopup(value)}>{money(value)}</button>)}</div>
  <div className="confirm-line"><span>Top up sekarang · saldo setelahnya</span><b>{money(acceptedTopup)} · {money(balance+acceptedTopup)}</b></div>
  {creditRemaining===0&&<div className="rewarded-ad-gate"><b>Batas top up harian tercapai</b><span>Top up gratis akan tersedia kembali pukul 00.00 waktu lokal.</span></div>}
  {creditRemaining>0&&remaining===0&&quota.adCredits===0&&<div className="rewarded-ad-gate"><b>Jatah top up gratis habis</b><span>Tonton iklan demo untuk membuka satu top up tambahan, tetap dalam batas harian.</span><button type="button" className="secondary-btn full" onClick={startDemoAd} disabled={adCountdown!==null}>{adCountdown===null?'Tonton iklan demo (5 detik)':`Iklan demo berlangsung · ${adCountdown} detik`}</button><small>Iklan ini hanya simulasi dan tidak menghasilkan pendapatan.</small></div>}
  <button className="primary-btn full" type="button" onClick={onSubmit} disabled={!canDeposit}>Top Up Saldo</button>
 </>
}
function GameCard({game,rtp,open,fav,toggleFav}:{game:Game,rtp:number,open:()=>void,fav:boolean,toggleFav:()=>void}) {
 const collectionGame=getCollectionGame(game.id)
 const bannerSource=collectionGame?`/banners/collection-${collectionGame.kind}.svg`:`/banners/game-${game.id}.${game.id>=23?'svg':'png'}`
 const titleLengthClass=game.name.length>24?'extra-long':game.name.length>20?'long':game.name.length>15?'medium':'short'
 const playerTargetRtp=Math.min(rtp,MAX_PLAYER_RTP)
 return <motion.article whileHover={{y:-4}} className="game-card"><button className="game-open" onClick={open}><div className={`game-art ${game.color}`}><img className="game-banner" src={bannerSource} alt="" loading="lazy"/><div className="art-glow"/><small>{game.style}</small><span className={`game-banner-title ${titleLengthClass}`}>{game.name}</span></div><div className="game-card-info"><b>{game.name}</b><span>{gameGroup(game)} · {game.category} · {game.status==='Playable'?'Playable':game.status==='Preview'?'Preview':'Tahap berikutnya'}</span><small className="game-rtp-label">RTP PEMAIN · MAKS {playerTargetRtp}%</small></div></button><button className={`fav-btn ${fav?'selected':''}`} onClick={toggleFav} aria-label="Favorit"><Star size={16} fill={fav?'currentColor':'none'}/></button><span className={`status-label ${game.status!=='Coming soon'?'ready':''}`}>{game.status==='Playable'?'PLAYABLE':game.status==='Preview'?'PREVIEW':'COMING SOON'}</span></motion.article>
}
function Modal({title,close,children}:{title:string,close:()=>void,children:React.ReactNode}) {
 return <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={close}><motion.div className="modal" initial={{y:20,opacity:0,scale:.98}} animate={{y:0,opacity:1,scale:1}} exit={{y:20,opacity:0}} onClick={e=>e.stopPropagation()}><div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={close}><X size={18}/></button></div>{children}</motion.div></motion.div>
}
function AdminView({games,setGames,balance,setBalance,forceMode,setForceMode,gameQASettings,setGameQASettings,testLog,setTestLog,announcement,setAnnouncement,resetBalance}:{games:Game[],setGames:(g:Game[])=>void,balance:number,setBalance:React.Dispatch<React.SetStateAction<number>>,forceMode:string,setForceMode:(s:string)=>void,gameQASettings:GameQASettings,setGameQASettings:(settings:GameQASettings|((previous:GameQASettings)=>GameQASettings))=>void,testLog:string[],setTestLog:(f:(p:string[])=>string[])=>void,announcement:string,setAnnouncement:(s:string)=>void,resetBalance:()=>void}) {
 const [tab,setTab]=useState('Overview')
 const [amount,setAmount]=useState(10000)
 const [newNotice,setNewNotice]=useState(announcement)
 const [selectedGameId,setSelectedGameId]=useState(games[0]?.id??1)
 const qa=gameQASettings[selectedGameId]??defaultGameQASettings[selectedGameId]
 const selectedGame=games.find(game=>game.id===selectedGameId)
 const updateGameQA=(patch:Partial<QASettings>)=>setGameQASettings(previous=>({...previous,[selectedGameId]:{...previous[selectedGameId],...patch}}))
 const resetSelectedGameQA=()=>{setGameQASettings(previous=>({...previous,[selectedGameId]:defaultGameQASettings[selectedGameId]}));record(`Pengaturan RNG ${selectedGame?.name??selectedGameId} direset`)}
 const resetAllGameQA=()=>{setGameQASettings(defaultGameQASettings);setForceMode('Normal');record('Pengaturan RNG semua game direset')}
 const tabs=[['Overview',ChartNoAxesCombined],['Game Management',Gamepad2],['Saldo Game',Wallet],['Test Mode',SlidersHorizontal],['Announcement',Megaphone]] as const
 const record=(s:string)=>setTestLog(p=>[`${new Date().toLocaleTimeString('id-ID')} — ${s}`,...p].slice(0,50))
 return <section className="page-section admin-page"><div className="page-heading"><div><div className="eyebrow"><Shield size={13}/> OWNER CONTROL CENTER</div><h1>Dashboard Admin</h1><p>Kontrol pengelolaan simulator dan pengujian lokal.</p></div><span className="owner-badge"><Shield size={14}/> OWNER ACCESS</span></div>
  <div className="admin-tabs">{tabs.map(([t,I])=><button key={t} onClick={()=>setTab(t)} className={tab===t?'active':''}><I size={15}/>{t}</button>)}</div>
  {tab==='Overview'&&<><div className="metric-grid">{[['Pengguna demo','1','Users'],['Player online','1','Activity'],['Total spin','0','Zap'],['Game terdaftar',String(games.length),'Gamepad2']].map(([a,b,c])=><div className="metric-card" key={a}><span>{a}</span><b>{b}</b><small>SIMULASI LOKAL</small></div>)}</div><div className="admin-panel"><h3>Ringkasan sistem</h3><div className="admin-info-row"><span>Saldo akun aktif</span><b>{money(balance)}</b></div><div className="admin-info-row"><span>Mode hasil permainan</span><b>{forceMode}</b></div><div className="admin-info-row"><span>Status backend</span><b className="orange-text">LOCAL STORAGE / BELUM TERHUBUNG</b></div><p className="subtle">Statistik ini berasal dari sesi dan penyimpanan browser lokal, bukan statistik pemain lintas perangkat.</p></div></>}
  {tab==='Game Management'&&<div className="admin-panel"><h3>Pengelolaan katalog</h3><p className="subtle">Status Playable dikunci sampai engine lulus QA. Prototype tersedia untuk seluruh {games.length} game, tetapi belum dinyatakan selesai.</p>{games.map(g=><div className="manage-game" key={g.id}><span className="manage-emoji"><GameCover gameId={g.id} title={g.name}/></span><div><b>{g.name}</b><small>{gameGroup(g)} · {g.style} · {g.category}</small></div><select value={g.status} onChange={e=>{setGames(games.map(x=>x.id===g.id?{...x,status:e.target.value as Game['status']}:x));record(`Status game ${g.name} → ${e.target.value}`)}}><option>Preview</option><option>Coming soon</option></select></div>)}</div>}
  {tab==='Saldo Game'&&<div className="admin-panel"><h3>Kontrol saldo game owner</h3><div className="balance-admin"><span>Saldo owner pada sesi ini</span><b>{money(balance)}</b></div><div className="inline-form"><input type="number" min="0" value={amount} onChange={e=>setAmount(Math.max(0,Number(e.target.value)))}/><button className="primary-btn" onClick={()=>{setBalance(balance+amount);record(`Tambah saldo owner ${money(amount)}`)}}>Tambah</button><button className="secondary-btn" onClick={()=>{setBalance(Math.max(0,balance-amount));record(`Kurangi saldo owner ${money(amount)}`)}}>Kurangi</button><button className="secondary-btn" onClick={()=>{setBalance(current=>current+1_000_000_000);record('Tambah saldo owner Rp1.000.000.000')}}>Tambah Rp1.000.000.000 untuk Owner</button></div><button className="danger-btn" onClick={()=>{resetBalance();record('Reset saldo owner ke Rp100.000')}}>Reset ke Rp100.000</button><p className="subtle">Saldo owner terpisah dari saldo player dan hanya berlaku selama sesi. Saat owner keluar, saldonya dihapus. Kredit player tersimpan terpisah di browser ini.</p></div>}
  {tab==='Test Mode'&&<div className="admin-panel">
   <div className="test-warning"><Shield size={18}/><div><b>TEST MODE — SIMULASI TERBUKA</b><p>Setiap game memiliki RNG dan RTP target tersendiri. Pengaturan berlaku untuk akun player di browser ini; akun owner tidak terkena filter peluang. Belum ada backend untuk mengatur pemain jarak jauh.</p></div></div>
   <label className="field-label">Pilih game untuk diatur<select value={selectedGameId} onChange={e=>setSelectedGameId(Number(e.target.value))}>{games.map(game=><option key={game.id} value={game.id}>{game.name}</option>)}</select></label>
   <label className="field-label">Override hasil untuk akun player<select value={forceMode} onChange={e=>{setForceMode(e.target.value);record(`Mode hasil player diubah menjadi ${e.target.value}`)}}><option>Normal</option><option>Force Win (QA)</option><option>Force Lose (QA)</option></select></label>
   <label className="field-label">Peluang payout setelah kombinasi menang · {qa.winChance}%<input type="range" min="0" max="100" value={qa.winChance} onChange={e=>updateGameQA({winChance:Number(e.target.value)})}/></label>
   <label className="field-label">{isArcadeGroupGame(selectedGameId)?'Pengali Admin Arcade':'Multiplier QA'} · x{qa.multiplier}<select value={qa.multiplier} onChange={e=>updateGameQA({multiplier:Number(e.target.value)})}>{qaMultiplierOptions(isArcadeGroupGame(selectedGameId)).map(v=><option key={v} value={v}>{v===1000?'x1000 · Admin Arcade':`x${v}`}</option>)}</select></label>
   {isArcadeGroupGame(selectedGameId)&&<p className="subtle">Pengali x1000 hanya tersedia untuk owner pada game kelompok Arcade, termasuk Futsal; player tidak menerima x1000.</p>}
   <label className="field-label">Target Scatter untuk Free Spins<select value={qa.scatterTarget} onChange={e=>updateGameQA({scatterTarget:Number(e.target.value)})}>{[3,4,5].map(v=><option key={v} value={v}>{v} Scatter</option>)}</select></label>
   <label className="field-label">Peluang Scatter per simbol · {qa.scatterChance}%<input type="range" min="0" max="15" step="0.1" value={qa.scatterChance} onChange={e=>updateGameQA({scatterChance:Number(e.target.value)})}/></label>
   <label className="field-label">Frekuensi bonus QA · {qa.bonusFrequency}%<input type="range" min="0" max="100" value={qa.bonusFrequency} onChange={e=>updateGameQA({bonusFrequency:Number(e.target.value)})}/></label>
   <label className="field-label">RTP target game · {qa.simulatedRtp}%<input type="range" min="50" max="100" value={qa.simulatedRtp} onChange={e=>updateGameQA({simulatedRtp:Number(e.target.value)})}/></label>
   <p className="subtle">RTP di lobby adalah target simulasi yang memengaruhi faktor payout, bukan hasil RTP terukur. Setiap slider di atas hanya mengubah game yang dipilih.</p>
   <div className="inline-form"><button className="secondary-btn" onClick={()=>record(`QA ${selectedGame?.name??selectedGameId}: payout ${qa.winChance}%, x${qa.multiplier}, ${qa.scatterTarget} Scatter, peluang Scatter ${qa.scatterChance}%, bonus ${qa.bonusFrequency}%, RTP target ${qa.simulatedRtp}%`)}>Catat pengaturan game</button><button className="secondary-btn" onClick={resetSelectedGameQA}>Reset game ini</button><button className="secondary-btn" onClick={resetAllGameQA}>Reset semua game</button></div>
   <div className="log-list"><b>TEST LOG</b>{testLog.length?testLog.map((l,i)=><p key={i}>{l}</p>):<p className="subtle">Belum ada aktivitas test.</p>}</div>
  </div>}
  {tab==='Announcement'&&<div className="admin-panel"><h3>Pengumuman lobby</h3><label className="field-label">Teks pengumuman<textarea value={newNotice} onChange={e=>setNewNotice(e.target.value)}/></label><button className="primary-btn" onClick={()=>{setAnnouncement(newNotice);record('Pengumuman lobby diperbarui')}}>Publikasikan ke lobby</button></div>}
 </section>
}
