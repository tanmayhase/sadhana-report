import React, { useState, useEffect } from "react";

 

const VALID_REASONS = ["Seva","Health","Washroom","Study for exam"];

const LATE_NIGHT = "Went Late Night";

const NONE_ABOVE = "None of the above";

const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const GROUPS = ["Sahadev","Nakul","Arjun","Bheem","Yudhishthir"];

const COUNSELORS = ["HG Murali Mukunda Das","HG Rasapati Das","HG Shuklambar Ananda Das","Other"];

 

const C={bg:"#fdf6ec",card:"#fff8f0",saffron:"#e8680a",gold:"#c8870a",dark:"#3b1f05",mid:"#7a4510",light:"#f5ddb8",border:"#e8c990",yes:"#2d7d2d",no:"#b52828",muted:"#9a7050",blue:"#1a5fa8"};

 

function toMins(t){if(!t)return null;const p=t.split(":").map(Number);return p[0]*60+p[1];}

function toDisp(m){if(m==null)return"--:--";const h=Math.floor(m/60),mn=m%60,ap=h<12?"AM":"PM",h12=h%12||12;return h12+":"+(mn<10?"0"+mn:mn)+" "+ap;}

function getDay(d){return d?DAYS[new Date(d).getDay()]:"";}

function isEditable(e){const d=new Date(e.date);d.setDate(d.getDate()+2);d.setHours(0,0,0,0);return new Date()<d;}

 

const MULT={mangalAratiAtt:0.75,sbClassAtt:0.75,sikshashtakamAtt:0.75,sbClassExtra:0.75,wakeUpTime:0.5,japa:0.5,reading:0.5,hearing:0.5,dayRest:0.5,toBed:0.5,study:0.5,seva:1,exercise:1,cleanliness:0.2,work:0.5};

const SECS=[

  {key:"mangalAratiAtt",label:"Mangal Arati (Att.)",rawMax:5},

  {key:"sbClassAtt",label:"SB Class (Att.)",rawMax:5},

  {key:"sikshashtakamAtt",label:"Sikshashtakam (Att.)",rawMax:5},

  {key:"sbClassExtra",label:"SB Class (Attentiveness)",rawMax:5},

  {key:"wakeUpTime",label:"Wake Up Time",rawMax:20},

  {key:"japa",label:"Japa",rawMax:20},

  {key:"reading",label:"Reading",rawMax:20},

  {key:"hearing",label:"Hearing",rawMax:20},

  {key:"seva",label:"Seva",rawMax:10},

  {key:"exercise",label:"Exercise",rawMax:5},

  {key:"dayRest",label:"Day Rest",rawMax:20},

  {key:"study",label:"Study",rawMax:20},

  {key:"toBed",label:"To Bed Time",rawMax:20},

  {key:"cleanliness",label:"Cleanliness",rawMax:25},

  {key:"work",label:"Work",rawMax:20},

];

 

function calcRaw(e){

  const b={};

  b.mangalAratiAtt=e.mangalArati==="Yes"?5:0;

  b.sbClassAtt=e.sbClass==="Yes"?5:0;

  b.sikshashtakamAtt=e.sikshashtakam==="Yes"?5:0;

  b.sbClassExtra=e.sbClass==="Yes"?(parseInt(e.sbClassAttentive)||0):0;

  const wu=toMins(e.wakeUpTime);

  b.wakeUpTime=wu==null?0:wu<=240?20:wu<=270?15:wu<=330?10:wu<=390?5:wu<=420?2:0;

  const jp=toMins(e.japaTime);

  b.japaTime=jp==null?0:jp<=390?15:jp<=540?10:jp<=900?5:jp<=1260?2:0;

  b.japa=b.japaTime+(parseInt(e.japaAttentive)||0);

  const rd=parseFloat(e.readingDuration)||0;

  b.reading=rd>=45?20:rd>=30?15:rd>=15?10:rd>=5?5:rd>0?1:0;

  const hd=parseFloat(e.hearingDuration)||0;

  b.hearing=hd>=45?20:hd>=30?15:hd>=15?10:hd>=5?5:hd>0?1:0;

  const sd=parseFloat(e.sevaDuration)||0;

  b.sevaTime=(!e.seva||!e.seva.trim())?0:sd>=30?5:sd>=5?2:sd>0?1:0;

  b.seva=b.sevaTime+(parseInt(e.sevaAttitude)||0);

  const ex=parseFloat(e.exercise)||0;

  b.exercise=ex>45?4:ex>=20?5:ex>=10?3:ex>=5?2:0;

  const dr=parseFloat(e.dayRest);

  b.dayRest=(!e.dayRest||e.dayRest==="")?0:dr<=10?20:dr<=30?15:dr<=45?10:dr<=60?5:0;

  const sun=new Date(e.date).getDay()===0,hol=sun||e.isHoliday==="Yes";

  const st=parseFloat(e.study)||0;

  if(e.devoteeType!=="Student")b.study=null;

  else if(hol)b.study=st>=300?20:st>=180?15:st>=120?10:st>=60?5:0;

  else b.study=st>=120?20:st>=60?15:st>=30?5:0;

  const tb=toMins(e.toBedTime);

  b.toBed=tb==null?0:tb<=1260?20:tb<=1290?15:tb<=1320?10:tb<=1350?5:0;

  b.cleanliness=(e.beardShaved==="Yes"?5:0)+(e.nailsCut==="Yes"?5:0)+(e.hairCut==="Yes"?5:0)+(e.freshClothes==="Yes"?5:0)+(e.areaCleanliness==="Yes"?5:0);

  b.work=e.devoteeType==="Working"?(parseInt(e.workMataji)||0)+(parseInt(e.workSincerity)||0):null;

  return b;

}

function calcScore(e){

  const b=calcRaw(e),w={};let tot=0;

  SECS.forEach(function(s){if(b[s.key]==null){w[s.key]=null;return;}const v=Math.round((b[s.key]||0)*MULT[s.key]*10)/10;w[s.key]=v;tot+=v;});

  const mx=SECS.reduce(function(a,s){return b[s.key]==null?a:a+s.rawMax*MULT[s.key];},0);

  return{raw:b,w:w,total:Math.round(tot*10)/10,max:Math.round(mx*10)/10,pct:mx>0?Math.round(tot/mx*100):0};

}

function grade(p){

  if(p>=90)return{label:"Excellent 🌟",color:"#1a7a1a"};

  if(p>=75)return{label:"Very Good 🙏",color:"#4a7d2d"};

  if(p>=60)return{label:"Good 👍",color:"#c8870a"};

  if(p>=40)return{label:"Average 📿",color:"#e8680a"};

  return{label:"Needs Effort 🔥",color:"#b52828"};

}

 

async function dbSave(k,v){try{await window.storage.set(k,JSON.stringify(v),false);}catch(err){}}

async function dbLoad(k){try{const r=await window.storage.get(k,false);return r?JSON.parse(r.value):null;}catch(err){return null;}}

 

const stApp={minHeight:"100vh",background:C.bg,fontFamily:"'Segoe UI',sans-serif",color:C.dark};

const stCard={background:C.card,border:"1px solid "+C.border,borderRadius:10,padding:16,marginBottom:16};

const stSec={fontSize:15,fontWeight:700,color:C.saffron,marginBottom:10,borderBottom:"1px solid "+C.border,paddingBottom:6};

const stSS={fontSize:13,fontWeight:700,color:C.mid,margin:"10px 0 6px"};

const stRow={display:"flex",gap:10,flexWrap:"wrap",marginBottom:10};

const stFld={display:"flex",flexDirection:"column",flex:"1 1 160px"};

const stLbl={fontSize:12,fontWeight:600,color:C.mid,marginBottom:3};

const stInp={padding:"7px 10px",border:"1px solid "+C.border,borderRadius:6,fontSize:13,background:"#fff",color:C.dark,width:"100%",boxSizing:"border-box"};

const stSel={padding:"7px 10px",border:"1px solid "+C.border,borderRadius:6,fontSize:13,background:"#fff",color:C.dark,width:"100%"};

const stInd={paddingLeft:14,borderLeft:"3px solid "+C.border,marginBottom:10};

const stErr={color:"#b52828",fontSize:12,marginTop:4,padding:"4px 8px",background:"#fff0f0",borderRadius:5,borderLeft:"3px solid #b52828"};

const stSB={background:C.light,border:"1px solid "+C.border,borderRadius:8,padding:"12px 16px",textAlign:"center",flex:"1 1 100px"};

function tagSt(c){return{display:"inline-block",padding:"2px 8px",borderRadius:12,background:c,color:"#fff",fontSize:11,fontWeight:600};}

function btnSt(c){return{padding:"9px 20px",background:c||C.saffron,color:"#fff",border:"none",borderRadius:7,cursor:"pointer",fontSize:13,fontWeight:600};}

 

function defForm(){

  return{date:new Date().toISOString().slice(0,10),userName:"",devoteeType:"",group:"",counselor:"",wakeUpTime:"",

    sikshashtakam:"",sikshashtakamPunctuality:"",sikshashtakamReason:"",sikshashtakamCustomReason:"",sikshashtakamLateReason:"",sikshashtakamSleepTime:"",

    sbClass:"",sbClassPunctuality:"",sbClassReason:"",sbClassCustomReason:"",sbClassAttentive:"",

    mangalArati:"",mangalAratiPunctuality:"",mangalAratiReason:"",mangalAratiCustomReason:"",

    japaTime:"",japaAttentive:"",readingDuration:"",readingBook:"",hearingDuration:"",hearingSource:"",hearingOther:"",

    dayRest:"",toBedTime:"",seva:"",sevaDuration:"",sevaAttitude:"",exercise:"",study:"",isHoliday:"No",

    beardShaved:"",nailsCut:"",hairCut:"",freshClothes:"",areaCleanliness:"",workMataji:"",workSincerity:""};

}

 

