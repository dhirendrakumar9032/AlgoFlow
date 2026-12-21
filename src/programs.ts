// Each observe call describes the preceding line. Keep observations on one line.
type Observe = (title:string,why:string,vars:Record<string,number|string>,active:number[],rows?:Record<string,(number|string)[]>,checks?:number,swaps?:number,stage?:string)=>void

export function prefix(a:number[], t:number, observe:Observe){
  const sums = [0];
  observe("Empty prefix","Zero gives us a boundary before the first value.",{total:0},[],{prefix:sums});
  for (let i=0; i<a.length; i++) {
    sums.push(sums[i]+a[i]);
    observe("Extend the prefix","Add "+a[i]+" once. Subtract two prefix totals later to remove their shared portion.",{i,total:sums[i+1]},[i],{prefix:sums});
  }
  return sums;
}

export function kadane(a:number[], t:number, observe:Observe){
  let end=a[0], best=end;
  observe("Start nonempty","Use the first value so an all-negative input still has a valid answer.",{end,best},[0]);
  for(let i=1;i<a.length;i++){
    const extend=end+a[i];
    end=Math.max(a[i],extend);
    observe(extend<a[i]?"Start over":"Extend the run","Continuing gives "+extend+". Starting here gives "+a[i]+". A smaller total ending at the same place cannot win later.",{end,best,i},[i],{},1);
    best=Math.max(best,end);
    observe("Keep the record","Compare the best run ending here against every earlier ending.",{end,best},[i],{},1);
  }
  return best;
}

export function stock(a:number[], t:number, observe:Observe){
  let low=0, best=0;
  observe("Start with the first price","Day 1 gives us a possible purchase at ₹"+a[0]+". We need a later day to sell. Skipping a trade earns ₹0.",{low,best},[low],{},0,0,"start");
  for(let sell=1;sell<a.length;sell++){
    const price=a[sell];
    observe("Consider Day "+(sell+1)+" as a sale","Today’s price is ₹"+price+". We can only pair it with a day before today.",{low,sell,price,best},[low,sell],{},0,0,"sale");
    const buy=a[low];
    observe("Find the cheapest earlier purchase","Day "+(low+1)+" costs ₹"+buy+". For the same selling price, paying less gives us more profit.",{low,sell,buy,price,best},[low,sell],{},0,0,"buy");
    const gain=price-buy;
    observe("Calculate today’s profit","Selling at ₹"+price+" after paying ₹"+buy+(gain<0?" would lose ₹"+(-gain)+".":gain===0?" breaks even.":" earns ₹"+gain+"."),{low,sell,buy,price,gain,best},[low,sell],{},0,0,"gain");
    const previous=best;
    const improves=gain>previous;
    observe("Does this beat our best?",improves?"This trade earns more than any earlier choice. Update the record next.":gain===previous?"This ties our record. A tie does not increase the profit.":"Today’s trade earns less than ₹"+previous+". Keep the earlier result.",{low,sell,buy,price,gain,previous,best},[low,sell],{},1,0,"test");
    best=Math.max(previous,gain);
    observe(improves?"New maximum profit":"Keep the previous maximum",improves?"We can now earn ₹"+best+" by buying on Day "+(low+1)+" and selling on Day "+(sell+1)+".":gain===previous?"Both choices give ₹"+best+". We keep one profit, never add them together.":best===0?"Skipping a losing trade keeps us at ₹0.":"We already found ₹"+best+". This sale would do worse, so the maximum stays ₹"+best+".",{low,sell,buy,price,gain,previous,best},[low,sell],{},0,0,"record");
    const cheaper=price<buy;
    observe("Is today a cheaper buying day?",cheaper?"₹"+price+" is cheaper than ₹"+buy+". Use today as the candidate for a future sale.":price===buy?"The prices match. The earlier purchase remains just as useful.":"₹"+price+" is higher than ₹"+buy+". Buying today would reduce profit on a later sale.",{low,sell,buy,price,gain,previous,best},[low,sell],{},1,0,"check");
    if(cheaper){
      low=sell;
      observe("Move the buy pointer","Day "+(low+1)+" now has the lowest price. This is a new purchase candidate only. We never sell on the day we buy.",{low,best},[low],{},0,0,"move");
    }
  }
  return best;
}
export function stockScan(a:number[], t:number, observe:Observe){
  let best=0;
  observe("Start with no trade","We can earn ₹0 by doing nothing. Only a later sale can improve this.",{best},[],{},0,0,"start");
  for(let low=0;low<a.length-1;low++){
    for(let sell=low+1;sell<a.length;sell++){
      const buy=a[low], price=a[sell];
      observe("Try this pair of days","Buy on Day "+(low+1)+" and consider selling on Day "+(sell+1)+". Checking every later day covers each legal pair once.",{low,sell,buy,price,best},[low,sell],{},0,0,"buy");
      const gain=price-buy;
      observe("Calculate this trade","The sale brings in ₹"+price+" and the purchase costs ₹"+buy+". A negative result means a loss.",{low,sell,buy,price,gain,best},[low,sell],{},0,0,"gain");
      const previous=best;
      best=Math.max(previous,gain);
      observe(best>previous?"New maximum profit":"Keep the previous maximum",best>previous?"This pair improves our best result by ₹"+(best-previous)+".":gain===previous?"A tie keeps the same profit.":"A smaller result cannot improve the record of ₹"+best+".",{low,sell,buy,price,gain,previous,best},[low,sell],{},1,0,"record");
    }
  }
  return best;
}

