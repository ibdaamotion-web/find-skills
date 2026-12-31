const {chromium}=require('playwright'),fs=require('fs');const A='#C6F432',W='#fff';const V=(...p)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${p.map(([d,c])=>`<path fill="${c||W}" fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
const box=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+h-r}A${r} ${r} 0 0 1 ${x+w-r} ${y+h}H${x+r}A${r} ${r} 0 0 1 ${x} ${y+h-r}V${y+r}A${r} ${r} 0 0 1 ${x+r} ${y}Z`;
const X=[...fs.readFileSync('/home/user/find-skills/.claude/skills/sportxhub-client/logo/original-logo.svg','utf8').matchAll(/ d="([^"]+)"/g)].map(m=>m[1]);
const md=n=>fs.readFileSync('node_modules/@material-design-icons/svg/filled/'+n+'.svg','utf8').match(/d="[^"]+"/g).map(s=>s.slice(3,-1)).filter(s=>!/^M0 0h24v24H0/.test(s)).join('');
const I={
att:[V([box(3,4.5,18,16.5,2.6)+box(5.4,9.6,13.2,9,1)],[box(6.6,2,2.4,4.4,1)],[box(15,2,2.4,4.4,1)],['M8 14.2L9.6 12.600L11.4 14.4L15 10.800L16.600 12.400L11.4 17.600Z',A]),-.12,.42,-.1],
sub:[V([box(2,4.6,20,15,2.6)+box(2.001,8.4,19.998,3,.01)],[box(5,14.2,6,2.4,.9),A]).replace(box(2.001,8.4,19.998,3,.01),'M4 8.200H20V11H4Z'),-.12,-.42,.1],
prof:[V([box(3,3,18,18,2.8)+box(5.2,5.2,13.6,13.6,1.2)],['M12 6.600A2.700 2.700 0 1 1 11.990 6.600Z'],['M7 17.400C7 14.300 9.500 13 12 13C14.500 13 17 14.300 17 17.400Z',A]),-.12,-.42,.1],
cup:[V(['M7 3H17V9A5 5 0 0 1 13.200 13.850V17H10.800V13.850A5 5 0 0 1 7 9Z'],['M6.600 4.600H2.600V7.200A4.200 4.200 0 0 0 6.800 11.400V9.300A2.200 2.200 0 0 1 4.700 7.200V6.700H6.600Z'],['M17.400 4.600H21.400V7.200A4.200 4.200 0 0 1 17.200 11.400V9.300A2.200 2.200 0 0 0 19.300 7.200V6.700H17.400Z'],[box(6.6,17.6,10.8,3.4,1),A]),-.1,.36,-.08],
draw:[V([box(2.5,3,6.6,4.6,1.1)],[box(2.5,16.4,6.6,4.6,1.1)],['M9.500 4.400H13.600V10.900H15V13.100H13.600V19.600H9.500V17.500H11.500V6.500H9.500Z'],[box(15.4,9.200,6.4,5.6,1.2),A]),-.12,.42,-.1],
tab:[V([box(3,12,4.8,9,1.1)],[box(9.6,3,4.8,18,1.1),A],[box(16.2,8.2,4.8,12.8,1.1)]),-.12,.4,-.1],
bag:[V(['M5 7.600H19L20.400 21.400H3.600Z'],['M8 9.800V6.600A4 4 0 0 1 16 6.600V9.800H14V6.600A2 2 0 0 0 10 6.600V9.800Z',A]),-.12,-.4,.1],
app:[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="38.24 38.24 23.52 23.52"><path fill="#fff" d="${X[2]}"/><path fill="#fff" d="${X[3]}"/><path fill="${A}" d="${X[5]}"/></svg>`,-.1,.34,-.08,.062]};
// straight-on versions for the row on slide 1
for(const k of['att','sub','cup','bag'])I[k+'0']=[I[k][0],-.14,k=='att'||k=='sub'?.24:-.24,0];
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ks=Object.keys(I);await Promise.all([0,1,2,3].map(async w=>{for(let i=w;i<ks.length;i+=4){const k=ks[i],p=await b.newPage({viewport:{width:1000,height:1000}});p.on('pageerror',e=>console.log(k,e.message));await p.goto('file://'+__dirname+'/ic.html');const[u,n]=await p.evaluate(a=>go(...a),I[k]);fs.writeFileSync('i_'+k+'.png',Buffer.from(u.split(',')[1],'base64'));await p.close()}}));await b.close()})()
