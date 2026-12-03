import {CONFIG,STATE} from './js/config.js';
import {particleSystem} from './js/particle.js';
import {replacePhotos} from './js/photos.js';
import * as THREE from 'three';
import {camera,renderer,mainGroup} from './js/scene.js';
const $=id=>document.getElementById(id);
let gift={title:'Merry Christmas',message:'愿每一个冬日都有温暖相伴。',photos:[],music:'',shared:false};
try{const r=await fetch('./gift.json',{cache:'no-store'});if(r.ok)Object.assign(gift,await r.json())}catch(e){console.warn(e)}
let pending=gift.photos.slice(), photosDirty=false, workCount=0;
function setWorking(active){
    workCount+=active?1:-1;
    for(const id of ['apply-temp','preview','save-edit','save-share'])if($(id))$(id).disabled=workCount>0;
}
CONFIG.preload.manifest='./__winter_no_manifest__.json';
if(gift.photos.length)CONFIG.preload.fallbackImages=gift.photos;
const app=document.createElement('div');app.id='winter-ui';app.innerHTML=`<div id="winter-cover"><article><img src="winter-card.webp" alt="史努比冬夜"><h2 id="card-title"></h2><p id="card-message"></p><button id="enter">打开冬日回忆 ✦</button></article></div><nav id="winter-nav"><button id="tree">聚合</button><button id="scatter">散开</button><button id="focus">看照片</button><button id="music-toggle">♫ 音乐</button><button id="edit">编辑礼物</button></nav><dialog id="editor"><h2>我的冬日手账</h2><label>封面标题<input id="edit-title"></label><label>封面文字<textarea id="edit-message" rows="4"></textarea></label><label>替换全部照片（最多40张）<input type="file" id="edit-photos" accept="image/*" multiple></label><div id="thumbs"></div><label>替换背景音乐<input type="file" id="edit-music" accept="audio/*"></label><button id="clear-music">移除音乐</button><p id="edit-status" role="status"></p><p>这里的修改只在当前页面生效，刷新后恢复默认。需要保留时可下载配置。</p><button id="apply-temp">应用到当前页面</button><button id="preview">预览文字</button><button id="save-edit">下载编辑配置</button><button id="save-share">下载分享配置</button><button id="close-edit">关闭</button><p>将下载的 gift.json 覆盖项目根目录同名文件，再刷新网页即可加载新照片和音乐。</p></dialog><p id="winter-session-status" role="status"></p><audio id="bgm" loop></audio>`;document.body.append(app);
function showText(){ $('card-title').textContent=gift.title;$('card-message').textContent=gift.message;$('winter-heading').textContent=gift.title; }
showText();if(gift.music)$('bgm').src=gift.music;
$('enter').onclick=()=>{$('winter-cover').classList.add('open');STATE.mode='SCATTER';setTimeout(()=>{STATE.mode='TREE';$('winter-cover').hidden=true},850);if(gift.music)$('bgm').play().catch(()=>{});};
$('tree').onclick=()=>{STATE.mode='TREE';STATE.focusTarget=null};$('scatter').onclick=()=>{STATE.mode='SCATTER';STATE.focusTarget=null};$('focus').onclick=()=>{const a=particleSystem.filter(p=>p.type==='PHOTO');if(a.length){STATE.focusTarget=a[Math.floor(Math.random()*a.length)].mesh;STATE.mode='FOCUS'}};
$('music-toggle').onclick=()=>{if(!$('bgm').src)return;if($('bgm').paused)$('bgm').play().catch(()=>{});else $('bgm').pause()};
function thumbs(){const el=$('thumbs');el.replaceChildren();pending.forEach((src,i)=>{const b=document.createElement('button');const im=document.createElement('img');im.src=src;b.append(im,document.createTextNode(' ×'));b.title='删除照片 '+(i+1);b.setAttribute('aria-label',b.title);im.alt='照片 '+(i+1);b.onclick=()=>{pending.splice(i,1);photosDirty=true;thumbs()};el.append(b)})}
$('edit').onclick=()=>{$('edit-title').value=gift.title;$('edit-message').value=gift.message;thumbs();$('editor').showModal()};$('close-edit').onclick=()=>$('editor').close();
const read=f=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)});
async function photo(f){const im=new Image();im.src=await read(f);await im.decode();const c=document.createElement('canvas');const s=Math.min(1,1000/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
$('edit-photos').onchange=async e=>{
    const files=[...e.target.files].slice(0,40);e.target.value='';if(!files.length)return;
    setWorking(true);
    try{$('edit-status').textContent='正在处理照片…';const results=[];
        for(const file of files)results.push(await photo(file));
        pending=results;photosDirty=true;thumbs();$('edit-status').textContent=`已准备 ${pending.length} 张照片，点击“应用到当前页面”查看。`;
    }catch(err){$('edit-status').textContent='有照片无法读取，请使用 JPG/PNG。'}finally{setWorking(false)}
};
$('edit-music').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;setWorking(true);try{gift.music=await read(f);$('bgm').src=gift.music;$('edit-status').textContent='音乐已更新'}catch(e){$('edit-status').textContent='音乐读取失败'}finally{setWorking(false)}};$('clear-music').onclick=()=>{gift.music='';$('bgm').pause();$('bgm').removeAttribute('src')};
function update(){gift.title=$('edit-title').value;gift.message=$('edit-message').value;showText()}
$('apply-temp').onclick=async()=>{
    setWorking(true);
    try{
        update();
        if(photosDirty){STATE.focusTarget=null;STATE.mode='TREE';await replacePhotos(pending);gift.photos=pending.slice();photosDirty=false;}
        $('editor').close();$('winter-session-status').textContent='已应用到当前页面，刷新后恢复默认。';
        if(gift.music)$('bgm').play().catch(()=>{$('winter-session-status').textContent='已应用。点击“♫ 音乐”开始播放；刷新后恢复默认。'});
    }catch(err){$('edit-status').textContent='应用失败，请重试。'}finally{setWorking(false)}
};
$('preview').onclick=()=>{update();$('editor').close();$('winter-cover').hidden=false;$('winter-cover').classList.remove('open')};
function save(shared){update();const a=document.createElement('a');const u=URL.createObjectURL(new Blob([JSON.stringify({...gift,photos:pending,shared})],{type:'application/json'}));a.href=u;a.download='gift.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
$('save-edit').onclick=()=>save(false);$('save-share').onclick=()=>save(true);
if(gift.shared){$('edit').hidden=true;document.querySelectorAll('#ui-layer .controls-wrapper').forEach(x=>x.style.display='none')}
await import('./js/main.js');
let start=null;renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)return;const r=renderer.domElement.getBoundingClientRect();const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);mainGroup.updateMatrixWorld(true);const a=particleSystem.filter(p=>p.type==='PHOTO').map(p=>p.mesh);const hit=ray.intersectObjects(a,true)[0];if(hit){let obj=hit.object;while(obj&&!a.includes(obj))obj=obj.parent;if(obj){STATE.focusTarget=obj;STATE.mode='FOCUS'}}});
