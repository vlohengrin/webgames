// 블로그 홈에 게임 목록(히어로·장르 칩·카드)을 그린다. 홈(#tt-body-index)에서만 동작.
(function(){
  var l=document.createElement('link');l.rel='stylesheet';l.href='https://vlohengrin.github.io/webgames/portal.css?v='+Math.floor(Date.now()/600000);document.head.appendChild(l);
  var box=document.getElementById('gp-home');
  if(!box||document.body.id!=='tt-body-index')return;
  fetch('https://vlohengrin.github.io/webgames/games.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(gs){
    if(!gs.length)return;
    var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    var link=function(g){return g.post||g.play};
    var h=gs[0], genres=['전체'].concat(gs.map(function(g){return g.genre}).filter(function(v,i,a){return a.indexOf(v)===i}));
    box.innerHTML='<h2>🎮 바로 플레이</h2>'+
      '<a class="gp-hero" href="'+esc(link(h))+'"><img src="'+esc(h.cover)+'" alt=""><div class="gp-hb"><span class="gp-tag">NEW · '+esc(h.genre)+'</span><span class="gp-t">'+esc(h.title)+'</span><span class="gp-d">'+esc(h.desc)+'</span><span class="gp-btn">플레이</span></div></a>'+
      '<div class="gp-chips">'+genres.map(function(g,i){return '<button data-g="'+esc(g)+'"'+(i?'':' class="on"')+'>'+esc(g)+'</button>'}).join('')+'</div>'+
      '<div class="gp-grid">'+gs.map(function(g){return '<a class="gp-card" data-g="'+esc(g.genre)+'" href="'+esc(link(g))+'"><img src="'+esc(g.icon)+'" alt="" loading="lazy"><div class="gp-n">'+esc(g.title)+'</div><div class="gp-g">'+esc(g.genre)+'</div></a>'}).join('')+'</div>';
    box.querySelectorAll('.gp-chips button').forEach(function(b){b.onclick=function(){
      box.querySelectorAll('.gp-chips button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');
      var g=b.getAttribute('data-g');box.querySelectorAll('.gp-card').forEach(function(c){c.style.display=(g==='전체'||c.getAttribute('data-g')===g)?'':'none'});
    }});
  }).catch(function(){});
})();