function Fld(props){

  return React.createElement("div",{style:stFld},

    React.createElement("label",{style:stLbl},props.label+(props.hint?" ("+props.hint+")":"")),

    props.children

  );

}

function ErrMsg(props){

  return props.msg?React.createElement("div",{style:stErr},props.msg):null;

}

function YN(props){

  return React.createElement("div",{style:{marginBottom:10}},

    props.label?React.createElement("div",{style:{...stLbl,marginBottom:4}},props.label):null,

    React.createElement("div",{style:{display:"flex",gap:12}},

      ["Yes","No"].map(function(o){

        return React.createElement("label",{key:o,style:{display:"flex",alignItems:"center",gap:4,fontSize:13,cursor:"pointer"}},

          React.createElement("input",{type:"radio",value:o,checked:props.value===o,onChange:function(){props.onChange(o);},readOnly:false}),o

        );

      })

    )

  );

}

function Stars(props){

  const max=props.max||5;

  return React.createElement("div",{style:stFld},

    React.createElement("label",{style:stLbl},props.label," ",React.createElement("span",{style:{color:C.muted,fontWeight:400}},"(0-"+max+")")),

    React.createElement("div",{style:{display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}},

      Array.from({length:max+1},function(_,i){

        const sel=parseInt(props.value)===i;

        return React.createElement("div",{key:i,onClick:function(){props.onChange(String(i));},style:{width:28,height:28,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:12,fontWeight:700,background:sel?C.saffron:C.light,color:sel?"#fff":C.mid,border:"1px solid "+(sel?C.saffron:C.border)}},i);

      })

    )

  );

}

function Pills(props){

  return React.createElement("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:2}},

    props.options.map(function(o){

      const a=props.value===o;

      return React.createElement("div",{key:o,onClick:function(){props.onChange(o);},style:{padding:"5px 12px",borderRadius:20,cursor:"pointer",userSelect:"none",fontSize:12,border:"1px solid "+(a?C.saffron:C.border),background:a?C.saffron:"#fff",color:a?"#fff":C.dark,fontWeight:a?700:400}},o);

    })

  );

}

function ReasonSel(props){

  return React.createElement("div",null,

    React.createElement(Fld,{label:"Reason"},

      React.createElement("select",{style:stSel,value:props.f[props.rk],onChange:function(e){props.set(props.rk,e.target.value);}},

        React.createElement("option",{value:""},"Select reason..."),

        VALID_REASONS.map(function(r){return React.createElement("option",{key:r},r);}),

        props.lateNight?React.createElement("option",{value:LATE_NIGHT},LATE_NIGHT):null,

        React.createElement("option",{value:NONE_ABOVE},NONE_ABOVE)

      )

    ),

    props.f[props.rk]===NONE_ABOVE?React.createElement(Fld,{label:"Please specify"},

      React.createElement("input",{style:stInp,placeholder:"Type your reason...",value:props.f[props.ck]||"",onChange:function(e){props.set(props.ck,e.target.value);}})

    ):null

  );

}

function ScoreRing(props){

  const size=props.size||90,stroke=props.stroke||9,r=(size-stroke)/2,circ=2*Math.PI*r,dash=(props.pct/100)*circ,g=grade(props.pct);

  return React.createElement("svg",{width:size,height:size},

    React.createElement("circle",{cx:size/2,cy:size/2,r:r,fill:"none",stroke:C.light,strokeWidth:stroke}),

    React.createElement("circle",{cx:size/2,cy:size/2,r:r,fill:"none",stroke:g.color,strokeWidth:stroke,strokeDasharray:dash+" "+circ,strokeLinecap:"round",transform:"rotate(-90 "+size/2+" "+size/2+")"}),

    React.createElement("text",{x:size/2,y:size/2-5,textAnchor:"middle",fontSize:17,fontWeight:700,fill:g.color},props.pct+"%"),

    React.createElement("text",{x:size/2,y:size/2+10,textAnchor:"middle",fontSize:9,fill:C.muted},"score")

  );

}

function ScoreBreak(props){

  const sc=calcScore(props.entry),g=grade(sc.pct);

  return React.createElement("div",{style:props.compact?{}:{...stCard,marginTop:0}},

    !props.compact?React.createElement("div",{style:{display:"flex",alignItems:"center",gap:16,marginBottom:12}},

      React.createElement(ScoreRing,{pct:sc.pct}),

      React.createElement("div",null,

        React.createElement("div",{style:{fontSize:24,fontWeight:700,color:g.color}},sc.total+"/"+sc.max),

        React.createElement("div",{style:{fontSize:14,color:g.color,fontWeight:600}},g.label)

      )

    ):null,

    SECS.map(function(s){

      const w=sc.w[s.key];if(w==null)return null;

      const wm=s.rawMax*MULT[s.key],p=wm>0?w/wm*100:0;

      return React.createElement("div",{key:s.key,style:{marginBottom:7}},

        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:2}},

          React.createElement("span",{style:{fontWeight:600}},s.label),

          React.createElement("span",{style:{color:p>=80?C.yes:p===0?C.no:C.gold,fontWeight:700}},w+"/"+wm,React.createElement("span",{style:{color:C.muted,fontWeight:400}}," (raw "+sc.raw[s.key]+"/"+s.rawMax+")"))

        ),

        React.createElement("div",{style:{background:C.light,borderRadius:4,height:8,overflow:"hidden"}},

          React.createElement("div",{style:{width:p+"%",background:p>=80?C.yes:p===0?C.no:C.gold,height:"100%",borderRadius:4,transition:"width .4s"}})

        )

      );

    })

  );

}

 

function ClockPicker(props){

  const [open,setOpen]=useState(false);

  const [mode,setMode]=useState("hour");

  const pv=props.value?props.value.split(":").map(Number):[null,null];

  const [ap,setAp]=useState(pv[0]==null?"AM":pv[0]<12?"AM":"PM");

  const [sh,setSh]=useState(pv[0]==null?null:(pv[0]%12||12));

  const [sm,setSm]=useState(pv[1]!=null?pv[1]:null);

  function commit(h,m,a){if(h==null||m==null)return;const h24=h%12+(a==="PM"?12:0);props.onChange((h24<10?"0"+h24:""+h24)+":"+(m<10?"0"+m:""+m));}

  const CX=110,CY=110,R=80,DR=18;

  const hA=Array.from({length:12},function(_,i){return{v:i+1,a:(i+1)*30-90};});

  const mA=Array.from({length:12},function(_,i){return{v:i*5,a:i*30-90};});

  function pt(deg,r2){return{x:CX+r2*Math.cos(deg*Math.PI/180),y:CY+r2*Math.sin(deg*Math.PI/180)};}

  function onClk(e){const rc=e.currentTarget.getBoundingClientRect();let ang=Math.atan2((e.clientY-rc.top)-CY,(e.clientX-rc.left)-CX)*180/Math.PI+90;if(ang<0)ang+=360;if(mode==="hour"){const h=Math.round(ang/30)%12||12;setSh(h);setMode("minute");commit(h,sm!=null?sm:0,ap);}else{const m=Math.round(Math.round(ang/6)%60/5)*5%60;setSm(m);commit(sh!=null?sh:12,m,ap);}}

  const sa=mode==="hour"?((sh||12)%12)*30-90:((sm||0)/6)-90;

  const sxy=pt(sa,R-5);

  return React.createElement("div",{style:stFld},

    React.createElement("label",{style:stLbl},props.label),

    React.createElement("div",{onClick:function(){setOpen(function(v){return !v;});setMode("hour");},style:{padding:"9px 12px",border:"1px solid "+(open?C.saffron:C.border),borderRadius:6,fontSize:14,background:"#fff",color:props.value?C.dark:C.muted,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",userSelect:"none"}},

      React.createElement("span",{style:{fontWeight:props.value?600:400}},props.value?toDisp(toMins(props.value)):"Tap to set time"),

      React.createElement("span",null,"🕐")

    ),

    open?React.createElement("div",{style:{border:"1px solid "+C.border,borderRadius:10,background:"#fff",marginTop:4,boxShadow:"0 4px 20px rgba(0,0,0,0.12)",position:"relative",zIndex:10}},

      React.createElement("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 14px",borderBottom:"1px solid "+C.border}},

        React.createElement("div",{style:{display:"flex",gap:4}},

          ["AM","PM"].map(function(a){return React.createElement("button",{key:a,onClick:function(){setAp(a);commit(sh||12,sm!=null?sm:0,a);},style:{padding:"4px 12px",borderRadius:20,border:"1px solid "+(ap===a?C.saffron:C.border),background:ap===a?C.saffron:"#fff",color:ap===a?"#fff":C.mid,fontWeight:700,fontSize:13,cursor:"pointer"}},a);})

        ),

        React.createElement("div",{style:{display:"flex",gap:2,alignItems:"center"}},

          React.createElement("span",{onClick:function(){setMode("hour");},style:{fontSize:22,fontWeight:700,color:mode==="hour"?C.saffron:C.muted,cursor:"pointer",padding:"0 2px"}},sh==null?"--":(sh<10?"0"+sh:""+sh)),

          React.createElement("span",{style:{fontSize:20,color:C.muted}},":"),

          React.createElement("span",{onClick:function(){setMode("minute");},style:{fontSize:22,fontWeight:700,color:mode==="minute"?C.saffron:C.muted,cursor:"pointer",padding:"0 2px"}},sm==null?"--":(sm<10?"0"+sm:""+sm))

        )

      ),

      React.createElement("div",{style:{display:"flex",borderBottom:"1px solid "+C.border}},

        ["hour","minute"].map(function(m){return React.createElement("button",{key:m,onClick:function(){setMode(m);},style:{flex:1,padding:"6px",background:mode===m?C.light:"transparent",border:"none",color:mode===m?C.saffron:C.muted,fontWeight:mode===m?700:400,fontSize:12,cursor:"pointer"}},m==="hour"?"Hour":"Minute");})

      ),

      React.createElement("div",{style:{display:"flex",justifyContent:"center",padding:"8px 0"}},

        React.createElement("svg",{width:CX*2,height:CY*2,style:{cursor:"pointer"},onClick:onClk},

          React.createElement("circle",{cx:CX,cy:CY,r:R+14,fill:C.light,stroke:C.border,strokeWidth:1}),

          React.createElement("circle",{cx:CX,cy:CY,r:4,fill:C.saffron}),

          sxy?React.createElement("line",{x1:CX,y1:CY,x2:sxy.x,y2:sxy.y,stroke:C.saffron,strokeWidth:2,strokeLinecap:"round"}):null,

          (mode==="hour"?hA:mA).map(function(item){const pos=pt(item.a,R-5);const sel2=mode==="hour"?sh===item.v:sm===item.v;return React.createElement("g",{key:item.v},React.createElement("circle",{cx:pos.x,cy:pos.y,r:DR,fill:sel2?C.saffron:"transparent"}),React.createElement("text",{x:pos.x,y:pos.y+5,textAnchor:"middle",fontSize:13,fontWeight:sel2?"700":"400",fill:sel2?"#fff":C.dark},mode==="hour"?item.v:(item.v<10?"0"+item.v:""+item.v)));})

        )

      ),

      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 14px",borderTop:"1px solid "+C.border}},

        React.createElement("button",{onClick:function(){props.onChange("");setSh(null);setSm(null);},style:{fontSize:12,color:C.no,background:"none",border:"none",cursor:"pointer"}},"Clear"),

        React.createElement("button",{onClick:function(){setOpen(false);},style:{...btnSt(),padding:"5px 16px",fontSize:12}},"Done")

      )

    ):null

  );

}

 

