// The stage: renderer, camera, sky, lights, fog, shadows. One per page.
import { THREE, W, H, mat, box, collider, clamp, STYLE } from './core.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export class Stage {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 900);
    this.world = new THREE.Group(); this.scene.add(this.world);
    // sky dome with vertical gradient
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color('#6ec6ff') }, mid: { value: new THREE.Color('#bfe6ff') }, bot: { value: new THREE.Color('#fff3d6') }, stars: { value: 0 } },
      vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform float stars; varying vec3 vp;
        float h(vec3 p){ p = floor(p*180.0); return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
        void main(){ float y = vp.y; vec3 c = y > 0.0 ? mix(mid, top, smoothstep(0.0, 0.6, y)) : mix(mid, bot, smoothstep(0.0, -0.35, y));
          if (stars > 0.0 && y > 0.05) { float s = h(vp); c += vec3(step(0.9975, s)) * stars * smoothstep(0.05, 0.3, y); }
          gl_FragColor = vec4(c, 1.0); }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(800, 32, 16), this.skyMat);
    this.scene.add(this.sky);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x88aa77, 1.1); this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.02; this.sun.shadow.radius = 4;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.fill = new THREE.DirectionalLight(0xffffff, 0.35); this.scene.add(this.fill);
    this.scene.fog = new THREE.Fog(0xbfe6ff, 40, 220);
    this.sunDir = new THREE.Vector3(.5, 1, .6).normalize();
    if (STYLE.v2) {
      // soft studio reflections on the plastic, and a sharper shadow map
      const pm = new THREE.PMREMGenerator(r);
      this.scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
      this.scene.environmentIntensity = .25;
      this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.radius = 3;
    }
  }

  // palette: { top, mid, bot, fog:[color,near,far], sun:{color,i,dir:[x,y,z]}, hemi:{sky,ground,i}, fill, stars, exposure }
  setPalette(p) {
    const s = this.skyMat.uniforms;
    s.top.value.set(p.top ?? '#6ec6ff'); s.mid.value.set(p.mid ?? '#bfe6ff'); s.bot.value.set(p.bot ?? p.mid ?? '#fff3d6');
    s.stars.value = p.stars ?? 0;
    const fog = p.fog || [p.mid ?? '#bfe6ff', 40, 220];
    this.scene.fog.color.set(fog[0]); this.scene.fog.near = fog[1]; this.scene.fog.far = fog[2];
    const sun = p.sun || {};
    this.sun.color.set(sun.color ?? '#fff4e0'); this.sun.intensity = sun.i ?? 2.2;
    this.sunDir.set(...(sun.dir || [.5, 1, .6])).normalize();
    this.sun.castShadow = sun.shadow !== false;
    const hm = p.hemi || {};
    this.hemi.color.set(hm.sky ?? '#ffffff'); this.hemi.groundColor.set(hm.ground ?? '#8a9a7a'); this.hemi.intensity = hm.i ?? 1.1;
    this.fill.intensity = p.fill ?? .35; this.fill.color.set(p.fillColor ?? '#cfe0ff');
    this.renderer.toneMappingExposure = p.exposure ?? 1.05;
    if (STYLE.v2) this.scene.environmentIntensity = p.env ?? .25;
    this.palette = p;
  }

  // keep the shadow map tight around the action
  shadowAt(x, y, z, size = 14) {
    const d = this.sunDir;
    this.sun.position.set(x + d.x * 40, y + d.y * 40, z + d.z * 40);
    this.sun.target.position.set(x, y, z);
    const c = this.sun.shadow.camera;
    c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = 120;
    c.updateProjectionMatrix();
    this.fill.position.set(x - d.x * 30, y + 10, z + 30); this.fill.target = this.sun.target;
  }

  clear() {
    const w = this.world;
    while (w.children.length) w.remove(w.children[0]);
    this.extraLights?.forEach(l => this.scene.remove(l));
    this.extraLights = [];
  }

  addLight(l) { this.scene.add(l); this.extraLights.push(l); return l; }

  render() { this.renderer.render(this.scene, this.camera); }
}
