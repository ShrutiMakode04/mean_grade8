import React, { useState, useCallback, useEffect, useRef } from 'react';

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STATION 1 â€” ENHANCED LIVE DATA SPINNER
   3 Modes: Free Spin | Target Challenge | Speed Round
   Live bar chart, mean trend, spin history log
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function Station1({ onNext }) {
  const SEGMENTS = [3, 7, 5, 9, 2, 8, 4, 6, 1, 10];
  const COLORS   = ['#7C3AED','#EC4899','#F59E0B','#10B981','#4F46E5','#E11D48','#D97706','#8B5CF6','#06B6D4','#EF4444'];
  const MODES = [
    { key:'free',   label:'ðŸŽ¡ Free Spin',       desc:'Spin as many times as you like. Watch the mean settle!' },
    { key:'target', label:'ðŸŽ¯ Target Challenge', desc:'Can you spin until your mean hits exactly 5? Beat it in 10 spins!' },
    { key:'speed',  label:'âš¡ Speed Round',      desc:'10 auto-spins in 5 seconds! Predict the final mean before it stops!' },
  ];

  const [mode, setMode]       = useState('free');
  const [spinning, setSpinning] = useState(false);
  const [angle, setAngle]     = useState(0);
  const [values, setValues]   = useState([]);
  const [lastVal, setLastVal] = useState(null);
  const [done, setDone]       = useState(false);
  const [autoRunning, setAutoRunning] = useState(false);
  const [prediction, setPrediction]   = useState('');
  const [predLocked, setPredLocked]   = useState(false);
  const [revealed, setRevealed]       = useState(false);
  const [history, setHistory]         = useState([]); // [{val, meanAfter}]
  const angleRef = useRef(0);

  const mean    = values.length ? +(values.reduce((a,b)=>a+b,0)/values.length).toFixed(2) : 0;
  const maxVal  = 10;
  const cx = 110, cy = 110, r = 100;
  const slice = (2*Math.PI)/SEGMENTS.length;

  // mean trend: rising / falling / stable
  const trend = history.length >= 2
    ? (history.at(-1).meanAfter > history.at(-2).meanAfter ? 'â†‘' : history.at(-1).meanAfter < history.at(-2).meanAfter ? 'â†“' : 'â†’')
    : 'â€”';
  const trendColor = trend === 'â†‘' ? '#10B981' : trend === 'â†“' ? '#E11D48' : 'var(--gold)';

  const spinOnce = useCallback((currentAngle, onDone) => {
    const extra = 1440 + Math.floor(Math.random()*360);
    const newAngle = currentAngle + extra;
    angleRef.current = newAngle;
    setAngle(newAngle);
    return new Promise(res => {
      setTimeout(() => {
        const seg = Math.floor(((newAngle % 360)/360)*SEGMENTS.length);
        const val = SEGMENTS[(SEGMENTS.length-1-(seg%SEGMENTS.length))%SEGMENTS.length];
        res({val, newAngle});
      }, 2000);
    });
  }, [SEGMENTS]);

  const handleSpin = useCallback(async () => {
    if (spinning || autoRunning) return;
    if (mode==='free'  && values.length>=12) return;
    if (mode==='target'&& values.length>=10) return;
    setSpinning(true);
    const {val, newAngle} = await spinOnce(angleRef.current);
    setLastVal(val);
    setValues(v => {
      const nv=[...v,val];
      const m = +(nv.reduce((a,b)=>a+b,0)/nv.length).toFixed(2);
      setHistory(h=>[...h,{val,meanAfter:m,spin:nv.length}]);
      if(mode==='target' && nv.length>=5) setDone(true);
      if(mode==='free'   && nv.length>=8) setDone(true);
      return nv;
    });
    setSpinning(false);
  }, [spinning, autoRunning, mode, values.length, spinOnce]);

  const runSpeedRound = useCallback(async () => {
    if (!predLocked || autoRunning) return;
    setAutoRunning(true);
    setValues([]); setHistory([]); setLastVal(null);
    angleRef.current = 0;
    let ang = 0;
    for (let i=0; i<10; i++) {
      const extra = 720 + Math.floor(Math.random()*360);
      ang += extra;
      angleRef.current = ang;
      setAngle(ang);
      await new Promise(res=>setTimeout(res, 700));
      const seg = Math.floor(((ang%360)/360)*SEGMENTS.length);
      const val = SEGMENTS[(SEGMENTS.length-1-(seg%SEGMENTS.length))%SEGMENTS.length];
      setLastVal(val);
      setValues(v=>{
        const nv=[...v,val];
        const m=+(nv.reduce((a,b)=>a+b,0)/nv.length).toFixed(2);
        setHistory(h=>[...h,{val,meanAfter:m,spin:nv.length}]);
        return nv;
      });
    }
    setAutoRunning(false);
    setRevealed(true);
    setDone(true);
  }, [predLocked, autoRunning, SEGMENTS]);

  const reset = () => {
    setValues([]); setDone(false); setLastVal(null);
    setAngle(0); angleRef.current=0; setHistory([]);
    setPrediction(''); setPredLocked(false); setRevealed(false);
    setAutoRunning(false);
  };

  const switchMode = (m) => { reset(); setMode(m); };

  const targetHit = mode==='target' && values.length>=5 && Math.abs(mean-5)<=0.5;
  const predCorrect = revealed && Math.abs(parseFloat(prediction)-mean)<=0.5;

  return (
    <div style={{ textAlign:'center', userSelect:'none' }}>
      <h2 style={{ fontFamily:'var(--font-display)', color:'var(--gold)', fontSize:'1.6rem', marginBottom:4 }}>ðŸŽ¡ Live Data Spinner</h2>

      {/* Mode tabs */}
      <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', marginBottom:14 }}>
        {MODES.map(m=>(
          <button key={m.key} onClick={()=>switchMode(m.key)}
            style={{ padding:'8px 16px', borderRadius:20, fontFamily:'var(--font-display)', fontWeight:700, fontSize:'0.85rem', cursor:'pointer', border:`2px solid ${mode===m.key?'var(--gold)':'rgba(255,255,255,0.15)'}`, background:mode===m.key?'rgba(255,193,7,0.15)':'rgba(255,255,255,0.03)', color:mode===m.key?'var(--gold)':'var(--text-secondary)', transition:'0.2s' }}>
            {m.label}
          </button>
        ))}
      </div>
      <p style={{ color:'var(--text-secondary)', fontSize:'0.95rem', marginBottom:16 }}>
        {MODES.find(m=>m.key===mode)?.desc}
      </p>

      {/* Speed Round â€” prediction input */}
      {mode==='speed' && !predLocked && (
        <div style={{ display:'flex', gap:10, justifyContent:'center', alignItems:'center', marginBottom:16, flexWrap:'wrap' }}>
          <span style={{ color:'white', fontWeight:700 }}>Predict final mean (0â€“10):</span>
          <input type="number" min={0} max={10} step={0.5} value={prediction}
            onChange={e=>setPrediction(e.target.value)}
            style={{ width:70, padding:'8px 10px', borderRadius:10, border:'2px solid var(--gold)', background:'rgba(255,193,7,0.1)', color:'var(--gold)', fontSize:'1.1rem', fontWeight:900, textAlign:'center' }}/>
          <button disabled={!prediction} onClick={()=>setPredLocked(true)}
            style={{ padding:'8px 20px', borderRadius:20, background:'var(--gold)', color:'#1a1a2e', border:'none', fontWeight:900, cursor:'pointer' }}>Lock In!</button>
        </div>
      )}
      {mode==='speed' && predLocked && !autoRunning && !done && (
        <div style={{ marginBottom:16 }}>
          <div style={{ color:'var(--gold)', fontWeight:700, marginBottom:8 }}>Your prediction: <strong>{prediction}</strong> â€” Ready?</div>
          <button className="btn btn-primary btn-lg" onClick={runSpeedRound}>âš¡ GO!</button>
        </div>
      )}

      <div style={{ display:'flex', gap:24, justifyContent:'center', alignItems:'flex-start', flexWrap:'wrap' }}>
        {/* Spinner */}
        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
          <div style={{ position:'relative', width:220, height:220 }}>
            <div style={{ position:'absolute', top:-14, left:'50%', transform:'translateX(-50%)', zIndex:10, width:0, height:0, borderLeft:'10px solid transparent', borderRight:'10px solid transparent', borderTop:'22px solid #ffc107', filter:'drop-shadow(0 2px 6px rgba(255,193,7,0.6))' }} />
            <svg width={220} height={220} style={{ transform:`rotate(${angle}deg)`, transition:spinning||autoRunning?'transform 0.65s cubic-bezier(0.17,0.67,0.12,0.99)':'none', borderRadius:'50%', boxShadow:'0 0 30px rgba(124,58,237,0.4)' }}>
              {SEGMENTS.map((val,i)=>{
                const startA=i*slice-Math.PI/2, endA=(i+1)*slice-Math.PI/2;
                const x1=cx+r*Math.cos(startA), y1=cy+r*Math.sin(startA);
                const x2=cx+r*Math.cos(endA),   y2=cy+r*Math.sin(endA);
                const mx=cx+(r*0.65)*Math.cos((startA+endA)/2);
                const my=cy+(r*0.65)*Math.sin((startA+endA)/2);
                return(<g key={i}>
                  <path d={`M ${cx},${cy} L ${x1},${y1} A ${r},${r} 0 0,1 ${x2},${y2} Z`} fill={COLORS[i]} stroke="rgba(255,255,255,0.15)" strokeWidth={1.5}/>
                  <text x={mx} y={my} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize={14} fontWeight={900} fontFamily="Fredoka">{val}</text>
                </g>);
              })}
              <circle cx={cx} cy={cy} r={16} fill="#1a1a2e" stroke="rgba(255,255,255,0.3)" strokeWidth={2}/>
            </svg>
          </div>

          {/* Spin button â€” only for free & target modes */}
          {mode!=='speed' && (
            <button onClick={handleSpin}
              disabled={spinning||(mode==='free'&&values.length>=12)||(mode==='target'&&values.length>=10)}
              style={{ padding:'14px 36px', borderRadius:'var(--radius-full)', fontFamily:'var(--font-display)', fontSize:'1.1rem', fontWeight:700, cursor:'pointer', background:spinning?'rgba(255,255,255,0.1)':'linear-gradient(135deg,#7C3AED,#EC4899)', border:'none', color:'white', boxShadow:'0 4px 20px rgba(124,58,237,0.4)', transition:'0.2s' }}>
              {spinning?'ðŸŒ€ Spinning...':mode==='target'?`ðŸŽ¯ Spin! (${values.length}/10)`:`ðŸŽ¡ Spin! (${values.length})`}
            </button>
          )}

          {/* Target mode: show distance from 5 */}
          {mode==='target' && values.length>0 && (
            <div style={{ background:Math.abs(mean-5)<=0.5?'rgba(76,175,80,0.2)':'rgba(255,255,255,0.05)', border:`1px solid ${Math.abs(mean-5)<=0.5?'var(--green)':'rgba(255,255,255,0.1)'}`, borderRadius:12, padding:'8px 16px' }}>
              <span style={{ fontFamily:'var(--font-display)', fontWeight:700, color:Math.abs(mean-5)<=0.5?'var(--green)':'white' }}>
                {Math.abs(mean-5)<=0.5?'ðŸŽ¯ TARGET HIT!':mean>5?`â†“ Need to lower by ${(mean-5).toFixed(1)}`:`â†‘ Need to raise by ${(5-mean).toFixed(1)}`}
              </span>
            </div>
          )}

          {lastVal!==null&&!spinning&&!autoRunning&&(
            <div style={{ background:'rgba(255,193,7,0.15)', border:'2px solid var(--gold)', borderRadius:12, padding:'8px 20px', animation:'bounceIn 0.4s', fontFamily:'var(--font-display)', fontWeight:900, fontSize:'1.4rem', color:'var(--gold)' }}>
              Got: {lastVal}!
            </div>
          )}
        </div>

        {/* Right panel: bar chart + mean + history */}
        <div style={{ flex:1, minWidth:260 }}>
          <div style={{ marginBottom:8, fontSize:'0.75rem', color:'var(--text-muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:1 }}>Collected Values</div>
          {/* Bar chart */}
          <div style={{ display:'flex', alignItems:'flex-end', gap:4, height:140, padding:'0 4px', borderBottom:'2px solid rgba(255,255,255,0.1)', borderLeft:'2px solid rgba(255,255,255,0.1)', marginBottom:8, position:'relative' }}>
            {/* Mean guide line */}
            {values.length>0&&(
              <div style={{ position:'absolute', left:0, right:0, bottom:`${(mean/maxVal)*136}px`, height:2, background:'rgba(255,193,7,0.7)', zIndex:2, transition:'bottom 0.4s' }}/>
            )}
            {values.map((v,i)=>(
              <div key={i} style={{ display:'flex', flexDirection:'column', alignItems:'center', flex:1, animation:'bounceIn 0.4s', zIndex:1 }}>
                <span style={{ fontSize:'0.6rem', color:'white', fontWeight:900, marginBottom:1 }}>{v}</span>
                <div style={{ width:'100%', height:`${(v/maxVal)*132}px`, background:`linear-gradient(to top,${COLORS[i%COLORS.length]},${COLORS[(i+1)%COLORS.length]}88)`, borderRadius:'3px 3px 0 0', transition:'height 0.4s ease' }}/>
              </div>
            ))}
            {values.length===0&&<div style={{ width:'100%', display:'flex', alignItems:'center', justifyContent:'center', color:'rgba(255,255,255,0.1)', fontFamily:'var(--font-display)', fontSize:'0.9rem' }}>Spin to collect data!</div>}
          </div>

          {/* Live stats panel */}
          <div style={{ background:'rgba(255,255,255,0.03)', borderRadius:10, padding:'10px 14px', border:'1px solid rgba(255,255,255,0.08)', marginBottom:10 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8, textAlign:'center' }}>
              <div>
                <div style={{ color:'var(--text-muted)', fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase' }}>Sum</div>
                <div style={{ color:'white', fontWeight:900, fontSize:'1.1rem' }}>{values.reduce((a,b)=>a+b,0)}</div>
              </div>
              <div>
                <div style={{ color:'var(--text-muted)', fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase' }}>Count</div>
                <div style={{ color:'white', fontWeight:900, fontSize:'1.1rem' }}>{values.length}</div>
              </div>
              <div>
                <div style={{ color:'var(--text-muted)', fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase' }}>Trend</div>
                <div style={{ color:trendColor, fontWeight:900, fontSize:'1.3rem' }}>{trend}</div>
              </div>
            </div>
            <div style={{ height:1, background:'rgba(255,255,255,0.08)', margin:'8px 0' }}/>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <span style={{ color:'var(--gold)', fontSize:'0.95rem', fontWeight:900 }}>xÌ„ = Mean</span>
              <span style={{ color:'var(--gold)', fontWeight:900, fontSize:'1.8rem' }}>{values.length>0?mean:'â€”'}</span>
            </div>
          </div>

          {/* Spin history log */}
          {history.length>0&&(
            <div style={{ background:'rgba(0,0,0,0.3)', borderRadius:10, padding:'8px 12px', border:'1px solid rgba(255,255,255,0.06)', maxHeight:100, overflowY:'auto' }}>
              <div style={{ fontSize:'0.65rem', color:'var(--text-muted)', fontWeight:700, textTransform:'uppercase', marginBottom:4 }}>Spin History</div>
              <div style={{ display:'flex', flexDirection:'column', gap:3 }}>
                {history.slice().reverse().map((h,i)=>(
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem' }}>
                    <span style={{ color:'rgba(255,255,255,0.4)' }}>Spin {h.spin}</span>
                    <span style={{ color:COLORS[(h.spin-1)%COLORS.length], fontWeight:900 }}>+{h.val}</span>
                    <span style={{ color:'var(--gold)', fontWeight:700 }}>xÌ„={h.meanAfter}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={reset} style={{ marginTop:8, padding:'6px 16px', borderRadius:20, border:'1px solid rgba(255,255,255,0.2)', background:'rgba(255,255,255,0.04)', color:'var(--text-secondary)', cursor:'pointer', fontSize:'0.85rem' }}>â†º Reset</button>
        </div>
      </div>

      {/* Speed round reveal */}
      {mode==='speed' && revealed && (
        <div style={{ marginTop:16, animation:'bounceIn 0.5s' }}>
          <div style={{ background:predCorrect?'rgba(76,175,80,0.15)':'rgba(225,29,72,0.1)', border:`2px solid ${predCorrect?'var(--green)':'#E11D48'}`, borderRadius:16, padding:'14px 24px', display:'inline-block', marginBottom:12 }}>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.3rem', fontWeight:900, color:predCorrect?'var(--green)':'#E11D48' }}>
              {predCorrect?`ðŸŽ‰ Amazing! Your guess ${prediction} was spot on!`:`ðŸ˜® Final mean is ${mean} â€” your guess was ${prediction}`}
            </div>
            <div style={{ color:'var(--text-secondary)', fontSize:'0.9rem', marginTop:4 }}>Mean = {values.reduce((a,b)=>a+b,0)} Ã· {values.length} = {mean}</div>
          </div>
        </div>
      )}

      {/* Target challenge reveal */}
      {mode==='target' && done && (
        <div style={{ marginTop:16, animation:'bounceIn 0.5s' }}>
          <div style={{ background:targetHit?'rgba(76,175,80,0.15)':'rgba(255,193,7,0.1)', border:`2px solid ${targetHit?'var(--green)':'var(--gold)'}`, borderRadius:16, padding:'14px 24px', display:'inline-block', marginBottom:12 }}>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.3rem', fontWeight:900, color:targetHit?'var(--green)':'var(--gold)' }}>
              {targetHit?'ðŸ† Target Hit! Your mean landed on 5!':(`Final mean: ${mean} â€” ${mean>5?`Try spinning lower values next time!`:`Try spinning higher values next time!`}`)}
            </div>
          </div>
        </div>
      )}

      {/* Next station button */}
      {done && (
        <div style={{ marginTop:12 }}>
          <button className="btn btn-green btn-lg" onClick={onNext}>Next Station â†’</button>
        </div>
      )}
    </div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STATION 2 â€” DRAG-THE-WEIGHT NUMBER LINE
   Kids drag weights on a number line. Mean = balance point.
   Fulcrum animates to new mean position in real-time.
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function Station2({ onNext }) {
  const LINE_MIN = 0, LINE_MAX = 20;
  const LINE_W = 500;
  const [weights, setWeights] = useState([4, 10, 16]);
  const [dragging, setDragging] = useState(null); // index
  const svgRef = useRef(null);
  const [explored, setExplored] = useState(0);
  const [addMode, setAddMode] = useState(false);

  const mean = weights.length ? weights.reduce((a,b)=>a+b,0)/weights.length : 0;
  const toX = v => 40 + ((v - LINE_MIN) / (LINE_MAX - LINE_MIN)) * LINE_W;
  const toV = x => Math.max(LINE_MIN, Math.min(LINE_MAX, Math.round(((x - 40) / LINE_W) * (LINE_MAX - LINE_MIN) + LINE_MIN)));

  const WEIGHT_COLORS = ['#7C3AED', '#EC4899', '#F59E0B', '#10B981', '#06B6D4', '#E11D48'];

  const onMouseMove = useCallback((e) => {
    if (dragging === null) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const v = toV(x);
    setWeights(w => { const nw = [...w]; nw[dragging] = v; return nw; });
    setExplored(e => e + 1);
  }, [dragging]);

  const onTouchMove = useCallback((e) => {
    if (dragging === null) return;
    e.preventDefault();
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.touches[0].clientX - rect.left;
    const v = toV(x);
    setWeights(w => { const nw = [...w]; nw[dragging] = v; return nw; });
  }, [dragging]);

  const handleSvgClick = useCallback((e) => {
    if (!addMode || weights.length >= 6) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const v = toV(x);
    setWeights(w => [...w, v]);
    setAddMode(false);
    setExplored(e => e + 1);
  }, [addMode, weights.length]);

  const tiltAngle = Math.max(-18, Math.min(18, (mean - (LINE_MAX / 2)) * 1.2));
  const readyToMove = explored >= 5;

  return (
    <div style={{ textAlign: 'center', userSelect: 'none' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold)', fontSize: '1.6rem', marginBottom: 4 }}>âš–ï¸ Drag-the-Weight Number Line</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 12, fontSize: '1rem' }}>
        Drag the coloured weights on the number line. The <strong style={{ color: 'var(--gold)' }}>golden balance point moves to the mean automatically!</strong>
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        <button onClick={() => setAddMode(a => !a)} style={{ padding: '8px 18px', borderRadius: 20, border: `2px solid ${addMode ? 'var(--gold)' : 'rgba(255,255,255,0.2)'}`, background: addMode ? 'rgba(255,193,7,0.15)' : 'transparent', color: addMode ? 'var(--gold)' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 700 }}>
          {addMode ? 'ðŸ–±ï¸ Click on line to place!' : 'âž• Add Weight'}
        </button>
        <button onClick={() => { if (weights.length > 2) setWeights(w => w.slice(0, -1)); }} style={{ padding: '8px 18px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          âž– Remove Last
        </button>
        <button onClick={() => setWeights([4, 10, 16])} style={{ padding: '8px 18px', borderRadius: 20, border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          â†º Reset
        </button>
      </div>

      {/* SVG number line + balance */}
      <div style={{ overflowX: 'auto' }}>
        <svg
          ref={svgRef}
          width={LINE_W + 80} height={240}
          style={{ cursor: addMode ? 'crosshair' : 'default', display: 'block', margin: '0 auto' }}
          onMouseMove={onMouseMove}
          onMouseUp={() => setDragging(null)}
          onMouseLeave={() => setDragging(null)}
          onTouchMove={onTouchMove}
          onTouchEnd={() => setDragging(null)}
          onClick={handleSvgClick}
        >
          {/* Number line */}
          <line x1={40} y1={110} x2={LINE_W + 40} y2={110} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />
          {Array.from({ length: LINE_MAX - LINE_MIN + 1 }, (_, i) => {
            const v = LINE_MIN + i;
            const x = toX(v);
            return (
              <g key={v}>
                <line x1={x} y1={v % 5 === 0 ? 100 : 105} x2={x} y2={115} stroke="rgba(255,255,255,0.2)" strokeWidth={v % 5 === 0 ? 2 : 1} />
                {v % 5 === 0 && <text x={x} y={130} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize={11}>{v}</text>}
              </g>
            );
          })}

          {/* Deviation lines from mean to each weight */}
          {weights.map((w, i) => (
            <line key={`dev-${i}`} x1={toX(mean)} y1={110} x2={toX(w)} y2={110}
              stroke={WEIGHT_COLORS[i % WEIGHT_COLORS.length]}
              strokeWidth={3} strokeDasharray="6,3" opacity={0.5}
              style={{ transition: 'all 0.2s' }} />
          ))}

          {/* Mean fulcrum â€” animated tilt */}
          <g transform={`translate(${toX(mean)}, 110)`} style={{ transition: 'transform 0.3s ease' }}>
            {/* Beam */}
            <rect x={-50} y={-14} width={100} height={8} rx={4}
              fill="rgba(255,193,7,0.9)" style={{ transform: `rotate(${tiltAngle}deg)`, transformOrigin: 'center', transition: 'transform 0.3s' }} />
            {/* Triangle */}
            <polygon points="0,0 -12,22 12,22" fill="var(--gold)" />
            <text y={42} textAnchor="middle" fill="var(--gold)" fontWeight={900} fontSize={12} fontFamily="Fredoka">xÌ„={mean.toFixed(1)}</text>
          </g>

          {/* Weights as circles */}
          {weights.map((w, i) => (
            <g key={i}
              onMouseDown={e => { e.preventDefault(); setDragging(i); }}
              onTouchStart={e => { e.preventDefault(); setDragging(i); }}
              style={{ cursor: 'grab' }}
            >
              <circle cx={toX(w)} cy={80} r={22}
                fill={WEIGHT_COLORS[i % WEIGHT_COLORS.length]}
                stroke="white" strokeWidth={2}
                style={{ filter: dragging === i ? 'drop-shadow(0 0 12px white)' : 'drop-shadow(0 2px 8px rgba(0,0,0,0.5))', transition: dragging === i ? 'none' : 'cx 0.1s' }} />
              <text x={toX(w)} y={85} textAnchor="middle" fill="white" fontWeight={900} fontSize={14} fontFamily="Fredoka" style={{ pointerEvents: 'none' }}>{w}</text>
            </g>
          ))}
        </svg>
      </div>

      {/* Live stats */}
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginTop: 12, marginBottom: 20 }}>
        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '10px 20px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Values: </span>
          <strong style={{ color: 'white' }}>{weights.join(', ')}</strong>
        </div>
        <div style={{ background: 'rgba(255,193,7,0.1)', borderRadius: 12, padding: '10px 20px', border: '2px solid rgba(255,193,7,0.4)' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sum Ã· Count = </span>
          <strong style={{ color: 'var(--gold)', fontSize: '1.3rem' }}>{weights.reduce((a,b)=>a+b,0)} Ã· {weights.length} = {mean.toFixed(2)}</strong>
        </div>
      </div>

      {readyToMove && (
        <div style={{ marginTop: 8, animation: 'bounceIn 0.5s' }}>
          <p style={{ color: 'var(--green)', fontWeight: 700, marginBottom: 10 }}>ðŸŽ‰ You feel how the mean is the BALANCE POINT of all data!</p>
          <button className="btn btn-green btn-lg" onClick={onNext}>Next Station â†’</button>
        </div>
      )}
    </div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STATION 3 â€” WATER LEVEL EQUALISER
   Multiple tanks with different water levels.
   Kids click "Pour to Equalise" and watch animated water
   redistribute to the mean level.
   They can refill and try different heights.
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
function Station3({ onNext }) {
  const TANK_H = 200;
  const PRESETS = [
    { label: 'ðŸ–ï¸ Beach Resort', levels: [80, 160, 40, 120, 60] },
    { label: 'ðŸŒ¾ Farm Tanks', levels: [100, 20, 180, 60, 140] },
    { label: 'ðŸ­ Factory', levels: [150, 50, 100, 170, 30] },
  ];
  const [preset, setPreset] = useState(0);
  const [levels, setLevels] = useState([...PRESETS[0].levels]);
  const [equalised, setEqualised] = useState(false);
  const [pouring, setPouring] = useState(false);
  const [explored, setExplored] = useState(0);
  const [draggingTank, setDraggingTank] = useState(null);

  const mean = levels.reduce((a,b)=>a+b,0) / levels.length;
  const COLORS = ['#7C3AED88','#EC489888','#F59E0B88','#10B98188','#06B6D488'];

  const pour = () => {
    if (equalised || pouring) return;
    setPouring(true);
    let step = 0;
    const target = mean;
    const start = [...levels];
    const steps = 30;
    const id = setInterval(() => {
      step++;
      const t = step / steps;
      const eased = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
      setLevels(start.map(l => l + (target - l) * eased));
      if (step >= steps) {
        clearInterval(id);
        setLevels(levels.map(() => target));
        setEqualised(true);
        setPouring(false);
        setExplored(e => e + 1);
      }
    }, 40);
  };

  const pickPreset = (i) => {
    setPreset(i); setLevels([...PRESETS[i].levels]); setEqualised(false); setPouring(false);
  };

  const handleTankClick = (tankIdx, e) => {
    if (equalised) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const newLevel = Math.max(10, Math.min(TANK_H, TANK_H - y + 10));
    setLevels(ls => { const nl = [...ls]; nl[tankIdx] = newLevel; return nl; });
  };

  return (
    <div style={{ textAlign: 'center', userSelect: 'none' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold)', fontSize: '1.6rem', marginBottom: 4 }}>ðŸ’§ Water Level Equaliser</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 12, fontSize: '1rem' }}>
        <strong style={{ color: '#06B6D4' }}>Click inside tanks to change water level</strong>, then hit "Equalise!" to watch water pour to the mean level!
      </p>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        {PRESETS.map((p, i) => (
          <button key={i} onClick={() => pickPreset(i)} style={{ padding: '8px 16px', borderRadius: 20, border: `2px solid ${preset === i ? 'var(--gold)' : 'rgba(255,255,255,0.15)'}`, background: preset === i ? 'rgba(255,193,7,0.15)' : 'transparent', color: preset === i ? 'var(--gold)' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 700 }}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Tanks */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', alignItems: 'flex-end', marginBottom: 16, flexWrap: 'wrap' }}>
        {levels.map((lv, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1rem', color: 'white' }}>{Math.round(lv)}</span>
            <div
              onClick={(e) => handleTankClick(i, e)}
              style={{ width: 60, height: TANK_H, background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.15)', borderRadius: '4px 4px 0 0', position: 'relative', cursor: equalised ? 'default' : 'pointer', overflow: 'hidden' }}
            >
              {/* Water */}
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0,
                height: `${lv}px`,
                background: equalised ? `linear-gradient(to top, #10B981, #06B6D4)` : `linear-gradient(to top, ${COLORS[i]}, ${COLORS[i].replace('88','cc')})`,
                transition: pouring ? 'height 0.04s linear' : 'height 0.3s ease',
                borderRadius: '0 0 2px 2px',
              }} />
              {/* Mean line */}
              {!equalised && <div style={{ position: 'absolute', left: 0, right: 0, bottom: mean, height: 2, background: 'rgba(255,193,7,0.6)', borderTop: '1px dashed rgba(255,193,7,0.8)' }} />}
            </div>
            <div style={{ width: 60, height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: '0 0 4px 4px' }} />
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tank {i+1}</div>
          </div>
        ))}
      </div>

      {/* Mean info */}
      <div style={{ background: equalised ? 'rgba(76,175,80,0.15)' : 'rgba(255,193,7,0.08)', border: `1px solid ${equalised ? 'var(--green)' : 'rgba(255,193,7,0.3)'}`, borderRadius: 12, padding: '10px 20px', display: 'inline-block', marginBottom: 16 }}>
        <strong style={{ color: equalised ? 'var(--green)' : 'var(--gold)', fontFamily: 'var(--font-display)', fontSize: '1.2rem' }}>
          {equalised ? `âœ… Each tank now has: ${mean.toFixed(1)} units â€” the MEAN!` : `Mean water level = (${levels.map(l=>Math.round(l)).join(' + ')}) Ã· ${levels.length} = ${mean.toFixed(1)}`}
        </strong>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        {!equalised ? (
          <button className="btn btn-primary btn-lg" onClick={pour} disabled={pouring}>
            {pouring ? 'ðŸ’§ Pouring...' : 'ðŸ’§ Equalise!'}
          </button>
        ) : (
          <button className="btn btn-outline" onClick={() => pickPreset(preset)}>â†º Refill & Try Again</button>
        )}
      </div>

      {explored >= 2 && (
        <div style={{ marginTop: 24, animation: 'bounceIn 0.5s' }}>
          <p style={{ color: 'var(--green)', fontWeight: 700, marginBottom: 10 }}>ðŸŽ‰ You see how mean levels out all the differences!</p>
          <button className="btn btn-green btn-lg" onClick={onNext}>Next Station â†’</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 4 — OUTLIER EFFECT EXPLORER  (redesigned v2)
   Step-by-step guided exploration with clear definition,
   labeled zones, before/after stat cards, and instructions.
══════════════════════════════════════════════════════════ */
function Station4({ onNext }) {
  const PLOT_W = 520, PLOT_H = 160;
  const MIN = 0, MAX = 100;
  const DEFAULT_POINTS = [40, 42, 45, 48, 44, 47];
  const [points,     setPoints]     = useState([...DEFAULT_POINTS]);
  const [dragging,   setDragging]   = useState(null);
  const [hovering,   setHovering]   = useState(null);
  const [showEffect, setShowEffect] = useState(false);
  const svgRef = useRef(null);

  const mean       = points.length ? points.reduce((a,b)=>a+b,0)/points.length : 0;
  const normalMean = DEFAULT_POINTS.reduce((a,b)=>a+b,0)/DEFAULT_POINTS.length;
  const hasOutlier = points.some(p => p > 85);

  const toX   = v => 20 + ((v - MIN)/(MAX - MIN)) * (PLOT_W - 40);
  const fromX = x => Math.max(MIN, Math.min(MAX, Math.round(((x-20)/(PLOT_W-40))*(MAX-MIN)+MIN)));
  const DOT_R = 14;
  const getY  = i => PLOT_H/2 + (i%3 - 1)*28;

  const addOutlier    = () => { setPoints(p => [...p, 95]); setShowEffect(true); };
  const removeOutlier = () => { setPoints(p => p.filter(v => v < 90)); setShowEffect(false); };

  const onMouseMove = useCallback((e) => {
    if (dragging === null) return;
    const rect = svgRef.current.getBoundingClientRect();
    setPoints(p => { const np=[...p]; np[dragging]=fromX(e.clientX-rect.left); return np; });
  }, [dragging]);

  const onSvgClick = useCallback((e) => {
    if (dragging !== null) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x=e.clientX-rect.left, y=e.clientY-rect.top;
    const hit = points.findIndex((v,i)=>Math.abs(toX(v)-x)<DOT_R+4&&Math.abs(getY(i)-y)<DOT_R+4);
    if (hit >= 0) return;
    if (points.length < 12) setPoints(p => [...p, fromX(x)]);
  }, [dragging, points]);

  return (
    <div style={{ textAlign:'center', userSelect:'none' }}>
      <h2 style={{ fontFamily:'var(--font-display)', color:'var(--gold)', fontSize:'1.5rem', marginBottom:6 }}>
        🎯 Outlier Effect Explorer
      </h2>
      <div style={{ background:'rgba(124,58,237,0.12)', border:'1.5px solid rgba(124,58,237,0.4)', borderRadius:12, padding:'10px 20px', maxWidth:560, margin:'0 auto 16px' }}>
        <p style={{ margin:0, fontSize:'0.95rem', color:'var(--text-secondary)', lineHeight:1.7 }}>
          <strong style={{ color:'#a78bfa', fontSize:'1rem' }}>📌 What is an Outlier?</strong><br/>
          An <strong style={{ color:'#E11D48' }}>outlier</strong> is a value that is <em>much higher or lower</em> than the rest of the data. Even <strong>ONE outlier</strong> can drag the <strong style={{ color:'var(--gold)' }}>mean (x̄)</strong> far away from the typical values.
        </p>
      </div>
      <div style={{ display:'flex', gap:8, justifyContent:'center', flexWrap:'wrap', marginBottom:14 }}>
        {[
          { n:1, label:'Normal data loaded', done:true,        col:'#7C3AED' },
          { n:2, label:'Click Add Outlier',  done:hasOutlier,  col:'#E11D48' },
          { n:3, label:'See mean jump!',     done:showEffect,   col:'#F59E0B' },
        ].map(s => (
          <div key={s.n} style={{ display:'flex', alignItems:'center', gap:6, padding:'6px 14px', borderRadius:20, background: s.done ? s.col+'22' : 'rgba(255,255,255,0.04)', border:'1.5px solid '+(s.done ? s.col : 'rgba(255,255,255,0.1)'), color: s.done ? s.col : 'var(--text-muted)', fontWeight:700, fontSize:'0.85rem', transition:'0.3s' }}>
            <span style={{ width:22, height:22, borderRadius:'50%', fontSize:'0.78rem', fontWeight:900, background: s.done ? s.col : 'rgba(255,255,255,0.1)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{s.done ? '✓' : s.n}</span>
            {s.label}
          </div>
        ))}
      </div>
      <div style={{ overflowX:'auto' }}>
        <svg ref={svgRef} width={PLOT_W} height={PLOT_H+56} style={{ display:'block', margin:'0 auto', cursor:'crosshair', background:'rgba(255,255,255,0.03)', borderRadius:12, border:'1px solid rgba(255,255,255,0.08)' }} onMouseMove={onMouseMove} onMouseUp={()=>setDragging(null)} onMouseLeave={()=>setDragging(null)} onClick={onSvgClick}>
          {[0,10,20,30,40,50,60,70,80,90,100].map(v=>(
            <g key={v}>
              <line x1={toX(v)} y1={8} x2={toX(v)} y2={PLOT_H+8} stroke="rgba(255,255,255,0.05)" strokeWidth={1}/>
              {v%20===0 && <text x={toX(v)} y={PLOT_H+26} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize={12}>{v}</text>}
            </g>
          ))}
          <text x={PLOT_W/2} y={PLOT_H+46} textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize={10}>Score Values</text>
          <rect x={toX(35)} y={10} width={toX(58)-toX(35)} height={PLOT_H-10} rx={6} fill="rgba(76,175,80,0.07)" stroke="rgba(76,175,80,0.25)" strokeWidth={1}/>
          <text x={(toX(35)+toX(58))/2} y={PLOT_H+10} textAnchor="middle" fill="rgba(76,175,80,0.7)" fontSize={9} fontWeight={700}>Normal zone</text>
          <rect x={toX(85)} y={10} width={toX(100)-toX(85)} height={PLOT_H-10} rx={6} fill="rgba(225,29,72,0.09)" stroke="rgba(225,29,72,0.3)" strokeWidth={1}/>
          <text x={(toX(85)+toX(100))/2} y={PLOT_H+10} textAnchor="middle" fill="rgba(225,29,72,0.8)" fontSize={9} fontWeight={700}>Outlier zone</text>
          <line x1={toX(mean)} y1={8} x2={toX(mean)} y2={PLOT_H+8} stroke="var(--gold)" strokeWidth={3} strokeDasharray="8,4" style={{ transition:'x1 0.6s ease, x2 0.6s ease' }}/>
          <rect x={toX(mean)-26} y={12} width={52} height={22} rx={5} fill="rgba(255,193,7,0.2)" style={{ transition:'x 0.6s ease' }}/>
          <text x={toX(mean)} y={27} textAnchor="middle" fill="var(--gold)" fontWeight={900} fontSize={12} fontFamily="Fredoka" style={{ transition:'x 0.6s ease' }}>x={mean.toFixed(1)}</text>
          {points.map((v,i)=>{
            const isOut=v>85;
            return (
              <g key={i} onMouseDown={e=>{e.preventDefault();e.stopPropagation();setDragging(i);}} onMouseEnter={()=>setHovering(i)} onMouseLeave={()=>setHovering(null)} style={{ cursor:'grab' }}>
                <circle cx={toX(v)} cy={getY(i)} r={dragging===i||hovering===i ? DOT_R+3 : DOT_R} fill={isOut?'#E11D48':'#7C3AED'} stroke="white" strokeWidth={2} style={{ filter:'drop-shadow(0 0 '+(dragging===i?12:6)+'px '+(isOut?'#E11D48':'#7C3AED')+')', transition:'r 0.12s, cx 0.07s' }}/>
                <text x={toX(v)} y={getY(i)+5} textAnchor="middle" fill="white" fontSize={10} fontWeight={900} fontFamily="Fredoka" style={{ pointerEvents:'none' }}>{v}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div style={{ display:'flex', gap:12, justifyContent:'center', flexWrap:'wrap', margin:'14px auto', maxWidth:540 }}>
        <div style={{ background:'rgba(255,193,7,0.1)', border:'1px solid rgba(255,193,7,0.4)', borderRadius:10, padding:'8px 20px', minWidth:110 }}>
          <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginBottom:2 }}>Mean (x)</div>
          <div style={{ fontFamily:'var(--font-display)', fontWeight:900, fontSize:'1.5rem', color:'var(--gold)', transition:'0.5s' }}>{mean.toFixed(2)}</div>
        </div>
        <div style={{ background:'rgba(124,58,237,0.1)', border:'1px solid rgba(124,58,237,0.35)', borderRadius:10, padding:'8px 20px', minWidth:110 }}>
          <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginBottom:2 }}>Data Points</div>
          <div style={{ fontFamily:'var(--font-display)', fontWeight:900, fontSize:'1.5rem', color:'#a78bfa' }}>{points.length}</div>
        </div>
        {hasOutlier && (
          <div style={{ background:'rgba(225,29,72,0.12)', border:'2px solid #E11D48', borderRadius:10, padding:'8px 20px', minWidth:130, animation:'bounceIn 0.4s' }}>
            <div style={{ fontSize:'0.72rem', color:'rgba(225,29,72,0.7)', marginBottom:2 }}>Mean shifted by</div>
            <div style={{ fontFamily:'var(--font-display)', fontWeight:900, fontSize:'1.5rem', color:'#E11D48' }}>+{(mean-normalMean).toFixed(2)}</div>
          </div>
        )}
      </div>
      {hasOutlier && (
        <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:14, padding:'14px 20px', maxWidth:520, margin:'0 auto 14px', display:'flex', gap:16, justifyContent:'center', flexWrap:'wrap', animation:'bounceIn 0.4s' }}>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginBottom:4 }}>BEFORE (no outlier)</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.3rem', color:'var(--green)', fontWeight:900 }}>x = {normalMean.toFixed(2)}</div>
            <div style={{ fontSize:'0.8rem', color:'var(--text-muted)', marginTop:2 }}>Data: 40, 42, 44, 45, 47, 48</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', fontSize:'1.5rem', color:'#E11D48' }}>to</div>
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginBottom:4 }}>AFTER (outlier 95 added)</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:'1.3rem', color:'#E11D48', fontWeight:900 }}>x = {mean.toFixed(2)}</div>
            <div style={{ fontSize:'0.8rem', color:'rgba(225,29,72,0.7)', marginTop:2 }}>One value changed EVERYTHING!</div>
          </div>
        </div>
      )}
      {showEffect && (
        <div style={{ background:'rgba(225,29,72,0.1)', border:'2px solid #E11D48', borderRadius:12, padding:'12px 18px', maxWidth:520, margin:'0 auto 14px', animation:'bounceIn 0.4s' }}>
          <strong style={{ color:'#E11D48', fontFamily:'var(--font-display)', fontSize:'1rem' }}>
            ONE outlier (95) dragged mean from {normalMean.toFixed(1)} to {mean.toFixed(1)}!
          </strong>
          <p style={{ color:'var(--text-secondary)', margin:'6px 0 0', fontSize:'0.88rem' }}>
            All normal data sits between 40 and 48, but the outlier pulls the mean far away.<br/>
            <strong style={{ color:'#a78bfa' }}>Lesson: Outliers skew the mean and can mislead us!</strong>
          </p>
        </div>
      )}
      <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap', marginBottom:12 }}>
        <button onClick={addOutlier} disabled={hasOutlier} style={{ padding:'10px 22px', borderRadius:20, border:'2px solid #E11D48', background: hasOutlier ? 'rgba(100,100,100,0.1)' : 'rgba(225,29,72,0.15)', color: hasOutlier ? 'rgba(255,255,255,0.25)' : '#E11D48', cursor: hasOutlier ? 'not-allowed' : 'pointer', fontWeight:700, fontSize:'0.95rem', transition:'0.2s' }}>
          Add Outlier (value = 95)
        </button>
        <button onClick={removeOutlier} disabled={!hasOutlier} style={{ padding:'10px 22px', borderRadius:20, border:'1px solid rgba(255,255,255,0.2)', background:'rgba(255,255,255,0.05)', color: hasOutlier ? 'white' : 'rgba(255,255,255,0.25)', cursor: hasOutlier ? 'pointer' : 'not-allowed', fontWeight:600, fontSize:'0.9rem' }}>
          Remove Outlier
        </button>
        <button onClick={()=>{setPoints([...DEFAULT_POINTS]);setShowEffect(false);}} style={{ padding:'10px 22px', borderRadius:20, border:'1px solid rgba(255,255,255,0.15)', background:'rgba(255,255,255,0.05)', color:'var(--text-secondary)', cursor:'pointer', fontWeight:600 }}>
          Reset
        </button>
      </div>
      {!hasOutlier && (<p style={{ color:'rgba(255,255,255,0.3)', fontSize:'0.83rem', fontStyle:'italic', marginBottom:12 }}>Tip: Click on the chart to add more points, or drag the purple dots left and right.</p>)}
      {showEffect && (
        <div style={{ marginTop:10, animation:'bounceIn 0.5s' }}>
          <p style={{ color:'var(--green)', fontWeight:700, marginBottom:10 }}>You discovered how ONE outlier can shift the entire mean!</p>
          <button className="btn btn-green btn-lg" onClick={onNext}>Next Station</button>
        </div>
      )}
    </div>
  );
}


/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   STATION 5 â€” MEAN DETECTIVE: CASE FILES
   5 "case files" with real-world scenarios.
   Kids must discover the Mean by playing detective:
   choose which formula step reveals the answer.
   Each case has a dramatic reveal animation.
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const CASES = [
  {
    emoji: 'ðŸ€',
    title: "The Basketball Mystery",
    story: "Mike played 5 games. His total points were 125. His coach said his average was 'more than 24'. Is the coach right?",
    data: [18, 22, 30, 28, 27],
    question: "What is Mike's mean score per game?",
    reveal: (d) => ({sum: d.reduce((a,b)=>a+b,0), count: d.length, mean: d.reduce((a,b)=>a+b,0)/d.length}),
    verdict: "The coach said > 24. Mean = 25. The coach is RIGHT! âœ…",
    verdictColor: 'var(--green)',
  },
  {
    emoji: 'ðŸŒ¡ï¸',
    title: "The Weather Report",
    story: "Sarah collected temperatures for a week: 28, 32, 25, 30, 27, 29, 31Â°C. The news says 'average temperature this week was 29Â°C'. Verify this!",
    data: [28, 32, 25, 30, 27, 29, 31],
    question: "What is the actual mean temperature?",
    reveal: (d) => ({sum: d.reduce((a,b)=>a+b,0), count: d.length, mean: d.reduce((a,b)=>a+b,0)/d.length}),
    verdict: "Mean = 29Â°C exactly. The news report was CORRECT! âœ…",
    verdictColor: 'var(--green)',
  },
  {
    emoji: 'ðŸ“š',
    title: "The Grade Mystery",
    story: "John's grades: 72, 85, 68, 91, 74. His report says 'Average: 80'. Something seems off...",
    data: [72, 85, 68, 91, 74],
    question: "Find the real mean to check the report!",
    reveal: (d) => ({sum: d.reduce((a,b)=>a+b,0), count: d.length, mean: d.reduce((a,b)=>a+b,0)/d.length}),
    verdict: "Real Mean = 78. The report said 80. The report was WRONG! ðŸš¨",
    verdictColor: '#E11D48',
  },
  {
    emoji: 'ðŸ’°',
    title: "The Salary Scandal",
    story: "A company says 'Average employee salary is â‚¹50,000'. Salaries: â‚¹20k, â‚¹22k, â‚¹25k, â‚¹28k, â‚¹155k (boss). Is â‚¹50k a fair representation?",
    data: [20000, 22000, 25000, 28000, 155000],
    question: "Calculate the mean salary. Is â‚¹50k accurate?",
    reveal: (d) => ({sum: d.reduce((a,b)=>a+b,0), count: d.length, mean: d.reduce((a,b)=>a+b,0)/d.length}),
    verdict: "Mean = â‚¹50,000. Technically correct but MISLEADING â€” the boss's salary is an outlier! ðŸ§",
    verdictColor: '#F59E0B',
  },
  {
    emoji: 'ðŸ†',
    title: "The Championship Decision",
    story: "Two teams compete for the championship. Team A's scores: 85, 72, 90, 68, 95. Team B: 78, 82, 80, 81, 79. Who has a higher MEAN score?",
    data: [85, 72, 90, 68, 95],
    data2: [78, 82, 80, 81, 79],
    question: "Find mean of both teams. Who wins on average?",
    reveal: (d, d2) => {
      const m1 = d.reduce((a,b)=>a+b,0)/d.length;
      const m2 = d2.reduce((a,b)=>a+b,0)/d2.length;
      return {sum: d.reduce((a,b)=>a+b,0), count: d.length, mean: m1, mean2: m2};
    },
    verdict: "Team A mean = 82, Team B mean = 80. Team A wins! ðŸ†",
    verdictColor: 'var(--gold)',
  },
];

function Station5({ onComplete }) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [step, setStep] = useState(0); // 0=intro, 1=sum, 2=count, 3=mean, 4=verdict
  const [solved, setSolved] = useState(0);
  const [casesSolved, setCasesSolved] = useState([]);

  const c = CASES[caseIdx];
  const r = c.reveal(c.data, c.data2);

  const nextStep = () => {
    if (step < 4) setStep(s => s + 1);
    if (step === 3) setSolved(s => s + 1);
  };

  const nextCase = () => {
    setCasesSolved(cs => [...cs, caseIdx]);
    if (caseIdx < CASES.length - 1) {
      setCaseIdx(i => i + 1);
      setStep(0);
    } else {
      onComplete();
    }
  };

  const isSolved = casesSolved.includes(caseIdx);

  return (
    <div style={{ textAlign: 'center' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold)', fontSize: '1.6rem', marginBottom: 4 }}>ðŸ” Mean Detective: Case Files</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 12, fontSize: '1rem' }}>
        Solve real-world mysteries using the power of Mean! Work through each step like a detective.
      </p>

      {/* Case file tabs */}
      <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
        {CASES.map((cs, i) => (
          <div key={i} onClick={() => { setCaseIdx(i); setStep(0); }} style={{
            padding: '6px 14px', borderRadius: 20, border: `2px solid ${caseIdx === i ? 'var(--gold)' : casesSolved.includes(i) ? 'var(--green)' : 'rgba(255,255,255,0.15)'}`,
            background: caseIdx === i ? 'rgba(255,193,7,0.15)' : casesSolved.includes(i) ? 'rgba(76,175,80,0.1)' : 'transparent',
            color: caseIdx === i ? 'var(--gold)' : casesSolved.includes(i) ? 'var(--green)' : 'var(--text-muted)',
            cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem',
          }}>{casesSolved.includes(i) ? 'âœ…' : cs.emoji} Case {i + 1}</div>
        ))}
      </div>

      {/* Case card */}
      <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 20, padding: '24px 28px', maxWidth: 600, margin: '0 auto 20px', textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <span style={{ fontSize: '2.5rem' }}>{c.emoji}</span>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', color: 'var(--gold)', fontSize: '1.3rem', fontWeight: 700 }}>{c.title}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Case {caseIdx + 1} of {CASES.length}</div>
          </div>
        </div>
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: 12, fontSize: '0.95rem' }}>{c.story}</p>

        {/* Data display */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
            {c.data2 ? 'Team A Data:' : 'Data:'}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {c.data.map((v, i) => (
              <div key={i} style={{ padding: '6px 12px', borderRadius: 8, background: step >= 1 ? 'rgba(255,193,7,0.2)' : 'rgba(124,58,237,0.2)', border: `1px solid ${step >= 1 ? 'var(--gold)' : 'rgba(124,58,237,0.5)'}`, fontWeight: 900, color: step >= 1 ? 'var(--gold)' : '#a78bfa', fontSize: '1rem', transition: '0.4s' }}>
                {typeof v === 'number' && v > 999 ? `â‚¹${(v/1000).toFixed(0)}k` : v}
              </div>
            ))}
          </div>
          {c.data2 && (
            <>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, margin: '8px 0 6px' }}>Team B Data:</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {c.data2.map((v, i) => (
                  <div key={i} style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.5)', fontWeight: 900, color: '#6ee7b7', fontSize: '1rem' }}>
                    {v}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: 'var(--font-display)', fontSize: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: 8, padding: '8px 12px' }}>
          ðŸ”Ž {c.question}
        </p>
      </div>

      {/* Step reveals */}
      <div style={{ maxWidth: 600, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
        {step >= 1 && (
          <div style={{ background: 'rgba(124,58,237,0.15)', border: '2px solid rgba(124,58,237,0.5)', borderRadius: 12, padding: '12px 20px', animation: 'bounceIn 0.4s', textAlign: 'left' }}>
            <strong style={{ fontFamily: 'var(--font-display)', color: '#a78bfa', fontSize: '1.1rem' }}>
              Step 1: Add all values â†’ {c.data.join(' + ')} = {r.sum} {c.data2 ? `| Team B: ${c.data2.join(' + ')} = ${c.data2.reduce((a,b)=>a+b,0)}` : ''}
            </strong>
          </div>
        )}
        {step >= 2 && (
          <div style={{ background: 'rgba(6,182,212,0.12)', border: '2px solid rgba(6,182,212,0.4)', borderRadius: 12, padding: '12px 20px', animation: 'bounceIn 0.4s', textAlign: 'left' }}>
            <strong style={{ fontFamily: 'var(--font-display)', color: '#67e8f9', fontSize: '1.1rem' }}>
              Step 2: Count values â†’ n = {r.count} {c.data2 ? `(both teams have ${c.data2.length})` : ''}
            </strong>
          </div>
        )}
        {step >= 3 && (
          <div style={{ background: 'rgba(255,193,7,0.15)', border: '2px solid var(--gold)', borderRadius: 12, padding: '14px 20px', animation: 'bounceIn 0.4s', textAlign: 'center' }}>
            <strong style={{ fontFamily: 'var(--font-display)', color: 'var(--gold)', fontSize: '1.4rem' }}>
              Step 3: xÌ„ = {r.sum} Ã· {r.count} = <span style={{ fontSize: '1.8rem' }}>{r.mean.toFixed(1)}</span>
              {r.mean2 !== undefined && ` | Team B: xÌ„ = ${r.mean2.toFixed(1)}`}
            </strong>
          </div>
        )}
        {step >= 4 && (
          <div style={{ background: c.verdictColor === '#E11D48' ? 'rgba(225,29,72,0.15)' : c.verdictColor === '#F59E0B' ? 'rgba(245,158,11,0.15)' : 'rgba(76,175,80,0.15)', border: `2px solid ${c.verdictColor}`, borderRadius: 12, padding: '14px 20px', animation: 'bounceIn 0.4s', textAlign: 'center' }}>
            <strong style={{ fontFamily: 'var(--font-display)', color: c.verdictColor, fontSize: '1.1rem' }}>
              ðŸ” Verdict: {c.verdict}
            </strong>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        {step < 4 ? (
          <button className="btn btn-primary btn-lg" onClick={nextStep}>
            {step === 0 ? 'ðŸ” Investigate!' : step === 1 ? 'Step 2: Count â†’' : step === 2 ? 'Step 3: Divide â†’' : 'ðŸ“‹ Verdict!'}
          </button>
        ) : (
          <button className="btn btn-green btn-lg" onClick={nextCase} style={{ animation: 'bounceIn 0.4s' }}>
            {caseIdx < CASES.length - 1 ? `Next Case â†’ (${caseIdx + 1}/${CASES.length})` : 'ðŸ† All Cases Solved!'}
          </button>
        )}
      </div>
      <div style={{ marginTop: 10, fontSize: '0.85rem', color: 'var(--text-muted)' }}>Cases solved: {casesSolved.length}/{CASES.length}</div>
    </div>
  );
}

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   MAIN SIMULATE PHASE â€” free navigation between all stations
â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const STATIONS = [
  { title: 'ðŸŽ¡ Data Spinner',      subtitle: 'Spin wheel, collect data, watch mean update live', emoji:'ðŸŽ¡' },
  { title: 'âš–ï¸ Number Line',       subtitle: 'Drag weights, mean = balance point',               emoji:'âš–ï¸' },
  { title: 'ðŸ’§ Water Equaliser',   subtitle: 'Pour water to the mean level',                     emoji:'ðŸ’§' },
  { title: 'ðŸŽ¯ Outlier Explorer',  subtitle: 'Drag points, see mean shift dramatically',         emoji:'ðŸŽ¯' },
  { title: 'ðŸ” Mean Detective',    subtitle: 'Solve 5 real-world case files',                    emoji:'ðŸ”' },
];

export default function SimulatePhase({ onComplete }) {
  const [station, setStation]   = useState(0);
  const [visited, setVisited]   = useState(new Set([0]));
  const [animKey, setAnimKey]   = useState(0);

  const goTo = useCallback((idx) => {
    if (idx === station) return;
    setStation(idx);
    setVisited(v => new Set([...v, idx]));
    setAnimKey(k => k+1);
    import('../utils/audio').then(m => m.playAudio(`sim_q_${idx}`));
  }, [station]);

  const nextStation = useCallback(() => {
    const next = Math.min(station+1, STATIONS.length-1);
    goTo(next);
  }, [station, goTo]);

  useEffect(() => {
    import('../utils/audio').then(m => m.playAudio('sim_q_0'));
  }, []);

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <h3 className="simulate-label">ðŸ§ª Simulate â€” Mean in Action</h3>
        <p className="simulate-sublabel">5 interactive labs â€” click any tab to explore freely!</p>
      </div>

      {/* Clickable station tabs â€” free navigation */}
      <div style={{ display:'flex', gap:6, justifyContent:'center', flexWrap:'wrap', marginBottom:14 }}>
        {STATIONS.map((s,i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            title={s.subtitle}
            style={{
              display:'flex', flexDirection:'column', alignItems:'center', gap:3,
              padding:'8px 14px', borderRadius:16, cursor:'pointer', border:'none',
              background: i===station
                ? 'linear-gradient(135deg,rgba(124,58,237,0.6),rgba(236,72,153,0.5))'
                : visited.has(i) ? 'rgba(76,175,80,0.12)' : 'rgba(255,255,255,0.04)',
              outline: i===station ? '2px solid var(--gold)' : visited.has(i) ? '1px solid rgba(76,175,80,0.4)' : '1px solid rgba(255,255,255,0.08)',
              transition:'all 0.25s',
              transform: i===station ? 'translateY(-2px)' : 'none',
              minWidth: 80,
            }}
          >
            <span style={{ fontSize:'1.3rem' }}>{s.emoji}</span>
            <span style={{ fontSize:'0.65rem', fontWeight:700, color: i===station?'var(--gold)': visited.has(i)?'var(--green)':'var(--text-muted)', textAlign:'center', lineHeight:1.3, maxWidth:72 }}>
              {visited.has(i) && i!==station ? 'âœ… ' : ''}{s.title.replace(/^\S+\s/,'')}
            </span>
          </button>
        ))}
      </div>

      <div style={{ textAlign:'center', marginBottom:10, color:'var(--text-muted)', fontSize:'0.85rem', fontWeight:600 }}>
        Lab {station+1} of {STATIONS.length}: <span style={{ color:'var(--gold)' }}>{STATIONS[station].subtitle}</span>
      </div>

      <div key={animKey} className="glass-card" style={{ maxWidth:780, width:'100%', animation:'slideUp 0.3s ease', padding:'28px 28px 32px' }}>
        {station===0 && <Station1 onNext={nextStation}/>}
        {station===1 && <Station2 onNext={nextStation}/>}
        {station===2 && <Station3 onNext={nextStation}/>}
        {station===3 && <Station4 onNext={nextStation}/>}
        {station===4 && <Station5 onComplete={onComplete}/>}
      </div>

      {/* Bottom prev/next quick nav */}
      <div style={{ display:'flex', gap:10, justifyContent:'center', marginTop:14 }}>
        <button
          onClick={()=>goTo(station-1)}
          disabled={station===0}
          style={{ padding:'8px 20px', borderRadius:20, border:'1px solid rgba(255,255,255,0.15)', background:'rgba(255,255,255,0.05)', color: station===0?'rgba(255,255,255,0.2)':'var(--text-secondary)', cursor:station===0?'not-allowed':'pointer', fontWeight:700 }}>
          â† Prev Lab
        </button>
        <span style={{ color:'var(--text-muted)', alignSelf:'center', fontSize:'0.85rem' }}>{station+1} / {STATIONS.length}</span>
        <button
          onClick={()=>goTo(Math.min(station+1,4))}
          disabled={station===4}
          style={{ padding:'8px 20px', borderRadius:20, border:'1px solid rgba(255,255,255,0.15)', background:'rgba(255,255,255,0.05)', color: station===4?'rgba(255,255,255,0.2)':'var(--text-secondary)', cursor:station===4?'not-allowed':'pointer', fontWeight:700 }}>
          Next Lab â†’
        </button>
      </div>
    </div>
  );
}

