// Bloggy mockup screens

function ScreenToday() {
  return (
    <Phone>
      {/* Header */}
      <div style={{padding:'18px 16px 12px',display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:12}}>
        <div style={{flex:1}}>
          <div style={{fontFamily:MONO,fontSize:11,color:T3,letterSpacing:0.8,textTransform:'uppercase',marginBottom:4}}>Wed · Apr 20</div>
          <div style={{fontFamily:UI_FONT,fontSize:28,fontWeight:600,color:T1,letterSpacing:-0.3}}>Today</div>
        </div>
        <DailyRing pct={0.62} streak={17} h={260}/>
      </div>

      {/* Segmented control */}
      <div style={{margin:'4px 16px 8px',padding:4,background:BG_1,borderRadius:10,display:'flex',gap:2,fontFamily:UI_FONT,fontSize:13,fontWeight:500}}>
        {['Overdue','Today','Upcoming'].map((l,i)=>(
          <div key={i} style={{flex:1,textAlign:'center',padding:'8px 0',borderRadius:7,background:i===1?BG_3:'transparent',color:i===1?T1:T2}}>{l}{i===0&&<span style={{marginLeft:6,color:hue(25,65,0.22),fontFamily:MONO,fontSize:11}}>2</span>}</div>
        ))}
      </div>

      <div style={{flex:1,overflow:'hidden'}}>
        <SectionHeader title="Morning" count="3"/>
        <TaskRow priority={{level:1,color:hue(25,65,0.22)}} title="Review sync protocol v2 doc" meta={[{text:'bloggy',accent:hue(220)},{text:'9:00'}]} h={220}/>
        <TaskRow title="Reply to Noor about review" meta={[{text:'inbox'}]} h={270}/>
        <TaskRow title="Coffee with M." meta={[{text:'10:30',accent:hue(60)}]} h={60}/>

        <SectionHeader title="Afternoon" count="4"/>
        <TaskRow title="Ship TaskRow component" meta={[{text:'bloggy',accent:hue(220)}]} goal={{remaining:3,target:12}} h={220}/>
        <TaskRow title="Gym — 30 min" meta={[{text:'health',accent:hue(150)}]} goal={{remaining:18,target:30}} h={150}/>
        <TaskRow title="Draft Q2 plan outline" priority={{level:2,color:hue(60,72,0.18)}}/>
        <TaskRow indent={1} title="↳ bullets for next week" />

        <SectionHeader title="Anytime" count="2"/>
        <TaskRow title="Add dark-theme light polish pass" meta={[{text:'bloggy',accent:hue(220)}]} h={220}/>
        <TaskRow done title="Skim Yjs internals chapter 3" meta={[{text:'reading',accent:hue(40)}]}/>
      </div>

      <BottomNav active={0}/>
    </Phone>
  );
}

