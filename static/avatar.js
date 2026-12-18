'use strict';
const $=id=>document.getElementById(id);
let ws=null,run=0,ready=false,busy=false,capture=null,connecting=false,configured=false,turnText='';
function status(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error);}
function controls(){const active=!!ws||connecting;for(const id of ['voice','avatar','instruction','microphone'])$(id).disabled=active;$('start').disabled=active||!configured;$('stop').disabled=!active;$('send').disabled=!ready||busy;}
const player=new AvatarPlayer($('video'),message=>{stop();status(message,true);},()=>{$('play').hidden=false;});
function config(){return {engine:'talk',model:'gemini-3.8-live',location:'us-central1',voice:$('voice').value,avatar:true,avatar_name:$('avatar').value,system_instruction:$('instruction').value,input_transcript:true,output_transcript:true,barge_in:true};}
function line(text){if($('transcript').dataset.empty!=='no'){$('transcript').textContent='';$('transcript').dataset.empty='no';}const p=document.createElement('p');p.textContent=text;$('transcript').append(p);while($('transcript').childElementCount>60)$('transcript').firstElementChild.remove();$('transcript').scrollTop=$('transcript').scrollHeight;return p;}
let outputLine=null,inputLine=null;
async function microphone(epoch){
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
  if(epoch!==run){stream.getTracks().forEach(t=>t.stop());return;}
  const ctx=new AudioContext(),source=ctx.createMediaStreamSource(stream),proc=ctx.createScriptProcessor(4096,1,1),silent=ctx.createGain();silent.gain.value=0;source.connect(proc);proc.connect(silent);silent.connect(ctx.destination);
  capture={stop(){proc.onaudioprocess=null;source.disconnect();proc.disconnect();silent.disconnect();stream.getTracks().forEach(t=>t.stop());ctx.close();}};
  proc.onaudioprocess=e=>{if(epoch!==run||!ready||!ws||ws.readyState!==WebSocket.OPEN)return;const src=e.inputBuffer.getChannelData(0),ratio=ctx.sampleRate/16000,n=Math.floor(src.length/ratio),out=new Int16Array(n);for(let i=0;i<n;i++){let sum=0,count=0;for(let j=Math.floor(i*ratio);j<Math.floor((i+1)*ratio)&&j<src.length;j++){sum+=src[j];count++;}out[i]=Math.round(Math.max(-1,Math.min(1,sum/(count||1)))*32767);}if(ws.bufferedAmount<128000)ws.send(out.buffer);};await ctx.resume();
}
function stop(){++run;connecting=false;ready=false;busy=false;if(capture){capture.stop();capture=null;}if(ws){const old=ws;ws=null;if(old.readyState===WebSocket.OPEN)old.send(JSON.stringify({type:'stop'}));old.close();}player.close();$('play').hidden=true;outputLine=null;inputLine=null;controls();}
$('stop').onclick=()=>{stop();status('会话已停止，麦克风与视频连接已释放。');};
$('start').onclick=async()=>{
  if(ws||connecting)return;const epoch=++run;connecting=true;controls();status('正在连接 Live Avatar…');
  try{if(!AvatarPlayer.supported())throw Error('浏览器暂不支持 H.264 / AAC 的 MediaSource，请使用最新版 Chrome、Edge 或 Safari。');
    if($('microphone').checked)await microphone(epoch);if(epoch!==run)return;
    player.open();const socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws/live');ws=socket;socket.binaryType='arraybuffer';
    socket.onopen=()=>{if(epoch===run)socket.send(JSON.stringify(config()));};
    socket.onmessage=e=>{if(epoch!==run)return;let d;try{d=JSON.parse(e.data);}catch(_){stop();status('收到无法解析的会话消息。',true);return;}
      if(d.type==='error'){stop();status(d.message||'云端会话失败。',true);return;}
      if(d.type==='ready'){connecting=false;ready=true;controls();status($('microphone').checked?'已连接，可以说话或发送文字。':'已连接，发送文字开始人像回答。');}
      if(d.interrupted){player.interrupt();busy=false;outputLine=null;turnText='';status('已打断，正在聆听…');controls();}
      if(d.video_b64&&!d.interrupted)player.push(d.video_b64);
      if(d.input_transcript){if(!inputLine)inputLine=line('你：');inputLine.textContent='你：'+d.input_transcript;if(d.input_final)inputLine=null;}
      if(d.output_transcript){busy=true;if(!outputLine){outputLine=line('Ben：');turnText='';}turnText+=d.output_transcript;outputLine.textContent='Ben：'+turnText;controls();}
      if(d.turn_complete){busy=false;outputLine=null;controls();status('这一轮已完成，可以继续提问。');}
      if(d.go_away){stop();status('云端会话即将到期。请重新开始会话。');}
      if(d.type==='done'){stop();status('会话已结束。');}
    };
    socket.onerror=()=>{if(epoch===run){stop();status('连接失败，请检查登录状态或网络后重试。',true);}};
    socket.onclose=()=>{if(epoch===run){stop();status('会话连接已关闭，可以重新开始。');}};
  }catch(e){if(epoch===run){stop();status(e.name==='NotAllowedError'?'麦克风未获授权。可关闭麦克风，改用文字对话。':e.message,true);}}
};
$('text-form').onsubmit=e=>{e.preventDefault();if(!ready||busy||!ws)return;const text=$('text').value.trim();if(!text){status('请先填写要说的话。',true);return;}ws.send(JSON.stringify({type:'text',text}));line('你：'+text);busy=true;controls();status('正在生成人像回答…');};
$('preview').onclick=async()=>{try{const r=await fetch('/api/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(config())});const d=await r.json();if(!r.ok)throw Error(d.detail||'预览失败。');$('payload').textContent=JSON.stringify(d,null,2);$('payload').parentElement.open=true;}catch(e){status(e.message,true);}};
$('play').onclick=()=>{$('video').play().then(()=>{$('play').hidden=true;}).catch(()=>status('播放失败，请停止并重新连接。',true));};
$('clear').onclick=()=>{$('transcript').replaceChildren();outputLine=null;inputLine=null;turnText='';};
window.addEventListener('pagehide',stop);
controls();fetch('/api/catalog').then(r=>{if(!r.ok)throw Error('服务端配置读取失败，请检查登录。');return r.json();}).then(d=>{const voices=d.voices||[];$('voice').replaceChildren();for(const item of voices){const name=typeof item==='string'?item:(item.name||item.id||item.voice_name);if(name)$('voice').add(new Option(name,name));}$('voice').value='Puck';configured=AvatarPlayer.supported()&&d.project_configured;controls();status(configured?'已就绪。开始会话后发送文字，或开启麦克风。':'浏览器不支持视频播放，或服务端尚未配置项目。',!configured);}).catch(e=>status(e.message,true));
