// Orthographic diorama. Coordinates are in a 1000 × 806 design viewport.
// Each surface has its own depth profile, texture and motion response.
(async () => {
  const host = document.querySelector('#scene');
  const photo = host.querySelector('img');
  const controls = [...document.querySelectorAll('[data-view]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const W = 1000, H = 806, radius = 445, rise = 226;
  const ground = 520, atlas = 398, summit = 275;
  const slope = rise / radius;
  const pitch = Math.asin(slope);
  const cosPitch = Math.cos(pitch);

  // Limit texture memory on small screens without losing detail on high-DPI displays.
  const density = host.clientWidth < 540 ? 1.2 : 1.75;
  function paint(draw) {
    const c = document.createElement('canvas');
    c.width = Math.round(W * density);
    c.height = Math.round(H * density);
    const ctx = c.getContext('2d');
    ctx.scale(c.width/W, c.height/H);
    draw(ctx);
    return c;
  }

  function contourMap(c) {
    c.fillStyle = '#2577f7';
    c.fillRect(0, 0, 1200, 1200);
    // Marching squares on a continuous procedural height field.
    const n = 180, step = 1200 / n;
    const grid = Array.from({ length: n + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => {
        const x = i * .054, y = j * .054;
        return 5 * Math.sin(x + .52 * Math.cos(y * 1.4)) + 4 * Math.cos(y * 1.5 - x * .57)
          + 1.4 * Math.sin(x * 2 + y * 2.3) + .43 * Math.cos(y * 3.8 - x * 3.2)
          + .21 * Math.sin(x * 6.1 + y * 5);
      }));
    for (let k = -15; k <= 15; k++) {
      c.beginPath();
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) {
        const a = grid[x][y], b = grid[x + 1][y], d = grid[x][y + 1], e = grid[x + 1][y + 1];
        let pen = false;
        const mark = (u, v) => {
          c[pen ? 'lineTo' : 'moveTo']((x + u) * step, (y + v) * step);
          pen = !pen;
        };
        if ((a < k) !== (b < k)) mark((k - a) / (b - a), 0);
        if ((b < k) !== (e < k)) mark(1, (k - b) / (e - b));
        if ((d < k) !== (e < k)) mark((k - d) / (e - d), 1);
        if ((a < k) !== (d < k)) mark(0, (k - a) / (d - a));
      }
      c.lineWidth = k % 5 ? 2 : 3.4;
      c.strokeStyle = k % 5 ? '#b6efff' : 'white';
      c.stroke();
    }
  }

  function streetMap(c) {
    c.fillStyle = '#e5ecf4';
    c.fillRect(0, 0, 1200, 1200);
    let seed = 98;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let y = 0; y < 1200; y += 58) {
      for (let x = y % 232 < 116 ? 0 : -46; x < 1200; x += 98) {
        c.fillStyle = random() < .09 ? '#b5dbcb' : '#c6d3e4';
        c.fillRect(x + 5, y + 5, 88, 48);
        c.fillStyle = '#e5ebf4';
        c.fillRect(x + 17, y + 16, 64, 25);
      }
    }
    const stroke = (path, color, width) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(new Path2D(path));
    };
    const river = 'M-30 470 Q210 410 290 550T650 770T1030 1290';
    stroke(river, '#7eb2f5', 83);
    stroke(river, '#93c9ff', 76);
    const roads = 'M-40 910 333 680 780 540 1280 28 M77 1260 660 430 630 -20 M-20 105 1250 980 M370 1200 1040 0 M0 270 1200 270 M240 700 290 1250 M0 1080H1200 M1080 1200V-20 M-10 350 Q700 330 890 800T1000 1270';
    stroke(roads, '#a3b7d0', 21);
    stroke(roads, '#fff', 15);
  }

  function sheet(c, center, blue) {
    const x = W / 2 - radius, y = center, r = radius, h = rise;
    const shape = new Path2D(`M${x} ${y}l${r} -${h} ${r} ${h} -${r} ${h}Z`);
    const edge = c.createLinearGradient(x, 0, x + 2*r, 0);
    const colors = blue ? ['#61beff','#2e88ff','#1259d5','#7fcaff'] : ['#fefeff','#cbdbf2','#99b0d3','#edf5ff'];
    [0,.499,.501,1].forEach((t,i) => edge.addColorStop(t, colors[i]));
    c.fillStyle = edge;
    c.fill(new Path2D(`M${x} ${y}v14l${r} ${h} ${r} -${h}v-14Z`));
    c.save();
    c.clip(shape);
    c.save();
    c.transform(r/1200,h/1200,-r/1200,h/1200,500,center-h);
    (blue ? contourMap : streetMap)(c);
    c.restore();
    const shade = c.createLinearGradient(0, y-h, 0, y+h);
    shade.addColorStop(0, '#102f7844');
    shade.addColorStop(.65, '#12357a22');
    shade.addColorStop(1, '#ffffff18');
    c.fillStyle = shade;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = '#fff';
    c.lineWidth = 4;
    c.stroke(shape);
    c.restore();
  }

  function landscape(c) {
    const sx = radius / 731, sy = rise / 331;
    c.drawImage(photo, 500 - 767 * sx, summit - 506 * sy, 1536 * sx, 1024 * sy);
    // A walking route anchored to the shores of the illustrative lake.
    c.save();
    c.shadowColor = '#122b55aa';
    c.shadowBlur = 4;
    c.lineCap = 'round';
    c.lineWidth = 3.6;
    c.strokeStyle = 'white';
    c.setLineDash([7,8]);
    c.stroke(new Path2D('M251 310 Q305 303 344 349 T429 386 Q469 382 493 354 T565 321 Q615 314 644 280 T750 262'));
    c.setLineDash([]);
    for (const [x,y] of [[251,310],[429,386],[750,262]]) {
      c.beginPath();
      c.arc(x,y,7,0,2*Math.PI);
      c.fillStyle = '#1260ff';
      c.fill();
      c.stroke();
    }
    c.restore();
  }

  function marker(c) {
    c.translate(565,321);
    c.fillStyle = '#0748c680';
    c.strokeStyle = 'white';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0,0,26,11,0,0,7);
    c.fill();
    c.stroke();
    c.fillStyle = 'white';
    c.beginPath();
    c.ellipse(0,0,12,5,0,0,7);
    c.fill();
    c.shadowColor = '#00288166';
    c.shadowBlur = 12;
    c.shadowOffsetY = 7;
    const fill = c.createLinearGradient(-35,-110,34,-30);
    fill.addColorStop(0,'#5cb4ff');
    fill.addColorStop(.35,'#2379ff');
    fill.addColorStop(.67,'#1057fc');
    fill.addColorStop(1,'#002eb5');
    c.fillStyle = fill;
    const path = new Path2D('M-4 -5 C-14 -20 -44 -53 -44 -74 A44 44 0 1 1 44 -74 C44 -53 14 -20 4 -5 Q0 1 -4 -5Z');
    c.fill(path);
    c.shadowColor = 'transparent';
    c.strokeStyle = '#ffffff8c';
    c.lineWidth = 1.7;
    c.stroke(path);
    c.beginPath();
    c.arc(0,-75,16.5,0,7);
    c.fillStyle = 'white';
    c.fill();
  }

  function shadow(c) {
    c.save();
    c.translate(500,598);
    c.scale(1,.47);
    const gradient = c.createRadialGradient(0,0,30,0,0,445);
    gradient.addColorStop(0,'#1739775e');
    gradient.addColorStop(.65,'#31569130');
    gradient.addColorStop(1,'#386ac400');
    c.fillStyle = gradient;
    c.fillRect(-460,-460,920,920);
    c.restore();
  }

  function guides(c) {
    c.strokeStyle = '#5984c6';
    c.lineWidth = 1.25;
    c.setLineDash([5,6]);
    for (const x of [55,945]) {
      c.beginPath();
      c.moveTo(x,summit-64);
      c.lineTo(x,ground+55);
      c.stroke();
    }
    c.setLineDash([]);
    for (const x of [55,945]) for (const y of [summit-64,ground+55]) {
      c.beginPath();
      c.moveTo(x-7,y);
      c.lineTo(x+7,y);
      c.moveTo(x,y-7);
      c.lineTo(x,y+7);
      c.stroke();
    }
  }

  try { await photo.decode(); } catch { return; }
  const layers = [];
  function add(id, center, depth, draw, factor, subdivisions = 1) {
    const offset = motion.matches || id === 'shadow' ? 0 : (atlas-center)*.7;
    layers.push({ id, center, depth, source:paint(draw), factor, subdivisions, opacity:1, offset });
  }
  add('shadow',ground, () => 0, shadow, -.7);
  add('guides',atlas, () => 0, guides, 0);
  add('streets',ground, (x,y) => (y-ground)/slope, c => sheet(c,ground,false), -.65);
  add('contours',atlas, (x,y) => (y-atlas)/slope, c => sheet(c,atlas,true), .15);
  // Infer relief from the skyline. Keep the two straight cut edges on the base plane.
  add('terrain',summit, (x,y) => {
    const edge = Math.max(0, radius - Math.abs(x-500));
    const flat = (y-summit)/slope;
    const relief = Math.max(0, 1 - Math.abs(x-555)/420) * Math.max(0,(255-y)*1.13);
    return Math.max(-edge,Math.min(edge,flat + relief));
  },landscape, .95, 48);
  add('terrain',summit, () => (321-summit)/slope, marker, 1.12);

  // Packed vertices contain the projected (x,y) and the model-space depth.
  // Undo the initial projection in the shader so the camera can orbit the relief.
  function webGL(canvas, gl) {
    const program = gl.createProgram();
    function shader(type, body) {
      const s = gl.createShader(type);
      gl.shaderSource(s, '#version 300 es\n' + body);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
      gl.deleteShader(s);
    }
    shader(gl.VERTEX_SHADER, `
      layout(location=0) in vec3 point;
      uniform vec4 camera;
      uniform float base;
      out vec2 uv;
      void main() {
        uv = point.xy / vec2(1000.,806.);
        float x = point.x - 500.;
        float z = point.z;
        float y = (point.y - base - z * ${slope}) / ${cosPitch};
        float z2 = z*cos(camera.x) + x*sin(camera.x);
        float screenX = x*cos(camera.x) - z*sin(camera.x) + camera.z;
        float screenY = y*cos(camera.y) + z2*sin(camera.y) + base + camera.w;
        gl_Position = vec4(screenX / 500., 1.-screenY / 403., 0., 1.);
      }`);
    shader(gl.FRAGMENT_SHADER, `
      precision highp float;
      in vec2 uv;
      uniform sampler2D tex;
      uniform float alpha;
      out vec4 color;
      void main() { color = texture(tex,uv) * alpha; }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    const uniform = name => gl.getUniformLocation(program,name);
    const camera = uniform('camera'), base = uniform('base'), alpha = uniform('alpha');
    for (const layer of layers) {
      const data = [];
      const n = layer.subdivisions;
      function vertex(i,j) {
        const x = W*i/n, y = H*j/n;
        data.push(x,y,layer.depth(x,y));
      }
      for (let j=0;j<n;j++) for(let i=0;i<n;i++){
        vertex(i,j);vertex(i+1,j);vertex(i,j+1);
        vertex(i+1,j);vertex(i+1,j+1);vertex(i,j+1);
      }
      layer.count = data.length / 3;
      layer.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,layer.buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      layer.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,layer.tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,layer.source);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.enableVertexAttribArray(0);
    return (yaw, tilt) => {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const layer of layers) {
        if (layer.opacity <= .001) continue;
        gl.uniform4f(camera,yaw,pitch+tilt,layer.dx,layer.offset);
        gl.uniform1f(base,layer.center);
        gl.uniform1f(alpha,layer.opacity);
        gl.bindTexture(gl.TEXTURE_2D,layer.tex);
        gl.bindBuffer(gl.ARRAY_BUFFER,layer.buffer);
        gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
        gl.drawArrays(gl.TRIANGLES,0,layer.count);
      }
    };
  }

  function flat(canvas) {
    const c = canvas.getContext('2d');
    return (yaw,tilt) => {
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      c.imageSmoothingQuality = 'high';
      c.clearRect(0,0,W,H);
      for (const layer of layers) {
        if (layer.opacity <= .001) continue;
        c.save();
        c.globalAlpha = layer.opacity;
        c.translate(500+layer.dx,layer.center+layer.offset);
        c.transform(1,yaw*.25,-yaw*.45,1+tilt,0,0);
        c.drawImage(layer.source,-500,-layer.center,W,H);
        c.restore();
      }
    };
  }

  let canvas = document.createElement('canvas'), render;
  const gl = canvas.getContext('webgl2', { antialias:false, alpha:true });
  if (gl) {
    try { render = webGL(canvas,gl); } catch { canvas = document.createElement('canvas'); }
  }
  if (!render) render = flat(canvas);
  host.replaceChildren(canvas);
  canvas.addEventListener('webglcontextlost', () => {
    canvas = document.createElement('canvas');
    host.replaceChildren(canvas);
    render = flat(canvas);
    size();
  },{once:true});

  let view = 'all', frame = 0, lastTime = 0, visible = true;
  const spring = () => ({ value:0, target:0, velocity:0 });
  const horizontal = spring(), vertical = spring(), scroll = spring();
  function advance(s,dt) {
    s.velocity += (110*(s.target-s.value) - 19*s.velocity)*dt;
    s.value += s.velocity*dt;
    if (motion.matches || Math.abs(s.velocity)+Math.abs(s.target-s.value) < .0005) {
      s.value = s.target;
      s.velocity = 0;
      return false;
    }
    return true;
  }
  function wake() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(time) {
    frame = 0;
    const elapsed = lastTime ? (time-lastTime)/1000 : 1/60;
    const dt = Math.min(1/30,elapsed);
    lastTime = time;
    let active = [horizontal,vertical,scroll].map(s => advance(s,dt)).some(Boolean);
    const x = horizontal.value, y = vertical.value, p = scroll.value;
    for (const layer of layers) {
      const show = view === 'all' || layer.id === view || layer.id === 'shadow';
      const offset = view === 'all' || layer.id === 'shadow' ? 0 : 397-layer.center;
      const target = offset + layer.factor * (y * 9 + p * 92);
      layer.dx = x * layer.factor * 10;
      for (const [key,dest] of [['opacity',Number(show)],['offset',target]]) {
        const diff = dest-layer[key];
        if (motion.matches || Math.abs(diff) < (key === 'opacity' ? .002 : .08)) layer[key]=dest;
        else { layer[key] += diff*(1-Math.exp(-elapsed*12)); active=true; }
      }
    }
    render(x*.085,y*.04 + p*.041);
    if (active) wake();
  }
  function size() {
    canvas.width = Math.max(1,Math.round(host.clientWidth * Math.max(1.5,Math.min(devicePixelRatio,2))));
    canvas.height = Math.round(canvas.width * H/W);
    wake();
  }
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(([entry]) => {visible=entry.isIntersecting; wake();}).observe(host);
  const cover = document.querySelector('.cover');
  function onScroll() {
    scroll.target = motion.matches ? 0 : Math.min(1,Math.max(0,-cover.getBoundingClientRect().top/cover.offsetHeight));
    wake();
  }
  addEventListener('scroll',onScroll,{passive:true});
  let grab = null;
  function rest() {
    grab = null;
    horizontal.target = vertical.target = 0;
    wake();
  }
  motion.addEventListener('change',() => {rest();onScroll();});
  host.addEventListener('pointerdown', e => {
    grab = [e.clientX,e.clientY];
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener('pointermove', e => {
    if (motion.matches || (!grab && e.pointerType !== 'mouse')) return;
    const b = host.getBoundingClientRect();
    const clamp = v => Math.max(-1,Math.min(1,v));
    horizontal.target = grab ? clamp((e.clientX-grab[0])/160)*2.4 : clamp((e.clientX-b.left)/b.width*2-1);
    vertical.target = grab ? clamp((e.clientY-grab[1])/130)*1.65 : clamp((e.clientY-b.top)/b.height*2-1);
    wake();
  });
  for (const event of ['pointerup','pointercancel','pointerleave']) host.addEventListener(event,rest);
  for (const button of controls) button.addEventListener('click',() => {
    view = button.dataset.view;
    controls.forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    host.setAttribute('aria-label',view==='all' ? 'Exploded view of an alpine valley, elevation contours and a street map' : button.textContent+' illustration');
    wake();
  });
  size();
  onScroll();
})();
