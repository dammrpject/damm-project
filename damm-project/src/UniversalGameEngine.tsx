import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { FastForward, Volume2, VolumeX, Play, Pause, Info, Sparkles, Zap, Wallet } from 'lucide-react'
import { ENGINE_PROFILES } from './engineCatalog'
import SymbolArt from './SymbolArt'
import GameHistory from './GameHistory'
import { useGameHistory } from './useGameHistory'
import { shouldForceLossForGame } from './gameHistoryStore.js'
import { MAX_GAME_BET } from './betLimits.js'
import { evaluateWaysBoards, symbolValueFactor, randomizePayout, pickRandom, randomUnit, randomIndex, resolveTumbleBoard, winningPatternCells, preserveScatterPositions, scatterFreeSpinAward, shouldContinueAutoSpin, limitScatterCount, paytableFactor, calculateTumbleWin, cascadeMultiplierForStep, scatterWinTierForTotal, accumulateScatterWin, shouldPayCandidateWin, makeLosingBoard, estimateSymbolPayout, displayRtpPercent, MAX_NORMAL_MULTIPLIER, MAX_SCATTER_MULTIPLIER } from './engineMath.js'

type QA={multiplier:number;scatterTarget:number;bonusFrequency:number;simulatedRtp:number;winChance:number;scatterChance:number}
type Props={gameId:number;balance:number;setBalance:(n:number|((v:number)=>number))=>void;forceMode:string;qa:QA;isAdmin:boolean;onSpinLog:(s:string)=>void}
const money=(n:number)=>'Rp '+Math.max(0,n).toLocaleString('id-ID')
const random=(items:string[])=>pickRandom(items)
const SCATTER_LOADING_MS=1200
const MIN_BET=500,MAX_BET=MAX_GAME_BET,BET_DECREASE_STEP=500,BET_INCREASE_STEP=5000
const symbolNames:Record<string,string>={DRAGON:'Naga',JADE:'Giok',GEM:'Permata',BLOSSOM:'Bunga',GOLD:'Emas',TILE:'Ubin',BAMBOO:'Bambu',PHOENIX:'Burung Api',WIND:'Angin',MOON:'Bulan',BOLT:'Petir',CROWN:'Mahkota',TEMPLE:'Kuil',SHIELD:'Perisai',URN:'Guci',STORM:'Badai',TRIDENT:'Trisula',CRYSTAL:'Kristal',STRAWBERRY:'Stroberi',LEMON:'Lemon',GRAPE:'Anggur',MELON:'Melon',CANDY:'Permen',LOLLIPOP:'Lolipop',CHERRY:'Ceri',PINEAPPLE:'Nanas',TIGER:'Harimau',RED_ENVELOPE:'Angpao',COIN:'Koin',BELL:'Lonceng',LANTERN:'Lentera',STAR:'Bintang',VIOLET:'Violet',BUTTERFLY:'Kupu-kupu',ORB:'Bola Langit',SPARK:'Percikan',COMET:'Komet',FISH:'Ikan',TROPIC_FISH:'Ikan Tropis',CRAB:'Kepiting',SQUID:'Cumi-cumi',ANCHOR:'Jangkar',ROD:'Pancing',PUFFER:'Ikan Buntal',PUPPY:'Anak Anjing',BONE:'Tulang',PAW:'Tapak',BALL:'Bola',KENNEL:'Kandang',COLLAR:'Kalung',NEKO:'Kucing Keberuntungan',WIND_BELL:'Lonceng Angin',TEA:'Teh',LOTUS:'Teratai',GOLD_BAG:'Kantong Emas',HORSE:'Kuda',CACTUS:'Kaktus',REVOLVER:'Revolver',DESERT:'Gurun',FLAME:'Api',PAGODA:'Pagoda',TALISMAN:'Jimat',OUTLAW:'Bandit'}
const symbolTitle=(s:string)=>symbolNames[s]??s.replace(/_/g,' ')
const mechanicTitle='RUNTUH DARI KIRI'
const gameLanguage:Record<number,{subtitle:string;intro:string;bonusName:string;feature:string;paytable:string[]}>={
  1:{subtitle:'Koleksi Kuil Giok',intro:'Cocokkan simbol dari tiga gulungan paling kiri untuk memicu runtuhan berantai.',bonusName:'Putaran Gratis Giok',feature:'Simbol runtuh + Wild meluas',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  2:{subtitle:'Gulungan Giok Kekaisaran',intro:'Rangkai simbol dari kiri untuk membuka putaran bonus kekaisaran.',bonusName:'Putaran Kekaisaran',feature:'Runtuhan bertahap + peningkatan Wild',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  3:{subtitle:'Badai Para Dewa',intro:'Rangkai simbol dari tiga gulungan paling kiri dan tingkatkan pengali badai.',bonusName:'Putaran Badai',feature:'Simbol runtuh + pengali badai acak',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  4:{subtitle:'Karnaval Permen',intro:'Cocokkan permen dari tiga gulungan paling kiri dan tumbuhkan pengali runtuhannya.',bonusName:'Putaran Hujan Gula',feature:'Permen + titik pengali bertumbuh',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  5:{subtitle:'Festival Bambu Emas',intro:'Cocokkan simbol dari tiga gulungan paling kiri dan panggil Harimau Beruntung.',bonusName:'Putaran Keberuntungan',feature:'Runtuhan simbol + Wild harimau',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  6:{subtitle:'Alam Harapan Langit',intro:'Bentuk rangkaian dari kiri dan isi energi harapan melalui runtuhan.',bonusName:'Putaran Harapan',feature:'Rangkaian runtuh + pengali langit',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  7:{subtitle:'Ekspedisi Pemancing',intro:'Cocokkan simbol laut dari tiga gulungan paling kiri untuk memicu runtuhan.',bonusName:'Bonus Tangkapan Besar',feature:'Simbol laut + fitur pemancing',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  8:{subtitle:'Gulungan Kandang Kerajaan',intro:'Cocokkan simbol dari tiga gulungan paling kiri untuk membuka hadiah tapak.',bonusName:'Putaran Tapak Ajaib',feature:'Runtuhan simbol + Wild tapak',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  9:{subtitle:'Galaksi Permen',intro:'Cocokkan permen dari kiri dan tumbuhkan pengali nebula di setiap runtuhan.',bonusName:'Putaran Nebula',feature:'Permen + pertumbuhan pengali',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  10:{subtitle:'Festival Taman Maneki',intro:'Ikuti kucing keberuntungan dalam rangkaian runtuhan dari kiri.',bonusName:'Putaran Taman Beruntung',feature:'Rangkaian runtuh + Wild kucing keberuntungan',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  11:{subtitle:'Perburuan Emas Bandit',intro:'Cocokkan simbol dari tiga gulungan paling kiri dan jelajahi perbatasan.',bonusName:'Putaran Demam Emas',feature:'Runtuhan + Wild perbatasan',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  12:{subtitle:'Gudang Langit Timur',intro:'Buka gudang harta melalui rangkaian runtuhan dari kiri.',bonusName:'Putaran Gudang Naga',feature:'Runtuhan harta + Wild naga',paytable:['3 kolom cocok','4 kolom cocok','5+ kolom cocok']},
  13:{subtitle:'Pelayaran Surgawi',intro:'Jelajahi rasi bintang dan kumpulkan hadiah astral.',bonusName:'Putaran Astral',feature:'Jejak komet + runtuhan hujan bintang',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  14:{subtitle:'Kerajaan Terumbu',intro:'Selami terumbu bercahaya untuk menemukan harta laut.',bonusName:'Putaran Terumbu',feature:'Arus laut + runtuhan mutiara',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  15:{subtitle:'Teluk Bajak Laut',intro:'Ikuti peta menuju harta karun tersembunyi di gurun.',bonusName:'Putaran Bendera Hitam',feature:'Wild bandit + runtuhan emas',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  16:{subtitle:'Pemberontakan Robot',intro:'Nyalakan sirkuit neon dan picu rangkaian futuristik.',bonusName:'Putaran Sirkuit',feature:'Muatan neon + runtuhan sirkuit',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  17:{subtitle:'Hutan Ajaib',intro:'Susuri hutan bulan yang dipenuhi bunga ajaib.',bonusName:'Putaran Hutan Bulan',feature:'Wild teratai + runtuhan bunga',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  18:{subtitle:'Gudang Gunung Berapi',intro:'Bangkitkan harta cair dari kawah gunung berapi.',bonusName:'Putaran Magma',feature:'Wild magma + runtuhan harta cair',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  19:{subtitle:'Mahkota Beku',intro:'Temukan istana es di bawah cahaya aurora.',bonusName:'Putaran Aurora',feature:'Wild kristal + runtuhan aurora',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  20:{subtitle:'Relik Firaun',intro:'Buka kuil matahari dan temukan relik kuno.',bonusName:'Putaran Kuil Matahari',feature:'Wild relik + runtuhan pasir emas',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  21:{subtitle:'Jalan Raya Neon',intro:'Balapan melewati malam neon untuk mengejar bintang.',bonusName:'Putaran Turbo',feature:'Wild turbo + runtuhan kecepatan tinggi',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
  22:{subtitle:'Rumah Tengah Malam',intro:'Ungkap rahasia rumah tua di tengah malam.',bonusName:'Putaran Tengah Malam',feature:'Wild bulan berhantu + runtuhan manor',paytable:['3 simbol cocok','4 simbol cocok','5+ simbol cocok']},
}

export default function UniversalGameEngine({gameId,balance,setBalance,forceMode,qa,isAdmin,onSpinLog}:Props){
 const p=ENGINE_PROFILES[gameId]||ENGINE_PROFILES[1]
 const language=gameLanguage[p.gameId]
 const {history,recordGame,storageError,resultCounts}=useGameHistory(gameId)
 const randomReelSymbol=(_value?:unknown,index=0)=>{const roll=randomUnit()*100,reel=index%p.cols,wildChance=isAdmin?7:3;if(roll<qa.scatterChance)return p.scatter;if(roll<qa.scatterChance+wildChance&&reel>=1&&reel<=4)return p.wild;return random(p.symbols.filter(s=>s!==p.scatter&&s!==p.wild))}
 const [bet,setBet]=useState(1000),[grid,setGrid]=useState<string[]>(()=>Array.from({length:p.rows*p.cols},randomReelSymbol))
 const [spinning,setSpinning]=useState(false),[auto,setAuto]=useState(false),[turbo,setTurbo]=useState(false),[sound,setSound]=useState(false),[betFocus,setBetFocus]=useState(false)
 const [message,setMessage]=useState('Pilih taruhan lalu tekan PUTAR.'),[lastWin,setLastWin]=useState(0),[free,setFree]=useState(0),[rounds,setRounds]=useState(0),[cascade,setCascade]=useState(0),[bonusOpen,setBonusOpen]=useState(false),[bonusSpins,setBonusSpins]=useState(0),[bonusRetrigger,setBonusRetrigger]=useState(false),[scatterLoading,setScatterLoading]=useState(false),[bonusResultStage,setBonusResultStage]=useState<'loading'|'show'|null>(null),[scatterTotalWin,setScatterTotalWin]=useState(0),[showPaytable,setShowPaytable]=useState(false),[selectedSymbol,setSelectedSymbol]=useState('')
 const [totalBet,setTotalBet]=useState(0),[totalWon,setTotalWon]=useState(0),[featureText,setFeatureText]=useState(language.feature),[featureBoost,setFeatureBoost]=useState(1),[winningCells,setWinningCells]=useState<number[]>([]),[activeWinSymbol,setActiveWinSymbol]=useState(''),[cascadeMultiplier,setCascadeMultiplier]=useState(1),[scatterCells,setScatterCells]=useState<number[]>([]),[dropping,setDropping]=useState(false),[dropOffsets,setDropOffsets]=useState<Record<number,string>>({})
 const freeRef=useRef(0),isFreeSpinRef=useRef(false),scatterBonusActiveRef=useRef(false),balanceRef=useRef(balance),scatterTotalWinRef=useRef(0)
 const audioRef=useRef<AudioContext|null>(null)
 const autoRef=useRef(false),spinRef=useRef(false),finishingRef=useRef(false),timerRef=useRef<number|undefined>(undefined)
 useEffect(()=>{finishingRef.current=false;spinRef.current=false;setGrid(Array.from({length:p.rows*p.cols},randomReelSymbol));setMessage('Pilih taruhan lalu tekan PUTAR.');setLastWin(0);setFree(0);freeRef.current=0;isFreeSpinRef.current=false;scatterBonusActiveRef.current=false;setCascade(0);setCascadeMultiplier(1);setAuto(false);setBetFocus(false);setRounds(0);setTotalBet(0);setTotalWon(0);setBet(1000);setWinningCells([]);setActiveWinSymbol('');setScatterCells([]);setDropping(false);setDropOffsets({});setBonusOpen(false);setBonusSpins(0);setBonusRetrigger(false);setScatterLoading(false);setBonusResultStage(null);setScatterTotalWin(0);scatterTotalWinRef.current=0;setSelectedSymbol('');setFeatureText(language.feature);setFeatureBoost(1);return()=>{if(timerRef.current)window.clearTimeout(timerRef.current)}},[gameId])
 useEffect(()=>{autoRef.current=auto},[auto]);useEffect(()=>{balanceRef.current=balance},[balance]);useEffect(()=>()=>{if(timerRef.current)window.clearTimeout(timerRef.current)},[])
 const rtp=displayRtpPercent(totalWon,totalBet)
 const paytable=useMemo(()=>p.paytable,[p])
 const payableSymbols=p.symbols.filter(symbol=>symbol!==p.wild&&symbol!==p.scatter)
 const symbolValue=(symbol:string)=>symbolValueFactor(symbol)
 const selectedSymbolPrice=selectedSymbol&&selectedSymbol!==p.scatter&&selectedSymbol!==p.wild?estimateSymbolPayout(bet,symbolValue(selectedSymbol),'tumble',paytable,qa.multiplier*featureBoost*(qa.simulatedRtp/100)):0
 const scatterWinTier=scatterWinTierForTotal(scatterTotalWin,bet)
 const displayedWin=free>0||(spinning&&isFreeSpinRef.current)||bonusResultStage?scatterTotalWin:lastWin
 const playSound=(kind:'spin'|'win'|'cascade'|'bonus'|'lose'='spin')=>{if(!sound)return;try{const Ctx=window.AudioContext||(window as any).webkitAudioContext;if(!audioRef.current)audioRef.current=new Ctx();const ctx=audioRef.current;if(ctx.state==='suspended')void ctx.resume();const patterns:Record<string,number[]>={spin:[180,240],win:[523,659,784],cascade:[440,554],bonus:[523,659,784,1047],lose:[220]};const notes=patterns[kind];notes.forEach((hz,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+i*.085;osc.type=kind==='spin'?'triangle':'sine';osc.frequency.setValueAtTime(hz,start);gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(kind==='bonus'?.055:.035,start+.018);gain.gain.exponentialRampToValueAtTime(.0001,start+.16);osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.17)})}catch{}}
 const wait=(ms:number)=>new Promise(resolve=>window.setTimeout(resolve,ms))
 const evaluateWays=(cells:string[])=>evaluateWaysBoards(cells,p.rows,p.cols,p.symbols,p.wild,p.scatter)
 const finishSpin=async()=>{
   if(finishingRef.current)return
   finishingRef.current=true
   const spinBet=isFreeSpinRef.current?0:bet
   const count=p.rows*p.cols,columnDelay=turbo?40:180,dropWait=(turbo?350:1100)+(p.cols-1)*columnDelay,cascadeDropWait=(turbo?350:1100)+(p.cols-1)*columnDelay;let next=Array.from({length:count},randomReelSymbol);const forcedWin=!isAdmin&&forceMode==='Force Win (QA)',qaForcedLose=!isAdmin&&forceMode==='Force Lose (QA)',balanceForcedLoss=!isAdmin&&forceMode==='Normal'&&shouldForceLossForGame(gameId,resultCounts),forcedLose=qaForcedLose||balanceForcedLoss,regularSymbols=p.symbols.filter(s=>s!==p.scatter&&s!==p.wild)
   if(forcedWin){const chosen=p.symbols.find(s=>s!==p.scatter&&s!==p.wild)||p.symbols[0];next=next.map((symbol,index)=>index%p.cols<3?chosen:symbol===p.scatter?random(regularSymbols):symbol);const scatterSlots=Math.min(qa.scatterTarget,Math.floor(count/3));for(let i=0;i<scatterSlots;i++){const row=i%p.rows,col=p.cols-1-Math.floor(i/p.rows);next[row*p.cols+col]=p.scatter}}
   if(!forcedWin&&!forcedLose){next=limitScatterCount(next,p.scatter,4,regularSymbols);if(randomUnit()*100<qa.bonusFrequency){const target=Math.min(Math.max(next.filter(symbol=>symbol===p.scatter).length,qa.scatterTarget),Math.floor(count/3));next=next.map(symbol=>symbol===p.scatter?random(regularSymbols):symbol);for(let i=0;i<target;i++)next[count-1-i]=p.scatter}}
   if(forcedLose)next=makeLosingBoard(p.symbols,p.rows,p.cols,p.wild,p.scatter,'tumble')
   let scatterCount=forcedLose?0:next.filter(s=>s===p.scatter).length
   // Each title has its own original feature modifier; QA overrides remain explicit test controls.
   let special=1,featureNote=p.feature
   if(gameId===1){if(next.includes('DRAGON')){special=1.25;featureNote='Resonansi Naga Liar +25% pada putaran ini'}}
   if(gameId===2){if(next.includes('PHOENIX')){special=1.5;featureNote='Burung Api Kekaisaran: Wild meningkat x1,5'}}
   if(gameId===3){special=[1,2,3,5][randomIndex(4)];featureNote=`Pengali Badai x${special}`}
   if(gameId===4){special=1+Math.min(4,Math.floor(next.filter(s=>s==='LOLLIPOP').length/2));featureNote=`Pengali Permen x${special}`}
   if(gameId===5){if(next.includes('TIGER')){special=1.35;featureNote='Harimau Beruntung: Wild +35%'}}
   if(gameId===6){special=next.includes('ORB')?2:1;featureNote=special>1?'Bola Langit: pengali x2':'Energi Harapan Langit'}
   if(gameId===7){const fishValues=next.filter(s=>['FISH','TROPIC_FISH','CRAB','SQUID','PUFFER'].includes(s)).length;special=fishValues?Math.min(6,fishValues):1;featureNote=`Tangkapan Besar: ${fishValues} ikan · nilai x${special}`}
   if(gameId===8){special=next.filter(s=>s==='PAW').length>=2?2:1;featureNote=special>1?'Tapak Liar berpasangan · x2':'Mencari Tapak Liar'}
   if(gameId===9){special=1+Math.min(5,next.filter(s=>s==='LOLLIPOP').length);featureNote=`Pengali Permen Nebula x${special}`}
   if(gameId===10){special=next.includes('COIN')&&next.includes('NEKO')?3:1;featureNote=special>1?'Berkah Koin Kucing x3':'Berkah Taman Maneki'}
   if(gameId===11){special=next.filter(s=>s==='STAR').length>=2?2:1;featureNote=special>1?'Gulungan Wild Perbatasan aktif x2':'Fitur Penjahat Perbatasan'}
   if(gameId===12){special=next.includes('FLAME')&&next.includes('DRAGON')?2.5:1;featureNote=special>1?'Naga Membuka Gudang x2,5':'Putaran Ulang Harta Naga'}
   setFeatureText(featureNote);setFeatureBoost(special)
   let matches=0,win=0,chain=0,winningSymbol='',payoutChanceResolved=false;let finalWinningCells:number[]=[]
    const payoutMultiplierCap=isFreeSpinRef.current?MAX_SCATTER_MULTIPLIER:MAX_NORMAL_MULTIPLIER
    let payoutRoll:number|undefined
    const payoutRng=()=>{if(payoutRoll===undefined)payoutRoll=randomUnit();return payoutRoll}
   if(!forcedLose){
     let board=[...next],roundWin=0,steps=0
     if(!isAdmin&&!forcedWin&&evaluateWays(board).length){
       payoutChanceResolved=true
       if(!shouldPayCandidateWin(1,qa.winChance)){board=preserveScatterPositions(makeLosingBoard(p.symbols,p.rows,p.cols,p.wild,p.scatter,'tumble'),board,p.scatter);next=board}
     }
     while(true){
       const found=evaluateWays(board)
       if(!found.length)break
       const hit=found[0],matchedCells=winningPatternCells(board,hit,p.wild)
       if(!matchedCells.length)break
       matches=matchedCells.length;winningSymbol=hit.symbol;chain=steps+1;finalWinningCells=matchedCells
       const profileFactor=paytableFactor(paytable,hit.columns)||hit.factor
       const stepWin=calculateTumbleWin({bet,paytableFactor:profileFactor,symbolValue:symbolValueFactor(hit.symbol),ways:hit.ways,cascadeNumber:steps+1,payoutMultiplier:qa.multiplier*special*(qa.simulatedRtp/100),maxMultiplier:payoutMultiplierCap})
       roundWin+=stepWin
       const runningWin=randomizePayout(roundWin,payoutRng)
       if(isFreeSpinRef.current)setScatterTotalWin(accumulateScatterWin(scatterTotalWinRef.current,runningWin))
       setLastWin(runningWin)
       const displayedRoundWin=isFreeSpinRef.current?accumulateScatterWin(scatterTotalWinRef.current,runningWin):runningWin
       setGrid([...board]);setWinningCells(matchedCells);setActiveWinSymbol(hit.symbol);setCascade(steps+1);setCascadeMultiplier(cascadeMultiplierForStep(steps+1,payoutMultiplierCap));setMessage(`${p.title} · ${symbolTitle(hit.symbol)} MENANG · RANTAI PECAHAN x${steps+1} · TOTAL ${money(displayedRoundWin)}`);playSound('cascade')
       await wait(turbo?280:430)
       const resolved=resolveTumbleBoard(board,matchedCells,p.rows,p.cols,col=>p.symbols.filter(symbol=>symbol!==p.scatter&&(symbol!==p.wild||(col>=1&&col<=4))))
       board=resolved.board
       const columnDropOffsets:Record<number,string>={}
       Object.entries(resolved.dropRows).forEach(([idx,fallRows])=>{columnDropOffsets[Number(idx)]=`${-fallRows*100}%`})
       setGrid([...board]);setWinningCells([]);setActiveWinSymbol('');setDropOffsets(columnDropOffsets);setDropping(true);await wait(cascadeDropWait);setDropping(false);setDropOffsets({});steps++
     }
     win=roundWin;next=board;finalWinningCells=[]
   }
   if(forcedWin&&win===0){matches=5;chain=1;winningSymbol=p.symbols.find(s=>s!==p.scatter&&s!==p.wild)||p.symbols[0];finalWinningCells=Array.from({length:Math.min(5,count)},(_,i)=>i);win=calculateTumbleWin({bet,paytableFactor:paytable[paytable.length-1].factor,symbolValue:symbolValue(winningSymbol),ways:1,cascadeNumber:1,payoutMultiplier:qa.multiplier*special*(qa.simulatedRtp/100),maxMultiplier:payoutMultiplierCap})}
   if(!isAdmin&&!forcedWin&&!forcedLose&&!payoutChanceResolved&&win>0&&!shouldPayCandidateWin(win,qa.winChance)){
     next=preserveScatterPositions(makeLosingBoard(p.symbols,p.rows,p.cols,p.wild,p.scatter,'tumble'),next,p.scatter)
     win=0;matches=0;chain=0;winningSymbol='';finalWinningCells=[]
   }
   win=randomizePayout(win,payoutRng)
   const freeAward=scatterFreeSpinAward(scatterCount,scatterBonusActiveRef.current)
   const isScatterRetrigger=freeAward>0&&scatterBonusActiveRef.current
   const animateFinalBoard=chain===0
   if(isFreeSpinRef.current){scatterTotalWinRef.current=accumulateScatterWin(scatterTotalWinRef.current,win);setScatterTotalWin(scatterTotalWinRef.current)}
   recordGame({bet:spinBet,payout:win,summary:`${isFreeSpinRef.current?'Putaran gratis · ':''}${balanceForcedLoss?'Kalah penyeimbang':win?`${chain} runtuhan`:'Tanpa kemenangan'}${scatterCount?` · ${scatterCount} Scatter`:''}`,outcome:win>0?'win':'loss'})
   if(freeAward){setBonusRetrigger(isScatterRetrigger);setBonusOpen(true);autoRef.current=true;setAuto(true);freeRef.current+=freeAward;setFree(freeRef.current);setBonusSpins(freeAward);if(!isScatterRetrigger){scatterBonusActiveRef.current=true;scatterTotalWinRef.current=0;setScatterTotalWin(0);setBonusResultStage(null)}}
   setGrid(next);setDropOffsets(animateFinalBoard?Object.fromEntries(Array.from({length:count},(_,index)=>[index,'-110%'])):{});setDropping(animateFinalBoard);setScatterCells(next.flatMap((symbol,index)=>symbol===p.scatter?[index]:[]));setWinningCells(finalWinningCells);setLastWin(win);setRounds(v=>v+1);setCascade(chain);setTotalWon(v=>v+win);if(win){balanceRef.current+=win;setBalance(v=>v+win)}
    if(freeAward)setCascadeMultiplier(1)
    if(chain===0)setCascadeMultiplier(1)
    setMessage(freeAward?`${language.bonusName.toUpperCase()} · +${freeAward} PUTARAN GRATIS · PENGALI MULAI x1`:win?`${symbolTitle(winningSymbol)} · ${matches} SIMBOL · ${chain} RANTAI PECAHAN · PENGALI x${cascadeMultiplier}`:'BELUM MENANG · COBA LAGI')
   onSpinLog(`${p.title} #${rounds+1}: ${win?money(win):'belum menang'}, ${scatterCount} scatter`);playSound(freeAward?'bonus':win?'win':'lose');await wait(animateFinalBoard?dropWait:0);setDropping(false);setDropOffsets({});setSpinning(false);if(freeAward)setScatterLoading(true);spinRef.current=false;finishingRef.current=false
   const scatterBonusComplete=scatterBonusActiveRef.current&&freeRef.current===0&&!freeAward
   if(shouldContinueAutoSpin(autoRef.current,isFreeSpinRef.current,freeRef.current)){timerRef.current=window.setTimeout(()=>{if(freeAward)setScatterLoading(false);startSpin(true)},freeAward?SCATTER_LOADING_MS:turbo?120:900)}else{autoRef.current=false;setAuto(false);if(scatterBonusComplete){scatterBonusActiveRef.current=false;setBonusResultStage('loading');timerRef.current=window.setTimeout(()=>setBonusResultStage('show'),SCATTER_LOADING_MS)}}
 }
 const startSpin=(fromAuto=false)=>{if(spinRef.current||bonusResultStage==='loading')return;const freeSpin=freeRef.current>0;isFreeSpinRef.current=freeSpin;if(!freeSpin&&balanceRef.current<bet){setMessage('Saldo virtual tidak cukup.');setAuto(false);autoRef.current=false;return}setBonusResultStage(null);if(!freeSpin){balanceRef.current=Math.max(0,balanceRef.current-bet);setBalance(v=>Math.max(0,v-bet));setTotalBet(v=>v+bet)}else{freeRef.current=Math.max(0,freeRef.current-1);setFree(freeRef.current)}spinRef.current=true;setWinningCells([]);setActiveWinSymbol('');setCascadeMultiplier(1);setScatterCells([]);setDropping(false);setDropOffsets({});setSpinning(true);setMessage('SIMBOL SEDANG BERPUTAR…');playSound('spin');timerRef.current=window.setTimeout(finishSpin,turbo?180:fromAuto?850:1250)}
 const stopAuto=()=>{setAuto(false);autoRef.current=false;setScatterLoading(false);if(timerRef.current)window.clearTimeout(timerRef.current);if(spinRef.current)timerRef.current=window.setTimeout(finishSpin,120)}
 const toggleAuto=()=>{if(auto){stopAuto();return}setAuto(true);autoRef.current=true;if(!spinning)startSpin(true)}
 return <section className="universal-engine" style={{'--engine-accent':p.accent} as CSSProperties & {'--engine-accent':string}}>
  <div className="ue-top"><span><i/> MESIN {mechanicTitle} · KREDIT VIRTUAL</span><span>PUTARAN {rounds}</span></div>
  <div className="ue-stage"><div className="ue-game-banner-wrap"><img className="ue-game-banner" src={`/banners/game-${gameId}.png`} alt={`Banner permainan ${p.title}`}/><span className="ue-game-banner-title">{p.title}</span></div><div className="ue-heading"><small>{language.subtitle}</small><h2>{p.title}</h2><p>{language.intro}</p></div>
   <div className={`ue-multiplier-track ${free>0||(spinning&&isFreeSpinRef.current)?'scatter':''}`} role="group" aria-label="Pengali runtuhan">
    {Array.from({length:free>0||(spinning&&isFreeSpinRef.current)?MAX_SCATTER_MULTIPLIER:MAX_NORMAL_MULTIPLIER},(_,index)=>{const multiplier=index+1;return <span key={multiplier} className={cascadeMultiplier===multiplier?'active':''} aria-current={cascadeMultiplier===multiplier?'step':undefined}>x{multiplier}</span>})}
   </div>
   <div className={`ue-reels game-${gameId} ${spinning?'rolling':''} ${dropping?'cascade-dropping':''} ${turbo?'turbo':''} tumble`} style={{gridTemplateColumns:`repeat(${p.cols},minmax(0,1fr))`,'--board-fit-width':`${p.cols/p.rows*50}vh`,'--board-fit-width-compact':`${p.cols/p.rows*38}vh`,'--board-fit-width-short':`${p.cols/p.rows*30}vh`} as CSSProperties & {'--board-fit-width':string;'--board-fit-width-compact':string;'--board-fit-width-short':string}}>{grid.map((sym,i)=><button type="button" key={`${rounds}-${i}-${sym}`} data-symbol={sym} aria-label={`Lihat harga simbol ${symbolTitle(sym)}`} aria-pressed={selectedSymbol===sym} onClick={()=>setSelectedSymbol(current=>current===sym?'':sym)} className={`ue-symbol ${selectedSymbol===sym?'selected-symbol':''} ${sym===p.scatter?'scatter-symbol':''} ${dropOffsets[i]?'symbol-drop':''} ${spinning&&winningCells.includes(i)&&(sym===activeWinSymbol||sym===p.wild)?'symbol-shatter':''} ${!spinning&&lastWin>0&&winningCells.includes(i)?'symbol-hit':''} ${!spinning&&scatterCells.includes(i)?'scatter-trigger':''}`} style={{'--fall-offset':dropOffsets[i]??'-110%','--column-delay':`${(i%p.cols)*(turbo?40:180)}ms` } as CSSProperties & {'--fall-offset':string;'--column-delay':string}}>{sym===p.scatter?<img className="ue-scatter-mark" src={`/symbols/scatter-${gameId}.png`} alt={`simbol Scatter ${symbolTitle(sym)}`}/>:<SymbolArt symbol={sym}/>}<small>{symbolTitle(sym)}</small></button>)}</div>
   {selectedSymbol&&<div className="ue-symbol-price" aria-live="polite"><div><b>HARGA SIMBOL: {symbolTitle(selectedSymbol)}</b><small>Taruhan {money(bet)} · Pengali nominal x{Number((qa.multiplier*featureBoost*(qa.simulatedRtp/100)).toFixed(2))}</small></div><strong>{selectedSymbol===p.scatter?'Fitur Scatter':selectedSymbol===p.wild?'Wild pengganti':`≈ ${money(selectedSymbolPrice)}`}</strong><small>{selectedSymbol===p.scatter?'Tidak punya bayaran langsung; memicu putaran gratis jika terkumpul minimal 3.':selectedSymbol===p.wild?'Menggantikan simbol pembayaran; tidak memiliki harga langsung.':'Perkiraan untuk kombinasi menang minimum, sebelum variasi acak.'}</small></div>}
   <div className={`ue-status ${lastWin>0?'status-win':''}`} aria-live="polite">{message}</div><div className="ue-feature-strip"><span>FITUR PERMAINAN</span><b>{featureText}</b><strong>x{featureBoost}</strong></div>
   {bonusOpen&&<div className="ue-bonus"><Sparkles size={18}/><div><b>{bonusRetrigger?'SCATTER LAGI!':language.bonusName}</b><small>+{bonusSpins} putaran gratis · pengali mulai x1, naik satu tingkat setiap runtuhan hingga x{MAX_SCATTER_MULTIPLIER}</small></div><button onClick={()=>setBonusOpen(false)}>MENGERTI</button></div>}
   {scatterLoading&&<div className="ue-scatter-loader" role="status" aria-live="polite"><div className="ue-scatter-loader-card"><img src={`/symbols/scatter-${gameId}.png`} alt=""/><b>SCATTER MEMICU BONUS</b><span>Menyiapkan {bonusSpins} putaran gratis…</span><div className="ue-scatter-loader-bar"><i/></div></div></div>}
   {bonusResultStage&&<div className={`ue-bonus-result ${bonusResultStage}`} role="status" aria-live="polite"><div className="ue-bonus-result-card"><img src={`/symbols/scatter-${gameId}.png`} alt=""/>{bonusResultStage==='loading'?<><b>MENGHITUNG TOTAL KEMENANGAN</b><span>Menyiapkan hasil Scatter…</span><div className="ue-scatter-loader-bar"><i/></div></>:<><small>SCATTER SELESAI</small><strong className={`ue-bonus-result-title ${scatterWinTier.toLowerCase().replace(' ','-')}`}>{scatterWinTier}</strong><span>TOTAL KEMENANGAN</span><b className="ue-bonus-result-total">{money(scatterTotalWin)}</b><small>Tekan PUTAR untuk melanjutkan</small></>}</div></div>}
  </div>
  <div className="ue-wallet-row"><div><small>SALDO VIRTUAL</small><b>{money(balance)}</b></div><div><small>{free>0||(spinning&&isFreeSpinRef.current)||bonusResultStage?'TOTAL WIN SCATTER':'MENANG / WIN'}</small><b className="ue-win">{money(displayedWin)}</b></div><div><small>PUTARAN GRATIS</small><b>{free}</b></div></div>
  {betFocus?<div className="ue-bet-focus-panel"><small>{free>0?'TARUHAN TERKUNCI SAAT PUTARAN GRATIS':'ATUR NILAI TARUHAN · MAKSIMUM '+money(MAX_BET)}</small><div className="ue-bet-focus-stepper"><button aria-label={`Kurangi taruhan Rp ${BET_DECREASE_STEP}`} disabled={bet<=MIN_BET||spinning||free>0} onClick={()=>setBet(v=>Math.max(MIN_BET,v-BET_DECREASE_STEP))}>−</button><b>{money(bet)}</b><button aria-label={`Tambah taruhan Rp ${BET_INCREASE_STEP}`} disabled={bet>=MAX_BET||spinning||free>0} onClick={()=>setBet(v=>Math.min(MAX_BET,v+BET_INCREASE_STEP))}>+</button><button className="ue-bet-max" aria-label="Gunakan taruhan maksimum" disabled={spinning||free>0} onClick={()=>setBet(MAX_BET)}>MAX</button></div><button className="ue-bet-done" onClick={()=>setBetFocus(false)}>SELESAI</button></div>:<div className="ue-control-dock">
   <div className="ue-bet"><button className="ue-bet-open" disabled={spinning||free>0} onClick={()=>setBetFocus(true)}><Wallet size={15}/> ATUR TARUHAN</button><small>{free>0?'TERKUNCI SAAT PUTARAN GRATIS':'TARUHAN PER PUTARAN'}</small><div><button aria-label={`Kurangi taruhan Rp ${BET_DECREASE_STEP}`} disabled={bet<=MIN_BET||spinning||free>0} onClick={()=>setBet(v=>Math.max(MIN_BET,v-BET_DECREASE_STEP))}>−</button><b>{money(bet)}</b><button aria-label={`Tambah taruhan Rp ${BET_INCREASE_STEP}`} disabled={bet>=MAX_BET||spinning||free>0} onClick={()=>setBet(v=>Math.min(MAX_BET,v+BET_INCREASE_STEP))}>+</button></div></div>
   <button className="ue-spin" disabled={spinning||scatterLoading||bonusResultStage==='loading'||(!free&&balance<bet)} onClick={()=>startSpin()}><Zap size={27}/><span>{spinning?'MEMUTAR':scatterLoading?'SCATTER…':bonusResultStage==='loading'?'HASIL…':free?`GRATIS · ${free}`:'PUTAR'}</span></button>
   <div className="ue-side-tools"><button title={auto?'Hentikan putar otomatis':'Putar otomatis'} onClick={toggleAuto}>{auto?<Pause size={17}/>:<Play size={17}/>}<span>{auto?'STOP':'OTOMATIS'}</span></button><button title="Percepat animasi" onClick={()=>setTurbo(v=>!v)} className={turbo?'on':''}><FastForward size={17}/><span>{turbo?'CEPAT':'NORMAL'}</span></button><button title="Nyalakan atau matikan suara" onClick={()=>{const enabled=!sound;setSound(enabled);if(enabled){try{const Ctx=window.AudioContext||(window as any).webkitAudioContext;if(!audioRef.current)audioRef.current=new Ctx();void audioRef.current.resume()}catch{}}}}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>}<span>{sound?'SUARA ON':'SUARA OFF'}</span></button><button title="Buka tabel pembayaran" onClick={()=>setShowPaytable(v=>!v)}><Info size={17}/><span>INFO</span></button></div>
  </div>}
  <div className="ue-footstats"><span>RTP SESI · MAKS 100% <b>{rtp}%</b></span><span>RANTAI PECAHAN <b>{cascade}</b></span><span>MEKANIK <b>{mechanicTitle}</b></span></div>
  {showPaytable&&<div className="ue-paytable"><div className="ue-paytable-head"><b>TABEL PEMBAYARAN · {p.title}</b><button onClick={()=>setShowPaytable(false)}>TUTUP</button></div>{paytable.map((x,index)=><div key={x.label}><span>{language.paytable[index]??x.label}</span><strong>{x.factor}× taruhan</strong></div>)}<div className="ue-symbol-values"><b>NILAI SIMBOL · PENGALI SIMBOL</b>{payableSymbols.map(symbol=><div key={symbol}><span>{symbolTitle(symbol)}</span><strong>{symbolValue(symbol)}×</strong></div>)}</div><small>Simbol umum bernilai lebih rendah; ikon langka bernilai lebih tinggi. Wild: {symbolTitle(p.wild)} · Scatter: {symbolTitle(p.scatter)} · Fitur: {featureText}. Pengali runtuhan naik berurutan dari x1; maksimal x{MAX_NORMAL_MULTIPLIER} normal dan x{MAX_SCATTER_MULTIPLIER} saat Free Spins Scatter, lalu kembali ke x1 jika tidak ada runtuhan. Jumlah kemenangan tidak dibatasi berdasarkan taruhan. RTP sesi dibatasi 100% dan bukan jaminan hasil. Semua hasil menggunakan kredit virtual.</small></div>}
  {isAdmin&&<div className="ue-admin"><b><Zap size={14}/> QA PEMILIK AKTIF</b><span>{forceMode} · Pengali x{qa.multiplier} · Peluang bayar {qa.winChance}% · Scatter {qa.scatterChance}% · Bonus {qa.bonusFrequency}% · Faktor {qa.simulatedRtp}%</span></div>}
  {!isAdmin&&forceMode!=='Normal'&&<div className="ue-admin"><b><Zap size={14}/> PENGATURAN QA PEMILIK AKTIF</b><span>{forceMode} · Hasil demo lokal ini diatur oleh pemilik.</span></div>}
  <GameHistory title={p.title} entries={history} storageError={storageError} resultCounts={resultCounts}/>
 </section>
}
