// Bloggy mockup screens — Android, dark, Linear × Arc × Reminders

const BG_0 = 'oklch(12% 0.01 270)';
const BG_1 = 'oklch(15% 0.01 270)';
const BG_2 = 'oklch(18% 0.01 270)';
const BG_3 = 'oklch(22% 0.01 270)';
const BORDER = 'oklch(26% 0.01 270)';
const T1 = 'oklch(97% 0.01 270)';
const T2 = 'oklch(75% 0.01 270)';
const T3 = 'oklch(55% 0.01 270)';

const hue = (h, l=72, c=0.18, a=1) => `oklch(${l}% ${c} ${h}${a<1?` / ${a}`:''})`;

const UI_FONT = `"Inter Tight", "Inter", system-ui, sans-serif`;
const MONO = `"Geist Mono", "JetBrains Mono", ui-monospace, monospace`;
const BODY_FONT = `"Geist", "Inter", system-ui, sans-serif`;

// Status bar + gesture pill for dark Bloggy frame
function BStatus() {
  return (
    <div style={{height:40,display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 20px',position:'relative',fontFamily:UI_FONT,color:T1,fontSize:13,fontWeight:500}}>
      <span>9:30</span>
      <div style={{position:'absolute',left:'50%',top:8,transform:'translateX(-50%)',width:22,height:22,borderRadius:100,background:'#000'}}/>
      <div style={{display:'flex',gap:6,alignItems:'center',opacity:0.9}}>
        <svg width="14" height="14" viewBox="0 0 16 16"><path d="M8 13.3L.67 5.97a10.37 10.37 0 0114.66 0L8 13.3z" fill={T1}/></svg>
        <svg width="14" height="14" viewBox="0 0 16 16"><rect x="3.5" y="2" width="9" height="12" rx="1.5" fill={T1}/></svg>
      </div>
    </div>
  );
}

function BNav({ dark=true }) {
  return (
    <div style={{height:22,display:'flex',alignItems:'center',justifyContent:'center'}}>
      <div style={{width:108,height:4,borderRadius:2,background:dark?T1:'#000',opacity:0.5}}/>
    </div>
  );
}

// The device shell
function Phone({ children, bg=BG_0 }) {
  return (
    <div style={{width:412,height:892,borderRadius:18,overflow:'hidden',background:bg,border:`8px solid rgba(80,80,90,0.5)`,boxShadow:'0 40px 100px rgba(0,0,0,0.5)',display:'flex',flexDirection:'column',boxSizing:'border-box'}}>
      <BStatus/>
      <div style={{flex:1,overflow:'hidden',display:'flex',flexDirection:'column'}}>{children}</div>
      <BNav/>
    </div>
  );
}

// Bottom nav
function BottomNav({ active=0 }) {
  const items = [
    { label:'Today', icon:'◉' },
    { label:'Inbox', icon:'▭' },
    { label:'Projects', icon:'◈' },
    { label:'Me', icon:'◐' },
  ];
  return (
    <div style={{height:64,display:'flex',alignItems:'stretch',justifyContent:'space-around',background:BG_1,borderTop:`1px solid ${BORDER}`,position:'relative',fontFamily:UI_FONT}}>
      {items.map((it,i)=>(
        <div key={i} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:2,color:i===active?T1:T3,position:'relative'}}>
          {i===active && <div style={{position:'absolute',top:0,width:32,height:2,background:hue(270),borderRadius:2}}/>}
          <div style={{fontSize:16,fontFamily:MONO}}>{it.icon}</div>
          <div style={{fontSize:10,fontWeight:500,letterSpacing:0.3}}>{it.label}</div>
        </div>
      ))}
      {/* floating FAB */}
      <div style={{position:'absolute',right:20,top:-28,width:56,height:56,borderRadius:18,background:`linear-gradient(135deg, ${hue(270)}, ${hue(320)})`,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:24,fontWeight:300,boxShadow:`0 10px 30px ${hue(270,72,0.18,0.35)}`}}>+</div>
    </div>
  );
}

