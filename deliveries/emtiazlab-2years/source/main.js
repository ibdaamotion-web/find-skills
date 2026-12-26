import {gl} from './gl.js';import {dom} from './dom.js';
await document.fonts.load('900 40px Cairo','امتياز 30%');await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));
const isGL=t=>t<10||(t>=17&&t<20)||(t>=37.5&&t<41.5);
window.seek=t=>{const g=isGL(t);document.getElementById('gl').style.display=g?'block':'none';if(g)gl(t);dom(t)};
window.ready=true;