export function compact(a:number[], t:number, observe:Observe){
  let write=0;
  for(let read=0;read<a.length;read++){
    const keep=a[read]!==0;
    observe(keep?"Keep this value":"Skip zero","The first "+write+" positions already contain the nonzero values in order.",{read,write},[read,write],{},1);
    if(keep){
      [a[read],a[write]]=[a[write],a[read]];
      observe("Place at the write index","The gap contains only zeros. Swapping with its first position preserves order.",{read,write},[read,write],{},0,Number(read!==write));
      write++;
    }
  }
  return a;
}

export function insertion(a:number[], t:number, observe:Observe){
  for(let i=1;i<a.length;i++){
    for(let j=i;j>0;j--){
      const ordered=a[j-1]<=a[j];
      observe(ordered?"Stop shifting":"Compare left","The prefix before the incoming value is sorted. Stop at the first neighbor no larger than it.",{i,j},[j-1,j],{},1);
      if(ordered) break;
      [a[j-1],a[j]]=[a[j],a[j-1]];
      observe("Slide left","Cross one larger neighbor. Equal values keep their order.",{i,j},[j-1,j],{},0,1);
    }
  }
  return a;
}

export function selection(a:number[], t:number, observe:Observe){
  for(let i=0;i<a.length-1;i++){
    let min=i;
    for(let j=i+1;j<a.length;j++){
      if(a[j]<a[min]) min=j;
      observe("Find the minimum","Index "+min+" holds the smallest value scanned since position "+i+". The earlier prefix is final.",{i,j,min},[min,j],{},1);
    }
    [a[i],a[min]]=[a[min],a[i]];
    observe("Fix one position","All remaining candidates were checked. Nothing smaller can belong at "+i+".",{i,min},[i,min],{},0,Number(i!==min));
  }
  return a;
}

export function linear(a:number[], t:number, observe:Observe){
  for(let i=0;i<a.length;i++){
    const found=a[i]===t;
    observe(found?"Found a match":"Discard one position","Without an ordering guarantee, a mismatch only rules out this one position.",{i,target:t},[i],{},1);
    if(found) return i;
  }
  return -1;
}

