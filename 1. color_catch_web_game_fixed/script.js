(() => {
  const $ = (id) => document.getElementById(id);
  const colors = [
    {ko:"빨강",en:"Red",hex:"#e84b4b"},{ko:"파랑",en:"Blue",hex:"#287bd1"},
    {ko:"노랑",en:"Yellow",hex:"#f4c542"},{ko:"초록",en:"Green",hex:"#299b62"},
    {ko:"주황",en:"Orange",hex:"#f28b32"},{ko:"보라",en:"Purple",hex:"#8757bd"},
    {ko:"분홍",en:"Pink",hex:"#ed82ad"},{ko:"검정",en:"Black",hex:"#252a32"},
    {ko:"흰색",en:"White",hex:"#f7f7f3"},{ko:"갈색",en:"Brown",hex:"#95613e"},
    {ko:"회색",en:"Gray",hex:"#929ba5"},{ko:"하늘색",en:"Sky blue",hex:"#66c6e8"},
    {ko:"연두",en:"Light green",hex:"#9bcf4b"},{ko:"남색",en:"Indigo",hex:"#344b91"},
    {ko:"민트",en:"Mint",hex:"#64cbb4"},{ko:"코랄",en:"Coral",hex:"#ef786b"},
    {ko:"와인",en:"Wine",hex:"#7e2948"},{ko:"라벤더",en:"Lavender",hex:"#b39adf"},
    {ko:"베이지",en:"Beige",hex:"#d8c3a0"},{ko:"카키",en:"Khaki",hex:"#8c9560"},
    {ko:"네이비",en:"Navy",hex:"#20385f"},{ko:"아이보리",en:"Ivory",hex:"#fff0d4"},
    {ko:"청록",en:"Teal",hex:"#168c91"},{ko:"자주",en:"Magenta",hex:"#ad397e"},
    {ko:"황금색",en:"Gold",hex:"#d6a629"},{ko:"살구색",en:"Apricot",hex:"#f4b18a"},
    {ko:"진회색",en:"Dark gray",hex:"#51565d"},{ko:"레몬색",en:"Lemon",hex:"#e8e85b"},
    {ko:"에메랄드",en:"Emerald",hex:"#168b69"},{ko:"라임색",en:"Lime",hex:"#b4d832"}
  ];
  const dict = {
    ko:{quickGame:"QUICK COLOR GAME",tagline:"색깔과 이름이 다른 카드를 찾아라!",nickname:"닉네임",language:"언어 선택",play:"게임 시작",ranking:"전체 랭킹 보기",timeLeft:"남은 시간",stage:"스테이지",stageScore:"현재 점수",total:"총점",instruction:"배경색과 적힌 색깔 이름이 다른 카드를 클릭하세요!",quit:"게임 나가기",complete:"ALL STAGES CLEAR!",congratulations:"축하합니다!",clearMessage:"님, 모든 스테이지를 완료했어요.",finalScore:"최종 점수",correctCount:"정답",wrongCount:"오답",timeouts:"시간 초과",seeRanking:"랭킹 보기",playAgain:"다시 도전하기",leaderboard:"전체 랭킹",rankingNote:"이 브라우저에 저장된 플레이 기록이에요.",back:"돌아가기",footer:"COLOR CATCH · Find the different one!",nameError:"닉네임을 입력해 주세요.",correct:"딩동댕! 정답이에요!",wrong:"땡! 다시 도전해 봐요.",timeout:"시간 초과!",stageClear:"스테이지 통과!",round:"문제",emptyRank:"아직 기록이 없어요.",yourRank:"내 순위: {rank}위",quitConfirm:"게임을 나가면 이번 기록은 저장되지 않아요. 나갈까요?",noRecord:"완주한 기록이 아직 없어요."},
    en:{quickGame:"QUICK COLOR GAME",tagline:"Find the card whose color and word don't match!",nickname:"Nickname",language:"Language",play:"PLAY",ranking:"LEADERBOARD",timeLeft:"TIME LEFT",stage:"STAGE",stageScore:"STAGE SCORE",total:"TOTAL",instruction:"Tap the card where the background and color word are different!",quit:"QUIT",complete:"ALL STAGES CLEAR!",congratulations:"Congratulations!",clearMessage:", you cleared every stage.",finalScore:"Final score",correctCount:"Correct",wrongCount:"Wrong",timeouts:"Time outs",seeRanking:"LEADERBOARD",playAgain:"PLAY AGAIN",leaderboard:"Leaderboard",rankingNote:"Scores saved in this browser.",back:"BACK",footer:"COLOR CATCH · Find the different one!",nameError:"Please enter a nickname.",correct:"Ding-dong-ding! Correct!",wrong:"Buzzer! Try the next one.",timeout:"Time's up!",stageClear:"Stage cleared!",round:"ROUND",emptyRank:"No records yet.",yourRank:"Your rank: #{rank}",quitConfirm:"Your current run won't be saved. Quit?",noRecord:"No completed games yet."}
  };
  let lang="ko",name="",stage=1,stageScore=0,totalScore=0,round=0,correct=0,wrong=0,timeouts=0,startedAt=0,timer=null,deadline=0,locked=false,soundOn=true,lastSavedId=null;
  const screens=["startScreen","gameScreen","resultScreen","rankingScreen"];
  function t(key){return dict[lang][key]||key}
  function setLang(next){
    lang=next;document.documentElement.lang=lang;
    document.querySelectorAll("[data-i18n]").forEach(el=>el.textContent=t(el.dataset.i18n));
    $("nickname").placeholder=lang==="ko"?"닉네임을 입력해 주세요":"Enter your nickname";
    document.querySelectorAll(".lang-choice").forEach(b=>b.classList.toggle("selected",b.dataset.lang===lang));
    if(!$("gameScreen").classList.contains("hidden")) renderHUD();
  }
  function show(id){screens.forEach(s=>$(s).classList.toggle("hidden",s!==id))}
  function playTone(type){
    if(!soundOn)return;
    try{
      const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
      const ctx=new Ctx(),now=ctx.currentTime;
      const notes=type==="correct"?[660,880]:type==="wrong"?[190]:type==="timeout"?[125,95]:[523,659,784];
      notes.forEach((freq,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=type==="wrong"||type==="timeout"?"square":"sine";osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,now+i*.075);gain.gain.exponentialRampToValueAtTime(.12,now+i*.075+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.075+.09);osc.connect(gain);gain.connect(ctx.destination);osc.start(now+i*.075);osc.stop(now+i*.075+.1)});
      setTimeout(()=>ctx.close(),500);
    }catch(e){}
  }
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  function makeRound(){
    locked=false;round++;
    const count=stage===1?3:stage===2?4:6;
    const pool=shuffle([...colors]);
    const backgrounds=pool.slice(0,count);
    const oddIndex=Math.floor(Math.random()*count);
    // All normal cards match. The one odd card uses a color name outside the set of card backgrounds.
    const outside=pool.slice(count);
    const labels=backgrounds.map(c=>c);
    labels[oddIndex]=outside[Math.floor(Math.random()*outside.length)];
    const pairs=shuffle(backgrounds.map((bg,i)=>({bg,label:labels[i],odd:i===oddIndex})));
    const grid=$("cardGrid");grid.innerHTML="";grid.className=`card-grid cards-${count}`;
    pairs.forEach((pair,i)=>{
      const btn=document.createElement("button");btn.className="color-card";btn.type="button";
      btn.style.background=pair.bg.hex;
      if(pair.bg.ko==="흰색"||pair.bg.ko==="노랑"||pair.bg.ko==="레몬색"||pair.bg.ko==="아이보리"||pair.bg.ko==="베이지")btn.style.color="#344b5d",btn.style.textShadow="none";
      btn.textContent=pair.label[lang];
      btn.setAttribute("aria-label",`${pair.bg[lang]} ${lang==="ko"?"배경, 글자":"background, word"} ${pair.label[lang]}`);
      btn.addEventListener("click",()=>choose(pair.odd));
      grid.appendChild(btn);
    });
    $("questionText").textContent=`${t("round")} ${round}`;
    $("feedback").textContent="";$("feedback").className="";
    renderHUD();startTimer();
  }
  function renderHUD(){
    $("stageText").textContent=`${stage} / 3`;$("scoreText").textContent=stageScore;$("totalText").textContent=totalScore;
    $("stageBar").style.width=`${stage/3*100}%`;
    $("timeText").textContent="5.0";
  }
  function startTimer(){
    clearInterval(timer);deadline=Date.now()+5000;
    $("timerBar").style.width="100%";$("timeText").textContent="5.0";
    timer=setInterval(()=>{
      const left=Math.max(0,deadline-Date.now()),secs=left/1000;
      $("timeText").textContent=secs.toFixed(1);$("timerBar").style.width=`${left/50}%`;
      if(left<=0){clearInterval(timer);if(!locked){locked=true;timeouts++;stageScore=Math.max(0,stageScore-1);totalScore=Math.max(0,totalScore-1);playTone("timeout");showFeedback(t("timeout"),true);setTimeout(makeRound,450)}}
    },40);
  }
  function showFeedback(msg,bad=false){$("feedback").textContent=msg;$("feedback").className=bad?"feedback-bad":""}
  function choose(isOdd){
    if(locked)return;locked=true;clearInterval(timer);
    if(isOdd){stageScore++;totalScore++;correct++;playTone("correct");showFeedback(t("correct"))}
    else{stageScore=Math.max(0,stageScore-1);totalScore=Math.max(0,totalScore-1);wrong++;playTone("wrong");showFeedback(t("wrong"),true)}
    $("scoreText").textContent=stageScore;$("totalText").textContent=totalScore;
    if(stageScore>=10){
      if(stage===3){setTimeout(finishGame,550)}
      else{showFeedback(t("stageClear"));setTimeout(()=>{stage++;stageScore=0;round=0;makeRound()},800)}
    }else setTimeout(makeRound,430);
  }
  function startGame(){
    name=$("nickname").value.trim();
    if(!name){$("startError").textContent=t("nameError");$("nickname").focus();return}
    $("startError").textContent="";stage=1;stageScore=0;totalScore=0;round=0;correct=0;wrong=0;timeouts=0;startedAt=Date.now();lastSavedId=null;
    show("gameScreen");makeRound();
  }
  function getRecords(){try{return JSON.parse(localStorage.getItem("colorCatchRecords")||"[]")}catch(e){return []}}
  function saveRecord(){
    const records=getRecords();const rec={id:`${Date.now()}-${Math.random().toString(16).slice(2)}`,name,score:totalScore,correct,wrong,timeouts,duration:Date.now()-startedAt,date:new Date().toISOString()};
    records.push(rec);records.sort((a,b)=>b.score-a.score||a.duration-b.duration);localStorage.setItem("colorCatchRecords",JSON.stringify(records.slice(0,100)));lastSavedId=rec.id;
  }
  function finishGame(){
    clearInterval(timer);playTone("win");saveRecord();
    $("resultName").textContent=name;$("finalScore").textContent=totalScore;$("correctCount").textContent=correct;$("wrongCount").textContent=wrong;$("timeoutCount").textContent=timeouts;
    show("resultScreen");
  }
  function openRanking(){
    const records=getRecords();const list=$("rankingList");list.innerHTML="";
    if(!records.length){const li=document.createElement("li");li.textContent=t("emptyRank");list.appendChild(li);$("myRank").textContent="";show("rankingScreen");return}
    records.slice(0,20).forEach((r,i)=>{const li=document.createElement("li");if(r.id===lastSavedId)li.classList.add("me");
      const left=document.createElement("span");left.className="rank-name";const rank=document.createElement("span");rank.className="rank-number";rank.textContent=["🥇","🥈","🥉"][i]||`${i+1}.`;const nm=document.createElement("span");nm.textContent=r.name;left.append(rank,nm);
      const score=document.createElement("span");score.className="rank-score";score.textContent=`${r.score} pt`;li.append(left,score);list.appendChild(li)});
    const myIndex=records.findIndex(r=>r.id===lastSavedId);
    $("myRank").textContent=myIndex>=0?t("yourRank").replace("{rank}",myIndex+1):t("noRecord");
    show("rankingScreen");
  }
  $("playButton").addEventListener("click",startGame);
  $("nickname").addEventListener("keydown",e=>{if(e.key==="Enter")startGame()});
  document.querySelectorAll(".lang-choice").forEach(b=>{
    b.addEventListener("click",()=>setLang(b.dataset.lang));
  });
  $("langToggle").addEventListener("click",()=>setLang(lang==="ko"?"en":"ko"));
  $("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("soundToggle").textContent=soundOn?"🔊":"🔇"});
  $("showRanking").addEventListener("click",openRanking);$("resultRanking").addEventListener("click",openRanking);
  $("rankingBack").addEventListener("click",()=>show(lastSavedId?"resultScreen":"startScreen"));
  $("againButton").addEventListener("click",()=>{show("startScreen");$("nickname").value=name});
  $("quitButton").addEventListener("click",()=>{if(confirm(t("quitConfirm"))){clearInterval(timer);show("startScreen")}});
  setLang("ko");
})();