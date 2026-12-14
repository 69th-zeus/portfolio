import {
  WebGLRenderer, OrthographicCamera, Scene, PlaneGeometry, Mesh,
  MeshBasicMaterial, Texture, SRGBColorSpace
} from "./three.module.min.js";

// A painted bas-relief. The depth map describes the helmet, armour and legs
// in the same coordinates as the original illustration.
export async function create(canvas, context, image) {
  const depth = new Image();
  depth.src = new URL("../img/relief.png", import.meta.url);
  await Promise.all([image.decode(), depth.decode()]);

  const buffer = document.createElement("canvas");
  buffer.width = depth.width;
  buffer.height = depth.height;
  const ctx = buffer.getContext("2d");
  ctx.drawImage(depth, 0, 0);
  const pixels = ctx.getImageData(0, 0, depth.width, depth.height).data;
  const geometry = new PlaneGeometry(180, 334, 90, 167);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const u = Math.min(179, Math.round(positions.getX(i) + 90));
    const v = Math.min(333, Math.round(167 - positions.getY(i)));
    positions.setZ(i, pixels[(v * 180 + u) * 4] / 4.8 - 21);
  }
  const texture = new Texture(image);
  texture.colorSpace = SRGBColorSpace;
  texture.needsUpdate = true;
  const model = new Mesh(geometry, new MeshBasicMaterial({map:texture,transparent:true}));
  const scene = new Scene();
  scene.add(model);
  const camera = new OrthographicCamera(-108,108,167,-167,1,600);
  camera.position.z = 300;
  const renderer = new WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setSize(324,501,false);
  return (x,y) => {
    model.rotation.y = x * .18;
    model.rotation.x = y * .075;
    renderer.render(scene,camera);
  };
}
