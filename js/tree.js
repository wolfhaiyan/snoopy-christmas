/**
 * 树身：装饰物（方块 / 球 / 拐杖糖）、顶端的星星、悬浮蓝色星尘。
 *
 * 装饰物和金尘全部走 InstancedMesh：同一种「几何体 + 材质」的组合只提交一次
 * draw call。合起来 3500 个粒子从 3500 次 draw call 降到 6 次，
 * 这是中低端设备能跑满帧的关键。
 */
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { mainGroup, camera, clock } from './scene.js';
import { Particle, particleSystem, registerInstancedMesh } from './particle.js';
import { createCaneTexture } from './utils.js';

let star = null;
const lightMaterials = [];
let glints = null;
let glintParticles = [];

export function createTree() {
    const caneCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.5, 0),
        new THREE.Vector3(0, 0.3, 0),
        new THREE.Vector3(0.1, 0.5, 0),
        new THREE.Vector3(0.3, 0.4, 0),
    ]);

    const geo = {
        sphere: new THREE.SphereGeometry(0.5, 32, 32),
        box: new THREE.BoxGeometry(0.55, 0.55, 0.55),
        cane: new THREE.TubeGeometry(caneCurve, 16, 0.08, 8, false),
    };

    const mat = {
        ice: new THREE.MeshPhysicalMaterial({
            color: CONFIG.colors.iceBlue, metalness: 0.72, roughness: 0.16,
            clearcoat: 1.0, envMapIntensity: 1.5,
            emissive: 0x4176bc, emissiveIntensity: 0.17,
        }),
        midnight: new THREE.MeshStandardMaterial({
            color: CONFIG.colors.deepBlue, metalness: 0.25, roughness: 0.55,
            emissive: 0x11264b, emissiveIntensity: 0.18,
        }),
        pearl: new THREE.MeshPhysicalMaterial({
            color: CONFIG.colors.periwinkle, metalness: 0.25, roughness: 0.22,
            clearcoat: 1.0, emissive: 0x355f9a, emissiveIntensity: 0.15,
        }),
        cane: new THREE.MeshStandardMaterial({ map: createCaneTexture(), roughness: 0.4 }),
    };

    // One blue palette, with tonal depth and varied finishes instead of contrasting colors.
    const kinds = [
        { type: 'BOX', geo: geo.box, mat: mat.midnight, weight: 0.25 },
        { type: 'ICE_BOX', geo: geo.box, mat: mat.ice, weight: 0.14 },
        { type: 'ICE_SPHERE', geo: geo.sphere, mat: mat.ice, weight: 0.21 },
        { type: 'PEARL', geo: geo.sphere, mat: mat.pearl, weight: 0.15 },
        { type: 'CANE', geo: geo.cane, mat: mat.cane, weight: 0.03 },
    ];
    for (const color of [0x689fdb,0x8ab9e8,0xb0d3f4,0x819fd7]) {
        const material = new THREE.MeshPhysicalMaterial({
            color, emissive: color, emissiveIntensity: 0.17,
            roughness: 0.18, metalness: 0.35, clearcoat: 1.0,
        });
        lightMaterials.push(material);
        kinds.push({ type:'BLUE_LIGHT', geo:geo.sphere, mat:material, weight:0.055 });
    }
    const assignments = rollKinds(kinds, CONFIG.particles.count);

    kinds.forEach((kind, k) => {
        const total = assignments[k];
        if (!total) return;

        const instanced = makeInstancedMesh(kind.geo, kind.mat, total);

        for (let i = 0; i < total; i++) {
            const holder = new THREE.Object3D();
            holder.scale.setScalar(0.4 + Math.random() * 0.5);
            holder.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
            particleSystem.push(new Particle(holder, kind.type, false, { mesh: instanced, index: i }));
        }
    });

    createGlints();
    star = createStar();
    mainGroup.add(star);
}

/** 按权重把 total 个名额分配给各种装饰物。 */
function rollKinds(kinds, total) {
    const counts = new Array(kinds.length).fill(0);

    for (let i = 0; i < total; i++) {
        let r = Math.random();
        let k = 0;
        while (k < kinds.length - 1 && (r -= kinds[k].weight) >= 0) k++;
        counts[k]++;
    }

    return counts;
}

