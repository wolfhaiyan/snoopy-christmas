import * as THREE from 'three';

// A camera-aligned scenery plane behind the tree: decorative artwork never covers photos.
export function initWinterScenery(scene,camera){
    const texture = new THREE.TextureLoader().load('./assets/winter-foreground.webp');
    texture.colorSpace=THREE.SRGBColorSpace;
    const canvas=document.createElement('canvas');canvas.width=2;canvas.height=256;
    const ctx=canvas.getContext('2d'), fade=ctx.createLinearGradient(0,0,0,256);
    fade.addColorStop(0,'black');fade.addColorStop(.2,'#111');fade.addColorStop(.5,'#aaa');fade.addColorStop(.75,'white');fade.addColorStop(1,'white');
    ctx.fillStyle=fade;ctx.fillRect(0,0,2,256);
    const alpha=new THREE.CanvasTexture(canvas);
    const material=new THREE.MeshBasicMaterial({map:texture,alphaMap:alpha,transparent:true,opacity:.65,depthWrite:false,toneMapped:false,fog:false});
    const scenery=new THREE.Mesh(new THREE.PlaneGeometry(1,1),material);
    scenery.name='winter-scenery';scenery.position.z=-170;
    camera.add(scenery);scene.add(camera);
    function resize(){
        const fullH=2*170*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)), fullW=fullH*(innerWidth/innerHeight);
        const mobile=innerWidth<600;
        const artH=fullH*(mobile?.30:.38), artW=fullW*(mobile?1.75:1);
        scenery.scale.set(artW,artH,1);
        scenery.position.set(mobile?-fullW*.245:0,-fullH/2+artH/2,-170);
        // Crop instead of stretching the supplied illustration.
        const imageAspect=1280/562, areaAspect=artW/artH;
        texture.repeat.set(1,Math.min(1,imageAspect/areaAspect));texture.offset.set(0,0);
    }
    resize();window.addEventListener('resize',resize);
}