function WhoAmI(props){

  const [q,setQ]=useState("");

  const [selected,setSelected]=useState(null);

  const filtered=props.devoteeList.filter(function(d){return d.name.toLowerCase().indexOf(q.toLowerCase())>=0;});

  return React.createElement("div",{style:{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:16}},

    React.createElement("div",{style:{background:"#fff",borderRadius:14,padding:28,maxWidth:380,width:"100%",border:"1px solid "+C.border}},

      React.createElement("div",{style:{textAlign:"center",marginBottom:20}},

        React.createElement("div",{style:{fontSize:40}},"🙏"),

        React.createElement("div",{style:{fontSize:18,fontWeight:700,color:C.saffron,marginTop:8}},"Who are you?"),

        React.createElement("div",{style:{fontSize:13,color:C.muted,marginTop:4}},"Select your name to continue")

      ),

      React.createElement("input",{style:{...stInp,marginBottom:10},placeholder:"Search your name...",value:q,onChange:function(e){setQ(e.target.value);setSelected(null);}}),

      React.createElement("div",{style:{maxHeight:200,overflowY:"auto",border:"1px solid "+C.border,borderRadius:8,marginBottom:12}},

        filtered.length===0?React.createElement("div",{style:{padding:"10px 12px",fontSize:13,color:C.muted}},props.devoteeList.length===0?"No devotees added yet. Ask your counselor.":"No match found."):null,

        filtered.map(function(d){

          const active=selected&&selected.name===d.name;

          return React.createElement("div",{key:d.name,onClick:function(){setSelected(d);},style:{padding:"10px 12px",fontSize:13,cursor:"pointer",borderBottom:"1px solid "+C.border,background:active?C.light:"#fff",fontWeight:active?700:400,display:"flex",justifyContent:"space-between",alignItems:"center"}},

            React.createElement("span",null,d.name),

            React.createElement("span",{style:{...tagSt(C.blue),fontSize:10}},d.group||"No group")

          );

        })

      ),

      selected?React.createElement("div",{style:{padding:"8px 12px",background:C.light,borderRadius:8,marginBottom:12,fontSize:13}},

        React.createElement("strong",null,selected.name),selected.group?" · "+selected.group:"",selected.counselor?" · "+selected.counselor.replace("HG ",""):""

      ):null,

      React.createElement("button",{style:{...btnSt(),width:"100%"},onClick:function(){if(!selected){alert("Please select your name first.");return;}props.onConfirm(selected);}},"Continue as "+(selected?selected.name:"...")),

      React.createElement("div",{style:{marginTop:10,textAlign:"center",fontSize:12,color:C.muted}},

        "Don't see your name? ",

        React.createElement("span",{style:{color:C.saffron,cursor:"pointer",fontWeight:600},onClick:function(){props.onRequest();}},"Request to be added")

      ),

      React.createElement("div",{style:{marginTop:6,textAlign:"center"}},

        React.createElement("span",{style:{fontSize:10,color:C.border,cursor:"pointer",userSelect:"none"},onClick:function(){props.onSuperAdmin();}},"●")

      )

    )

  );

}

 

function SuperAdminLogin(props){

  const [pin,setPin]=useState("");

  const [err,setErr]=useState("");

  const SUPERADMIN_PIN="108108";

  function tryLogin(){

    if(pin===SUPERADMIN_PIN){props.onSuccess();}

    else{setErr("Incorrect PIN. Please try again.");setPin("");}

  }

  return React.createElement("div",{style:{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:16}},

    React.createElement("div",{style:{background:"#fff",borderRadius:14,padding:28,maxWidth:340,width:"100%",border:"1px solid "+C.border}},

      React.createElement("div",{style:{textAlign:"center",marginBottom:20}},

        React.createElement("div",{style:{fontSize:36}},"🔐"),

        React.createElement("div",{style:{fontSize:17,fontWeight:700,color:C.saffron,marginTop:8}},"Super Admin Access"),

        React.createElement("div",{style:{fontSize:12,color:C.muted,marginTop:4}},"Enter your PIN to continue")

      ),

      React.createElement("input",{style:{...stInp,marginBottom:8,letterSpacing:6,fontSize:20,textAlign:"center"},type:"password",placeholder:"● ● ● ● ● ●",maxLength:6,value:pin,onChange:function(e){setPin(e.target.value);setErr("");},onKeyDown:function(e){if(e.key==="Enter")tryLogin();}}),

      err?React.createElement("div",{style:{...stErr,marginBottom:8}},err):null,

      React.createElement("button",{style:{...btnSt(),width:"100%"},onClick:tryLogin},"🔓 Login"),

      React.createElement("button",{style:{...btnSt("#888"),width:"100%",marginTop:8},onClick:props.onBack},"Back")

    )

  );

}

 

function RequestForm(props){

  const [nm,setNm]=useState("");

  const [gr,setGr]=useState("");

  const [co,setCo]=useState("");

  const [done,setDone]=useState(false);

  function submit(){

    if(!nm.trim())return alert("Please enter your name.");

    if(!co)return alert("Please select your counselor.");

    props.onSubmit({name:nm.trim(),group:gr,counselor:co,requestedAt:new Date().toISOString(),status:"pending"});

    setDone(true);

  }

  if(done)return React.createElement("div",{style:{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:16}},

    React.createElement("div",{style:{background:"#fff",borderRadius:14,padding:28,maxWidth:380,width:"100%",border:"1px solid "+C.border,textAlign:"center"}},

      React.createElement("div",{style:{fontSize:40,marginBottom:12}},"🙏"),

      React.createElement("div",{style:{fontSize:17,fontWeight:700,color:C.yes,marginBottom:8}},"Request Sent!"),

      React.createElement("div",{style:{fontSize:13,color:C.muted,marginBottom:20,lineHeight:1.6}},"Your request has been sent to your counselor. Once approved, your name will appear in the list."),

      React.createElement("button",{style:{...btnSt(),width:"100%"},onClick:props.onBack},"Back to Login")

    )

  );

  return React.createElement("div",{style:{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:16}},

    React.createElement("div",{style:{background:"#fff",borderRadius:14,padding:28,maxWidth:380,width:"100%",border:"1px solid "+C.border}},

      React.createElement("div",{style:{textAlign:"center",marginBottom:20}},

        React.createElement("div",{style:{fontSize:36}},"📋"),

        React.createElement("div",{style:{fontSize:17,fontWeight:700,color:C.saffron,marginTop:8}},"Request to be Added"),

        React.createElement("div",{style:{fontSize:12,color:C.muted,marginTop:4}},"Fill in your details and your counselor will be notified")

      ),

      React.createElement(Fld,{label:"Your Full Name *"},React.createElement("input",{style:{...stInp,marginBottom:10},placeholder:"e.g. Arjun Das",value:nm,onChange:function(e){setNm(e.target.value);}})),

      React.createElement(Fld,{label:"Your Group (if known)"},

        React.createElement("select",{style:{...stSel,marginBottom:10},value:gr,onChange:function(e){setGr(e.target.value);}},

          React.createElement("option",{value:""},"Select group (optional)..."),

          GROUPS.map(function(g){return React.createElement("option",{key:g},g);})

        )

      ),

      React.createElement(Fld,{label:"Your Counselor *"},

        React.createElement("select",{style:{...stSel,marginBottom:16},value:co,onChange:function(e){setCo(e.target.value);}},

          React.createElement("option",{value:""},"Select your counselor..."),

          COUNSELORS.map(function(c){return React.createElement("option",{key:c},c);})

        )

      ),

      React.createElement("button",{style:{...btnSt(),width:"100%"},onClick:submit},"📨 Send Request"),

      React.createElement("button",{style:{...btnSt("#888"),width:"100%",marginTop:8},onClick:props.onBack},"Back")

    )

  );

}

 

