function LoadingLogo({ink=false}:{ink?:boolean}){
 const primary=ink?"#1D2340":"#5E1A2B";
 const accent=ink?"#F0B429":"#D9A23A";
 // Keep the wordmark centered even when the device substitutes a different font.
 return <svg className={ink?"kreyvi-loading-ink":"kreyvi-loading-wine"}
   viewBox="-24 0 330 110" width="100%" style={{verticalAlign:"middle",height:"auto"}}>
   <g transform="translate(-19 -7) scale(.30)">
     <path fill={primary} d="M94 64C81 69 71 82 71 97V239C71 251 79 260 90 261C97 262 104 259 111 252L258 103C274 87 269 68 257 60C245 50 229 52 218 63L143 138Q138 143 138 136V97C138 78 123 63 105 63Q99 63 94 64Z"/>
     <path fill={accent} d="M196 183Q203 176 211 184L261 234C276 249 275 267 260 279C247 290 231 289 219 279L166 230Q157 221 166 213Z"/>
   </g>
   <text x="65" y="80" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="800"
     fontSize="100" letterSpacing="-5" textLength="215" lengthAdjust="spacingAndGlyphs"
     fill={primary}>r<tspan fill={accent}>ey</tspan>vi</text>
 </svg>;
}

export function KreyviLoading({compact=false,label="Cargando Kreyvi"}:{compact?:boolean;label?:string}){
 return <div className={"kreyvi-loading"+(compact?" compact":"")} role="status" aria-label={label}>
   <div className="kreyvi-loading-brand" aria-hidden="true">
     <LoadingLogo/>
     <LoadingLogo ink/>
   </div>
 </div>;
}
