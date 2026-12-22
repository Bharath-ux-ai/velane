import { useEffect, useRef } from 'react'
import { media } from '../data/media'

const TRAIL_COUNT = 8

const VERTEX_SHADER_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER_SRC = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform float uHasTexture;
  uniform float uPlaneAspect;
  uniform float uTexAspect;
  uniform float uShiftX;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uPull;
  uniform float uDragIntensity;
  uniform vec4 uTrail[${TRAIL_COUNT}];

  varying vec2 vUv;

  float silkField(vec2 p) {
    float h = 0.0;

    vec2 ptrDelta = p - uPointer;
    ptrDelta.x *= uPlaneAspect;
    float ptrDist = length(ptrDelta);
    float dragStrength = clamp(uDragIntensity * 0.72 + length(uPull) * 3.2, 0.0, 0.85);
    float dragPinch = exp(-ptrDist * 3.4) * dragStrength;
    vec2 dir = length(uPull) > 0.0002 ? normalize(uPull) : vec2(0.7, 0.4);
    float align = dot(ptrDelta, dir);
    h += sin(align * 18.0 + ptrDist * 8.0 - uTime * 2.8) * dragPinch * 0.036;

    for (int i = 0; i < ${TRAIL_COUNT}; i++) {
      vec4 node = uTrail[i];
      if (node.w > 0.001) {
        vec2 delta = p - node.xy;
        delta.x *= uPlaneAspect;
        float dist = length(delta);
        float envelope = exp(-dist * 3.5) * exp(-node.z * 1.65) * node.w;
        h += sin(dist * 15.0 - node.z * 7.2) * envelope * 0.042;
      }
    }
    return h;
  }

  vec2 getCoverUv(vec2 imgUv) {
    float ratio = uPlaneAspect / max(uTexAspect, 0.01);
    vec2 outUv = imgUv;
    if (ratio > 1.0) {
      outUv.y = (imgUv.y - 0.5) / ratio + 0.5;
    } else {
      outUv.x = (imgUv.x - 0.5) * ratio + 0.5;
    }
    return clamp(outUv, vec2(0.001), vec2(0.999));
  }

  void main() {
    float h = silkField(vUv);
    float eps = 0.007;
    float hx = silkField(vUv + vec2(eps, 0.0));
    float hy = silkField(vUv + vec2(0.0, eps));

    vec2 grad = vec2(h - hx, h - hy);

    vec2 ptrDelta = vUv - uPointer;
    ptrDelta.x *= uPlaneAspect;
    float ptrDist = length(ptrDelta);
    float pullMask = exp(-ptrDist * 3.1);
    vec2 clothPull = -uPull * pullMask * 0.46;
    vec2 warp = clothPull + grad * 0.68;

    vec2 imgUv = vUv + warp - vec2(uShiftX, 0.0);
    float maskFade = uShiftX > 0.001 ? smoothstep(0.0, 0.18, imgUv.x) : 1.0;

    vec3 normal = normalize(vec3(grad.x * 20.0, grad.y * 20.0, 1.0));
    vec3 lightDir = normalize(vec3(0.42, 0.62, 0.86));
    vec3 halfDir = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    float spec = pow(max(dot(normal, halfDir), 0.0001), 13.0);
    float foldShade = clamp(dot(normal, lightDir) * 0.5 + 0.5, 0.0, 1.0);
    float rippleEnergy = clamp(
      length(grad) * 14.0 + pullMask * (length(uPull) * 3.2 + uDragIntensity * 0.16),
      0.0,
      0.85
    );

    vec3 obsidianBase = vec3(0.027, 0.027, 0.031);
    vec3 texColor = obsidianBase;
    if (uHasTexture > 0.5) {
      texColor = texture2D(uTexture, getCoverUv(imgUv)).rgb;
    }

    vec3 color = mix(obsidianBase, texColor, maskFade);
    float outAlpha = uHasTexture > 0.5 ? mix(clamp(rippleEnergy * 0.55, 0.0, 0.7), 1.0, maskFade) : 0.0;

    if (rippleEnergy > 0.002 && uHasTexture > 0.5) {
      float foldContrast = mix(1.0, 0.78 + foldShade * 0.36, rippleEnergy * 0.62);
      color *= foldContrast;
      vec3 silkAmbientFold = vec3(0.14, 0.12, 0.095) * pow(foldShade, 2.2) * rippleEnergy;
      vec3 silkHighlight = vec3(0.92, 0.84, 0.68) * spec * rippleEnergy * 0.38;
      vec3 rimCrease = vec3(0.38, 0.33, 0.26) * abs(h) * 2.4 * rippleEnergy;
      color += silkAmbientFold + silkHighlight + rimCrease;
    }

    gl_FragColor = vec4(clamp(color, 0.0, 1.0) * outAlpha, outAlpha);
  }