export function lower(a:number[], t:number, observe:Observe){
  let lo=0, hi=a.length;
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2);
    observe("Split the interval","The boundary could be anywhere from lo through hi, including after the last value.",{lo,mid,hi,target:t},[mid],{candidates:[lo,"…",hi]});
    if(a[mid]<t) lo=mid+1;
    else hi=mid;
    observe("Narrow the boundary",a[mid]<t?"Every value through mid is too small.":"Keep mid as a possible first match. An equal value might occur earlier.",{lo,hi,mid},[mid],{candidates:[lo,"…",hi]},1);
  }
  return lo;
}

export function palindrome(a:number[], t:number, observe:Observe){
  let l=0, r=a.length-1;
  while(l<r){
    const match=a[l]===a[r];
    observe(match?"Mirror match":"Mismatch",match?"Matching ends leave only the interior to check.":"One mismatched pair disproves symmetry. No inner match can repair it.",{l,r},[l,r],{},1);
    if(!match) return false;
    l++; r--;
  }
  return true;
}

export function unique(a:number[], t:number, observe:Observe){
  const last=new Map();
  let left=0,best=0;
  for(let i=0;i<a.length;i++){
    const previous=last.get(a[i])??-1;
    left=Math.max(left,previous+1);
    observe("Exclude a repeated letter","The last copy was at "+previous+". Never move left backward or an older duplicate could reappear.",{left,i,previous,best},[left,i],{window:a.slice(left,i+1).map(v=>String.fromCharCode(v))},1);
    last.set(a[i],i);
    best=Math.max(best,i-left+1);
    observe("Measure the window","Every letter here is distinct. Compare the current length with the longest seen so far.",{left,i,best},[left,i],{window:a.slice(left,i+1).map(v=>String.fromCharCode(v))},1);
  }
  return best;
}

export function buckets(a:number[], t:number, observe:Observe){
  const table=[[],[],[],[]] as number[][];
  for(let i=0;i<a.length;i++){
    const index=((a[i]%4)+4)%4;
    observe("Compute a bucket","Normalize the remainder to 0–3, including for negative keys. Equal remainders can belong to different keys.",{key:a[i],index},[i],Object.fromEntries(table.entries()));
    table[index].push(a[i]);
    observe(table[index].length>1?"Chain a collision":"Insert key","Keep every value in its bucket. A lookup checks only the matching chain.",{key:a[i],index,load:(i+1)/4},[i],Object.fromEntries(table.entries()));
  }
  return table;
}

export function middle(a:number[], t:number, observe:Observe){
  const next=a.map((_,i)=>i+1<a.length?i+1:-1);
  let slow=0, fast=0;
  while(fast!==-1 && next[fast]!==-1){
    slow=next[slow];
    fast=next[next[fast]];
    observe("Advance at two speeds","Two links for fast correspond to one link for slow. When fast runs out of pairs, slow is at the second middle for an even list.",{slow,fast},[slow,fast],{next});
  }
  return slow;
}

export function links(a:number[], t:number, observe:Observe){
  const next=a.map((_,i)=>i+1<a.length?i+1:-1);
  let prev=-1, cur=0;
  while(cur!==-1){
    const tail=next[cur];
    observe("Save the suffix","Remember the next node before changing the link. Otherwise the rest of the chain becomes unreachable.",{prev,cur,tail},[cur,tail],{next});
    next[cur]=prev;
    observe("Reverse one link","Connect the current node to the reversed prefix. The saved tail still points to the untouched suffix.",{prev,cur,tail},[cur,prev],{next});
    prev=cur; cur=tail;
  }
  return next;
}

export function greater(a:number[], t:number, observe:Observe){
  const stack=[] as number[], answer=a.map(()=>-1);
  for(let i=0;i<a.length;i++){
    while(stack.length && a[stack[stack.length-1]]<a[i]){
      const j=stack.pop()!;
      answer[j]=a[i];
      observe("Resolve a waiting index","Nothing between "+j+" and "+i+" was larger. This is its first greater neighbor.",{i,j},[j,i],{stack,answer});
    }
    stack.push(i);
    observe("Wait for a larger value","Stack indices point to nonincreasing values. Equal elements still need a strictly larger neighbor.",{i},[i],{stack,answer});
  }
  return answer;
}

