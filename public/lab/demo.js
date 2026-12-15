const demos = {
 clara: ['Clara Network','clara-card-network','What changes when an approved card payment settles?',
 'Approval reserves ₹250. Settle it to move funds between two simulated accounts, then retry. The combined balance stays at ₹1,000.',
 'Read the ledger tests','internal/ledger/ledger_test.go',()=>{
 let stage=0
 return [()=>({'Cardholder':stage===2?'₹750':'₹1,000','On hold':stage===1?'₹250':'₹0','Merchant':stage===2?'₹250':'₹0'}),'Card ready. No funds reserved.',{
 'Authorize ₹250':()=>{if(stage)return 'This payment already has an authorization.';stage=1;return 'Issuer approved the payment and reserved ₹250.'},
 'Settle payment':()=>{if(stage!==1)return stage?'Already settled. No duplicate transfer.':'Authorize the payment first.';stage=2;return 'Posted a ₹250 debit and an equal credit. The hold is released.'}}]}],
 pocket:['QQ Pocket','qq-pocket','What if a worker disappears halfway through a job?',
 'Claim the job, expire the lease and claim it again. A lease lets another worker recover abandoned work. Retries can run more than once.',
 'Explore the worker','worker.py',()=>{
 let state='Queued', attempts=0
 return [()=>({Job:'A17',Status:state,Attempts:attempts}),'Job A17 entered the queue.',{
 'Claim job':()=>{if(state!=='Queued')return 'No queued job is available.';state='Leased';attempts++;return 'Worker '+attempts+' acquired the lease.'},
 'Expire lease':()=>{if(state!=='Leased')return 'No active lease.';state='Queued';return 'The worker stopped responding. The job can be claimed again.'},
 'Complete job':()=>{if(state!=='Leased')return 'A worker needs an active lease.';state='Done';return 'The current worker saved its result.'}}]}],
 pay:['QQ Pay','qq-pay','Can a checkout retry charge a buyer twice?',
 'Capture the same checkout twice, then issue a refund. A repeated capture returns the original outcome. The refund adds a reversing pair of entries.',
 'Inspect the API tests','tests/test_api.py',()=>{
 let n=0
 return [()=>({Checkout:['Pending','Captured','Refunded'][n],Entries:n*2,'Net paid':n===1?'₹500':'₹0'}),'Checkout P42 created for ₹500.',{
 'Capture ₹500':()=>{if(n)return 'Replay of P42. No new entries posted.';n=1;return 'Capture posted. Two balanced entries added.'},
 'Refund ₹500':()=>{if(n!==1)return n?'Already refunded. No new entries.':'No captured payment to refund.';n=2;return 'Reversal posted. The original capture stays in the ledger.'}}]}],
 fleet:['QQ Kashmir','qq-kashmir','Can a delayed GPS event move a vehicle back in time?',
 'Send a fresh location, then deliver an older one. Compare the event time with the time of the last accepted position.',
 'See the route simulator','simulate.py',()=>{
 let n=0,late=0
 return [()=>({Vehicle:'V12',Position:'Stop '+(n+1),Delayed:late}),'Stop 1 recorded at second 0.',{
 'Next location':()=>{n++;return 'Second '+(n*10)+' · Updated position to stop '+(n+1)+'.'},
 'Send late event':()=>{if(!n)return 'Move to the next stop first.';late++;return 'Second '+((n-1)*10)+' · Older point arrived. Latest position unchanged.'}}]}],
 news:['The Bureaucracy','the-bureaucracy','How does a rolling news window change a reading list?',
 'Advance time to see older items leave the 24-hour window. A repeated URL shares the original entry. This example illustrates freshness and deduplication only.',
 'Read the ranking rules','lib/rank.ts',()=>{
 let h=0,added=false
 const stories=[['Water policy',-21],['Budget debate',-12]]
 const active=()=>stories.filter(s=>h-s[1]<24)
 return [()=>({Elapsed:h+'h',Visible:active().length,Window:'24h'}),'Water policy is 21 hours old. Budget debate is 12 hours old.',{
 'Add climate story':()=>{if(added&&active().some(s=>s[0]==='Climate report'))return 'Duplicate URL merged. No extra entry.';stories.push(['Climate report',h]);added=true;return 'Climate report entered the reading list.'},
 'Advance 6 hours':()=>{h+=6;return 'Visible stories after '+h+' hours: '+(active().map(s=>s[0]).join(', ')||'none')+'.'}}]}]
}
function mount(){
 const $=s=>document.querySelector(s)
 const k=new URLSearchParams(location.search).get('project')
 const key=Object.hasOwn(demos,k)?k:'clara'
 const [name,repo,q,note,label,path,init]=demos[key]
 document.title=name+' · Backend lab'
 for(const [id,[title]] of Object.entries(demos)){
  const a=document.createElement('a');a.href='?project='+id;a.textContent=title
  if(key===id)a.setAttribute('aria-current','page')
  $('nav').append(a)
 }
 $('h1').textContent=name;$('#question').textContent=q;$('#note').textContent=note
 $('#source').href='https://github.com/0xMudit/'+repo
 $('#detail').href=$('#source').href+'/blob/HEAD/'+path;$('#detail').textContent=label+' ↗'
 function reset(){
  const [metrics,start,actions]=init()
  $('#buttons').replaceChildren();$('ol').replaceChildren()
  function render(msg){
   $('#metrics').replaceChildren()
   for(const [key,value] of Object.entries(metrics())){
    const box=document.createElement('div'),small=document.createElement('small'),big=document.createElement('strong')
    small.textContent=key;big.textContent=value;box.append(small,big);$('#metrics').append(box)
   }
   const row=document.createElement('li');row.textContent=msg;$('ol').prepend(row)
   if($('ol').children.length>5)$('ol').lastChild.remove()
  }
  for(const [label,act] of Object.entries(actions)){
   const button=document.createElement('button');button.textContent=label;button.onclick=()=>render(act());$('#buttons').append(button)
  }
  render(start)
 }
 $('#reset').onclick=reset;reset()
}
if(typeof document!=='undefined')mount()
else module.exports=demos

