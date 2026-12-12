export const address = '0x6a156bb17046cb941b79ac7691b242163f98a472';
export const states = ['None','Open','Assigned','Submitted','Disputed','Accepted','Refunded','Resolved','Cancelled'];
export function decode(id, hex) {
  if (!/^0x[0-9a-f]{704}$/i.test(hex)) throw Error('Invalid task response');
  const words = hex.slice(2).match(/.{64}/g);
  const number = i => BigInt('0x' + words[i]);
  const status = states[Number(number(7))];
  if (!status || status === 'None') throw Error('Missing task');
  const amount = number(2).toString().padStart(7,'0');
  return {id, status, amount: amount.slice(0,-6)+'.'+amount.slice(-6),
    poster:'0x'+words[0].slice(-40), worker:number(1) ? '0x'+words[1].slice(-40) : 'Unassigned',
    deadline:Number(number(3))*1000, specHash:'0x'+words[8]};
}

export async function snapshot(url) {
  if (new URL(url).protocol !== 'https:') throw Error('HTTPS required');
  async function batch(calls) {
    const response = await fetch(url,{method:'POST', credentials:'omit',
      headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),
      body:JSON.stringify(calls.map(([method,params],id)=>({jsonrpc:'2.0',id,method,params})))});
    if (!response.ok) throw Error('HTTP '+response.status);
    const rows = await response.json();
    return calls.map((_,id)=>{
      const value = rows.find(row=>row.id===id)?.result;
      if (!/^0x[0-9a-f]+$/i.test(value)) throw Error('RPC rejected request');
      return value;
    });
  }
  const [chain,block] = await batch([['eth_chainId',[]],['eth_blockNumber',[]]]);
  if (BigInt(chain)!==8453n) throw Error('Wrong network');
  const read = data => ['eth_call',[{to:address,data},block]];
  const [next] = await batch([read('0xfdc3d8d7')]);
  const count = Number(BigInt(next))-1;
  if (!Number.isSafeInteger(count) || count<0 || count>10000) throw Error('Unexpected task count');
  const tasks = [];
  for(let end=count;end>0;end-=20) {
    const ids = Array.from({length:Math.min(end,20)},(_,i)=>end-i);
    const results = await batch(ids.map(id=>read('0x1d65e77e'+id.toString(16).padStart(64,'0'))));
    results.forEach((hex,i)=>tasks.push(decode(ids[i],hex)));
  }
  return {tasks,block:Number(block)};
}
