import * as Three from 'three';

function generator(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

function ceramic() {
  const points = [
    [0,-.072],[.52,-.072],[.57,-.11],[.68,-.11],[.71,-.072],
    [.93,-.064],[1.18,-.013],[1.46,.105],[1.54,.145],[1.55,.178],
    [1.53,.208],[1.46,.191],[1.27,.105],[1.03,.029],[.85,.013],[0,.012],
  ].map(([x,y])=>new Three.Vector2(x,y));
  const shape = new Three.SplineCurve(points);
  const glaze = new Three.MeshStandardMaterial({color:'#e7dac5',roughness:.28,metalness:.025});
  const plate = new Three.Mesh(new Three.LatheGeometry(shape.getPoints(46),100),glaze);
  plate.castShadow = true;
  plate.receiveShadow = true;
  return plate;
}

function breadSurface(random:()=>number) {
  const surface=document.createElement('canvas');
  surface.width=256;
  surface.height=256;
  const ctx=surface.getContext('2d');
  if(!ctx) return undefined;
  ctx.fillStyle='#d4a366';
  ctx.fillRect(0,0,256,256);
  for(let i=0;i<2500;i++) {
    const size=.45+random()*2.6;
    ctx.fillStyle=random()>.46?'#f9d6a05c':'#6f361d42';
    ctx.beginPath();
    ctx.ellipse(random()*256,random()*256,size,size*(.45+random()*.55),random()*Math.PI,0,Math.PI*2);
    ctx.fill();
  }
  for(let i=0;i<98;i++) {
    const x=random()*256,y=random()*256,r=1+random()*4;
    ctx.fillStyle='#6b3e2996';
    ctx.fillRect(x,y,r,r*.62);
    ctx.fillStyle='#ffe0a98f';
    ctx.fillRect(x,y+r*.62,r,.8);
  }
  const texture=new Three.CanvasTexture(surface);
  texture.colorSpace=Three.SRGBColorSpace;
  return texture;
}

function toastedBread(random:()=>number) {
  const silhouette = new Three.Shape();
  silhouette.moveTo(-.79,-.26);
  silhouette.bezierCurveTo(-.83,-.49,-.55,-.54,-.20,-.51);
  silhouette.bezierCurveTo(.15,-.55,.73,-.45,.81,-.24);
  silhouette.bezierCurveTo(.92,.01,.77,.32,.55,.4);
  silhouette.bezierCurveTo(.31,.52,-.48,.45,-.67,.28);
  silhouette.bezierCurveTo(-.8,.14,-.87,-.15,-.79,-.26);
  const geometry=new Three.ExtrudeGeometry(silhouette,{
    depth:.16,curveSegments:24,bevelEnabled:true,bevelThickness:.052,bevelSize:.044,bevelSegments:4,
  });
  const coords=geometry.attributes.position;
  const uv=geometry.attributes.uv;
  for(let i=0;i<coords.count;i++) {
    const x=coords.getX(i),y=coords.getY(i);
    const ridge=Math.sin(x*16+y*9)*Math.cos(y*15-x*6)*.013;
    coords.setZ(i,coords.getZ(i)+ridge);
    uv.setXY(i,(x+.91)/1.82,(y+.56)/1.12);
  }
  geometry.computeVertexNormals();
  geometry.rotateX(-Math.PI/2);
  const pores=breadSurface(random);
  const crumb=new Three.MeshStandardMaterial({color:'#d5a46c',map:pores,bumpMap:pores,bumpScale:.045,roughness:.88});
  const crust=new Three.MeshStandardMaterial({color:'#a95f32',map:pores,bumpMap:pores,bumpScale:.06,roughness:.76});
  const mesh=new Three.Mesh(geometry,[crumb,crust]);
  mesh.position.y=.08;
  mesh.receiveShadow=true;
  mesh.castShadow=true;
  return mesh;
}

function tomatoHalf() {
  const shape=new Three.SphereGeometry(1,22,12,0,Math.PI*2,0,Math.PI/2);
  shape.rotateX(Math.PI);
  return shape;
}

function basilGeometry() {
  const shape=new Three.PlaneGeometry(2,2,6,14);
  const points=shape.attributes.position;
  const colors=[];
  for(let i=0;i<points.count;i++){
    const v=(points.getY(i)+1)*.5,x=points.getX(i);
    const width=Math.pow(Math.sin(Math.PI*v),.78);
    const ridge=(1-Math.abs(x))*.21*width;
    points.setXYZ(i,x*width*(.87+.13*Math.cos(v*25)),ridge + v*v*.25,-v*2+1);
    const leaf = new Three.Color(Math.abs(x)<.04 ? '#537b28' : '#2b5d1f').multiplyScalar(.84+v*.25+(x+1)*.08);
    colors.push(leaf.r,leaf.g,leaf.b);
  }
  shape.setAttribute('color',new Three.Float32BufferAttribute(colors,3));
  shape.computeVertexNormals();
  return shape;
}

export function createTastingDish() {
  const random=generator(813);
  const meal=new Three.Group();
  meal.add(ceramic());
  const toast=new Three.Group();
  toast.rotation.y = -.21;
  toast.add(toastedBread(random));
  meal.add(toast);

  const flesh = ['#9b2416','#c8371a','#e35d2d','#b23e1f','#d7892a'].map(color=>
    new Three.MeshPhysicalMaterial({color,roughness:.43,clearcoat:.24,clearcoatRoughness:.51}));
  const half=tomatoHalf();
  const cut=new Three.CircleGeometry(1,22).rotateX(-Math.PI/2);
  const seedShape=new Three.SphereGeometry(1,8,6);
  const seedMaterial=new Three.MeshStandardMaterial({color:'#eeb65e',roughness:.57});
  const centerMaterial=new Three.MeshStandardMaterial({color:'#f3843c',roughness:.44});
  const basil=new Three.MeshStandardMaterial({vertexColors:true,side:Three.DoubleSide,roughness:.64});
  const leafShape=basilGeometry();
  const whole=new Three.SphereGeometry(1,20,12);
  const placements=[
    [-.47,-.16,.20],[.18,.19,.21],[-.22,.16,.19],[.51,-.1,.19],
    [.24,-.15,.16],[-.53,.22,.145],[-.01,-.18,.21],[.03,.05,.17],
    [.53,.21,.14],[-.21,-.02,.15],
  ];
  for(const [index,[x,z,size]] of placements.entries()) {
    const garnish=new Three.Group();
    const up=index%3!==0;
    garnish.position.set(x,.33+random()*.044,z);
    garnish.rotation.set((random()-.5)*.69,random()*Math.PI,(random()-.5)*.58);
    const skin = new Three.Mesh(up ? half : whole,flesh[index % flesh.length]);
    skin.scale.set(size,size*(up ? .61 : .55),size*.81);
    skin.castShadow=true;
    skin.receiveShadow=true;
    garnish.add(skin);
    if(up) {
      const face=new Three.Mesh(cut,flesh[(index+1)%flesh.length]);
      face.position.y=.004;
      face.scale.set(size,1,size*.81);
      garnish.add(face);
      const center=new Three.Mesh(seedShape,centerMaterial);
      center.scale.set(size*.18,.011,size*.19);
      center.position.y=.009;
      garnish.add(center);
      for(let detail=0;detail<8;detail++){
        const a=detail*Math.PI/4+.12;
        const seed=new Three.Mesh(seedShape,seedMaterial);
        seed.position.set(Math.cos(a)*size*(.48+random()*.1),.011,Math.sin(a)*size*.47);
        seed.rotation.y=-a;
        seed.scale.set(.016,.006,.009);
        garnish.add(seed);
      }
    }
    toast.add(garnish);
  }
  for(const [x,y,z,turn,scale] of [
    [-.34,.46,-.13,-.42,.135],[.38,.43,.01,1.35,.139],[.08,.43,.25,.35,.116],
    [-.66,.32,.16,2.6,.11],[.32,.44,-.24,-1.19,.101],[.68,.10,.44,.9,.105],
  ]) {
    const leaf=new Three.Mesh(leafShape,basil);
    leaf.position.set(x,y,z);
    leaf.scale.set(scale*.60,scale*.67,scale);
    leaf.rotation.y=turn;
    leaf.castShadow=true;
    toast.add(leaf);
  }
  const crumbMaterial=new Three.MeshStandardMaterial({color:'#b8773e',roughness:.86});
  for(let i=0;i<23;i++) {
    const angle=random()*Math.PI*2;
    const radius=.92+random()*.115;
    const crumb=new Three.Mesh(seedShape,crumbMaterial);
    crumb.position.set(Math.cos(angle)*radius,.036,Math.sin(angle)*radius*.83);
    crumb.scale.setScalar(.009+random()*.018);
    toast.add(crumb);
  }
  return meal;
}