function ManagePanel(props){

  const [nm,setNm]=useState("");const [gr,setGr]=useState("");const [co,setCo]=useState("");

  const [editIdx,setEditIdx]=useState(null);const [enm,setEnm]=useState("");const [egr,setEgr]=useState("");const [eco,setEco]=useState("");

  const [confirmDel,setConfirmDel]=useState(null);

  function doAdd(){if(!nm.trim()||!gr||!co){alert("Please fill name, group, and counselor.");return;}props.onAdd({name:nm.trim(),group:gr,counselor:co});setNm("");setGr("");setCo("");}

  function doEdit(i){if(!enm.trim()){alert("Name cannot be empty.");return;}props.onEdit(i,{name:enm.trim(),group:egr,counselor:eco});setEditIdx(null);}

  return React.createElement("div",null,

    React.createElement("div",{style:{background:C.light,borderRadius:8,padding:12,marginBottom:14}},

      React.createElement("div",{style:{fontSize:13,fontWeight:700,color:C.mid,marginBottom:8}},"➕ Add New Counselee"),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"Name"},React.createElement("input",{style:stInp,placeholder:"Full name",value:nm,onChange:function(e){setNm(e.target.value);}})),

        React.createElement(Fld,{label:"Group"},React.createElement("select",{style:stSel,value:gr,onChange:function(e){setGr(e.target.value);}},React.createElement("option",{value:""},"Select group..."),GROUPS.map(function(g){return React.createElement("option",{key:g},g);}))),

        React.createElement(Fld,{label:"Counselor"},React.createElement("select",{style:stSel,value:co,onChange:function(e){setCo(e.target.value);}},React.createElement("option",{value:""},"Select counselor..."),COUNSELORS.map(function(c){return React.createElement("option",{key:c},c);})))

      ),

      React.createElement("button",{style:btnSt(),onClick:doAdd},"➕ Add Counselee")

    ),

    React.createElement("div",{style:{fontSize:13,fontWeight:700,color:C.mid,marginBottom:8}},"👥 Counselee List ("+props.devoteeList.length+")"),

    props.devoteeList.length===0?React.createElement("div",{style:{color:C.muted,fontSize:13}},"No counselees added yet."):null,

    props.devoteeList.map(function(d,i){

      if(editIdx===i)return React.createElement("div",{key:i,style:{borderBottom:"1px solid "+C.border,padding:"8px 0"}},

        React.createElement("div",{style:stRow},

          React.createElement(Fld,{label:"Name"},React.createElement("input",{style:stInp,value:enm,onChange:function(e){setEnm(e.target.value);}})),

          React.createElement(Fld,{label:"Group"},React.createElement("select",{style:stSel,value:egr,onChange:function(e){setEgr(e.target.value);}},React.createElement("option",{value:""},"No group"),GROUPS.map(function(g){return React.createElement("option",{key:g},g);}))),

          React.createElement(Fld,{label:"Counselor"},React.createElement("select",{style:stSel,value:eco,onChange:function(e){setEco(e.target.value);}},React.createElement("option",{value:""},"Select..."),COUNSELORS.map(function(c){return React.createElement("option",{key:c},c);})))

        ),

        React.createElement("div",{style:{display:"flex",gap:8}},

          React.createElement("button",{style:{...btnSt(C.yes),padding:"5px 14px",fontSize:12},onClick:function(){doEdit(i);}},"Save"),

          React.createElement("button",{style:{...btnSt("#888"),padding:"5px 14px",fontSize:12},onClick:function(){setEditIdx(null);}},"Cancel")

        )

      );

      return React.createElement("div",{key:i,style:{borderBottom:"1px solid "+C.border,padding:"8px 0",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}},

        React.createElement("div",null,

          React.createElement("span",{style:{fontWeight:700,fontSize:13}},d.name),

          React.createElement("span",{style:{...tagSt(C.blue),marginLeft:8,fontSize:11}},d.group||"No group"),

          React.createElement("span",{style:{...tagSt("#7c3aed"),marginLeft:4,fontSize:11}},d.counselor?d.counselor.replace("HG ",""):"No counselor")

        ),

        React.createElement("div",{style:{display:"flex",gap:6,alignItems:"center"}},

          React.createElement("button",{style:{...btnSt(C.gold),padding:"4px 10px",fontSize:12},onClick:function(){setEditIdx(i);setEnm(d.name);setEgr(d.group||"");setEco(d.counselor||"");}},"Edit"),

          confirmDel===i

            ?React.createElement("div",{style:{display:"flex",gap:4,alignItems:"center"}},

                React.createElement("span",{style:{fontSize:12,color:C.no,fontWeight:600}},"Remove?"),

                React.createElement("button",{style:{...btnSt(C.no),padding:"4px 10px",fontSize:12},onClick:function(){props.onDelete(i);setConfirmDel(null);}},"Yes"),

                React.createElement("button",{style:{...btnSt("#888"),padding:"4px 10px",fontSize:12},onClick:function(){setConfirmDel(null);}},"No")

              )

            :React.createElement("button",{style:{...btnSt(C.no),padding:"4px 10px",fontSize:12},onClick:function(){setConfirmDel(i);}},"Remove")

        )

      );

    })

  );

}

 

