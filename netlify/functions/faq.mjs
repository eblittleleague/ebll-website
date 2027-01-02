// Board preview only. No inbound writes. Enable only following league authorization.
// Set EBLL_FAQ_SHEET_ID and EBLL_FAQ_SERVICE_ACCOUNT (Google JSON, function scope only).
// EBLL_FAQ_RELEASE must be the exact approved season. Never put credentials in Vite.
// Share only a dedicated export-only workbook with the reader if tracker access is restricted.
// Read just the public projection. No user-supplied ranges, IDs, questions or destinations.
import { createSign } from "node:crypto";
const header = ["FAQ ID","Question","Answer","Alternate","Source","Sport","Season"];
const tokenURL = "https://oauth2.googleapis.com/token";
const encode = obj => Buffer.from(JSON.stringify(obj)).toString("base64url");
async function readExport(id, credentials) {
  const now = Math.floor(Date.now()/1000);
  const jwt = encode({alg:"RS256",typ:"JWT"})+"."+encode({
    iss:credentials.client_email,scope:"https://www.googleapis.com/auth/spreadsheets.readonly",
    aud:tokenURL,iat:now,exp:now+600
  });
  const signature = createSign("RSA-SHA256").update(jwt).sign(credentials.private_key,"base64url");
  const auth = await fetch(tokenURL,{method:"POST",redirect:"error",signal:AbortSignal.timeout(4000),
    body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion:jwt+"."+signature})});
  if(!auth.ok)throw Error();
  const {access_token} = await auth.json();
  if(!access_token)throw Error();
  const range = encodeURIComponent("'FAQ export'!A1:G300");
  const response = await fetch("https://sheets.googleapis.com/v4/spreadsheets/"+encodeURIComponent(id)+"/values/"+range,
    {headers:{Authorization:"Bearer "+access_token},redirect:"error",signal:AbortSignal.timeout(4000)});
  if(!response.ok)throw Error();
  return (await response.json()).values;
}
function project(rows,season) {
  if(!Array.isArray(rows)||JSON.stringify(rows[0])!==JSON.stringify(header))throw Error();
  const ids = new Set();
  return rows.slice(1).filter(row=>row.some(Boolean)).map(row=>{
    const [id,q,a,alt,url,sport,year]=row;
    if(row.length!==7||row.some(x=>typeof x!=="string")||year!==season||!/^Q\d{2,4}$/.test(id)||
      ["Q16","Q19"].includes(id)||ids.has(id)||!["Baseball","Softball","Both"].includes(sport)||
      !q.trim()||!a.trim()||q.length>240||a.length>1800||alt.length>240||
      /@|https?:|(?:\d[ ().-]*){10}|\b(?:tbd|placeholder|todo)\b|#(?:REF!|N\/A|VALUE!)/i.test(q+" "+a+" "+alt)||
      !/^https:\/\/(?:www\.littleleague\.org|apps\.littleleague\.org|clubs\.bluesombrero\.com|ebll-website\.netlify\.app)\//.test(url))throw Error();
    ids.add(id);
    return [id,q,a,alt,url,sport,year];
  });
}
export default async function handler(req){
  const reply=(status,rows=[])=>Response.json({rows},{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
  if(req.method!=="GET")return reply(405);
  const {EBLL_FAQ_RELEASE:season,EBLL_FAQ_SHEET_ID:id,EBLL_FAQ_SERVICE_ACCOUNT:key}=process.env;
  const current = new Date().toLocaleString("en-US",{year:"numeric",timeZone:"America/New_York"});
  if(new URL(req.url).hostname!=="ebll-website.netlify.app"||season!==current||!id||!key)return reply(200);
  try{return reply(200,project(await readExport(id,JSON.parse(key)),season))}
  catch{return reply(503)}
}