function makeInstancedMesh(geometry, material, count) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // 粒子散开后会远超初始包围球，交给 GPU 画就好，不值得每帧重算
    mesh.frustumCulled = false;
    mainGroup.add(mesh);
    return registerInstancedMesh(mesh);
}

/**
 * 让星星始终正对镜头。
 *
 * 星星是一个沿 Z 轴挤出的扁平五角星，而整棵树是持续自转的 —— 每转过 90°
 * 就会看到它的侧面，变成一块没有形状的金片。做成 billboard 之后，
 * 无论树怎么转、用户怎么拖动视角，星星都保持完整的五角形。
 */
export function updateStar() {
    const time=clock.elapsedTime;
    lightMaterials.forEach((m,i)=>{m.emissiveIntensity=0.17+0.06*Math.sin(time*1.35+i*1.9)});
    if(glints){
        glints.material.uniforms.uTime.value=time;
        const positions=glints.geometry.attributes.position;
        glintParticles.forEach((p,i)=>positions.setXYZ(i,p.mesh.position.x,p.mesh.position.y,p.mesh.position.z));
        positions.needsUpdate=true;
    }
    if (!star) return;

    star.lookAt(camera.position);

    // 轻微的明暗呼吸，让树顶不至于死板
    star.material.emissiveIntensity = 0.55 + 0.15 * Math.sin(clock.elapsedTime * 1.6);
}

function createStar() {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 1.5;
    const innerRadius = 0.7;

    for (let i = 0; i < points * 2; i++) {
        const angle = (i * Math.PI) / points + Math.PI / 2;
        const r = i % 2 === 0 ? outerRadius : innerRadius;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
    }
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.4,
        bevelEnabled: true,
        bevelThickness: 0.1,
        bevelSize: 0.1,
        bevelSegments: 2,
    });
    geometry.center();

    const material = new THREE.MeshStandardMaterial({
        color: 0xc0e0ff,
        emissive: 0x6aa5ff, emissiveIntensity: 0.55,
        metalness: 1.0, roughness: 0,
    });

    const star = new THREE.Mesh(geometry, material);
    star.position.set(0, CONFIG.particles.treeHeight / 2 + 1.2, 0);
    return star;
}

/** 悬浮的冰蓝色尘埃，只在「散开」状态下可见。 */
export function createDust() {
    const count = CONFIG.particles.dustCount;
    if (!count) return;

    const geometry = new THREE.TetrahedronGeometry(0.08, 0);
    const material = new THREE.MeshBasicMaterial({ color: 0xbbd9ff, transparent: true, opacity: 0.8 });
    const instanced = makeInstancedMesh(geometry, material, count);

    for (let i = 0; i < count; i++) {
        const holder = new THREE.Object3D();
        holder.scale.setScalar(0.5 + Math.random());
        particleSystem.push(new Particle(holder, 'DUST', true, { mesh: instanced, index: i }));
    }
}

// Small star glints track existing decorations in all three interaction modes.
function createGlints(){
    glintParticles=particleSystem.filter(p=>!p.isDust&&p.type!=='PHOTO').filter((_,i)=>i%10===0);
    const count=glintParticles.length, geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3));
    geometry.setAttribute('phase',new THREE.Float32BufferAttribute(Array.from({length:count},()=>Math.random()*6.283),1));
    const material=new THREE.ShaderMaterial({
        uniforms:{uTime:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
        vertexShader:`attribute float phase; uniform float uTime; varying float strength;
        void main(){strength=pow(max(0.0,sin(uTime*1.65+phase)),9.0);
        vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((5.0+strength*25.0)*45.0/-mv.z,2.0,42.0);}`,
        fragmentShader:`varying float strength;
        void main(){vec2 p=(gl_PointCoord-.5)*2.0;float r=length(p);
        float core=exp(-r*r*22.0);float cross=exp(-abs(p.x)*23.0)*exp(-abs(p.y)*3.0)+exp(-abs(p.y)*23.0)*exp(-abs(p.x)*3.0);
        float a=(core*.7+cross*strength*.6)*smoothstep(1.0,.6,r);
        gl_FragColor=vec4(.58,.79,1.0,a*(.18+strength*.62));}`
    });
    glints=new THREE.Points(geometry,material);glints.frustumCulled=false;mainGroup.add(glints);
}