export function heap(a:number[], t:number, observe:Observe){
  for(let i=1;i<a.length;i++){
    let j=i;
    while(j>0){
      const p=Math.floor((j-1)/2);
      observe("Check the parent","Only the new path to the root can violate the minimum heap rule.",{i,j,p},[j,p],{heap:a.slice(0,i+1)},1);
      if(a[p]<=a[j]) break;
      [a[p],a[j]]=[a[j],a[p]];
      observe("Rise one level","The smaller key must sit above the larger one. Check its new parent next.",{i,j,p},[j,p],{heap:a.slice(0,i+1)},0,1);
      j=p;
    }
  }
  return a;
}

export function jump(a:number[], t:number, observe:Observe){
  let reach=0;
  for(let i=0;i<a.length;i++){
    const blocked=i>reach;
    observe(blocked?"Gap in reach":"Reachable index","Every index up to "+reach+" is reachable. A gap means no earlier jump can land here or beyond.",{i,reach},[i],{},1);
    if(blocked) return false;
    reach=Math.max(reach,i+a[i]);
    observe("Extend the frontier","Keep all landing choices up to the farthest reachable position. Committing to the longest jump could land on a zero.",{i,reach},[i,Math.min(reach,a.length-1)],{},1);
  }
  return true;
}

export function bits(a:number[], t:number, observe:Observe){
  let value=a[0], count=0;
  while(value){
    const mask=value-1;
    observe("Subtract one","Subtracting one flips the lowest set bit and all trailing zeros.",{value,mask,count},[0],{value:value.toString(2).padStart(8,"0").split(""),mask:mask.toString(2).padStart(8,"0").split("")});
    value=value & mask;
    count++;
    observe("Clear one bit","AND keeps only bits shared by both rows. Exactly one set bit disappears.",{value,count},[0],{value:value.toString(2).padStart(8,"0").split("")});
  }
  return count;
}

export function gcd(a:number[], t:number, observe:Observe){
  let x=Math.abs(a[0]),y=Math.abs(a[1]);
  while(y){
    const r=x%y;
    observe("Divide with remainder","Every common divisor of x and y divides x minus a multiple of y. The smaller remainder keeps the same common divisors.",{x,y,r},[0,1],{division:[x,"%",y,"=",r]});
    x=y; y=r;
  }
  return x;
}
export function recursive(a:number[], t:number, observe:Observe){
  const stack=[] as number[];
  function sum(i:number):number{
    stack.push(i);
    observe("Call sum("+i+")","Each frame owns one suffix. Reaching the array length gives the empty suffix.",{i},[i],{stack});
    if(i===a.length){
      stack.pop();
      observe("Base case","An empty suffix contributes zero. Return to the most recent waiting call.",{i,result:0},[],{stack});
      return 0;
    }
    const value=a[i]+sum(i+1);
    stack.pop();
    observe("Return "+value,"Add the current item to the completed suffix. This frame now has no work left.",{i,value},[i],{stack});
    return value;
  }
  return sum(0);
}

export function subsets(a:number[], t:number, observe:Observe){
  const path=[] as number[], out=[] as number[][];
  function visit(i:number){
    if(i===a.length){
      out.push(path.slice());
      observe("Record subset","Every position has a decision. Copy the path so backtracking cannot change the saved answer.",{i,count:out.length},[],{path});
      return;
    }
    path.push(a[i]);
    observe("Include "+a[i],"Choose this position and explore every decision for the remaining suffix.",{i,count:out.length},[i],{path});
    visit(i+1);
    path.pop();
    observe("Exclude "+a[i],"Undo the choice before exploring the other branch. The earlier prefix stays unchanged.",{i,count:out.length},[i],{path});
    visit(i+1);
  }
  visit(0);
  return out;
}

