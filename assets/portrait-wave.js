// One expanding pressure front refracts the original portrait. All distances are in CSS pixels.
const vertex = `
  attribute vec2 position;
  varying vec2 uv;
  void main() {
    uv = position * vec2(.5, -.5) + .5;
    gl_Position = vec4(position, 0., 1.);
  }
`;

const fragment = `
  precision highp float;
  varying vec2 uv;
  uniform sampler2D portrait;
  uniform vec2 viewport, imageSize, origin;
  uniform float elapsed;

  void main() {
    vec2 pixel = uv * viewport;
    vec2 delta = pixel - origin;
    float distance = length(delta);
    vec2 direction = delta / max(distance, 1.);
    float travel = clamp(elapsed / 1.28, 0., 1.);
    float farEdge = length(max(origin, viewport - origin));
    float radius = farEdge * 1.84 * (1. - pow(1. - travel, 1.26));
    float width = clamp(min(viewport.x, viewport.y) * .088, 32., 86.);
    float phase = (distance - radius) / width;
    float envelope = exp(-phase * phase * 1.8);
    float force = smoothstep(0., .09, travel) * (1. - .58 * travel);

    // Shift the scene itself: compression leads, rarefaction follows just behind.
    float displacement = sin(phase * 2.85) * envelope * width * .54 * force;
    vec2 warped = pixel + direction * displacement;
    vec2 cover = imageSize * max(viewport.x / imageSize.x, viewport.y / imageSize.y);
    vec2 coord = (warped + (cover - viewport) * vec2(.62, .40)) / cover;
    float pull = mix(1.065, 1., smoothstep(0., 1.38, elapsed));
    coord = (coord - vec2(.62,.40)) / pull + vec2(.62,.40);
    vec3 color = texture2D(portrait, coord).rgb;

    float behind = (1. - smoothstep(-1.2, .9, phase)) * smoothstep(0., .13, travel);
    float luma = dot(color, vec3(.2126,.7152,.0722));
    vec3 silver = vec3(.025,.048,.071) + vec3(.78,.83,.85) * pow(luma, 1.12);
    vec3 warm = mix(vec3(luma), color, .88);
    color = mix(silver, warm, .08 + .92 * behind);
    float lowerThird = smoothstep(.37, .94, uv.y);
    float shade = mix(.84, .46, lowerThird);
    color *= mix(shade, mix(.96, .57, lowerThird), behind);
    color += vec3(.08,.103,.115) * envelope * force;
    // The wake of the same front opens onto the live page under the canvas.
    float opacity = smoothstep(radius - farEdge * .84, radius - farEdge * .66, distance);
    gl_FragColor = vec4(color * opacity, opacity);
  }
`;

export async function preparePortrait(canvas, url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  if (!canvas.isConnected) return null;

  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, depth: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  const shaders = [];
  let frame = 0;

  function dispose() {
    cancelAnimationFrame(frame);
    gl.deleteTexture(texture);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    for (const shader of shaders) gl.deleteShader(shader);
  }
  try {
    for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      shaders.push(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { dispose(); return null; }

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    gl.uniform2f(gl.getUniformLocation(program, "imageSize"), image.width, image.height);

    const viewport = gl.getUniformLocation(program, "viewport");
    const origin = gl.getUniformLocation(program, "origin");
    const elapsed = gl.getUniformLocation(program, "elapsed");
    // Exercise the first GPU draw while the conversation is still playing.
    gl.viewport(0, 0, 1, 1);
    gl.uniform2f(viewport, 1, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.addEventListener("webglcontextlost", () => {
      cancelAnimationFrame(frame);
      canvas.classList.remove("ready");
    }, { once: true });

    return { dispose, play(x, y) {
      if (gl.isContextLost()) return;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 1.5, 1920 / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(viewport, width, height);
      gl.uniform2f(origin, x, y);
      const start = performance.now();
      function draw(now) {
        const seconds = (now - start) / 1000;
        gl.uniform1f(elapsed, seconds);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (seconds < 1.28) frame = requestAnimationFrame(draw);
      }
      draw(start);
      canvas.classList.add("ready");
    } };
  } catch {
    dispose();
    return null;
  }
}
