import {bank} from './voices.js';for(const s of bank())postMessage(s,s.data.map(a=>a.buffer));postMessage({done:true});
