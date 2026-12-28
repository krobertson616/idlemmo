import * as T from 'three';

// Quantize illumination before applying pigment so the same bands work on every cloak.
export function pigment(options) {
  const material = new T.MeshLambertMaterial(options);
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float exposureValue = dot(outgoingLight, vec3(.33)) /
                            max(.0001, dot(diffuseColor.rgb, vec3(.33)));
      vec3 shade = mix(vec3(.49,.47,.64), vec3(.85,.85,.94),
                       smoothstep(.52,.56,exposureValue));
      shade = mix(shade, vec3(1.21,1.14,1.02),smoothstep(.91,.96,exposureValue));
      outgoingLight = diffuseColor.rgb * shade + vec3(.009,.004,.012);
      #include <opaque_fragment>
    `,
    );
  };
  return material;
}

// A single ink pass handles the merged village and all animated silhouettes.
// Opposite samples cancel the slope on a flat sheet, including the river.
export function makeIllustrator(renderer) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const size = new T.Vector2();
  const uniforms = {
    paper: { value: target.texture },
    depthMap: { value: target.depthTexture },
    stepUV: { value: new T.Vector2() },
    lens: { value: new T.Vector3() },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy,0.,1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D paper, depthMap;
      uniform vec2 stepUV;
      uniform vec3 lens;
      float depthAt(vec2 offset) {
        float z = texture2D(depthMap,coord+offset).r;
        return lens.z > 0. ? mix(lens.x,lens.y,z)
          : lens.x*lens.y/(lens.y-z*(lens.y-lens.x));
      }
      void main() {
        vec2 x=vec2(stepUV.x,0.), y=vec2(0.,stepUV.y);
        float d=depthAt(vec2(0.));
        float edge=max(abs(depthAt(x)+depthAt(-x)-2.*d),
                       abs(depthAt(y)+depthAt(-y)-2.*d));
        float scale=lens.z>0. ? lens.z : d*.61;
        float ink=smoothstep(2.3,7.,edge/(scale*stepUV.y));
        vec3 rgb=linearToOutputTexel(texture2D(paper,coord)).rgb;
        rgb=mix(rgb,vec3(.145,.084,.15),ink*.86);
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        gl_FragColor=vec4(rgb*vec3(1.,.979,.931)+.036+(grain-.5)*.048,1.);
      }`,
  });
  const page = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  page.frustumCulled = false;
  const flat = new T.Camera();
  return (scene, camera) => {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    const nib = renderer.getPixelRatio() * (camera.isOrthographicCamera ? 1.05 : 1.55);
    uniforms.stepUV.value.set(nib / size.x, nib / size.y);
    uniforms.lens.value.set(
      camera.near,
      camera.far,
      camera.isOrthographicCamera ? camera.top - camera.bottom : 0,
    );
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(page, flat);
  };
}

// Each tier is cut from two colors of card, with a folded center line.
export function fir(parent, x, y, z, height, yaw) {
  const tree = new T.Group();
  tree.position.set(x, y, z);
  tree.rotation.y = yaw;
  tree.scale.setScalar(height);
  parent.add(tree);
  const trunk = new T.Mesh(new T.BoxGeometry(0.1, 0.44, 0.09), pigment({ color: '#824934' }));
  trunk.position.y = 0.22;
  tree.add(trunk);
  const colors = [
    ['#41997d', '#236368'],
    ['#66ba80', '#338574'],
    ['#a0d87d', '#56aa79'],
  ];
  for (let tier = 0; tier < 3; tier++) {
    for (const side of [-1, 1]) {
      const cut = new T.Shape();
      cut.moveTo(0, 0.77);
      cut.quadraticCurveTo(0.14, 0.37, 0.406, 0.092);
      cut.quadraticCurveTo(0.42, 0.045, 0.26, 0.078);
      cut.quadraticCurveTo(0.245, 0.016, 0.13, 0.056);
      cut.quadraticCurveTo(0.1, -0.007, 0, 0.006);
      cut.closePath();
      const leaf = new T.Mesh(
        new T.ShapeGeometry(cut, 5),
        pigment({ color: colors[tier][side === 1 ? 1 : 0] }),
      );
      leaf.scale.x = 1 - 0.21 * tier;
      if (side < 0) {
        leaf.geometry.scale(-1, 1, 1);
        const index = leaf.geometry.index.array;
        for (let i = 0; i < index.length; i += 3)
          [index[i], index[i + 1]] = [index[i + 1], index[i]];
      }
      leaf.position.set(0, 0.22 + tier * 0.25, 0.056 + tier * 0.012);
      leaf.rotation.y = side * 0.2;
      leaf.castShadow = true;
      tree.add(leaf);
    }
  }
}