function EntryForm(props){

  const isEdit=!!props.initialData;

  const cu=props.currentUser;

  const base=isEdit?{...props.initialData}:{...defForm(),userName:cu?cu.name:"",group:cu?cu.group:"",counselor:cu?cu.counselor:""};

  const [f,setF]=useState(base);

  const [saved,setSaved]=useState(false);

  const [showBd,setShowBd]=useState(false);

  const [errs,setErrs]=useState({});

  function set(k,v){setF(function(p){return{...p,[k]:v};});setErrs(function(p){return{...p,[k]:undefined};});}

  const sun=f.date?new Date(f.date).getDay()===0:false;

  const hol=sun||f.isHoliday==="Yes";

  const sc=calcScore(f),pg=grade(sc.pct);

 

  function doSave(){

    const e={};

    if(!f.userName)e.userName="Name required.";

    if(!f.devoteeType)e.devoteeType="Please select Student or Working Devotee.";

    if(!f.wakeUpTime)e.wakeUpTime="Wake up time required.";

    if(!f.sikshashtakam)e.sikshashtakam="Please select Yes or No.";

    if(f.sikshashtakam==="Yes"&&!f.sikshashtakamPunctuality)e.sikshashtakamPunctuality="Please select punctuality.";

    if(f.sikshashtakam==="No"&&!f.sikshashtakamReason)e.sikshashtakamReason="Please select reason.";

    if(f.sikshashtakam==="No"&&f.sikshashtakamReason===NONE_ABOVE&&!f.sikshashtakamCustomReason)e.sikshashtakamCustomReason="Please type your reason.";

    if(f.sikshashtakam==="No"&&f.sikshashtakamReason===LATE_NIGHT&&!f.sikshashtakamLateReason)e.sikshashtakamLateReason="Please mention why you went late night.";

    if(!f.sbClass)e.sbClass="Please select Yes or No.";

    if(f.sbClass==="Yes"&&!f.sbClassPunctuality)e.sbClassPunctuality="Please select punctuality.";

    if(f.sbClass==="No"&&!f.sbClassReason)e.sbClassReason="Please select reason.";

    if(f.sbClass==="No"&&f.sbClassReason===NONE_ABOVE&&!f.sbClassCustomReason)e.sbClassCustomReason="Please type your reason.";

    if(!f.mangalArati)e.mangalArati="Please select Yes or No.";

    if(f.mangalArati==="Yes"&&!f.mangalAratiPunctuality)e.mangalAratiPunctuality="Please select punctuality.";

    if(f.mangalArati==="No"&&!f.mangalAratiReason)e.mangalAratiReason="Please select reason.";

    if(f.mangalArati==="No"&&f.mangalAratiReason===NONE_ABOVE&&!f.mangalAratiCustomReason)e.mangalAratiCustomReason="Please type your reason.";

    if(!f.japaTime)e.japaTime="Japa time required.";

    if(f.japaAttentive==="")e.japaAttentive="Please rate Japa attentiveness.";

    if(!f.readingDuration)e.readingDuration="Reading duration required.";

    if(!f.hearingDuration)e.hearingDuration="Hearing duration required.";

    if(!f.hearingSource)e.hearingSource="Please select hearing source.";

    if(f.hearingSource==="Other"&&!f.hearingOther)e.hearingOther="Please mention the hearing source.";

    if(!f.sevaDuration)e.sevaDuration="Seva duration required (enter 0 if none).";

    if(f.sevaDuration&&parseFloat(f.sevaDuration)>0&&!f.seva)e.seva="Please describe seva done.";

    if(f.seva&&f.seva.trim()&&f.sevaAttitude==="")e.sevaAttitude="Please rate service attitude.";

    if(!f.exercise)e.exercise="Exercise duration required (enter 0 if none).";

    if(!f.dayRest)e.dayRest="Day rest required (enter 0 if none).";

    if(!f.toBedTime)e.toBedTime="To bed time required.";

    if(f.devoteeType==="Student"&&!f.study)e.study="Study duration required.";

    if(f.devoteeType==="Working"&&f.workMataji==="")e.workMataji="Please rate avoiding company of Matajis.";

    if(f.devoteeType==="Working"&&f.workSincerity==="")e.workSincerity="Please rate sincerity in work.";

    if(!f.beardShaved)e.beardShaved="Required.";

    if(!f.nailsCut)e.nailsCut="Required.";

    if(!f.hairCut)e.hairCut="Required.";

    if(!f.freshClothes)e.freshClothes="Required.";

    if(!f.areaCleanliness)e.areaCleanliness="Required.";

    if(Object.keys(e).length>0){setErrs(e);return;}

    setErrs({});

    props.onSave({...f,id:isEdit?f.id:Date.now()});

    if(!isEdit){setF({...defForm(),userName:cu?cu.name:"",group:cu?cu.group:"",counselor:cu?cu.counselor:""});setShowBd(false);setSaved(true);setTimeout(function(){setSaved(false);},3500);}

  }

 

  const cleanItems=[

    {k:"beardShaved",l:"Beard & Mustache shaved (last 3-4 days)"},

    {k:"nailsCut",l:"Nails cut (within this week)"},

    {k:"hairCut",l:"Hair cut (within this month)"},

    {k:"freshClothes",l:"Wore fresh/clean clothes today"},

    {k:"areaCleanliness",l:"Area (room/space) cleanliness maintained"}

  ];

 

  return React.createElement("div",null,

    saved?React.createElement("div",{style:{background:C.yes,color:"#fff",padding:"12px 20px",borderRadius:8,marginBottom:12,fontWeight:700,fontSize:14,textAlign:"center"}},"✅ Entry saved successfully!"):null,

    isEdit?React.createElement("div",{style:{...stCard,background:"#e8f4ff",border:"1px solid #90c0e8"}},React.createElement("div",{style:{fontSize:14,fontWeight:700,color:C.blue}},"✏️ Editing — "+f.date+" ("+getDay(f.date)+")")):null,

 

    // Basic Info

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"📅 Basic Info"),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"Date"},

          React.createElement("input",{style:{...stInp,background:isEdit?"#f5f5f5":undefined},type:"date",value:f.date,readOnly:isEdit,onChange:function(e){if(!isEdit)set("date",e.target.value);}}),

          f.date?React.createElement("span",{style:{fontSize:12,color:C.saffron,fontWeight:700,marginTop:3,display:"block"}},getDay(f.date)):null,

          React.createElement(ErrMsg,{msg:errs.date})

        ),

        React.createElement(Fld,{label:"Devotee Name"},React.createElement("div",{style:{...stInp,background:"#f5f5f5",fontWeight:600}},f.userName||"—"))

      ),

      React.createElement("div",{style:{marginBottom:10}},

        React.createElement("div",{style:stLbl},"I am a"),

        React.createElement("div",{style:{display:"flex",gap:20,marginTop:4}},

          React.createElement("label",{style:{display:"flex",alignItems:"center",gap:6,fontSize:13,cursor:"pointer"}},React.createElement("input",{type:"radio",value:"Student",checked:f.devoteeType==="Student",onChange:function(){set("devoteeType","Student");set("isStudent","Yes");}}),"Student"),

          React.createElement("label",{style:{display:"flex",alignItems:"center",gap:6,fontSize:13,cursor:"pointer"}},React.createElement("input",{type:"radio",value:"Working",checked:f.devoteeType==="Working",onChange:function(){set("devoteeType","Working");set("isStudent","No");}}),"Working Devotee")

        ),

        React.createElement(ErrMsg,{msg:errs.devoteeType})

      ),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"Group"},f.group?React.createElement("div",{style:{...stInp,background:"#f5f5f5",color:C.mid}},f.group):React.createElement("div",{style:{...stInp,background:"#f5f5f5",color:C.muted,fontStyle:"italic"}},"Assigned by counselor")),

        React.createElement(Fld,{label:"Counselor"},f.counselor?React.createElement("div",{style:{...stInp,background:"#f5f5f5",color:C.mid}},f.counselor):React.createElement("div",{style:{...stInp,background:"#f5f5f5",color:C.muted,fontStyle:"italic"}},"Assigned by counselor"))

      ),

      React.createElement("div",{style:stRow},React.createElement(ClockPicker,{label:"Wake Up Time",value:f.wakeUpTime,onChange:function(v){set("wakeUpTime",v);}})),

      React.createElement(ErrMsg,{msg:errs.wakeUpTime})

    ),

 

    // Morning Program

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"🌅 Morning Program"),

      React.createElement("div",{style:stSS},"1. Sikshashtakam"),

      React.createElement(YN,{value:f.sikshashtakam,onChange:function(v){set("sikshashtakam",v);}}),

      React.createElement(ErrMsg,{msg:errs.sikshashtakam}),

      f.sikshashtakam==="Yes"?React.createElement("div",{style:stInd},React.createElement(Fld,{label:"Punctuality"},React.createElement(Pills,{options:["On Time","L1","L2","L3","L4","L5","L5+"],value:f.sikshashtakamPunctuality,onChange:function(v){set("sikshashtakamPunctuality",v);}})),React.createElement(ErrMsg,{msg:errs.sikshashtakamPunctuality})):null,

      f.sikshashtakam==="No"?React.createElement("div",{style:stInd},

        React.createElement(ReasonSel,{rk:"sikshashtakamReason",ck:"sikshashtakamCustomReason",f:f,set:set,lateNight:true}),

        React.createElement(ErrMsg,{msg:errs.sikshashtakamReason}),

        React.createElement(ErrMsg,{msg:errs.sikshashtakamCustomReason}),

        f.sikshashtakamReason===LATE_NIGHT?React.createElement("div",{style:{...stRow,marginTop:8}},

          React.createElement(Fld,{label:"Why late night?"},React.createElement("input",{style:stInp,placeholder:"Reason",value:f.sikshashtakamLateReason,onChange:function(e){set("sikshashtakamLateReason",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.sikshashtakamLateReason})),

          React.createElement(ClockPicker,{label:"Slept at",value:f.sikshashtakamSleepTime,onChange:function(v){set("sikshashtakamSleepTime",v);}})

        ):null

      ):null,

      React.createElement("div",{style:stSS},"2. SB Class"),

      React.createElement(YN,{value:f.sbClass,onChange:function(v){set("sbClass",v);}}),

      React.createElement(ErrMsg,{msg:errs.sbClass}),

      f.sbClass==="Yes"?React.createElement("div",{style:stInd},React.createElement(Fld,{label:"Punctuality"},React.createElement(Pills,{options:["On Time","L5+"],value:f.sbClassPunctuality,onChange:function(v){set("sbClassPunctuality",v);}})),React.createElement(ErrMsg,{msg:errs.sbClassPunctuality}),React.createElement("div",{style:{...stRow,marginTop:8}},React.createElement(Stars,{label:"Attentiveness",value:f.sbClassAttentive,onChange:function(v){set("sbClassAttentive",v);}}))):null,

      f.sbClass==="No"?React.createElement("div",{style:stInd},React.createElement(ReasonSel,{rk:"sbClassReason",ck:"sbClassCustomReason",f:f,set:set}),React.createElement(ErrMsg,{msg:errs.sbClassReason}),React.createElement(ErrMsg,{msg:errs.sbClassCustomReason})):null,

      React.createElement("div",{style:stSS},"3. Mangal Arati"),

      React.createElement(YN,{value:f.mangalArati,onChange:function(v){set("mangalArati",v);}}),

      React.createElement(ErrMsg,{msg:errs.mangalArati}),

      f.mangalArati==="Yes"?React.createElement("div",{style:stInd},React.createElement(Fld,{label:"Punctuality"},React.createElement(Pills,{options:["On Time","L5+"],value:f.mangalAratiPunctuality,onChange:function(v){set("mangalAratiPunctuality",v);}})),React.createElement(ErrMsg,{msg:errs.mangalAratiPunctuality})):null,

      f.mangalArati==="No"?React.createElement("div",{style:stInd},React.createElement(ReasonSel,{rk:"mangalAratiReason",ck:"mangalAratiCustomReason",f:f,set:set}),React.createElement(ErrMsg,{msg:errs.mangalAratiReason}),React.createElement(ErrMsg,{msg:errs.mangalAratiCustomReason})):null

    ),

 

    // Japa

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"📿 Japa"),

      React.createElement("div",{style:stRow},React.createElement(ClockPicker,{label:"Japa Completion Time",value:f.japaTime,onChange:function(v){set("japaTime",v);}})),

      React.createElement(ErrMsg,{msg:errs.japaTime}),

      React.createElement("div",{style:stRow},React.createElement(Stars,{label:"Attentiveness in Japa",value:f.japaAttentive,onChange:function(v){set("japaAttentive",v);}})),

      React.createElement(ErrMsg,{msg:errs.japaAttentive})

    ),

 

    // Reading & Hearing

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"📖 Reading & Hearing"),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"Reading Duration",hint:"mins"},React.createElement("input",{style:stInp,type:"number",min:"0",placeholder:"e.g. 30",value:f.readingDuration,onChange:function(e){set("readingDuration",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.readingDuration})),

        React.createElement(Fld,{label:"Book (non-syllabus)"},React.createElement("input",{style:stInp,placeholder:"Book name",value:f.readingBook,onChange:function(e){set("readingBook",e.target.value);}}))

      ),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"Hearing Duration",hint:"mins"},React.createElement("input",{style:stInp,type:"number",min:"0",placeholder:"e.g. 45",value:f.hearingDuration,onChange:function(e){set("hearingDuration",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.hearingDuration})),

        React.createElement(Fld,{label:"Hearing Source"},

          React.createElement("select",{style:stSel,value:f.hearingSource,onChange:function(e){set("hearingSource",e.target.value);}},

            React.createElement("option",{value:""},"Select..."),

            ["Syllabus Lectures","SP Lectures","Spiritual Master Lectures","HG RSP Lectures","Other"].map(function(o){return React.createElement("option",{key:o},o);})

          ),

          React.createElement(ErrMsg,{msg:errs.hearingSource})

        )

      ),

      f.hearingSource==="Other"?React.createElement("div",{style:stRow},React.createElement(Fld,{label:"Please mention hearing source"},React.createElement("input",{style:stInp,placeholder:"e.g. Seminar recording...",value:f.hearingOther||"",onChange:function(e){set("hearingOther",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.hearingOther}))):null

    ),

 

    // Seva

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"🙏 Seva"),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"What Seva done?"},React.createElement("input",{style:stInp,placeholder:"Describe seva (blank if none)",value:f.seva,onChange:function(e){set("seva",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.seva})),

        React.createElement(Fld,{label:"Seva Duration",hint:"mins"},React.createElement("input",{style:stInp,type:"number",min:"0",placeholder:"Enter 0 if none",value:f.sevaDuration,onChange:function(e){set("sevaDuration",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.sevaDuration}))

      ),

      f.seva&&f.seva.trim()?React.createElement("div",{style:stRow},React.createElement(Stars,{label:"Service attitude in Seva",value:f.sevaAttitude,onChange:function(v){set("sevaAttitude",v);}})):null,

      React.createElement(ErrMsg,{msg:errs.sevaAttitude})

    ),

 

    // Rest of Day

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"🌙 Rest of Day"),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"Day Rest",hint:"mins"},React.createElement("input",{style:stInp,type:"number",min:"0",placeholder:"Enter 0 if none",value:f.dayRest,onChange:function(e){set("dayRest",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.dayRest})),

        React.createElement(Fld,{label:"Exercise",hint:"mins"},React.createElement("input",{style:stInp,type:"number",min:"0",placeholder:"Enter 0 if none",value:f.exercise,onChange:function(e){set("exercise",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.exercise}))

      ),

      React.createElement("div",{style:stRow},React.createElement(ClockPicker,{label:"To Bed Time",value:f.toBedTime,onChange:function(v){set("toBedTime",v);}})),

      React.createElement(ErrMsg,{msg:errs.toBedTime})

    ),

 

    // Study

    f.devoteeType==="Student"?React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"📚 Study"+(sun?" (Sunday — Holiday)":"")),

      !sun?React.createElement(YN,{label:"Is today a college holiday?",value:f.isHoliday,onChange:function(v){set("isHoliday",v);}}):null,

      React.createElement("div",{style:{fontSize:12,color:C.muted,marginBottom:8}},"Target: "+(hol?"min 5 hrs":"min 2 hrs")),

      React.createElement(Fld,{label:"Study Duration",hint:"mins"},React.createElement("input",{style:stInp,type:"number",min:"0",placeholder:"e.g. 120",value:f.study,onChange:function(e){set("study",e.target.value);}}),React.createElement(ErrMsg,{msg:errs.study}))

    ):null,

 

    // Work

    f.devoteeType==="Working"?React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"💼 Work"),

      React.createElement("div",{style:{fontSize:12,color:C.muted,marginBottom:6}},"10 = highest, 0 = lowest"),

      React.createElement("div",{style:{fontSize:12,color:C.mid,marginBottom:10,padding:"6px 10px",background:C.light,borderRadius:6,borderLeft:"3px solid "+C.saffron}},"Select 10 if completely avoiding company of Matajis"),

      React.createElement("div",{style:stRow},React.createElement(Stars,{label:"Avoiding company of Matajis",value:f.workMataji,onChange:function(v){set("workMataji",v);},max:10})),

      React.createElement(ErrMsg,{msg:errs.workMataji}),

      React.createElement("div",{style:stRow},React.createElement(Stars,{label:"Sincerity in work & professional behaviour",value:f.workSincerity,onChange:function(v){set("workSincerity",v);},max:10})),

      React.createElement(ErrMsg,{msg:errs.workSincerity})

    ):null,

 

    // Cleanliness

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"✨ Cleanliness ",React.createElement("span",{style:{fontSize:12,color:C.muted,fontWeight:400}},"(5 marks each)")),

      React.createElement("div",{style:{display:"flex",flexDirection:"column",gap:8}},

        cleanItems.map(function(item){

          return React.createElement("div",{key:item.k},

            React.createElement("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8}},

              React.createElement("span",{style:{fontSize:13}},item.l),

              React.createElement("div",{style:{display:"flex",gap:12}},

                ["Yes","No"].map(function(o){return React.createElement("label",{key:o,style:{display:"flex",alignItems:"center",gap:4,fontSize:13,cursor:"pointer"}},React.createElement("input",{type:"radio",checked:f[item.k]===o,onChange:function(){set(item.k,o);}}),o);})

              )

            ),

            React.createElement(ErrMsg,{msg:errs[item.k]})

          );

        })

      )

    ),

 

    // Live Score

    React.createElement("div",{style:{...stCard,background:pg.color+"18",border:"1.5px solid "+pg.color}},

      React.createElement("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10}},

        React.createElement("div",null,

          React.createElement("div",{style:{fontSize:12,fontWeight:600,color:C.mid,marginBottom:2}},"Live Score Preview"),

          React.createElement("div",{style:{fontSize:28,fontWeight:700,color:pg.color}},sc.pct+" / 100"),

          React.createElement("div",{style:{fontSize:13,color:pg.color,fontWeight:600}},pg.label)

        ),

        React.createElement(ScoreRing,{pct:sc.pct,size:80,stroke:8})

      ),

      React.createElement("button",{style:{...btnSt(C.mid),padding:"5px 14px",fontSize:12,marginTop:10},onClick:function(){setShowBd(function(v){return !v;});}},showBd?"Hide Breakdown":"Show Breakdown"),

      showBd?React.createElement("div",{style:{marginTop:12}},React.createElement(ScoreBreak,{entry:f,compact:true})):null

    ),

 

    React.createElement("div",{style:{display:"flex",justifyContent:"center",gap:10,marginTop:8,marginBottom:24}},

      props.onCancel?React.createElement("button",{style:btnSt("#888"),onClick:props.onCancel},"Cancel"):null,

      React.createElement("button",{style:{...btnSt(isEdit?C.blue:C.saffron),minWidth:140},onClick:doSave},isEdit?"💾 Update Entry":"💾 Save Entry")

    )

  );

}

 