function ScreenProject() {
  const h = 220; // project blue
  return (
    <Phone>
      {/* Project header */}
      <div style={{padding:'18px 16px 10px'}}>
        <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:4}}>
          <div style={{width:10,height:10,borderRadius:5,background:`linear-gradient(135deg, ${hue(h)}, ${hue((h+40)%360)})`}}/>
          <div style={{fontFamily:MONO,fontSize:11,color:T3,letterSpacing:0.8,textTransform:'uppercase'}}>Project</div>
        </div>
        <div style={{fontFamily:UI_FONT,fontSize:26,fontWeight:600,color:T1,letterSpacing:-0.3,marginBottom:8}}>bloggy</div>
        {/* members + view switcher */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:8}}>
          <div style={{display:'flex'}}>
            {[hue(150),hue(25),hue(300)].map((c,i)=>(
              <div key={i} style={{width:22,height:22,borderRadius:11,background:c,border:`2px solid ${BG_0}`,marginLeft:i===0?0:-6,fontFamily:MONO,fontSize:10,color:'#000',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:600}}>{'YNM'[i]}</div>
            ))}
            <div style={{marginLeft:8,fontFamily:MONO,fontSize:11,color:T3,alignSelf:'center'}}>3 here now</div>
          </div>
          <div style={{display:'flex',gap:2,padding:3,background:BG_1,borderRadius:8,fontFamily:MONO,fontSize:11}}>
            {['List','Board','Cal'].map((v,i)=>(
              <div key={i} style={{padding:'4px 10px',borderRadius:5,background:i===0?BG_3:'transparent',color:i===0?T1:T2}}>{v}</div>
            ))}
          </div>
        </div>
        {/* filter chips */}
        <div style={{display:'flex',gap:6,marginTop:12,overflowX:'hidden'}}>
          <Chip bg={BG_2} color={T2} border={BORDER}>filter</Chip>
          <Chip bg={BG_2} color={hue(h,80,0.18)} border={hue(h,40,0.15)}>priority ≥ P2</Chip>
          <Chip bg={BG_2} color={T3}>+ add</Chip>
        </div>
      </div>

      <div style={{flex:1,overflow:'hidden'}}>
        <SectionHeader title="Sync engine" count="6" accent={hue(h)}/>
        <TaskRow priority={{level:1,color:hue(25,65,0.22)}} title="Design op-log envelope schema" meta={[{text:'apr 22'}]} h={h}/>
        <TaskRow title="Implement lamport clock per device" h={h}/>
        <TaskRow title="CRDT: pick y-crdt vs fleeting" meta={[{text:'⚠ decision'}]} h={h}/>
        <TaskRow title="Write 50k-op compaction test" goal={{remaining:8,target:12}} h={h}/>
        <TaskRow done title="Draft sync-hub auth handshake" h={h}/>
        <TaskRow done title="Set up Fly.io app" h={h}/>

        <SectionHeader title="Front-end" count="4" accent={hue(h)}/>
        <TaskRow priority={{level:2,color:hue(60,72,0.18)}} title="Build TaskRow component & states" meta={[{text:'apr 24'}]} h={h}/>
        <TaskRow title="Goal chip motion spec implementation" goal={{remaining:3,target:8}} h={h}/>
        <TaskRow title="Command palette keyboard nav" h={h}/>
        <TaskRow title="Daily ring SVG" succeeded h={h}/>
      </div>

      <BottomNav active={2}/>
    </Phone>
  );
}

