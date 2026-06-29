/* Trang sinh viên — render khung giờ, tìm kiếm, lọc lớp. Không có dữ liệu GV. */
(function(){
  var DATA=window.SCHEDULE; if(!DATA){return;}
  var meta=DATA.meta, waves=DATA.waves;

  function fold(s){return (s||'').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/\s+/g,' ').trim();}
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;}
  function initials(name){var p=name.trim().split(' ');return ((p[0]||'')[0]||'')+((p[p.length-1]||'')[0]||'');}

  // index
  var index=[];
  waves.forEach(function(W,wi){
    W.students.forEach(function(s){
      index.push({s:s, wi:wi, key:fold(s.mssv)+' '+fold(s.ten)});
    });
  });

  // stats
  var stats=[
    {b:meta.tong_sv,s:'Sinh viên'},
    {b:meta.so_khung,s:'Khung giờ'},
    {b:meta.khung,s:meta.buoi+' '+meta.ngay},
    {b:'~'+meta.ket_thuc,s:'Dự kiến xong'}
  ];
  var st=document.getElementById('stats');
  stats.forEach(function(f){var d=el('div','stat');d.appendChild(el('b',null,f.b));d.appendChild(el('span',null,f.s));st.appendChild(d);});
  document.getElementById('wcount').textContent=meta.so_khung+' khung · '+meta.tong_sv+' SV';
  document.getElementById('updated').textContent='Cập nhật '+meta.cap_nhat+' · Đồ án Tổ chức triển khai dự án';

  // filters
  var fw=document.getElementById('filters'), activeLop='ALL';
  function pill(label,val){
    var b=el('button','pill',label); b.setAttribute('aria-pressed',val===activeLop?'true':'false');
    b.onclick=function(){activeLop=val;[].forEach.call(fw.children,function(c){c.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');render();};
    return b;
  }
  fw.appendChild(pill('Tất cả lớp','ALL'));
  meta.lop.forEach(function(l){fw.appendChild(pill(l,l));});

  // break markers by start time
  var breakAfter={}; // map "HH:MM" end-of-window -> break label, place after window whose end == break start
  (meta.breaks||[]).forEach(function(b){ breakAfter[b.range.split(' – ')[0]]=b.range; });

  var winWrap=document.getElementById('windows');
  var hitMssv=null, hitWi=null, openSet={};

  function studentRow(s){
    var hit=hitMssv&&s.mssv===hitMssv;
    var d=el('div','stu'+(hit?' hit':''));
    d.appendChild(el('div','av',initials(s.ten).toUpperCase()));
    var nm=el('div','nm');
    nm.appendChild(el('div','n',s.ten));
    nm.appendChild(el('div','d',s.mssv+' · '+s.lop+' · Nhóm '+s.nhom));
    d.appendChild(nm);
    var tm=el('div','tm');
    tm.appendChild(el('div','big',s.checkin));
    tm.appendChild(el('div','lab','có mặt'));
    d.appendChild(tm);
    return d;
  }

  function render(){
    winWrap.innerHTML='';
    waves.forEach(function(W,wi){
      var vis=W.students.filter(function(s){return activeLop==='ALL'||s.lop===activeLop;});
      if(vis.length){
        var open = openSet[wi] || (hitWi===wi);
        var card=el('div','win'+(open?' open':'')+(hitWi===wi?' hit':''));
        card.id='win-'+wi;
        var h=el('div','win-h');
        h.appendChild(el('div','tno',W.label.split(' – ')[0]));
        var tt=el('div','tt');
        tt.appendChild(el('div','r',W.label));
        tt.appendChild(el('div','s',vis.length+' sinh viên · có mặt từ '+minus12(W.start)));
        h.appendChild(tt);
        h.appendChild(el('div','chev','▾'));
        h.onclick=function(){openSet[wi]=!(openSet[wi]|| (hitWi===wi)); if(hitWi===wi)hitWi=null; render();};
        card.appendChild(h);
        var body=el('div','win-b');
        vis.forEach(function(s){body.appendChild(studentRow(s));});
        card.appendChild(body);
        winWrap.appendChild(card);
      }
      if(breakAfter[W.end] && activeLop==='ALL'){
        var br=el('div','break'); br.appendChild(el('span','ln'));
        br.appendChild(el('span','lb','Nghỉ '+breakAfter[W.end])); br.appendChild(el('span','ln'));
        winWrap.appendChild(br);
      }
    });
  }
  function minus12(hhmm){var p=hhmm.split(':');var m=(+p[0])*60+(+p[1])-12;if(m<0)m=0;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+(m%60)).slice(-2);}

  // search
  var q=document.getElementById('q'), rbox=document.getElementById('result'), clr=document.getElementById('clear');
  function showResult(rec){
    var s=rec.s, W=waves[rec.wi];
    rbox.innerHTML='';
    var card=el('div','rcard'), inner=el('div','inner');
    inner.appendChild(el('div','who',s.ten));
    inner.appendChild(el('div','meta','MSSV '+s.mssv+' · '+s.lop+' · Nhóm '+s.nhom));
    var big=el('div','rbig'); big.appendChild(el('span','lab','Có mặt')); big.appendChild(el('span','val',s.checkin));
    inner.appendChild(big);
    var sub=el('div','rsub');
    sub.innerHTML='<div class="it">Dự kiến vào phòng<b>~ '+s.vao+'</b></div><div class="it">Khung giờ<b>'+W.label+'</b></div>';
    inner.appendChild(sub);
    inner.appendChild(el('div','rnote','Có mặt lúc '+s.checkin+' và chờ được gọi. Giờ vào phòng có thể xê dịch tùy thực tế.'));
    card.appendChild(inner); rbox.appendChild(card);
  }
  function showEmpty(){rbox.innerHTML='';rbox.appendChild(el('div','rempty','Không tìm thấy. Kiểm tra lại MSSV hoặc thử gõ họ tên. Nếu vẫn không thấy, liên hệ giảng viên điều phối.'));}

  /* ---- Chế độ phối hợp ẩn: nhập 9999 ---- */
  var SECRET='9999', gvMode=false, gvLoaded=false;
  function loadGVMap(cb){
    if(gvLoaded||window.__GVMAP){cb();return;}
    var sc=document.createElement('script'); sc.src='assets/q.js';
    sc.onload=function(){gvLoaded=true;cb();};
    sc.onerror=function(){cb('err');};
    document.head.appendChild(sc);
  }
  function setNormalHidden(hidden){
    ['schedSec','filters','windows'].forEach(function(id){var n=document.getElementById(id);if(n)n.style.display=hidden?'none':'';});
  }
  function exitGVMode(){
    if(!gvMode)return; gvMode=false;
    var ov=document.getElementById('gvOverview'); ov.hidden=true; ov.innerHTML='';
    setNormalHidden(false);
  }
  function renderGV(){
    var ov=document.getElementById('gvOverview'); ov.hidden=false; ov.innerHTML='';
    var M=window.__GVMAP;
    var box=el('div','gvov');
    var head=el('div','head');
    head.innerHTML='<div class="t">Chế độ phối hợp giảng viên<small>Mã '+SECRET+' · '+M.meta.ngay+' · '+M.meta.tong_sv+' sinh viên</small></div>';
    var x=el('button','x','Thoát'); x.onclick=function(){q.value='';rbox.innerHTML='';exitGVMode();q.blur();};
    head.appendChild(x); box.appendChild(head);
    var order=['GV1','GV2','GV3','GV4'], ci={GV1:'c1',GV2:'c2',GV3:'c3',GV4:'c4'};
    order.forEach(function(gv){
      var list=M.gv[gv]||[]; if(!list.length)return;
      var su=M.summary[gv];
      var blk=el('div','gvblock '+ci[gv]);
      var gh=el('div','gh');
      gh.innerHTML='<span class="g">'+gv+'</span><span class="cnt">'+su.sv+' SV · '+su.nhom+' nhóm · xong ~'+su.finish+'</span>';
      blk.appendChild(gh);
      var lastN=null;
      list.forEach(function(s){
        var row=el('div','gvrow'+((lastN!==null&&(s.lop+s.nhom)!==lastN)?' nsep':''));
        row.appendChild(el('div','tm',s.start));
        var nm=el('div','nm'); nm.appendChild(el('div','n',s.ten)); nm.appendChild(el('div','d',s.mssv));
        row.appendChild(nm);
        row.appendChild(el('div','ng',s.lop+' · N'+s.nhom));
        blk.appendChild(row); lastN=s.lop+s.nhom;
      });
      box.appendChild(blk);
    });
    ov.appendChild(box);
  }
  function enterGVMode(){
    rbox.innerHTML=''; setNormalHidden(true); gvMode=true;
    loadGVMap(function(err){
      if(err){var ov=document.getElementById('gvOverview');ov.hidden=false;ov.innerHTML='<div class="rempty" style="margin-top:14px">Không tải được dữ liệu phối hợp.</div>';return;}
      renderGV();
      document.getElementById('gvOverview').scrollIntoView({behavior:'smooth',block:'start'});
    });
  }

  var timer=null;
  function doSearch(){
    var raw=q.value.trim();
    if(raw===SECRET){enterGVMode();return;}
    if(gvMode)exitGVMode();
    var term=fold(q.value); hitMssv=null; hitWi=null;
    if(term.length<2){rbox.innerHTML='';render();return;}
    var ms=index.filter(function(r){return r.key.indexOf(term)>-1;});
    if(!ms.length){showEmpty();render();return;}
    var exact=ms.filter(function(r){return fold(r.s.mssv)===term;});
    var pick=exact[0]||ms[0];
    hitMssv=pick.s.mssv; hitWi=pick.wi;
    if(activeLop!=='ALL'&&activeLop!==pick.s.lop){activeLop='ALL';[].forEach.call(fw.children,function(c,i){c.setAttribute('aria-pressed',i===0?'true':'false');});}
    showResult(pick); render();
    var node=document.getElementById('win-'+pick.wi); if(node)node.scrollIntoView({behavior:'smooth',block:'center'});
  }
  q.addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(doSearch,150);});
  q.addEventListener('keydown',function(e){if(e.key==='Enter'){clearTimeout(timer);doSearch();q.blur();}});
  clr.onclick=function(){q.value='';rbox.innerHTML='';hitMssv=null;hitWi=null;exitGVMode();render();q.focus();};

  document.getElementById('findbtn').onclick=function(){
    var s=document.querySelector('.searchwrap'); if(s)s.scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(function(){q.focus();},350);
  };
  var bar=document.getElementById('bar');
  window.addEventListener('scroll',function(){bar.classList.toggle('stuck',window.scrollY>10);},{passive:true});

  render();
})();
