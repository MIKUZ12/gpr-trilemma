/* A stepped polar surface. Each contour has a broad upper terrace, a polished
   bevel, and a shadowed riser. The hollow center is the physical time limit. */
(() => {
  const T = window.ParetoThree;
  const frame = document.querySelector('.surface-frame');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return; // The locally rendered cover also serves devices without WebGL.
  }

  const rings = 55, slices = 280;
  const profile = [[0,0], [.12,.09], [.74,.24], [.87,.28], [.935,.26], [.963,.15], [.99,-.26], [1,-.28]];
  const positions = [], contours = [], indices = [];
  const vector = (a, r, height) => {
    const w = 1 + .104*Math.cos(3*a+1.45*r-.55) + .052*Math.sin(2*a-1.6*r+.7)
      + .029*Math.cos(5*a+2.3*r) + .016*Math.sin(7*a-2*r);
    const cx = -.13*(1-r) + .12*r*r, cy = .07*(1-r);
    const z = -.39*Math.exp(-6.8*r*r) + .22*Math.sin(Math.PI*r)
      + r*(.15*Math.sin(2*a+.82*r) + .1*Math.cos(3*a-2.6*r))
      + .14*r*r*Math.cos(a+.3) + height;
    return [1.25*r*w*Math.cos(a)+cx, r*w*Math.sin(a)+cy, z];
  };
  for (let ring=0; ring<rings; ring++) {
    const base = positions.length/3;
    for (const [offset,height] of profile) {
      const rad = .114 + .89*(ring+offset)/rings;
      for (let i=0; i<=slices; i++) {
        positions.push(...vector(2*Math.PI*i/slices, rad, height*.054));
        contours.push(ring+offset);
      }
    }
    for (let j=0; j<profile.length-1; j++) {
      for (let i=0; i<slices; i++) {
        const a = base+j*(slices+1)+i, b = a+slices+1;
        indices.push(a,b,a+1, a+1,b,b+1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('aContour',new T.Float32BufferAttribute(contours,1));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { uPointer: {value:new T.Vector2()} },
    vertexShader: `
      attribute float aContour;
      varying float vContour;
      varying vec3 vNormal, vPosition;
      void main() {
        vContour=aContour;
        vNormal=normalize(normalMatrix*normal);
        vPosition=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 vNormal,vPosition;
      varying float vContour;
      uniform vec2 uPointer;
      float hash(vec2 p) {return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main() {
        vec3 n=normalize(vNormal);
        vec3 p=vPosition;
        float a=atan(p.y,p.x);
        vec3 light=normalize(vec3(-.53,.78,1.15));
        vec3 reflection=reflect(vec3(0.,0.,-1.),n);
        float sky=.5+.5*dot(n,light);
        // Softbox strips and fine, directional brushing on the upper faces.
        float strip=exp(-4.8*abs(reflection.x+.31*reflection.y+.20));
        float windowLight=exp(-4.*abs(reflection.x-.47*reflection.y-.66));
        float groove=fract(vContour);
        float brush=sin(vContour*25.13+a*1.1);
        float face=.12+.35*sky+.38*strip+.24*windowLight+.014*brush;
        face*=.45+.55*smoothstep(.4,21.,vContour);
        face+=.018*(hash(gl_FragCoord.xy)-.5);
        float rim=smoothstep(.66,.91,groove)*(1.-smoothstep(.94,1.,groove));
        float wall=smoothstep(.945,.99,groove);
        vec3 metal=vec3(face*.99,face,face*1.014);
        metal*=1.-.59*wall;
        float phase=1.42*a+.024*vContour+.75*n.x+.10*uPointer.x;
        vec3 film=.5+.5*cos(phase*3.1+vec3(.3,2.4,4.5));
        float spectral=(.14+.86*pow(.5+.5*cos(a*3.-.72+vContour*.023),1.15));
        metal=mix(metal,vec3(.45)+.55*film,rim*spectral*.90);
        metal+=rim*(.08+.22*strip);
        gl_FragColor=vec4(metal,1.);
      }`
  });
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1,1,1,-1,.01,20);
  const mesh = new T.Mesh(geometry,material);
  mesh.rotation.order='ZXY';
  mesh.rotation.set(-.76,-.09,.24,'ZXY');
  scene.add(mesh);
  camera.position.z=4;
  renderer.setClearColor(0x151515,0);
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-hidden','true');
  frame.append(canvas);
  let p=0, targetX=0, targetY=0, x=0, y=0, pending=false, active=true;
  function draw() {
    pending=false;
    if (!active) return;
    x+=(targetX-x)*.13; y+=(targetY-y)*.13;
    mesh.rotation.x=-.76+y*.035;
    mesh.rotation.z=.24+x*.024;
    material.uniforms.uPointer.value.set(x,y);
    const zoom=Math.pow(22,.55*p+.45*p*p);
    mesh.scale.setScalar(zoom);
    const well=new T.Vector3(...vector(0,0,0)).applyEuler(mesh.rotation);
    mesh.position.set(-well.x*(zoom-1),-well.y*(zoom-1),0);
    // An orthographic dolly follows the center of the well as terraces pass.
    camera.far=20+zoom*4; camera.position.z=4+zoom; camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    if (Math.abs(targetX-x)+Math.abs(targetY-y)>.002) request();
  }
  function request(){ if (!pending && active) {pending=true;requestAnimationFrame(draw);} }
  function resize() {
    const width=frame.clientWidth, height=frame.clientHeight;
    if (!width || !height) return;
    const halfWidth=Math.max(1.32,1.04*width/height);
    camera.left=-halfWidth;camera.right=halfWidth;
    camera.top=1.13*halfWidth*height/width;camera.bottom=-camera.top;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.setSize(width,height,false);
    request();
  }
  new ResizeObserver(resize).observe(frame);
  window.addEventListener('pointermove',e=>{
    if(!active || e.pointerType==='touch')return;
    targetX=e.clientX/innerWidth*2-1;targetY=e.clientY/innerHeight*2-1;request();
  },{passive:true});
  canvas.addEventListener('webglcontextlost',()=>{ canvas.hidden=true; active=false; frame.classList.remove('has-gl'); });
  window.frontier3D={
    canvas,
    update(progress,visible) {
      p=progress;active=visible; request();
    },
    capture() { draw(); return canvas.toDataURL('image/png'); }
  };
  resize();
  draw();

})();