function ScreenTaskDetail() {
  const h = 220;
  return (
    <Phone>
      {/* breadcrumb / close */}
      <div style={{padding:'14px 16px 6px',display:'flex',justifyContent:'space-between',alignItems:'center',fontFamily:MONO,fontSize:11,color:T3}}>
        <span>bloggy · sync engine</span>
        <span style={{color:T2}}>✕</span>
      </div>

      <div style={{padding:'4px 16px 0',flex:1,overflow:'hidden'}}>
        <div style={{fontFamily:UI_FONT,fontSize:26,fontWeight:600,color:T1,lineHeight:1.2,letterSpacing:-0.3,marginTop:8,marginBottom:14}}>
          Write 50k-op compaction test
        </div>

        {/* metadata row */}
        <div style={{display:'flex',flexWrap:'wrap',gap:8,marginBottom:16}}>
          <Chip bg={BG_2} color={hue(60,72,0.18)} border={BORDER}>▲ P2</Chip>
          <Chip bg={BG_2} color={T2} border={BORDER}>apr 25 · 14:00</Chip>
          <Chip bg={BG_2} color={hue(h,80,0.18)} border={BORDER}>#sync</Chip>
          <Chip bg={BG_2} color={T2} border={BORDER}>@you</Chip>
          {/* goal chip large */}
          <span style={{padding:'4px 10px',borderRadius:6,background:`linear-gradient(135deg, ${hue(h,25,0.08)}, ${hue((h+40)%360,25,0.08)})`,border:`1px solid ${hue(h,40,0.12)}`,display:'inline-flex',flexDirection:'column',gap:3,minWidth:90}}>
            <span style={{display:'flex',alignItems:'center',gap:4,fontFamily:MONO,fontSize:11,color:hue(h,85,0.18)}}>◎ goal <span style={{opacity:0.6}}>4 / 12</span></span>
            <span style={{width:'100%',height:3,background:BG_3,borderRadius:2,position:'relative',overflow:'hidden'}}>
              <span style={{position:'absolute',inset:0,width:'33%',background:`linear-gradient(90deg, ${hue(h)}, ${hue((h+40)%360)})`,borderRadius:2}}/>
            </span>
          </span>
        </div>

        {/* block body */}
        <div style={{fontFamily:BODY_FONT,fontSize:15,color:T1,lineHeight:1.55}}>
          <div style={{fontSize:19,fontWeight:600,color:T1,margin:'4px 0 8px'}}>Goal</div>
          <div style={{color:T2,marginBottom:12}}>Prove the compaction path holds at 50k ops with a cold workspace and ≤ 2× ram budget.</div>

          <div style={{fontSize:15,fontWeight:600,color:T1,margin:'10px 0 6px'}}>Checklist</div>
          <div style={{display:'flex',flexDirection:'column',gap:4,marginBottom:12}}>
            <div style={{display:'flex',gap:8,alignItems:'center'}}><div style={{width:14,height:14,borderRadius:3,border:`1.5px solid ${hue(h)}`,background:hue(h,40,0.12),display:'flex',alignItems:'center',justifyContent:'center',color:hue(h),fontSize:9}}>✓</div><span style={{color:T3,textDecoration:'line-through',fontSize:14}}>fixture generator</span></div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}><div style={{width:14,height:14,borderRadius:3,border:`1.5px solid ${hue(h)}`,background:hue(h,40,0.12),display:'flex',alignItems:'center',justifyContent:'center',color:hue(h),fontSize:9}}>✓</div><span style={{color:T3,textDecoration:'line-through',fontSize:14}}>run at 10k baseline</span></div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}><div style={{width:14,height:14,borderRadius:3,border:`1.5px solid ${T3}`}}/><span style={{fontSize:14}}>run at 50k</span></div>
            <div style={{display:'flex',gap:8,alignItems:'center'}}><div style={{width:14,height:14,borderRadius:3,border:`1.5px solid ${T3}`}}/><span style={{fontSize:14}}>memory profile</span></div>
          </div>

          <div style={{padding:'10px 12px',borderLeft:`2px solid ${hue(h)}`,background:hue(h,20,0.05),borderRadius:4,fontSize:14,color:T2,marginBottom:12}}>
            <span style={{color:hue(h,85,0.18),fontWeight:600}}>Note · </span> Expect op-log to dominate; snapshot path should short-circuit by lamport range.
          </div>

          <div style={{fontFamily:MONO,fontSize:12,background:BG_1,border:`1px solid ${BORDER}`,borderRadius:6,padding:10,color:T2}}>
            <span style={{color:hue(320)}}>fn</span> compact(log: <span style={{color:hue(60)}}>OpLog</span>) → Snapshot {'{'}
            <br/>&nbsp;&nbsp;log.fold(<span style={{color:hue(150)}}>Snapshot::empty</span>)
            <br/>{'}'}
          </div>
        </div>
      </div>

      {/* sticky action bar */}
      <div style={{borderTop:`1px solid ${BG_1}`,background:BG_0,padding:'10px 12px',display:'flex',gap:8}}>
        <div style={{flex:1,padding:'12px 0',textAlign:'center',borderRadius:10,background:BG_2,color:T1,fontFamily:UI_FONT,fontSize:13,fontWeight:500}}>Complete</div>
        <div style={{flex:1.3,padding:'12px 0',textAlign:'center',borderRadius:10,background:`linear-gradient(135deg, ${hue(h)}, ${hue((h+40)%360)})`,color:'#fff',fontFamily:UI_FONT,fontSize:13,fontWeight:600}}>◎ Decrement goal</div>
        <div style={{padding:'12px 14px',borderRadius:10,background:BG_2,color:T2,fontFamily:MONO,fontSize:13}}>⋯</div>
      </div>
      <BottomNav active={2}/>
    </Phone>
  );
}