function Dashboard(props){

  const [range,setRange]=useState("week");

  const [from,setFrom]=useState("");const [to,setTo]=useState("");

  const [view,setView]=useState("personal");

  const [selC,setSelC]=useState("All");const [selG,setSelG]=useState("All");

  const [selEntry,setSelEntry]=useState(null);

  const [showManage,setShowManage]=useState(false);

  const now=new Date();

 

  function filterByDate(arr){

    return arr.filter(function(e){

      const d=new Date(e.date);

      if(range==="custom"){if(from&&d<new Date(from))return false;if(to&&d>new Date(to))return false;return true;}

      const diff=(now-d)/864e5;

      if(range==="day")return diff<1;if(range==="week")return diff<7;if(range==="month")return diff<30;if(range==="year")return diff<365;return true;

    });

  }

 

  const myF=filterByDate(props.entries);

  const adminF=filterByDate(props.allEntries||props.entries).filter(function(e){return(selC==="All"||e.counselor===selC)&&(selG==="All"||e.group===selG);});

  const filtered=view==="admin"?adminF:myF;

  const scored=filtered.map(function(e){return{...e,_s:calcScore(e)};});

  function pct(k){return!filtered.length?0:Math.round(filtered.filter(function(e){return e[k]==="Yes";}).length/filtered.length*100);}

  const avg=scored.length?Math.round(scored.reduce(function(a,e){return a+e._s.pct;},0)/scored.length):0;

  const ag=grade(avg);

  const best=scored.length?scored.reduce(function(a,b){return b._s.total>a._s.total?b:a;}):null;

  const mr={},sr={};

  filtered.forEach(function(e){if(e.mangalArati==="No"&&e.mangalAratiReason)mr[e.mangalAratiReason]=(mr[e.mangalAratiReason]||0)+1;if(e.sbClass==="No"&&e.sbClassReason)sr[e.sbClassReason]=(sr[e.sbClassReason]||0)+1;});

  const cSum=COUNSELORS.map(function(c){const ce=scored.filter(function(e){return e.counselor===c;});const a=ce.length?Math.round(ce.reduce(function(x,e){return x+e._s.pct;},0)/ce.length):0;return{c:c,count:ce.length,avg:a,g:grade(a)};});

  const gSum=GROUPS.map(function(g){const ge=scored.filter(function(e){return e.group===g&&(selC==="All"||e.counselor===selC);});const a=ge.length?Math.round(ge.reduce(function(x,e){return x+e._s.pct;},0)/ge.length):0;return{g:g,count:ge.length,avg:a,gr:grade(a)};});

  const pend=(props.requests||[]).filter(function(r){return r.status==="pending";});

 

  return React.createElement("div",null,

    React.createElement("div",{style:{display:"flex",marginBottom:16,background:C.dark,borderRadius:8,overflow:"hidden"}},

      React.createElement("button",{onClick:function(){setView("personal");},style:{flex:1,padding:"9px 8px",background:view==="personal"?C.saffron:"transparent",color:"#fff",border:"none",cursor:"pointer",fontSize:13,fontWeight:view==="personal"?700:400}},"👤 Personal"),

      React.createElement("button",{onClick:function(){setView("admin");},style:{flex:1,padding:"9px 8px",background:view==="admin"?C.saffron:"transparent",color:"#fff",border:"none",cursor:"pointer",fontSize:13,fontWeight:view==="admin"?700:400}},"📋 Admin View")

    ),

    view==="admin"?React.createElement("div",null,

      pend.length>0?React.createElement("div",{style:{...stCard,background:"#fff8e8",border:"1px solid "+C.gold}},

        React.createElement("div",{style:stSec},"🔔 Pending Requests ("+pend.length+")"),

        pend.map(function(r,i){

          const ri=(props.requests||[]).findIndex(function(x){return x===r;});

          return React.createElement("div",{key:i,style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,padding:"8px 0",borderBottom:"1px solid "+C.border}},

            React.createElement("div",null,React.createElement("span",{style:{fontWeight:700,fontSize:13}},r.name),React.createElement("span",{style:{...tagSt(C.blue),marginLeft:6,fontSize:10}},r.group||"No group"),React.createElement("span",{style:{fontSize:11,color:C.muted,marginLeft:8}},new Date(r.requestedAt).toLocaleDateString())),

            React.createElement("div",{style:{display:"flex",gap:6}},React.createElement("button",{style:{...btnSt(C.yes),padding:"4px 12px",fontSize:12},onClick:function(){props.onApprove(ri);}},"Approve"),React.createElement("button",{style:{...btnSt(C.no),padding:"4px 12px",fontSize:12},onClick:function(){props.onDismiss(ri);}},"Dismiss"))

          );

        })

      ):null,

      React.createElement("div",{style:stCard},

        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center"}},

          React.createElement("div",{style:stSec},"🎯 Manage Counselees"),

          React.createElement("button",{style:{...btnSt(),padding:"5px 14px",fontSize:12},onClick:function(){setShowManage(function(v){return !v;});}},showManage?"Hide":"Manage")

        ),

        showManage?React.createElement(ManagePanel,{devoteeList:props.devoteeList,onAdd:props.onAdd,onEdit:props.onEdit,onDelete:props.onDelete}):null

      )

    ):null,

 

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"🔍 Filter"),

      React.createElement("div",{style:stRow},

        React.createElement(Fld,{label:"Time Range"},React.createElement("select",{style:stSel,value:range,onChange:function(e){setRange(e.target.value);}},

          ["day","week","month","year","all","custom"].map(function(v){return React.createElement("option",{key:v,value:v},{day:"Today",week:"Last 7 Days",month:"Last 30 Days",year:"Last Year",all:"All Time",custom:"Custom Range"}[v]);})

        )),

        range==="custom"?React.createElement(React.Fragment,null,React.createElement(Fld,{label:"From"},React.createElement("input",{style:stInp,type:"date",value:from,onChange:function(e){setFrom(e.target.value);}})),React.createElement(Fld,{label:"To"},React.createElement("input",{style:stInp,type:"date",value:to,onChange:function(e){setTo(e.target.value);}}))):null,

        view==="admin"?React.createElement(React.Fragment,null,

          React.createElement(Fld,{label:"Counselor"},React.createElement("select",{style:stSel,value:selC,onChange:function(e){setSelC(e.target.value);setSelG("All");}},React.createElement("option",{value:"All"},"All Counselors"),COUNSELORS.map(function(c){return React.createElement("option",{key:c},c);}))),

          React.createElement(Fld,{label:"Group"},React.createElement("select",{style:stSel,value:selG,onChange:function(e){setSelG(e.target.value);}},React.createElement("option",{value:"All"},"All Groups"),GROUPS.map(function(g){return React.createElement("option",{key:g},g);})))

        ):null

      )

    ),

 

    view==="admin"&&selC==="All"&&cSum.filter(function(x){return x.count>0;}).length>0?React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"🎓 Counselor Summary"),

      React.createElement("div",{style:{display:"flex",gap:10,flexWrap:"wrap"}},

        cSum.filter(function(x){return x.count>0;}).map(function(x){return React.createElement("div",{key:x.c,onClick:function(){setSelC(x.c);},style:{flex:"1 1 180px",background:"#fff",border:"1px solid "+C.border,borderRadius:8,padding:"10px 14px",cursor:"pointer"}},React.createElement("div",{style:{fontSize:13,fontWeight:700,marginBottom:4}},x.c.replace("HG ","")),React.createElement("div",{style:{display:"flex",justifyContent:"space-between"}},React.createElement("span",{style:{fontSize:12,color:C.muted}},x.count+" entries"),React.createElement("span",{style:{fontWeight:700,color:x.g.color}},x.avg+"%")),React.createElement("div",{style:{marginTop:6,background:C.light,borderRadius:4,height:6,overflow:"hidden"}},React.createElement("div",{style:{width:x.avg+"%",background:x.g.color,height:"100%",borderRadius:4}})));})

      )

    ):null,

    view==="admin"&&selG==="All"&&gSum.filter(function(x){return x.count>0;}).length>0?React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"👥 Group Summary"+(selC!=="All"?" — "+selC.replace("HG ",""):"")),

      React.createElement("div",{style:{display:"flex",gap:10,flexWrap:"wrap"}},

        gSum.filter(function(x){return x.count>0;}).map(function(x){return React.createElement("div",{key:x.g,onClick:function(){setSelG(x.g);},style:{flex:"1 1 120px",background:"#fff",border:"1px solid "+C.border,borderRadius:8,padding:"10px 14px",cursor:"pointer",textAlign:"center"}},React.createElement("div",{style:{fontSize:13,fontWeight:700,marginBottom:4}},x.g),React.createElement("div",{style:{fontSize:22,fontWeight:700,color:x.gr.color}},x.avg+"%"),React.createElement("div",{style:{fontSize:11,color:C.muted}},x.count+" entries"));})

      )

    ):null,

 

    React.createElement("div",{style:{...stCard,background:ag.color+"18",border:"1.5px solid "+ag.color}},

      React.createElement("div",{style:stSec},"🏆 Score Summary"),

      React.createElement("div",{style:{display:"flex",alignItems:"center",gap:20,flexWrap:"wrap"}},

        React.createElement(ScoreRing,{pct:avg,size:100,stroke:10}),

        React.createElement("div",null,

          React.createElement("div",{style:{fontSize:12,color:C.muted}},"Average — "+filtered.length+" entries"),

          React.createElement("div",{style:{fontSize:28,fontWeight:700,color:ag.color}},avg+"%"),

          React.createElement("div",{style:{fontSize:14,color:ag.color,fontWeight:600}},ag.label),

          best?React.createElement("div",{style:{fontSize:12,color:C.muted,marginTop:4}},"Best: "+best.date+" ("+getDay(best.date)+") — "+best._s.pct+"/100"):null

        )

      )

    ),

 

    React.createElement("div",{style:{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}},

      [{l:"Entries",v:""+filtered.length},{l:"Mangal Arati",v:pct("mangalArati")+"%"},{l:"SB Class",v:pct("sbClass")+"%"},{l:"Sikshashtakam",v:pct("sikshashtakam")+"%"},{l:"Avg Score",v:avg+"%"}].map(function(x){return React.createElement("div",{key:x.l,style:stSB},React.createElement("div",{style:{fontSize:22,fontWeight:700,color:C.saffron}},x.v),React.createElement("div",{style:{fontSize:11,color:C.muted,marginTop:2}},x.l));})

    ),

 

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"📊 Morning Program Attendance"),

      [{l:"Mangal Arati",k:"mangalArati"},{l:"SB Class",k:"sbClass"},{l:"Sikshashtakam",k:"sikshashtakam"}].map(function(x){const p=pct(x.k);return React.createElement("div",{key:x.k,style:{marginBottom:10}},React.createElement("div",{style:{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:3}},React.createElement("span",{style:{fontWeight:600}},x.l),React.createElement("span",null,p+"%")),React.createElement("div",{style:{background:C.light,borderRadius:6,height:14,overflow:"hidden"}},React.createElement("div",{style:{width:p+"%",background:p>70?C.yes:p>40?C.gold:C.no,height:"100%",borderRadius:6}})));})

    ),

 

    (Object.keys(mr).length>0||Object.keys(sr).length>0)?React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"📋 Miss Reasons"),

      React.createElement("div",{style:stRow},

        [{t:"Mangal Arati",m:mr},{t:"SB Class",m:sr}].map(function(x){return React.createElement("div",{key:x.t,style:{flex:"1 1 200px"}},React.createElement("div",{style:{fontWeight:600,fontSize:13,marginBottom:6}},x.t),Object.keys(x.m).map(function(r){return React.createElement("div",{key:r,style:{display:"flex",justifyContent:"space-between",fontSize:12,padding:"3px 0",borderBottom:"1px solid "+C.border}},React.createElement("span",null,r),React.createElement("span",{style:{fontWeight:700}},x.m[r]+"x"));}));})

      )

    ):null,

 

    React.createElement("div",{style:stCard},

      React.createElement("div",{style:stSec},"📅 Daily Scores"),

      scored.length===0?React.createElement("div",{style:{color:C.muted,fontSize:13}},"No entries for this range."):null,

      [...scored].sort(function(a,b){return b.date.localeCompare(a.date);}).map(function(e){

        const g=grade(e._s.pct),open=selEntry===e.id;

        return React.createElement("div",{key:e.id,style:{borderBottom:"1px solid "+C.border,padding:"10px 0"}},

          React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,cursor:"pointer"},onClick:function(){setSelEntry(open?null:e.id);}},

            React.createElement("div",null,React.createElement("span",{style:{fontWeight:700}},e.date),React.createElement("span",{style:{color:C.saffron,fontWeight:600,marginLeft:6,fontSize:12}},getDay(e.date)),React.createElement("span",{style:{color:C.mid,marginLeft:6,fontSize:13}},e.userName),view==="admin"&&e.group?React.createElement("span",{style:{...tagSt(C.blue),marginLeft:6,fontSize:10}},e.group):null),

            React.createElement("div",{style:{display:"flex",alignItems:"center",gap:8}},React.createElement("span",{style:{fontSize:18,fontWeight:700,color:g.color}},e._s.pct+"/100"),React.createElement("span",{style:tagSt(g.color)},g.label),React.createElement("span",{style:{fontSize:12,color:C.muted}},open?"▲":"▼"))

          ),

          open?React.createElement("div",{style:{marginTop:10}},React.createElement(ScoreBreak,{entry:e})):null

        );

      })

    )

  );

}

 

