// 블로그 게임 화면(2026-12-19 개편): 어두운 게임 포털 배치. 홈·게임 글·목록에서 동작.
// 배치 흐름은 널리 쓰이는 웹게임 포털 방식(왼쪽 장르 메뉴 + 큰 카드 섞인 격자, 게임을 맨 위에 크게).
(function(){
  if(!document.querySelector('meta[name=viewport]')){var m=document.createElement('meta');m.name='viewport';m.content='width=device-width, initial-scale=1';document.head.appendChild(m);}
  // 좁은 화면에서 블로그 이름이 검색·메뉴 버튼과 겹치지 않게(모든 글)
  var hs=document.createElement('style');hs.textContent='@media (max-width:860px){#header h1{font-size:18px!important;max-width:calc(100% - 100px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}';document.head.appendChild(hs);
  var B=window.GP_BASE||'https://vlohengrin.github.io/webgames/';
  var DATA=window.GP_DATA||'https://raw.githubusercontent.com/vlohengrin/webgames/main/games.json';
  var id=document.body.id, path=location.pathname;
  var home=id==='tt-body-index'&&path==='/'&&!!document.getElementById('gp-home');
  var frame=document.querySelector('#article-view iframe[id^="game-"]');
  var lists=/^\/(category\/%EC%9B%B9%EA%B2%8C%EC%9E%84|tag\/|search\/)/i.test(path);
  if(!home&&!frame&&!lists)return;            // 옛 글은 원래 모습 그대로
  document.body.classList.add('gp-dark');
  if(home)document.body.classList.add('gp-is-home');
  if(!window.GP_NO_CSS){var l=document.createElement('link');l.rel='stylesheet';l.href=B+'portal.css?v='+Math.floor(Date.now()/600000);document.head.appendChild(l);}

  var ICON={'퍼즐':'🧩','아케이드':'🕹️','캐주얼':'🎈','방치형':'⏳','보드':'♟️','스포츠':'⚽','액션':'⚔️','전략':'🏰'};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var read=function(k){try{return JSON.parse(localStorage.getItem(k))||[]}catch(e){return[]}};
  var save=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  var no=function(g){var m=/\/(\d+)$/.exec(g.post||'');return m?+m[1]:0};
  var card=function(g,cls){return '<a class="gp-card '+(cls||'')+'" href="'+esc(g.post)+'"><img src="'+esc(g.cover)+'" alt="'+esc(g.title)+'" loading="lazy"><span class="gp-cap">'+esc(g.title)+'<small>'+esc(g.genre)+' · '+esc(g.desc)+'</small></span></a>'};

  // 새로 발행한 글은 RSS·웹게임 목록에서 찾아 자동으로 붙인다(최근 분량).
  function fresh(all){
    var urls=['/rss','/category/%EC%9B%B9%EA%B2%8C%EC%9E%84?page=1','/category/%EC%9B%B9%EA%B2%8C%EC%9E%84?page=2'];
    return Promise.all(urls.map(function(u){return fetch(u).then(function(r){return r.text()}).catch(function(){return''})})).then(function(res){
      var found=0;
      var items=new DOMParser().parseFromString(res[0],'text/xml').querySelectorAll('item');
      var pairs=[].map.call(items,function(i){return[i.querySelector('title').textContent,i.querySelector('link').textContent]});
      res.slice(1).forEach(function(h){new DOMParser().parseFromString(h,'text/html').querySelectorAll('a[href]').forEach(function(a){if(/^\/\d+$/.test(a.getAttribute('href')))pairs.push([a.textContent,location.origin+a.getAttribute('href')])})});
      pairs.forEach(function(p){var m=/\[웹게임\] (.+?) - /.exec(p[0]);if(!m)return;all.forEach(function(g){if(!g.post&&g.name===m[1].trim()){g.post=p[1];found++}})});
      return found;
    });
  }

  function drawHome(all){
    var box=document.getElementById('gp-home');
    var gs=all.filter(function(g){return g.post}).sort(function(a,b){return no(b)-no(a)});
    var genres=Object.keys(ICON).filter(function(n){return gs.some(function(g){return g.genre===n})});
    var by=function(n){return gs.filter(function(g){return g.genre===n})};
    var side='<button class="on" data-v="home"><i>🏠</i><span>홈</span></button><button data-v="new"><i>✨</i><span>새 게임</span></button><button data-v="hot"><i>🔥</i><span>인기 게임</span></button><button data-v="recent"><i>🕘</i><span>최근 플레이</span></button><button data-v="rand"><i>🎲</i><span>아무거나</span></button><hr>'+
      genres.map(function(n){return '<button data-v="'+n+'"><i>'+ICON[n]+'</i><span>'+n+'</span></button>'}).join('');
    box.innerHTML='<div class="gp-wrap"><nav class="gp-side">'+side+'</nav><div class="gp-main"><div class="gp-top"><input class="gp-search" type="search" placeholder="게임 '+gs.length+'개에서 찾기" aria-label="게임 검색"><button class="gp-btn" data-v="rand">🎲 아무 게임이나</button></div><div class="gp-body"></div></div></div>';
    var body=box.querySelector('.gp-body');
    // 인기 게임: 티스토리가 사이드바에 주는 '인기글' 목록에서 게임 글만 순서대로 고른다.
    var hot=function(){var out=[];document.querySelectorAll('#popular a[href]').forEach(function(a){var t=a.querySelector('.title'),m=t&&/\[웹게임\] (.+?) - /.exec(t.textContent),h=a.getAttribute('href');var g=gs.filter(function(x){return x.post.slice(-h.length)===h||(m&&x.name===m[1].trim())})[0];if(g&&out.indexOf(g)<0)out.push(g)});return out};
    var recent=function(){return read('gpRecent').map(function(s){return gs.filter(function(g){return g.slug===s})[0]}).filter(Boolean)};
    var sec=function(t,inner,v){return '<section class="gp-sec"><h3>'+t+(v?'<button class="gp-more" data-v="'+v+'">모두 보기 ›</button>':'')+'</h3>'+inner+'</section>'};
    var row=function(a){return '<div class="gp-row">'+a.map(function(g){return card(g)}).join('')+'</div>'};
    var grid=function(a){return a.length?'<div class="gp-grid">'+a.map(function(g){return card(g)}).join('')+'</div>':'<div class="gp-empty">아직 게임이 없어요.</div>'};
    function show(v){
      if(v==='rand'){location.href=gs[Math.floor(Math.random()*gs.length)].post;return}
      var h='';
      if(v==='home'){
        h+='<div class="gp-tiles">'+genres.slice(0,8).map(function(n){return '<button class="gp-tile" data-v="'+n+'"><b>'+ICON[n]+'</b>'+n+'<small>'+by(n).length+'개</small></button>'}).join('')+'</div>';
        var rc=recent(); if(rc.length)h+=sec('🕘 최근 플레이',row(rc));
        var hc=hot(); if(hc.length)h+=sec('🔥 인기 게임',row(hc),'hot');
        h+=sec('✨ 새로 올라온 게임','<div class="gp-mosaic">'+gs.slice(0,14).map(function(g,i){return card(g,i===0||i===7?'gp-big':'')}).join('')+'</div>','new');
        genres.forEach(function(n){h+=sec(ICON[n]+' '+n,row(by(n)),n)});
      }else if(v==='new')h=sec('✨ 새 게임',grid(gs.slice(0,60)));
      else if(v==='hot')h=sec('🔥 인기 게임',grid(hot()));
      else if(v==='recent')h=sec('🕘 최근 플레이',grid(recent()));
      else h=sec(ICON[v]+' '+v,grid(by(v)));
      body.innerHTML=h;
      box.querySelectorAll('.gp-side button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-v')===v)});
    }
    box.onclick=function(e){var b=e.target.closest('button[data-v]');if(!b)return;show(b.getAttribute('data-v'));if(!b.closest('.gp-side'))window.scrollTo({top:0,behavior:'smooth'})};
    box.querySelector('.gp-search').oninput=function(){var q=this.value.trim().toLowerCase();if(!q){show('home');return}body.innerHTML=sec('🔎 검색 결과',grid(gs.filter(function(g){return (g.title+' '+g.name+' '+g.slug+' '+g.genre+' '+g.desc).toLowerCase().indexOf(q)>=0})))};
    show('home');
  }

  function drawGame(all){
    var stage=frame.parentElement, col=stage.parentElement;
    var cur=frame.id.replace(/^game-/,'');
    var g=all.filter(function(x){return x.slug===cur})[0];
    var list=[cur].concat(read('gpRecent').filter(function(s){return s!==cur})).slice(0,12);
    save('gpRecent',list);
    var pool=all.filter(function(x){return x.post&&x.slug!==cur});
    var mix=function(a){return a.map(function(x){return[Math.random(),x]}).sort(function(a,b){return a[0]-b[0]}).map(function(p){return p[1]})};
    var same=mix(pool.filter(function(x){return g&&x.genre===g.genre})), rest=mix(pool.filter(function(x){return !g||x.genre!==g.genre}));
    var next=same.concat(rest).slice(0,12);
    var rail=document.createElement('div');rail.className='gp-rail';
    rail.innerHTML='<div class="gp-bar"><a class="gp-btn" href="/">🏠 게임 홈</a>'+(pool.length?'<a class="gp-btn" href="'+esc(mix(pool)[0].post)+'">🎲 아무 게임이나</a>':'')+'</div>'+(next.length?'<p class="gp-rail-t">이어서 할 게임</p><div class="gp-row">'+next.map(function(x){return card(x)}).join('')+'</div>':'');
    // 게임 iframe 은 옮기지 않는다(옮기면 다시 불러옴). '새 창' 줄 뒤에 붙인다.
    var after=stage; var n=stage.nextElementSibling;
    while(n&&(n.tagName==='BUTTON'||n.querySelector('a[target="_blank"]'))){after=n;n=n.nextElementSibling}
    col.insertBefore(rail,after.nextSibling);
  }

  // 목록 화면: 썸네일이 비어 있는 게임 글에 게임 표지를 넣는다.
  function drawThumbs(all){
    document.querySelectorAll('.post-item').forEach(function(it){
      var a=it.querySelector('a[href]'), th=it.querySelector('.thum'), t=it.querySelector('.title');
      if(!a||!th||!t||th.querySelector('img'))return;
      var m=/\[웹게임\] (.+?) - /.exec(t.textContent);
      var g=all.filter(function(x){return (x.post&&x.post.slice(-a.getAttribute('href').length)===a.getAttribute('href'))||(m&&x.name===m[1].trim())})[0];
      if(g)th.innerHTML='<img src="'+esc(g.cover)+'" alt="" loading="lazy">';
    });
  }

  if(frame){
    var st=frame.parentElement, col=st.parentElement;
    document.body.classList.add('gp-is-game');
    if(/16\s*\/\s*9/.test(st.getAttribute('style')||''))document.body.classList.add('gp-wide');
    st.classList.add('gp-stage');col.classList.add('gp-col');
    var h=document.querySelector('.post-cover h1');
    if(h){var t=document.createElement('h1');t.className='gp-title';t.textContent=h.textContent.replace(/^\[웹게임\]\s*/,'').replace(/\s*\(바로 플레이.*\)$/,'');col.insertBefore(t,col.firstChild)}
  }
  if(home||frame||lists){
    fetch(DATA+(DATA.indexOf('data:')===0?'':'?v='+Math.floor(Date.now()/600000))).then(function(r){return r.json()}).then(function(all){
      var draw=home?drawHome:frame?drawGame:drawThumbs; draw(all);
      if(home)fresh(all).then(function(n){if(n)drawHome(all)});
    }).catch(function(){});
  }
})();
