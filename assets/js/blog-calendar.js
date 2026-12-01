(() => {
 const root=document.getElementById('ot-calendar'), data=document.getElementById('ot-calendar-data');
 if(!root||!data)return;
 const posts=JSON.parse(data.textContent); if(!posts.length)return;
 const months=[...new Set(posts.map(p=>p.date.slice(0,7)))].sort();
 let current=root.dataset.initial||months.at(-1);
 const prev=root.querySelector('[data-prev]'), next=root.querySelector('[data-next]'), grid=root.querySelector('[data-grid]'), entries=root.querySelector('[data-entries]');
 root.querySelector('.ot-calendar-controls').hidden=false;
 const move=delta=>{const [y,m]=current.split('-').map(Number);const d=new Date(Date.UTC(y,m-1+delta,1));current=d.toISOString().slice(0,7);render();};
 prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
 function render(){
 const [y,m]=current.split('-').map(Number), first=new Date(Date.UTC(y,m-1,1)), offset=(first.getUTCDay()+6)%7, count=new Date(Date.UTC(y,m,0)).getUTCDate();
 root.querySelector('[data-month]').textContent=first.toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
 prev.disabled=current<=months[0];next.disabled=current>=months.at(-1);grid.replaceChildren();entries.replaceChildren();
 const table=document.createElement('table');table.className='ot-calendar-table';table.setAttribute('aria-label','Publication dates');const head=table.createTHead().insertRow();
 ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach(d=>{const th=document.createElement('th');th.scope='col';th.textContent=d[0];th.setAttribute('aria-label',d);head.append(th);});
 const body=table.createTBody();let row;
 for(let i=0;i<Math.ceil((offset+count)/7)*7;i++){if(i%7===0)row=body.insertRow();const cell=row.insertCell(),day=i-offset+1;if(day<1||day>count)continue;const date=current+'-'+String(day).padStart(2,'0'), matches=posts.filter(p=>p.date===date);const el=document.createElement(matches.length?'button':'span');el.textContent=day;cell.append(el);
 if(matches.length){el.type='button';el.setAttribute('aria-label',date+': '+matches.length+' posts');el.setAttribute('aria-pressed','false');el.addEventListener('click',()=>{grid.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));entries.replaceChildren();const list=document.createElement('ul');list.className='ot-calendar-entries';matches.forEach(p=>{const li=document.createElement('li'),a=document.createElement('a');a.href=p.url;a.textContent=p.title;li.append(a);list.append(li);});entries.append(list);});}}
 grid.append(table);
 }
 render();
})();