function ScreenGoalSuccess() {
  const h = 150;
  return (
    <Phone bg={BG_0}>
      {/* radial bloom behind */}
      <div style={{position:'absolute',inset:0,background:`radial-gradient(60% 40% at 50% 38%, ${hue(h,40,0.15,0.4)}, transparent 70%)`,pointerEvents:'none'}}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',padding:'0 24px',position:'relative',zIndex:1}}>
        {/* medallion */}
        <div style={{width:156,height:156,borderRadius:78,background:`linear-gradient(135deg, ${hue(h)}, ${hue((h+40)%360)})`,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 30px 80px ${hue(h,72,0.18,0.45)}, inset 0 2px 0 rgba(255,255,255,0.25)`,marginBottom:32}}>
          <div style={{fontSize:64,color:'#fff'}}>✓</div>
        </div>
        <div style={{fontFamily:MONO,fontSize:11,color:hue(h,80,0.18),letterSpacing:2,textTransform:'uppercase',marginBottom:10}}>Goal complete</div>
        <div style={{fontFamily:UI_FONT,fontSize:30,fontWeight:600,color:T1,textAlign:'center',letterSpacing:-0.4,marginBottom:8,lineHeight:1.15}}>Gym — 30 times</div>
        <div style={{fontFamily:UI_FONT,fontSize:15,color:T2,textAlign:'center',marginBottom:32,textWrap:'pretty'}}>Committed Jan 14. Finished in 96 days.</div>

        {/* stat chips */}
        <div style={{display:'flex',gap:10,marginBottom:40}}>
          <div style={{padding:'10px 14px',background:BG_1,border:`1px solid ${BORDER}`,borderRadius:10,textAlign:'center'}}>
            <div style={{fontFamily:MONO,fontSize:11,color:T3,letterSpacing:0.6,textTransform:'uppercase',marginBottom:4}}>Streak</div>
            <div style={{fontFamily:UI_FONT,fontSize:20,color:T1,fontWeight:600}}>🔥 17</div>
          </div>
          <div style={{padding:'10px 14px',background:BG_1,border:`1px solid ${BORDER}`,borderRadius:10,textAlign:'center'}}>
            <div style={{fontFamily:MONO,fontSize:11,color:T3,letterSpacing:0.6,textTransform:'uppercase',marginBottom:4}}>XP earned</div>
            <div style={{fontFamily:UI_FONT,fontSize:20,color:T1,fontWeight:600}}>+1,500</div>
          </div>
          <div style={{padding:'10px 14px',background:BG_1,border:`1px solid ${BORDER}`,borderRadius:10,textAlign:'center'}}>
            <div style={{fontFamily:MONO,fontSize:11,color:T3,letterSpacing:0.6,textTransform:'uppercase',marginBottom:4}}>Level</div>
            <div style={{fontFamily:UI_FONT,fontSize:20,color:T1,fontWeight:600}}>8 → 9</div>
          </div>
        </div>

        <div style={{padding:'14px 40px',borderRadius:14,background:BG_2,color:T1,fontFamily:UI_FONT,fontSize:15,fontWeight:500,border:`1px solid ${BORDER}`}}>Continue</div>
      </div>
    </Phone>
  );
}

function ScreenPalette() {
  return (
    <Phone>
      <div style={{padding:'14px 16px',flex:1,display:'flex',flexDirection:'column'}}>
        {/* Search */}
        <div style={{padding:'12px 14px',background:BG_1,borderRadius:12,border:`1px solid ${BORDER}`,display:'flex',alignItems:'center',gap:10,fontFamily:MONO,fontSize:13,color:T1,marginBottom:10}}>
          <span style={{color:T3}}>⌘</span>
          <span>decrement goal</span>
          <span style={{width:2,height:16,background:hue(270),marginLeft:-4,animation:''}}/>
          <span style={{marginLeft:'auto',fontSize:11,color:T3}}>⎋ esc</span>
        </div>

        {/* Sections */}
        <div style={{fontFamily:MONO,fontSize:10,color:T3,letterSpacing:1,textTransform:'uppercase',padding:'14px 4px 6px'}}>Actions</div>
        <PResult icon="◎" title="Decrement goal — Gym" sub="health · 18/30" hint="↵"  selected hue={150}/>
        <PResult icon="◎" title="Decrement goal — Write 50k test" sub="bloggy · 4/12" hint="" hue={220}/>
        <PResult icon="✓" title="Decrement and complete" sub="this task" hint=""/>

        <div style={{fontFamily:MONO,fontSize:10,color:T3,letterSpacing:1,textTransform:'uppercase',padding:'14px 4px 6px'}}>Navigate</div>
        <PResult icon="◈" title="Project: bloggy" sub="18 open" hint="⌘1" hue={220}/>
        <PResult icon="◈" title="Project: health" sub="6 open" hint="⌘2" hue={150}/>
        <PResult icon="▭" title="Inbox" sub="3 items" hint="⌘I"/>

        <div style={{fontFamily:MONO,fontSize:10,color:T3,letterSpacing:1,textTransform:'uppercase',padding:'14px 4px 6px'}}>Create</div>
        <PResult icon="+" title='Create task “decrement goal”' sub="in Inbox" hint="⌘↵"/>
      </div>

      <BottomNav active={0}/>
    </Phone>
  );
}

function PResult({ icon, title, sub, hint, selected=false, hue:h }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:12,padding:'12px 14px',borderRadius:10,background:selected?BG_2:'transparent',border:selected?`1px solid ${hue(270,40,0.15)}`:'1px solid transparent',marginBottom:2}}>
      <div style={{width:28,height:28,borderRadius:7,background:h?hue(h,25,0.10):BG_2,color:h?hue(h,80,0.18):T2,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:MONO,fontSize:13}}>{icon}</div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontFamily:UI_FONT,fontSize:14,color:T1,fontWeight:450}}>{title}</div>
        {sub && <div style={{fontFamily:MONO,fontSize:11,color:T3,marginTop:2}}>{sub}</div>}
      </div>
      {hint && <div style={{fontFamily:MONO,fontSize:11,color:T3,padding:'3px 6px',background:BG_2,borderRadius:5,border:`1px solid ${BORDER}`}}>{hint}</div>}
    </div>
  );
}

function ScreenCapture() {
  return (
    <Phone>
      {/* dimmed body behind */}
      <div style={{flex:1,opacity:0.35}}>
        <div style={{padding:'18px 16px 12px'}}>
          <div style={{fontFamily:UI_FONT,fontSize:28,fontWeight:600,color:T1}}>Today</div>
        </div>
      </div>
      {/* sheet */}
      <div style={{background:BG_1,borderTopLeftRadius:20,borderTopRightRadius:20,border:`1px solid ${BORDER}`,borderBottom:'none',padding:'12px 16px 20px',boxShadow:'0 -20px 40px rgba(0,0,0,0.4)'}}>
        <div style={{width:36,height:4,borderRadius:2,background:BG_3,margin:'2px auto 14px'}}/>
        <div style={{fontFamily:MONO,fontSize:10,color:T3,letterSpacing:1,textTransform:'uppercase',marginBottom:10}}>Quick capture</div>
        <div style={{fontFamily:BODY_FONT,fontSize:17,color:T1,lineHeight:1.4,minHeight:56}}>
          Ship draft <span style={{color:hue(220,80,0.18),background:hue(220,25,0.10),padding:'1px 6px',borderRadius:4,fontFamily:MONO,fontSize:14}}>#bloggy</span>{' '}
          <span style={{color:hue(25,80,0.22),background:hue(25,25,0.12),padding:'1px 6px',borderRadius:4,fontFamily:MONO,fontSize:14}}>!p1</span>{' '}
          <span style={{color:hue(60,80,0.18),background:hue(60,25,0.10),padding:'1px 6px',borderRadius:4,fontFamily:MONO,fontSize:14}}>tomorrow 9am</span>{' '}
          <span style={{color:hue(150,80,0.18),background:hue(150,25,0.10),padding:'1px 6px',borderRadius:4,fontFamily:MONO,fontSize:14}}>🎯30</span>
          <span style={{display:'inline-block',width:2,height:18,background:hue(270),verticalAlign:'middle',marginLeft:2}}/>
        </div>

        {/* parsed tokens chip row */}
        <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:16,paddingTop:12,borderTop:`1px solid ${BG_2}`}}>
          <Chip bg={hue(220,25,0.10)} color={hue(220,80,0.18)} border={hue(220,40,0.15)}>◈ bloggy</Chip>
          <Chip bg={hue(25,25,0.12)} color={hue(25,80,0.22)} border={hue(25,40,0.18)}>▲ P1</Chip>
          <Chip bg={hue(60,25,0.10)} color={hue(60,80,0.18)} border={hue(60,40,0.15)}>Apr 21 · 9:00</Chip>
          <Chip bg={hue(150,25,0.10)} color={hue(150,80,0.18)} border={hue(150,40,0.15)}>◎ goal 30</Chip>
        </div>

        {/* action row */}
        <div style={{display:'flex',gap:10,marginTop:16,alignItems:'center'}}>
          <div style={{width:40,height:40,borderRadius:12,background:BG_2,border:`1px solid ${BORDER}`,display:'flex',alignItems:'center',justifyContent:'center',color:T2}}>🎤</div>
          <div style={{width:40,height:40,borderRadius:12,background:BG_2,border:`1px solid ${BORDER}`,display:'flex',alignItems:'center',justifyContent:'center',color:T2,fontFamily:MONO}}>#</div>
          <div style={{flex:1}}/>
          <div style={{padding:'10px 20px',borderRadius:12,background:`linear-gradient(135deg, ${hue(270)}, ${hue(320)})`,color:'#fff',fontFamily:UI_FONT,fontSize:14,fontWeight:600}}>Save ↵</div>
        </div>
      </div>
    </Phone>
  );
}

function ScreenMe() {
  return (
    <Phone>
      <div style={{padding:'18px 16px 12px'}}>
        <div style={{fontFamily:UI_FONT,fontSize:28,fontWeight:600,color:T1,letterSpacing:-0.3}}>Me</div>
      </div>
      <div style={{display:'flex',gap:2,padding:'0 16px 10px',fontFamily:UI_FONT,fontSize:13}}>
        {['Stats','Streaks','Achievements','Settings'].map((l,i)=>(
          <div key={i} style={{padding:'8px 12px',borderRadius:8,color:i===2?T1:T3,background:i===2?BG_2:'transparent',fontWeight:500}}>{l}</div>
        ))}
      </div>

      <div style={{flex:1,padding:'6px 16px 16px',overflow:'hidden'}}>
        {/* Level card */}
        <div style={{padding:16,borderRadius:14,background:`linear-gradient(135deg, ${hue(270,25,0.12)}, ${hue(320,25,0.12)})`,border:`1px solid ${hue(270,40,0.15)}`,marginBottom:16,display:'flex',alignItems:'center',gap:14}}>
          <div style={{width:48,height:48,borderRadius:24,background:`linear-gradient(135deg, ${hue(270)}, ${hue(320)})`,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontFamily:UI_FONT,fontWeight:700,fontSize:18}}>9</div>
          <div style={{flex:1}}>
            <div style={{fontFamily:UI_FONT,fontSize:14,color:T1,fontWeight:600}}>Level 9 · Craftsman</div>
            <div style={{fontFamily:MONO,fontSize:11,color:T2,marginTop:2}}>12,840 / 18,400 XP</div>
            <div style={{height:4,background:BG_3,borderRadius:2,marginTop:6,overflow:'hidden'}}>
              <div style={{width:'69%',height:'100%',background:`linear-gradient(90deg, ${hue(270)}, ${hue(320)})`}}/>
            </div>
          </div>
        </div>

        <div style={{fontFamily:MONO,fontSize:10,color:T3,letterSpacing:1,textTransform:'uppercase',marginBottom:8}}>Earned · 12 of 40</div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3, 1fr)',gap:10}}>
          {[
            {name:'First light',icon:'✦',h:60,earned:true},
            {name:'Seven-day surge',icon:'🔥',h:25,earned:true},
            {name:'Polyglot',icon:'◆',h:220,earned:true},
            {name:'Commander',icon:'⌘',h:270,earned:true},
            {name:'Monk mode',icon:'◉',h:300,earned:true},
            {name:'Undo ninja',icon:'↶',h:150,earned:true},
            {name:'Inbox zero',icon:'▭',h:0,earned:false},
            {name:'Midnight run',icon:'◐',h:0,earned:false},
            {name:'Quarterly champ',icon:'◎',h:0,earned:false},
          ].map((a,i)=>(
            <div key={i} style={{padding:12,borderRadius:10,background:a.earned?hue(a.h,25,0.08):BG_1,border:`1px solid ${a.earned?hue(a.h,40,0.15):BORDER}`,textAlign:'center',opacity:a.earned?1:0.5}}>
              <div style={{fontSize:22,color:a.earned?hue(a.h,80,0.18):T3,marginBottom:6}}>{a.icon}</div>
              <div style={{fontFamily:UI_FONT,fontSize:11,color:a.earned?T1:T3,fontWeight:500,lineHeight:1.2,textWrap:'balance'}}>{a.name}</div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav active={3}/>
    </Phone>
  );
}

Object.assign(window, { ScreenToday, ScreenProject, ScreenTaskDetail, ScreenGoalSuccess, ScreenPalette, ScreenCapture, ScreenMe });