`

function compileShader(gl, type, source) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/**
 * Synchronous, zero-dependency WebGL silk shader overlay that reuses the DOM hero image
 * bitmap directly, recovers cleanly from WebGL context loss, and idles at 0% GPU.
 */
export default function HeroSilk({
  active = true,
  heroImgRef,
  interactionRef,
  onReady,
  onAvailabilityChange,
}) {
  const canvasRef = useRef(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const onReadyRef = useRef(onReady)
  onReadyRef.current = onReady
  const onAvailRef = useRef(onAvailabilityChange)
  onAvailRef.current = onAvailabilityChange

  const wakeFnRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let gl = null
    let program = null
    let buffer = null
    let texture = null
    let rafId = 0
    let disposed = false
    let contextLost = false
    let hasTexture = false
    let texAspect = window.innerWidth < 768 ? 0.68 : 16 / 9
    let planeWidth = 1
    let planeHeight = 1
    let shiftX = window.innerWidth >= 768 ? 0.11 : 0.0
    let uniforms = null
    let pointerSmoothX = 0.5
    let pointerSmoothY = 0.5
    let pullSmoothX = 0
    let pullSmoothY = 0
    let dragIntensity = 0
    let lastSampleX = 0.5
    let lastSampleY = 0.5
    let trailHead = 0
    let elapsed = 0
    let lastFrameTime = performance.now()
    const trailData = new Float32Array(TRAIL_COUNT * 4)
    for (let i = 0; i < TRAIL_COUNT; i += 1) {
      trailData[i * 4] = 0.5
      trailData[i * 4 + 1] = 0.5
      trailData[i * 4 + 2] = 10
      trailData[i * 4 + 3] = 0
    }

    const cleanupGL = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (gl && !gl.isContextLost()) {
        if (texture) gl.deleteTexture(texture)
        if (buffer) gl.deleteBuffer(buffer)
        if (program) gl.deleteProgram(program)
      }
      texture = null
      buffer = null
      program = null
      uniforms = null
    }

    const uploadBitmap = (img) => {
      if (!gl || gl.isContextLost() || !img || !img.naturalWidth || !img.naturalHeight) return
      if (!texture) texture = gl.createTexture()
      if (!texture) return

      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        texAspect = img.naturalWidth / img.naturalHeight
        hasTexture = true
        onAvailRef.current?.(true)
        onReadyRef.current?.()
        scheduleFrame()
      } catch {
        hasTexture = false
      }
    }

    const initGL = () => {
      cleanupGL()
      gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'default',
      })

      if (!gl) {
        onAvailRef.current?.(false)
        onReadyRef.current?.()
        return false
      }

      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC)
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC)
      if (!vs || !fs) {
        if (vs) gl.deleteShader(vs)
        if (fs) gl.deleteShader(fs)
        onAvailRef.current?.(false)
        onReadyRef.current?.()
        return false
      }

      program = gl.createProgram()
      gl.attachShader(program, vs)
      gl.attachShader(program, fs)
      gl.linkProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program)
        program = null
        onAvailRef.current?.(false)
        onReadyRef.current?.()
        return false
      }

      gl.useProgram(program)

      buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      )

      const posLoc = gl.getAttribLocation(program, 'aPos')
      gl.enableVertexAttribArray(posLoc)
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

      uniforms = {
        uTexture: gl.getUniformLocation(program, 'uTexture'),
        uHasTexture: gl.getUniformLocation(program, 'uHasTexture'),
        uPlaneAspect: gl.getUniformLocation(program, 'uPlaneAspect'),
        uTexAspect: gl.getUniformLocation(program, 'uTexAspect'),
        uShiftX: gl.getUniformLocation(program, 'uShiftX'),
        uTime: gl.getUniformLocation(program, 'uTime'),
        uPointer: gl.getUniformLocation(program, 'uPointer'),
        uPull: gl.getUniformLocation(program, 'uPull'),
        uDragIntensity: gl.getUniformLocation(program, 'uDragIntensity'),
        uTrail: gl.getUniformLocation(program, 'uTrail[0]'),
      }

      onAvailRef.current?.(true)

      const domImg = heroImgRef?.current
      if (domImg && domImg.complete && domImg.naturalWidth > 0) {
        uploadBitmap(domImg)
      }
      return true
    }

    const drawFrame = (now) => {
      rafId = 0
      if (disposed || contextLost || !gl || !program || !uniforms || !activeRef.current) return

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05)
      lastFrameTime = now
      elapsed += dt

      const input = interactionRef.current
      const alphaPtr = Math.min(1, dt * 18)
      const alphaPull = Math.min(1, dt * 14)

      pointerSmoothX += (input.target.x - pointerSmoothX) * alphaPtr
      pointerSmoothY += (input.target.y - pointerSmoothY) * alphaPtr
      pullSmoothX += (input.pull.x - pullSmoothX) * alphaPull
      pullSmoothY += (input.pull.y - pullSmoothY) * alphaPull

      const targetDrag = input.dragging ? 0.85 : input.moving ? 0.32 : 0.0
      dragIntensity += (targetDrag - dragIntensity) * Math.min(1, dt * 10)
      input.moving = false

      const dxSample = pointerSmoothX - lastSampleX
      const dySample = pointerSmoothY - lastSampleY
      const movedDist = Math.hypot(dxSample, dySample)

      if (input.spawnBurst || movedDist > (input.dragging ? 0.012 : 0.022)) {
        const idx = trailHead % TRAIL_COUNT
        trailData[idx * 4] = pointerSmoothX
        trailData[idx * 4 + 1] = pointerSmoothY
        trailData[idx * 4 + 2] = 0.0
        trailData[idx * 4 + 3] = input.dragging || input.spawnBurst ? 0.85 : 0.36
        trailHead += 1
        lastSampleX = pointerSmoothX
        lastSampleY = pointerSmoothY
        input.spawnBurst = false
      }

      let hasActiveTrail = false
      for (let i = 0; i < TRAIL_COUNT; i += 1) {
        trailData[i * 4 + 2] += dt
        if (trailData[i * 4 + 3] > 0.001 && trailData[i * 4 + 2] < 2.4) {
          hasActiveTrail = true
        }
      }

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(program)

      if (hasTexture && texture) {
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.uniform1i(uniforms.uTexture, 0)
      }

      gl.uniform1f(uniforms.uHasTexture, hasTexture ? 1.0 : 0.0)
      gl.uniform1f(uniforms.uPlaneAspect, planeWidth / Math.max(planeHeight, 1))
      gl.uniform1f(uniforms.uTexAspect, texAspect)
      gl.uniform1f(uniforms.uShiftX, shiftX)
      gl.uniform1f(uniforms.uTime, elapsed)
      gl.uniform2f(uniforms.uPointer, pointerSmoothX, pointerSmoothY)
      gl.uniform2f(uniforms.uPull, pullSmoothX, pullSmoothY)
      gl.uniform1f(uniforms.uDragIntensity, dragIntensity)
      gl.uniform4fv(uniforms.uTrail, trailData)

      gl.drawArrays(gl.TRIANGLES, 0, 6)

      const pullSq = pullSmoothX * pullSmoothX + pullSmoothY * pullSmoothY
      const stillMoving =
        input.dragging ||
        hasActiveTrail ||
        pullSq > 0.000008 ||
        dragIntensity > 0.01

      if (stillMoving) {
        rafId = requestAnimationFrame(drawFrame)
      }
    }

    function scheduleFrame() {
      if (disposed || contextLost || rafId || !activeRef.current) return
      lastFrameTime = performance.now()
      rafId = requestAnimationFrame(drawFrame)
    }

    wakeFnRef.current = scheduleFrame
    interactionRef.current.wakeWebGL = scheduleFrame

    const syncSize = () => {
      const parent = canvas.parentElement || canvas
      const w = parent.clientWidth || parent.getBoundingClientRect().width
      const h = parent.clientHeight || parent.getBoundingClientRect().height
      if (!w || !h) return
      planeWidth = w
      planeHeight = h
      shiftX = w >= 768 ? 0.11 : 0.0
      const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.15 : 1.4)
      const nextW = Math.max(1, Math.round(w * dpr))
      const nextH = Math.max(1, Math.round(h * dpr))
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW
        canvas.height = nextH
      }
      scheduleFrame()
    }

    const domImg = heroImgRef?.current
    const onImgLoad = () => {
      if (domImg) uploadBitmap(domImg)
    }
    domImg?.addEventListener('load', onImgLoad)

    initGL()
    syncSize()

    const ro = new ResizeObserver(syncSize)
    ro.observe(canvas.parentElement || canvas)

    // Fallback direct load only if DOM image is missing or not yet decoded
    let fallbackImg = null
    if (!domImg) {
      const fallbackUrl =
        window.innerWidth < 768 && media.heroPosterMobile
          ? media.heroPosterMobile
          : media.heroPoster
      if (fallbackUrl) {
        fallbackImg = new Image()
        fallbackImg.onload = () => {
          if (!disposed) uploadBitmap(fallbackImg)
        }
        fallbackImg.onerror = () => {
          if (!disposed) onReadyRef.current?.()
        }
        fallbackImg.src = fallbackUrl
      }
    }

    const onContextLost = (e) => {
      e.preventDefault()
      contextLost = true
      hasTexture = false
      onAvailRef.current?.(false)
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const onContextRestored = () => {
      contextLost = false
      if (initGL()) {
        syncSize()
        scheduleFrame()
      }
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && activeRef.current) {
        if (gl?.isContextLost()) return
        scheduleFrame()
      }
    }

    canvas.addEventListener('webglcontextlost', onContextLost, false)
    canvas.addEventListener('webglcontextrestored', onContextRestored, false)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      disposed = true
      interactionRef.current.wakeWebGL = null
      wakeFnRef.current = null
      ro.disconnect()
      domImg?.removeEventListener('load', onImgLoad)
      if (fallbackImg) {
        fallbackImg.onload = null
        fallbackImg.onerror = null
      }
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      cleanupGL()
    }
  }, [heroImgRef, interactionRef])

  useEffect(() => {
    if (active) wakeFnRef.current?.()
  }, [active])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none block size-full"
    />
  )
}