export function matrix(a:number[], t:number, observe:Observe){
  const width=3, out=a.slice();
  for(let r=0;r<width;r++){
    for(let c=r+1;c<width;c++){
      const i=r*width+c, j=c*width+r;
      observe("Reflect across the diagonal","Cell ("+r+", "+c+") trades places with ("+c+", "+r+"). The diagonal stays fixed.",{r,c},[i,j],{grid:out});
      [out[i],out[j]]=[out[j],out[i]];
      observe("Finish this pair","Visit only the upper triangle. Visiting both halves would undo this exchange.",{r,c},[i,j],{grid:out},0,1);
    }
  }
  return out;
}

export function graph(a:number[], t:number, observe:Observe){
  const n=Math.sqrt(a.length);
  const dist=a.slice(0,n).map(()=>-1), queue=[0];
  dist[0]=0;
  for(let head=0;head<queue.length;head++){
    const u=queue[head];
    observe("Visit vertex "+u,"The oldest pending vertex has the shortest remaining distance. Read its outgoing row.",{u,level:dist[u]},[u],{dist,queue:queue.slice(head)});
    for(let v=0;v<n;v++){
      if(!a[u*n+v]) continue;
      observe("Check edge "+u+" → "+v,dist[v]<0?"A first visit gives the fewest edges because the queue processes layers in order.":"Already discovered. Adding it again can loop around a cycle.",{u,v},[u,v],{dist,queue:queue.slice(head+1)},1);
      if(dist[v]!==-1) continue;
      dist[v]=dist[u]+1;
      queue.push(v);
      observe("Enqueue "+v,"Mark the distance immediately so another parent cannot enqueue the same vertex.",{u,v},[u,v],{dist,queue:queue.slice(head+1)});
    }
  }
  return dist;
}

export function bst(a:number[], t:number, observe:Observe){
  const left=a.map(()=>-1), right=left.slice();
  for(let i=1;i<a.length;i++){
    let p=0;
    while(true){
      const side=a[i]<a[p]?left:right;
      observe(side===left?"Follow left":"Follow right","A smaller key belongs on the left. Equal keys go right consistently.",{i,p},[p,i],{left,right},1);
      if(side[p]===-1){
        side[p]=i;
        observe("Attach leaf","This empty link is the first open position that respects all ancestor comparisons.",{i,p},[i],{left,right});
        break;
      }
      p=side[p];
    }
  }
  return [left,right];
}

export function trie(a:number[], t:number, observe:Observe){
  const nodes=[new Map()], ends=[] as number[];
  let p=0;
  for(let i=0;i<a.length;i++){
    if(a[i]===32){
      ends.push(p); p=0;
      observe("Finish a word","Save the terminal node, then restart from the root for the next word.",{i,p},[i],{ends,edges:nodes.flatMap((m,j)=>Array.from(m,([k,v])=>j+"→"+String.fromCharCode(k)+"→"+v))});
      continue;
    }
    const fresh=!nodes[p].has(a[i]);
    if(fresh){
      nodes[p].set(a[i],nodes.length);
      nodes.push(new Map());
    }
    p=nodes[p].get(a[i]);
    observe(fresh?"Create a branch":"Reuse the prefix","Each outgoing letter has just one child. Shared prefixes follow the same path.",{i,p},[i],{ends,edges:nodes.flatMap((m,j)=>Array.from(m,([k,v])=>j+"→"+String.fromCharCode(k)+"→"+v))},1);
  }
  ends.push(p);
  return ends;
}

export function union(a:number[], t:number, observe:Observe){
  const parent=[0,1,2,3,4,5];
  function root(x:number):number{
    if(parent[x]!==x){
      parent[x]=root(parent[x]);
      observe("Compress the path","Future lookups from this vertex can jump directly to the component root.",{x},[x],{parent});
    }
    return parent[x];
  }
  for(let i=0;i<a.length;i+=2){
    const u=root(a[i]), v=root(a[i+1]);
    observe("Check representatives","Two vertices already share a component exactly when their roots match.",{u,v},[u,v],{parent},1);
    if(u!==v){
      parent[u]=v;
      observe("Join components","Only a root changes its parent. Its entire component follows it.",{u,v},[u,v],{parent});
    }
  }
  return parent;
}

