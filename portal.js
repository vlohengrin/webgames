// 블로그 홈에 게임 메인(왼쪽 카테고리·검색·추천·장르별 줄)을 그린다. 홈(#tt-body-index)에서만 동작.
// 모바일: 스킨에 viewport 메타가 없어 휴대폰에서 PC 폭으로 축소돼 보이므로 모든 페이지에서 넣는다.
(function(){if(!document.querySelector('meta[name=viewport]')){var m=document.createElement('meta');m.name='viewport';m.content='width=device-width, initial-scale=1';document.head.appendChild(m);}})();
(function(){
  var V=Math.floor(Date.now()/600000), B='https://vlohengrin.github.io/webgames/';
  var box=document.getElementById('gp-home');
  if(!box||document.body.id!=='tt-body-index')return;
  var l=document.createElement('link');l.rel='stylesheet';l.href=B+'portal.css?v='+V;document.head.appendChild(l);
  var ICON={'홈':'🏠','새 게임':'✨','퍼즐':'🧩','아케이드':'🕹️','캐주얼':'🎈','방치형':'⏳','보드':'♟️','스포츠':'⚽','액션':'⚔️','전략':'🏰'};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  fetch('https://raw.githubusercontent.com/vlohengrin/webgames/main/games.json?v='+Date.now()).then(function(r){return r.json()}).then(function(gs){
    if(!gs.length)return;
    gs.sort(function(a,b){return (b.added||'').localeCompare(a.added||'')});
    var genres=gs.map(function(g){return g.genre}).filter(function(v,i,a){return a.indexOf(v)===i});
    var card=function(g,i){return '<a class="gp-card" href="'+esc(g.post||g.play)+'" data-t="'+esc(g.title)+'"><img src="'+esc(g.cover)+'" alt="'+esc(g.title)+'" loading="lazy">'+(i<3?'<span class="gp-new">NEW</span>':'')+'<div class="gp-cap">'+esc(g.title)+'<small>'+esc(g.genre)+' · '+esc(g.desc)+'</small></div></a>'};
    var side='<button class="on" data-v="홈"><span class="gp-ic">🏠</span>홈</button><button data-v="새 게임"><span class="gp-ic">✨</span>새 게임</button><hr>'+
      genres.map(function(g){return '<button data-v="'+esc(g)+'"><span class="gp-ic">'+(ICON[g]||'🎮')+'</span>'+esc(g)+'</button>'}).join('');
    box.innerHTML='<div class="gp-wrap"><nav class="gp-side">'+side+'</nav><div class="gp-main"><div class="gp-top"><input class="gp-search" type="search" placeholder="게임 검색"></div><div class="gp-body"></div></div></div>';
    var body=box.querySelector('.gp-body');
    function home(){
      var h='';
      h+='<section class="gp-sec"><h3>✨ 새 게임</h3><div class="gp-row">'+gs.slice(0,12).map(card).join('')+'</div></section>';
      genres.forEach(function(gn){var list=gs.filter(function(g){return g.genre===gn});h+='<section class="gp-sec"><h3>'+(ICON[gn]||'🎮')+' '+esc(gn)+'</h3><div class="gp-row">'+list.map(card).join('')+'</div></section>'});
      body.innerHTML=h;
    }
    function list(title,arr){body.innerHTML='<section class="gp-sec"><h3>'+esc(title)+'</h3>'+(arr.length?'<div class="gp-grid">'+arr.map(card).join('')+'</div>':'<div class="gp-empty">찾는 게임이 없어요.</div>')+'</section>'}
    home();
    box.querySelectorAll('.gp-side button').forEach(function(b){b.onclick=function(){
      box.querySelectorAll('.gp-side button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');
      var v=b.getAttribute('data-v');
      if(v==='홈')home();else if(v==='새 게임')list('✨ 새 게임',gs);else list((ICON[v]||'🎮')+' '+v,gs.filter(function(g){return g.genre===v}));
    }});
    box.querySelector('.gp-search').oninput=function(){var q=this.value.trim().toLowerCase();if(!q){home();return}list('🔎 검색 결과',gs.filter(function(g){return (g.title+' '+g.genre+' '+g.desc).toLowerCase().indexOf(q)>=0}))};
  }).catch(function(){});
})();
