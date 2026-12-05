import React from 'react'
const motifs=[
 'M50 13Q27 19 31 43L19 33 25 59Q32 77 50 85Q68 77 75 59L81 33 69 43Q73 19 50 13Z',
 'M50 12L63 34 87 39 68 57 72 84 50 70 28 84 32 57 13 39 37 34Z',
 'M50 12L84 35 72 82H28L16 35Z',
 'M50 17Q22 5 20 34Q3 55 32 69Q40 91 60 75Q91 78 80 48Q91 20 63 27Z',
 'M22 28Q50 5 78 28L72 72 50 89 28 72Z',
 'M50 10Q83 27 72 60Q66 82 50 90Q34 82 28 60Q17 27 50 10Z',
 'M14 52Q48 10 82 52Q48 90 14 52ZM78 52L92 34V70Z',
 'M22 42L18 15 42 29Q59 22 75 29L86 15 80 50Q88 80 50 86Q12 80 22 42Z',
 'M50 12L60 35 86 39 67 58 72 85 50 71 28 85 33 58 14 39 40 35Z',
 'M50 14Q27 5 26 34Q6 56 30 75Q50 94 70 75Q94 56 74 34Q73 5 50 14Z',
 'M17 33L50 14 83 33 73 81H27Z',
 'M50 10Q80 20 73 49Q92 73 50 90Q8 73 27 49Q20 20 50 10Z',
 'M50 10L63 37 91 40 70 59 76 88 50 72 24 88 30 59 9 40 37 37Z',
 'M50 13Q75 13 83 39Q91 65 50 88Q9 65 17 39Q25 13 50 13ZM50 23V77M28 34Q50 43 72 34M21 54Q50 64 79 54',
 'M50 12L61 39 88 20 69 48 89 71 59 61 50 90 41 61 11 71 31 48 12 20 39 39Z',
 'M25 25H75V72H25ZM40 25V14H60V25M39 39H45M55 39H61M42 56H58M50 72V87',
 'M50 12L57 38 82 22 64 47 89 51 63 58 76 83 54 65 50 91 45 65 24 83 37 58 11 51 36 47 18 22 43 38Z',
 'M50 11Q69 33 83 52L50 89 17 52Q31 33 50 11ZM27 52H73M38 37L62 67M62 37L38 67',
 'M50 12L86 80H14Z M50 25V74M30 62H70',
 'M50 12Q82 22 77 53Q72 82 50 89Q28 82 23 53Q18 22 50 12ZM50 30V56L65 67',
 'M15 28H85V82H15ZM15 43H85M34 28V82M66 28V82M42 58H58V82H42Z',
 'M50 12L88 83H12Z M50 31L65 56H35Z',
 'M50 10L63 37 91 40 70 59 76 88 50 72 24 88 30 59 9 40 37 37Z',
 'M18 45Q20 21 49 16Q70 12 82 32L90 43 75 49 64 43 51 46 41 59 24 66 12 58Z M50 45L61 45',
 'M10 28H90V72H10ZM15 36H85M20 64H80M25 42V60M50 42V60M75 42V60',
 'M50 12A38 38 0 1 0 50 88A38 38 0 1 0 50 12ZM50 12V34M50 66V88M12 50H34M66 50H88M50 34L64 42V58L50 66L36 58V42Z',
 'M18 18H82V82H18ZM28 64L40 50 50 58 66 36M61 36H66V41'
]
const accents=['#ed8ba9','#aa8ce9','#69b8ee','#ee92c7','#e9aa62','#a88be9','#65c9df','#d5a37b','#ec8ac8','#e9b36d','#d99c69','#e5a45e','#8eb7ff','#68ddcf','#e9a365','#65e5e2','#a8dc8e','#ff8a58','#9ddfff','#eec878','#ff78c8','#b79cff','#75d9ff','#8de8d1','#ff78c8','#68e6a8','#65e6b2']
export default function GameCover({gameId,title}:{gameId:number;title:string}){
 const n=Math.max(1,Math.min(27,gameId))-1, accent=accents[n]
 return <svg className="game-cover-art" viewBox="0 0 100 100" role="img" aria-label={`${title} original cover artwork`}>
  <defs><radialGradient id={`cover-${n}`}><stop stopColor={accent} stopOpacity=".8"/><stop offset="1" stopColor="#11162f" stopOpacity="0"/></radialGradient><linearGradient id={`metal-cover-${n}`} x2="1" y2="1"><stop stopColor="#fff1c4"/><stop offset=".5" stopColor={accent}/><stop offset="1" stopColor="#49335f"/></linearGradient></defs>
  <circle cx="50" cy="50" r="47" fill={`url(#cover-${n})`}/><circle cx="50" cy="50" r="39" fill="none" stroke={accent} strokeOpacity=".6" strokeDasharray="2 5" strokeWidth="2"/>
  <path d={motifs[n]} fill={accent} fillOpacity=".8" stroke={`url(#metal-cover-${n})`} strokeWidth="4" strokeLinejoin="round"/>
  <path d="M50 20V80M20 50H80" stroke="#fff" strokeOpacity=".15" strokeWidth="2"/>
  <circle cx="50" cy="50" r="7" fill="#fff1c4" fillOpacity=".8"/>
 </svg>
}