export function pairs(a:number[], t:number, observe:Observe){
  let count=0;
  for(let i=0;i<a.length;i++){
    for(let j=i+1;j<a.length;j++){
      count++;
      observe("Count one pair","Fix the first index and choose only later partners. Each unordered pair occurs exactly once.",{i,j,count},[i,j],{pairs:[count,"of",a.length*(a.length-1)/2]});
    }
  }
  return count;
}
export function merge(a:number[], t:number, observe:Observe){
  function sort(lo:number,hi:number){
    if(hi-lo<=1) return;
    const mid=Math.floor((lo+hi)/2);
    observe("Split the range","Sort each half independently. The right boundary is excluded.",{lo,mid,hi},[lo,hi-1],{left:a.slice(lo,mid),right:a.slice(mid,hi)});
    sort(lo,mid);
    sort(mid,hi);
    const left=a.slice(lo,mid),right=a.slice(mid,hi);
    let i=0,j=0;
    for(let k=lo;k<hi;k++){
      const both=i<left.length && j<right.length;
      const takeLeft=j===right.length || (i<left.length && left[i]<=right[j]);
      observe(takeLeft?"Choose left":"Choose right",both?"The smaller front value is the smallest remaining value. Prefer left on ties to keep order.":"One half is empty. Copy the next value from the remaining half.",{lo,hi,k},[k],{left:left.slice(i),right:right.slice(j),merged:a.slice(lo,k)},Number(both));
      a[k]=takeLeft?left[i++]:right[j++];
      observe("Extend the merge","The written prefix is final for this range. Unread values are safe in the two buffers.",{lo,hi,k},[k],{left:left.slice(i),right:right.slice(j),merged:a.slice(lo,k+1)});
    }
  }
  sort(0,a.length);
  return a;
}

export function quick(a:number[], t:number, observe:Observe){
  function sort(lo:number,hi:number){
    if(lo>=hi) return;
    const pivot=a[hi];
    let p=lo;
    observe("Choose the final key","Reserve the last value as pivot. The boundary p marks the start of the larger-or-equal group.",{lo,hi,p,pivot},[hi],{pivot:[pivot]});
    for(let j=lo;j<hi;j++){
      const smaller=a[j]<pivot;
      observe(smaller?"Move below pivot":"Leave on the right","Every position before p in this range is smaller than "+pivot+". Test the next unclassified item.",{p,j,pivot},[j,hi],{smaller:a.slice(lo,p),other:a.slice(p,j)},1);
      if(smaller){
        [a[p],a[j]]=[a[j],a[p]];
        observe("Grow the lower partition","Place this smaller value at the boundary and advance the boundary by one.",{p,j,pivot},[p,j],{smaller:a.slice(lo,p+1)},0,Number(p!==j));
        p++;
      }
    }
    [a[p],a[hi]]=[a[hi],a[p]];
    observe("Fix the pivot","No smaller item remains to its right. Sort the two open sides separately.",{lo,hi,p,pivot},[p],{smaller:a.slice(lo,p),pivot:[pivot],other:a.slice(p+1,hi+1)},0,Number(p!==hi));
    sort(lo,p-1);
    sort(p+1,hi);
  }
  sort(0,a.length-1);
  return a;
}