function AllEntries(props){

  const sorted=[...props.entries].sort(function(a,b){return b.date.localeCompare(a.date);});

  return React.createElement("div",{style:stCard},

    React.createElement("div",{style:stSec},"📜 All Entries ("+props.entries.length+")"),

    sorted.length===0?React.createElement("div",{style:{color:C.muted,fontSize:13}},"No entries yet."):null,

    sorted.map(function(e){

      const sc=calcScore(e),g=grade(sc.pct),ce=isEditable(e);

      return React.createElement("div",{key:e.id,style:{borderBottom:"1px solid "+C.border,padding:"10px 0"}},

        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:6}},

          React.createElement("div",null,React.createElement("span",{style:{fontWeight:700}},e.date),React.createElement("span",{style:{color:C.saffron,fontWeight:600,marginLeft:6,fontSize:12}},getDay(e.date)),React.createElement("span",{style:{color:C.mid,marginLeft:8}},e.userName),e.group?React.createElement("span",{style:{...tagSt(C.blue),marginLeft:6,fontSize:10}},e.group):null),

          React.createElement("div",{style:{display:"flex",gap:8,alignItems:"center"}},React.createElement("span",{style:{fontWeight:700,color:g.color}},sc.pct+"/100"),React.createElement("span",{style:tagSt(g.color)},g.label),ce?React.createElement("button",{onClick:function(){props.onEdit(e);},style:{...btnSt(C.blue),padding:"4px 12px",fontSize:12}},"✏️ Edit"):null,React.createElement("button",{onClick:function(){props.onDelete(e.id);},style:{...btnSt(C.no),padding:"4px 12px",fontSize:12}},"Delete"))

        ),

        !ce?React.createElement("div",{style:{fontSize:11,color:C.muted,marginTop:3,fontStyle:"italic"}},"Editing window closed."):null,

        React.createElement("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:6}},

          [{l:"Mangal",v:e.mangalArati},{l:"SB",v:e.sbClass},{l:"Sikshashtakam",v:e.sikshashtakam}].map(function(x){return React.createElement("span",{key:x.l,style:tagSt(x.v==="Yes"?C.yes:x.v==="No"?C.no:"#aaa")},x.l+": "+(x.v||"—"));})

        ),

        React.createElement("div",{style:{fontSize:12,color:C.muted,marginTop:4}},"Wake: "+(e.wakeUpTime?toDisp(toMins(e.wakeUpTime)):"—")+" · Japa: "+(e.japaTime?toDisp(toMins(e.japaTime)):"—")+" · Bed: "+(e.toBedTime?toDisp(toMins(e.toBedTime)):"—"))

      );

    })

  );

}

 

