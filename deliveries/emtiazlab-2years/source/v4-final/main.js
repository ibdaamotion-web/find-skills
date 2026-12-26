import {gl,init} from './ph.js';import {dom,locate} from './dom.js';
await document.fonts.load('900 40px Cairo','امتياز 30%');await document.fonts.ready;await Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode()));
await init();
window.seek=async T=>{const{g,t}=locate(T);document.getElementById('gl').style.display=g.gl?'block':'none';if(g.gl)gl(t);await dom(T)};
window.ready=true;
