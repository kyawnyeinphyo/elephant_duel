const q=new URLSearchParams(location.search);
if(q.get('m'))import('./view.js').then(m=>m.view(q));else if(q.get('c'))import('./scene.js').then(m=>m.start(q));else import('./game.js').then(m=>m.start(q));
