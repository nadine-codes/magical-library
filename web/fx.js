// Pixel-art post-processing: dark outlines from depth edges, limited palette, warm grade, vignette.
import * as THREE from 'three';

export function createFX(renderer) {
  const target = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  target.depthTexture = new THREE.DepthTexture(1, 1);
  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    tColor: { value: target.texture },
    tDepth: { value: target.depthTexture },
    texel: { value: new THREE.Vector2() },
    levels: { value: 14.0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `
      uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 texel; uniform float levels;
      varying vec2 vUv;
      float d(vec2 o){ return texture2D(tDepth, vUv + o * texel).r; }
      void main(){
        vec3 c = pow(texture2D(tColor, vUv).rgb, vec3(1.0 / 2.2)); // linear -> sRGB (render target skips output conversion)
        // outline: pixel is in front of a much deeper neighbour => silhouette edge
        float here = d(vec2(0.0));
        float diff = max(max(d(vec2(1.0,0.0)), d(vec2(-1.0,0.0))), max(d(vec2(0.0,1.0)), d(vec2(0.0,-1.0)))) - here;
        float edge = step(0.0016, diff) * step(here, 0.9999);
        c = mix(c, c * vec3(0.28, 0.2, 0.26), edge * 0.85);
        // warm grade + slight saturation boost
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, 1.18) * vec3(1.04, 1.0, 0.95);
        // limited palette
        c = floor(c * levels + 0.5) / levels;
        // vignette
        vec2 v = vUv - 0.5; c *= 1.0 - dot(v, v) * 0.35;
        gl_FragColor = vec4(c, 1.0);
      }`,
    depthTest: false, depthWrite: false,
  });
  quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));

  return {
    resize(w, h) { target.setSize(w, h); uniforms.texel.value.set(1 / w, 1 / h); },
    render(scene, camera) {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(quadScene, quadCam);
    },
  };
}
