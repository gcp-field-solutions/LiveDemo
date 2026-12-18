'use strict';
// A video/mp4 chunk contains both AAC audio and H.264 video. Never route it
// through the PCM audio player used by the original audio workspaces.
class AvatarPlayer {
  constructor(video, onError, onBlocked) { this.video=video;this.onError=onError;this.onBlocked=onBlocked;this.init=null;this.epoch=0;this.closed=true; video.addEventListener("error",()=>{if(!this.closed)this.onError("视频播放失败，请停止后重新开始。");}); }
  static supported() {return typeof MediaSource!=='undefined' && MediaSource.isTypeSupported('video/mp4; codecs="avc1.42c01f, mp4a.40.2"');}
  open(preserveInit=false) {
    const init=preserveInit?this.init:null;this.close();this.init=init;this.closed=false;this.queue=[];this.bytes=0;this.buffer=null;
    const epoch=this.epoch, media=this.media=new MediaSource();this.url=URL.createObjectURL(media);this.video.src=this.url;
    media.addEventListener('sourceopen',()=>{if(epoch!==this.epoch)return;this.ready=true;this.drain();},{once:true});
    if(init)this.enqueue(init);
  }
  enqueue(data) {this.queue.push(data);this.bytes+=data.byteLength;if(this.bytes>12*1024*1024){this.onError('播放缓冲过大，请停止后重新开始。');return;}this.drain();}
  push(b64) {
    if(this.closed)return;const data=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    if(data.length>=8 && String.fromCharCode(...data.slice(4,8))==='ftyp')this.init=data;
    this.enqueue(data);
  }
  codec() {
    // avcC: configurationVersion, AVCProfileIndication, compatibility, level.
    const b=this.init;if(b)for(let i=0;i<b.length-8;i++)if(b[i]===97&&b[i+1]===118&&b[i+2]===99&&b[i+3]===67){return 'video/mp4; codecs="avc1.'+Array.from(b.slice(i+5,i+8),x=>x.toString(16).padStart(2,'0')).join('')+', mp4a.40.2"';}
    return 'video/mp4; codecs="avc1.42c01f, mp4a.40.2"';
  }
  drain() {
    if(this.closed||!this.ready||!this.queue.length)return;
    try {
      if(!this.buffer){const type=this.codec();if(!MediaSource.isTypeSupported(type))throw Error('浏览器不支持人像视频编码。');const epoch=this.epoch;this.buffer=this.media.addSourceBuffer(type);this.buffer.addEventListener('updateend',()=>{if(epoch!==this.epoch)return;this.seek();this.drain();});this.buffer.addEventListener('error',()=>{if(epoch===this.epoch)this.onError('视频分片无法解码，请停止后重新开始。');});}
      if(this.buffer.updating)return;
      // Trim old media to keep a long conversation bounded in browser memory.
      if(this.video.currentTime>40&&this.buffer.buffered.length&&this.buffer.buffered.start(0)<this.video.currentTime-35){this.buffer.remove(0,this.video.currentTime-30);return;}
      const data=this.queue.shift();this.bytes-=data.byteLength;this.buffer.appendBuffer(data);
    }catch(e){this.onError(e.message);}
  }
  seek(){const v=this.video;if(v.buffered.length){const start=v.buffered.start(0);if(v.currentTime<start)v.currentTime=start;}if(v.paused&&v.buffered.length)v.play().catch(()=>this.onBlocked());}
  interrupt(){if(!this.closed)this.open(true);}
  close(){++this.epoch;this.closed=true;this.ready=false;this.queue=[];this.bytes=0;this.buffer=null;this.video.pause();this.video.removeAttribute('src');this.video.load();if(this.url)URL.revokeObjectURL(this.url);this.url=null;this.media=null;this.init=null;}
}
