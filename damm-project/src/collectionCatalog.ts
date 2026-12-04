export type CollectionKind = 'cards' | 'running' | 'fishing' | 'crypto' | 'football' | 'lottery' | 'jackpot' | 'oriental'
export type CollectionGame = {
  id: number
  title: string
  category: string
  group: string
  kind: CollectionKind
  short: string
  color: string
  description: string
  defaultRtp: number
}

export const COLLECTION_GAMES: CollectionGame[] = [
  { id:27,title:'Blackjack Blitz',category:'Kartu',group:'Kartu',kind:'cards',short:'BJ',color:'violet',description:'Ambil kartu atau berhenti sebelum melewati angka 21.',defaultRtp:89 },
  { id:28,title:'Baccarat Table',category:'Kartu',group:'Kartu',kind:'cards',short:'BA',color:'orange',description:'Pilih Player, Banker, atau seri dalam duel kartu.',defaultRtp:84 },
  { id:29,title:'Five-Card Draw',category:'Kartu',group:'Kartu',kind:'cards',short:'FD',color:'blue',description:'Buka lima kartu dan lihat kombinasi poker yang terbentuk.',defaultRtp:86 },
  { id:30,title:'High Card Duel',category:'Kartu',group:'Kartu',kind:'cards',short:'HC',color:'pink',description:'Pilih tinggi atau rendah sebelum kartu duel dibuka.',defaultRtp:80 },
  { id:31,title:'Red Black Flip',category:'Kartu',group:'Kartu',kind:'cards',short:'RF',color:'orange',description:'Tebak warna kartu berikutnya dalam satu putaran cepat.',defaultRtp:87 },
  { id:32,title:'100m Neon Sprint',category:'Lari',group:'Lomba Lari',kind:'running',short:'100',color:'pink',description:'Pilih sprinter favorit untuk lomba 100 meter.',defaultRtp:91 },
  { id:33,title:'Hurdle Dash',category:'Lari',group:'Lomba Lari',kind:'running',short:'HD',color:'blue',description:'Tentukan pelari rintangan yang mencapai garis akhir lebih dulu.',defaultRtp:88 },
  { id:34,title:'City Relay Cup',category:'Lari',group:'Lomba Lari',kind:'running',short:'RC',color:'violet',description:'Pilih tim estafet dalam balapan antarkota.',defaultRtp:84 },
  { id:35,title:'Sunrise Marathon',category:'Lari',group:'Lomba Lari',kind:'running',short:'SM',color:'orange',description:'Ikuti simulasi maraton dan prediksi pelari pemenang.',defaultRtp:82 },
  { id:36,title:'Moonlight Track',category:'Lari',group:'Lomba Lari',kind:'running',short:'MT',color:'blue',description:'Pilih satu dari empat pelari di trek malam.',defaultRtp:86 },
  { id:37,title:'Deep Sea Angler',category:'Mancing',group:'Mancing',kind:'fishing',short:'DS',color:'blue',description:'Lakukan tiga lemparan di laut dalam untuk mencari tangkapan.',defaultRtp:90 },
  { id:38,title:'Coral Reef Cast',category:'Mancing',group:'Mancing',kind:'fishing',short:'CR',color:'pink',description:'Pancing penghuni terumbu dengan tiga kesempatan.',defaultRtp:85 },
  { id:39,title:'Ice Lake Fishing',category:'Mancing',group:'Mancing',kind:'fishing',short:'IL',color:'violet',description:'Coba keberuntungan di danau es yang tenang.',defaultRtp:88 },
  { id:40,title:'Riverbank Catch',category:'Mancing',group:'Mancing',kind:'fishing',short:'RC',color:'orange',description:'Lempar umpan ke sungai dan kumpulkan nilai ikan.',defaultRtp:83 },
  { id:41,title:'Night Tide Hunt',category:'Mancing',group:'Mancing',kind:'fishing',short:'NT',color:'violet',description:'Cari tangkapan langka di bawah cahaya bulan.',defaultRtp:92 },
  { id:42,title:'Bitcoin Up or Down',category:'Crypto Demo',group:'Crypto Demo',kind:'crypto',short:'BTC',color:'orange',description:'Prediksi arah harga Bitcoin simulasi, bukan pasar nyata.',defaultRtp:86 },
  { id:43,title:'Ethereum Trend Lab',category:'Crypto Demo',group:'Crypto Demo',kind:'crypto',short:'ETH',color:'violet',description:'Tebak arah grafik Ethereum lokal selama beberapa tick.',defaultRtp:89 },
  { id:44,title:'Solana Price Run',category:'Crypto Demo',group:'Crypto Demo',kind:'crypto',short:'SOL',color:'blue',description:'Pilih naik atau turun pada pergerakan harga simulasi.',defaultRtp:87 },
  { id:45,title:'XRP Range Watch',category:'Crypto Demo',group:'Crypto Demo',kind:'crypto',short:'XRP',color:'pink',description:'Prediksi arah harga XRP buatan simulator lokal.',defaultRtp:83 },
  { id:46,title:'Altcoin Trend Deck',category:'Crypto Demo',group:'Crypto Demo',kind:'crypto',short:'ALT',color:'violet',description:'Pilih tren aset virtual sebelum grafik acak bergerak.',defaultRtp:90 },
  { id:47,title:'Jakarta Derby Picks',category:'Bola',group:'Taruhan Bola',kind:'football',short:'JD',color:'orange',description:'Prediksi hasil pertandingan fiksi Jakarta melawan Surabaya.',defaultRtp:85 },
  { id:48,title:'Coastal League',category:'Bola',group:'Taruhan Bola',kind:'football',short:'CL',color:'blue',description:'Pilih tuan rumah, seri, atau tandang di liga simulasi.',defaultRtp:88 },
  { id:49,title:'Metro Futsal Final',category:'Bola',group:'Taruhan Bola',kind:'football',short:'MF',color:'pink',description:'Prediksi skor akhir dua tim fiksi dalam laga futsal.',defaultRtp:82 },
  { id:50,title:'Mountain Cup',category:'Bola',group:'Taruhan Bola',kind:'football',short:'MC',color:'violet',description:'Tebak hasil laga piala virtual tanpa data pertandingan nyata.',defaultRtp:90 },
  { id:51,title:'Island Champions',category:'Bola',group:'Taruhan Bola',kind:'football',short:'IC',color:'blue',description:'Pilih hasil akhir pertandingan antarklub fiksi.',defaultRtp:86 },
  { id:52,title:'Lucky 2D Draw',category:'Togel Demo',group:'Togel Demo',kind:'lottery',short:'2D',color:'orange',description:'Tebak dua digit terakhir dari undian demo acak.',defaultRtp:80 },
  { id:53,title:'Triple Digit 3D',category:'Togel Demo',group:'Togel Demo',kind:'lottery',short:'3D',color:'violet',description:'Pilih tiga digit untuk undian angka virtual.',defaultRtp:75 },
  { id:54,title:'Four Digit Draw',category:'Togel Demo',group:'Togel Demo',kind:'lottery',short:'4D',color:'blue',description:'Cocokkan empat digit dalam undian demo lokal.',defaultRtp:70 },
  { id:55,title:'Odd Even Number',category:'Togel Demo',group:'Togel Demo',kind:'lottery',short:'OE',color:'pink',description:'Prediksi ganjil atau genap dari hasil undian.',defaultRtp:78 },
  { id:56,title:'Last Digit Pick',category:'Togel Demo',group:'Togel Demo',kind:'lottery',short:'LD',color:'orange',description:'Tebak digit terakhir pada nomor undian virtual.',defaultRtp:73 },
  { id:57,title:'Celestial Jackpot',category:'Jackpot',group:'Slot',kind:'jackpot',short:'CJ',color:'violet',description:'Kejar tiga tingkat hadiah jackpot virtual.',defaultRtp:88 },
  { id:58,title:'Royal Vault Jackpot',category:'Jackpot',group:'Slot',kind:'jackpot',short:'RV',color:'orange',description:'Buka brankas kerajaan untuk hadiah simulasi bertingkat.',defaultRtp:86 },
  { id:59,title:'Seven Stars Jackpot',category:'Jackpot',group:'Slot',kind:'jackpot',short:'7S',color:'pink',description:'Cocokkan keberuntungan bintang dalam undian jackpot lokal.',defaultRtp:90 },
  { id:60,title:'Aurora Mega Vault',category:'Jackpot',group:'Slot',kind:'jackpot',short:'AM',color:'blue',description:'Cari hadiah utama di antara kilau aurora virtual.',defaultRtp:84 },
  { id:61,title:'Golden Crown Jackpot',category:'Jackpot',group:'Slot',kind:'jackpot',short:'GC',color:'orange',description:'Satu putaran untuk mengejar mahkota jackpot demo.',defaultRtp:89 },
  { id:62,title:'Imperial Jade',category:'Oriental',group:'Slot',kind:'oriental',short:'IJ',color:'green',description:'Pilih simbol giok dalam permainan keberuntungan oriental.',defaultRtp:87 },
  { id:63,title:'Dragon Lantern',category:'Oriental',group:'Slot',kind:'oriental',short:'DL',color:'orange',description:'Tebak simbol lampion, naga, atau koin keberuntungan.',defaultRtp:85 },
  { id:64,title:'Lotus Dynasty',category:'Oriental',group:'Slot',kind:'oriental',short:'LD',color:'pink',description:'Pilih lambang lotus untuk membuka hadiah virtual.',defaultRtp:88 },
  { id:65,title:'Golden Pagoda',category:'Oriental',group:'Slot',kind:'oriental',short:'GP',color:'violet',description:'Uji pilihan simbol di pagoda emas yang disimulasikan.',defaultRtp:83 },
  { id:66,title:'Moon Festival Fortune',category:'Oriental',group:'Slot',kind:'oriental',short:'MF',color:'blue',description:'Pilih lambang festival dan cari keberuntungan bulan.',defaultRtp:90 },
]

export function getCollectionGame(gameId: number) {
  return COLLECTION_GAMES.find(game => game.id === gameId)
}

export function isCollectionGameId(gameId: number) {
  return Number.isInteger(gameId) && gameId >= 27 && gameId <= 66
}