// Daily ring
function DailyRing({ pct=0.62, streak=17, h=270, size=84 }) {
  const r = size/2 - 6;
  const C = 2*Math.PI*r;
  return (
    <div style={{position:'relative',width:size,height:size}}>
      <svg width={size} height={size} style={{transform:'rotate(-90deg)'}}>
        <circle cx={size/2} cy={size/2} r={r} stroke={BG_3} strokeWidth="5" fill="none"/>
        <circle cx={size/2} cy={size/2} r={r} stroke={hue(h)} strokeWidth="5" fill="none"
          strokeDasharray={`${C*pct} ${C}`} strokeLinecap="round"/>
      </svg>
      <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:0}}>
        <div style={{fontSize:18}}>🔥</div>
        <div style={{fontSize:14,fontWeight:600,color:T1,fontFamily:MONO}}>{streak}</div>
      </div>
    </div>
  );
}

// Chip
function Chip({ children, color=T2, bg=BG_2, border, mono=true, compact=false }) {
  return (
    <span style={{
      display:'inline-flex',alignItems:'center',gap:4,
      padding: compact?'2px 6px':'3px 8px',
      borderRadius:6,background:bg,color,
      border:border?`1px solid ${border}`:'none',
      fontFamily: mono?MONO:UI_FONT,fontSize:11,fontWeight:500,whiteSpace:'nowrap'
    }}>{children}</span>
  );
}

// Goal chip with progress underline
function GoalChip({ remaining, target, h=270, size=11 }) {
  const pct = (target-remaining)/target;
  return (
    <span style={{display:'inline-flex',flexDirection:'column',gap:2}}>
      <span style={{display:'inline-flex',alignItems:'center',gap:4,color:hue(h,80,0.18),fontFamily:MONO,fontSize:size,fontWeight:500}}>
        <span style={{fontSize:size-1}}>◎</span>{target-remaining}/{target}
      </span>
      <span style={{width:'100%',height:2,background:BG_3,borderRadius:1,position:'relative',overflow:'hidden'}}>
        <span style={{position:'absolute',inset:0,width:`${pct*100}%`,background:`linear-gradient(90deg, ${hue(h)}, ${hue((h+40)%360)})`,borderRadius:1}}/>
      </span>
    </span>
  );
}

// Task row
function TaskRow({ done=false, succeeded=false, title, meta=[], priority, goal, h=270, indent=0 }) {
  return (
    <div style={{display:'flex',alignItems:'flex-start',gap:12,padding:'10px 16px 10px',paddingLeft:16+indent*20,borderBottom:`1px solid ${BG_1}`,fontFamily:UI_FONT}}>
      <div style={{marginTop:2}}>
        {succeeded ? (
          <div style={{width:18,height:18,borderRadius:9,background:`linear-gradient(135deg, ${hue(h)}, ${hue((h+40)%360)})`,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:11}}>✓</div>
        ) : done ? (
          <div style={{width:18,height:18,borderRadius:9,background:hue(h,50,0.10),border:`1.5px solid ${hue(h)}`,display:'flex',alignItems:'center',justifyContent:'center',color:hue(h),fontSize:11}}>✓</div>
        ) : (
          <div style={{width:18,height:18,borderRadius:9,border:`1.5px solid ${T3}`}}/>
        )}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:15,fontWeight:450,color:done||succeeded?T3:T1,textDecoration:done?'line-through':'none',lineHeight:1.3}}>{title}</div>
        {(meta.length>0 || goal || priority) && (
          <div style={{display:'flex',flexWrap:'wrap',gap:6,marginTop:6,alignItems:'center'}}>
            {priority && <span style={{display:'inline-flex',alignItems:'center',gap:4,fontFamily:MONO,fontSize:11,color:priority.color}}>▲ P{priority.level}</span>}
            {meta.map((m,i)=>(
              <span key={i} style={{fontFamily:MONO,fontSize:11,color:m.accent||T2}}>{m.text}</span>
            ))}
            {goal && <GoalChip {...goal} h={h}/>}
          </div>
        )}
      </div>
    </div>
  );
}

// Section header inside a list
function SectionHeader({ title, count, accent }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:8,padding:'20px 16px 8px',fontFamily:MONO,fontSize:11,color:T3,textTransform:'uppercase',letterSpacing:0.8,fontWeight:500}}>
      <span>{title}</span>
      {accent && <span style={{width:4,height:4,borderRadius:2,background:accent}}/>}
      <span style={{color:T3,opacity:0.7}}>{count}</span>
      <span style={{flex:1,height:1,background:BG_1,marginLeft:8}}/>
    </div>
  );
}

Object.assign(window, {
  BG_0,BG_1,BG_2,BG_3,BORDER,T1,T2,T3,hue,UI_FONT,MONO,BODY_FONT,
  Phone,BottomNav,DailyRing,Chip,GoalChip,TaskRow,SectionHeader,
});
