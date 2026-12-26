const urls=["https://www.rbi.org.in/notifications_rss.xml","https://www.sebi.gov.in/sebirss.xml","https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=7&smid=0","https://economictimes.indiatimes.com/news/economy/rssfeeds/1373380680.cms","https://www.rbi.org.in/Scripts/NotificationUser.aspx","https://www.rbi.org.in/pressreleases_rss.xml","https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=7","https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&ssid=82","https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&smid=0&ssid=6","https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=1&smid=0&ssid=3"]
const names=['RBI notifications','SEBI RSS','SEBI circulars (alternate)','Economic Times','RBI notice board','RBI releases','SEBI circulars','SEBI Gazette','Master circulars','SEBI regulations']
function clean(s=''){return s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim()}
function parse(html,i){
let items=[],day=''
function add(t,u,d){
try{
let url=new URL(clean(u),urls[i]);if(!/(^|\.)(rbi\.org\.in|sebi\.gov\.in|economictimes\.indiatimes\.com)$/.test(url.hostname))return
if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.port)return
const domain=i===3?'economictimes.indiatimes.com':[0,4,5].includes(i)?'rbi.org.in':'sebi.gov.in'
if(url.hostname!==domain&&!url.hostname.endsWith('.'+domain))return
url.protocol='https:'
let title=clean(t),source=[0,4].includes(i)?'RBI':[3,5].includes(i)?'News':'SEBI'
if(i===1&&!/\/legal\//i.test(url.pathname))return
if(i===5&&!/policy|monetary policy|auction|liquidity|gdp|inflation|regulat|announces|monetary policy|repo|rate cut|financial stability|forex|balance of payments/i.test(title))return
if(i===3&&!/bank|rbi|sebi|inflation|rates?|budget|econom|gdp|trade|exports?|imports?|fiscal|rupee|tax|policy|investments?|debt|bond|market|growth|finance|fdi|funds?|deficit|credit|gst|imf/i.test(title))return
if(i===9)d='01 '+(url.pathname.match(/[a-z]{3}-20[0-9]{2}/i)?.[0]||'').replace('-',' ');let date=Date.parse(clean(d).replace(/\s+\+0530$/,'').replace(/\d\d:\d\d:\d\d.*/,'').replace(/,/g,' ')+' UTC')
if(!date||!title)return
let kind=i===3?'Economic Times':i===5?'RBI release':source==='RBI'?'Notification':i===6||i===2?'Circular':/gazette/i.test(url.pathname)||i===7?'Gazette':/master-circular/i.test(url.pathname)?'Master circular':/circular/i.test(url.pathname)?'Circular':'Regulation'
items.push({month:i===9,title,url:url.href,date,source,kind})
}catch{}}
if([0,1,3,5].includes(i))for(let [block] of html.matchAll(/<item\b[^>]*>[\s\S]*?<\/item>/gi)){
let get=k=>block.match(new RegExp('<'+k+'>([\\s\\S]*?)</'+k+'>','i'))?.[1]
add(get('title'),get('link'),get('pubDate'))}
else for(let row of html.split(/<tr\b/i)){
let dt=clean(row).match(/\b[A-Z][a-z]{2} \d{1,2},? 20\d\d/);if(dt)day=dt[0]
for(let [,url,title] of row.matchAll(/<a\s[^>]*?href=["']?([^"'\s>]+)[^>]*>([\s\S]*?)<\/a>/gi))if(i===4?/NotificationUser.aspx\?Id=/i.test(url):/\/legal\/|\.pdf/i.test(url))add(title,url,day)}
return items}
export {parse,urls,names}