export default function App(){

  const [tab,setTab]=useState("entry");

  const [entries,setEntries]=useState([]);

  const [devoteeList,setDevoteeList]=useState([]);

  const [requests,setRequests]=useState([]);

  const [loading,setLoading]=useState(true);

  const [editing,setEditing]=useState(null);

  const [currentUser,setCurrentUser]=useState(null);

  const [screen,setScreen]=useState("who");

 

  useEffect(function(){

    (async function(){

      const e=await dbLoad("sadhana:entries");

      const d=await dbLoad("sadhana:devotees");

      const r=await dbLoad("sadhana:requests");

      const cu=await dbLoad("sadhana:currentUser");

      if(e)setEntries(e);if(d)setDevoteeList(d);if(r)setRequests(r);if(cu)setCurrentUser(cu);

      setLoading(false);

    })();

  },[]);

 

  function selectUser(devotee){setCurrentUser(devotee);setScreen("app");dbSave("sadhana:currentUser",devotee);}

  function switchUser(){setCurrentUser(null);setScreen("who");dbSave("sadhana:currentUser",null);setTab("entry");}

  function addRequest(req){const nr=[...requests,req];setRequests(nr);dbSave("sadhana:requests",nr);}

  function saveEntry(entry){const m=devoteeList.find(function(d){return d.name.toLowerCase()===entry.userName.toLowerCase();});const en=m?{...entry,group:m.group,counselor:m.counselor}:entry;if(!en.id)en.id=Date.now();const ne=[...entries,en];setEntries(ne);dbSave("sadhana:entries",ne);}

  function updateEntry(upd){const ne=entries.map(function(e){return e.id===upd.id?upd:e;});setEntries(ne);dbSave("sadhana:entries",ne);setEditing(null);setTab("all");}

  function deleteEntry(id){if(!window.confirm("Delete this entry?"))return;const ne=entries.filter(function(e){return e.id!==id;});setEntries(ne);dbSave("sadhana:entries",ne);}

  function addDevotee(d){const nd=[...devoteeList,d];setDevoteeList(nd);dbSave("sadhana:devotees",nd);}

  function editDevotee(idx,upd){const nd=devoteeList.map(function(d,i){return i===idx?{...d,...upd}:d;});setDevoteeList(nd);dbSave("sadhana:devotees",nd);const ne=entries.map(function(e){return e.userName===upd.name?{...e,group:upd.group,counselor:upd.counselor}:e;});setEntries(ne);dbSave("sadhana:entries",ne);}

  function deleteDevotee(idx){const nd=devoteeList.filter(function(_,i){return i!==idx;});setDevoteeList(nd);dbSave("sadhana:devotees",nd);}

  function approveRequest(idx){const req=requests[idx];addDevotee({name:req.name,group:req.group||"",counselor:req.counselor||""});const nr=requests.map(function(r,i){return i===idx?{...r,status:"approved"}:r;});setRequests(nr);dbSave("sadhana:requests",nr);}

  function dismissRequest(idx){const nr=requests.map(function(r,i){return i===idx?{...r,status:"dismissed"}:r;});setRequests(nr);dbSave("sadhana:requests",nr);}

 

  if(loading)return React.createElement("div",{style:{...stApp,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,color:C.saffron}},"🙏 Loading Sadhana...");

  if(screen==="request")return React.createElement(RequestForm,{onSubmit:function(req){addRequest(req);setScreen("who");},onBack:function(){setScreen("who");}});

  if(screen==="superadmin")return React.createElement(SuperAdminLogin,{onSuccess:function(){setCurrentUser({name:"Super Admin",group:"",counselor:"",isSuperAdmin:true});setScreen("app");},onBack:function(){setScreen("who");}});

  if(!currentUser)return React.createElement(WhoAmI,{devoteeList:devoteeList,onConfirm:selectUser,onRequest:function(){setScreen("request");},onSuperAdmin:function(){setScreen("superadmin");}});

 

  const myEntries=entries.filter(function(e){return e.userName===currentUser.name;});

  const tabs=[{id:"entry",l:"➕ Add Entry"},{id:"dashboard",l:"📊 Dashboard"},{id:"all",l:"📜 All Entries"}];

  if(editing)tabs.push({id:"edit",l:"✏️ Edit"});

 

  return React.createElement("div",{style:stApp},

    React.createElement("div",{style:{background:"linear-gradient(135deg,"+C.saffron+","+C.gold+")",color:"#fff",padding:"12px 24px",display:"flex",justifyContent:"space-between",alignItems:"center"}},

      React.createElement("div",null,

        React.createElement("div",{style:{fontSize:18,fontWeight:700}},"🙏 Daily Sadhana Report"),

        React.createElement("div",{style:{fontSize:11,opacity:.85}},"Hare Krishna, "+currentUser.name)

      ),

      React.createElement("button",{onClick:switchUser,style:{background:"rgba(255,255,255,0.2)",border:"none",color:"#fff",padding:"5px 12px",borderRadius:6,fontSize:12,cursor:"pointer"}},"Switch User")

    ),

    React.createElement("div",{style:{display:"flex",background:C.dark,overflowX:"auto"}},

      tabs.map(function(t){return React.createElement("button",{key:t.id,onClick:function(){setTab(t.id);},style:{flex:"0 0 auto",padding:"10px 18px",background:tab===t.id?C.saffron:"transparent",color:"#fff",border:"none",cursor:"pointer",fontSize:13,fontWeight:tab===t.id?700:400}},t.l);})

    ),

    React.createElement("div",{style:{maxWidth:800,margin:"0 auto",padding:"16px 12px"}},

      tab==="entry"?React.createElement(EntryForm,{currentUser:currentUser,entries:myEntries,devoteeList:devoteeList,onSave:saveEntry}):null,

      tab==="dashboard"?React.createElement(Dashboard,{entries:myEntries,allEntries:entries,devoteeList:devoteeList,onAdd:addDevotee,onEdit:editDevotee,onDelete:deleteDevotee,requests:requests,onApprove:approveRequest,onDismiss:dismissRequest}):null,

      tab==="all"?React.createElement(AllEntries,{entries:myEntries,onDelete:deleteEntry,onEdit:function(e){setEditing(e);setTab("edit");}}):null,

      tab==="edit"&&editing?React.createElement(EntryForm,{currentUser:currentUser,entries:myEntries,devoteeList:devoteeList,initialData:editing,onSave:updateEntry,onCancel:function(){setEditing(null);setTab("all");}}):null

    )

  );

}