export function intervals(a:number[], t:number, observe:Observe){
  const ranges=[] as number[][], merged=[] as number[][];
  for(let i=0;i<a.length;i+=2){
    ranges.push([Math.min(a[i],a[i+1]),Math.max(a[i],a[i+1])]);
  }
  ranges.sort((x,y)=>x[0]-y[0]);
  observe("Sort by start","Normalize endpoint pairs and sort them so no later interval can start earlier.",{count:ranges.length},[],{ranges:ranges.map(x=>x.join("…"))});
  for(const [start,end] of ranges){
    const last=merged[merged.length-1];
    if(!last || start>last[1]){
      merged.push([start,end]);
      observe("Open a new range","A gap makes the previous interval final because future starts cannot move backward.",{start,end},[],{merged:merged.map(x=>x.join("…"))},Number(!!last));
    }else{
      last[1]=Math.max(last[1],end);
      observe("Combine overlapping ranges","Touching endpoints count as overlapping. Keep the farther end to avoid shrinking a containing range.",{start,end},[],{merged:merged.map(x=>x.join("…"))},1);
    }
  }
  return merged;
}

export function dijkstra(a:number[], t:number, observe:Observe){
  const n=Math.sqrt(a.length);
  const dist=a.slice(0,n).map(()=>Infinity),done=dist.map(()=>false);
  dist[0]=0;
  for(let i=0;i<n;i++){
    let u=-1;
    for(let j=0;j<n;j++){
      if(!done[j] && (u===-1 || dist[j]<dist[u])) u=j;
    }
    if(u===-1 || dist[u]===Infinity) break;
    done[u]=true;
    observe("Settle vertex "+u,"This tentative distance is smallest. Nonnegative edges prevent any longer prefix from beating it.",{u,cost:dist[u]},[u],{dist,settled:done.map(x=>Number(x))});
    for(let v=0;v<n;v++){
      const weight=a[u*n+v];
      if(!weight || done[v]) continue;
      const via=dist[u]+weight;
      observe("Try edge "+u+" → "+v,"The route through "+u+" costs "+via+". Keep it only when cheaper than the current route.",{u,v,weight,via},[u,v],{dist},1);
      if(via<dist[v]){
        dist[v]=via;
        observe("Lower the estimate","The new path is cheaper. Its cost remains tentative until this vertex is settled.",{u,v,weight,via},[u,v],{dist});
      }
    }
  }
  return dist.map(x=>x===Infinity?-1:x);
}
export function rangeScan(a:number[], t:number, observe:Observe){
  let best=a[0];
  for(let start=0;start<a.length;start++){
    let total=0;
    for(let end=start;end<a.length;end++){
      total+=a[end];
      best=Math.max(total,best);
      observe("Evaluate the next interval","Extend the running sum by one value. Other starts still repeat work at the same end. Keep only the strongest ending sum to improve this.",{start,end,total,best},[start,end],{range:a.slice(start,end+1)},1);
    }
  }
  return best;
}

export function greaterScan(a:number[], t:number, observe:Observe){
  const answer=a.map(()=>-1);
  for(let i=0;i<a.length;i++){
    for(let j=i+1;j<a.length;j++){
      const hit=a[j]>a[i];
      observe(hit?"First larger neighbor":"Keep searching","Only a strictly greater value ends this search. Many waiting positions may be testing the same candidate.",{i,j},[i,j],{answer},1);
      if(hit){
        answer[i]=a[j];
        observe("Save the first match","No earlier neighbor passed the test. Stop this scan and start the next position.",{i,j},[i,j],{answer});
        break;
      }
    }
  }
  return answer;
}

export function distinctScan(a:number[], t:number, observe:Observe){
  let best=0;
  for(let left=0;left<a.length;left++){
    const seen=new Set();
    for(let right=left;right<a.length;right++){
      const repeat=seen.has(a[right]);
      observe(repeat?"Duplicate found":"New character",repeat?"Every longer substring from this start also repeats this character. Try the next start.":"Record this letter. Restarting the set at every left index repeats work.",{left,right,best},[left,right],{letters:[...seen].map(c=>String.fromCharCode(Number(c)))},1);
      if(repeat) break;
      seen.add(a[right]);
      best=Math.max(best,seen.size);
      observe("Measure distinct letters","The set contains every letter in this interval once. Its size equals the current length.",{left,right,best},[left,right],{letters:[...seen].map(c=>String.fromCharCode(Number(c)))},1);
    }
  }
  return best;
}
